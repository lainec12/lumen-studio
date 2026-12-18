"use strict";
/* Lúmen — automatic local masks. Photos are never sent to a model service.
   MediaPipe Tasks Vision is loaded only as code and models, no API keys.
   The offline detector is a conservative image-analysis fallback. */
const SMART_REGIONS=[
 ["skin","Rosto / pele","Suavizar e iluminar"],["lips","Lábios","Batom e gloss"],["eyes","Olhos","Cor e definição"],
 ["cheeks","Bochechas","Blush e iluminador"],["brows","Sobrancelhas","Cor e definição"],["shadow","Pálpebras","Sombra e delineador"],
 ["under","Olheiras","Clareamento"],["hair","Cabelo","Cor e brilho"],["clothes","Roupa","Alterar cor"],["background","Fundo","Desfocar ou escurecer"]
];
const SMART_EFFECTS={
 skin:[["smooth","Suavizar pele"],["brighten","Iluminar rosto"],["even","Uniformizar tom"],["matte","Reduzir brilho"],["foundation","Base"]],
 lips:[["lipstick","Batom"],["lipgloss","Gloss"],["lipliner","Contorno"]],
 eyes:[["detail","Definir olhos"],["iris","Cor dos olhos"],["brighten","Iluminar olhos"]],
 cheeks:[["blush","Blush"],["highlighter","Iluminador"],["bronzer","Bronzer"],["contour","Contorno"]],
 brows:[["detail","Definir sobrancelhas"],["brow","Colorir sobrancelhas"]],
 shadow:[["eyeshadow","Sombra"],["eyeliner","Delineado suave"]],
 under:[["undereye","Suavizar olheiras"],["concealer","Corretivo"]],
 hair:[["hairColor","Colorir cabelo"],["hairTint","Tonalizante"],["hairShine","Brilho"],["highlights","Mechas claras"],["lowLights","Mechas escuras"],["hairSmooth","Suavizar"],["hairSaturation","Intensificar cor"]],
 clothes:[["hairColor","Colorir roupa"],["hairSaturation","Intensificar cor"],["hairDesaturate","Desaturar"]],
 background:[["blur","Desfocar fundo"],["darken","Escurecer fundo"],["hairDesaturate","Preto e branco"],["hairColor","Tonalizar"]]
};
const SMART_DEFAULTS={skin:"#c49672",lips:"#a85775",eyes:"#78945d",cheeks:"#c87d88",brows:"#624035",shadow:"#916fa9",under:"#c49672",hair:"#a95532",clothes:"#5557a6",background:"#9b9aab"};
const smart={manual:false,id:null,src:null,model:null,pending:false,phase:"",region:"skin",effect:"smooth",strength:48,color:"#c49672",show:false,preview:null,previewBase:null,frame:0,seq:0,look:null,warning:"",faceIndex:0};
let visionLoader=null,faceLoader=null,segmentLoader=null,smartModelFailed=false;
const smartClamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smartDist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const smartAvg=a=>({x:a.reduce((s,p)=>s+p.x,0)/a.length,y:a.reduce((s,p)=>s+p.y,0)/a.length});
function smartCanvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
function smartTimeout(p,ms){return Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("tempo limite")),ms))])}
async function smartVision(){
 if(!visionLoader)visionLoader=(async()=>{const base="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21";const api=await smartTimeout(import(base+"/vision_bundle.mjs"),12000);const files=await smartTimeout(api.FilesetResolver.forVisionTasks(base+"/wasm"),12000);return {api,files}})().catch(e=>{visionLoader=null;throw e});
 return visionLoader;
}
async function smartFaceModel(){
 if(!faceLoader)faceLoader=(async()=>{const {api,files}=await smartVision();return smartTimeout(api.FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:"https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",delegate:"CPU"},runningMode:"IMAGE",numFaces:4,minFaceDetectionConfidence:.45,minFacePresenceConfidence:.45,outputFaceBlendshapes:false,outputFacialTransformationMatrixes:false}),20000)})().catch(e=>{faceLoader=null;throw e});
 return faceLoader;
}
async function smartSegModel(){
 if(!segmentLoader)segmentLoader=(async()=>{const {api,files}=await smartVision();return smartTimeout(api.ImageSegmenter.createFromOptions(files,{baseOptions:{modelAssetPath:"https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/1/selfie_multiclass_256x256.tflite",delegate:"CPU"},runningMode:"IMAGE",outputCategoryMask:true,outputConfidenceMasks:false}),20000)})().catch(e=>{segmentLoader=null;throw e});
 return segmentLoader;
}
/* Pure fallback: connected chromatic skin components, facial proportions and local luminance features.
   It does not identify identity and refuses uncertain scenes instead of guessing on the whole image. */
function smartOfflineDetect(rgba,w,h){
 const n=w*h,skin=new Uint8Array(n),Y=new Float32Array(n),sat=new Float32Array(n);
 for(let i=0;i<n;i++){let r=rgba[i*4],g=rgba[i*4+1],b=rgba[i*4+2],cb=128-.169*r-.331*g+.5*b,cr=128+.5*r-.419*g-.081*b;Y[i]=.299*r+.587*g+.114*b;sat[i]=r-b;
  skin[i]=rgba[i*4+3]>150&&r>g*.98&&r-b>10&&cr>140&&cr<184&&cb>75&&cb<129&&Y[i]>25&&Y[i]<248?1:0;
 }
 // Close tiny holes, keep edges, label connected components.
 const a=new Uint8Array(n);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let i=y*w+x,s=skin[i]+skin[i-1]+skin[i+1]+skin[i-w]+skin[i+w];a[i]=s>=3?1:0}
 const seen=new Uint8Array(n),queue=new Int32Array(n),comps=[];
 for(let i=0;i<n;i++){if(!a[i]||seen[i])continue;let j=0,t=1,x0=w,x1=0,y0=h,y1=0,sx=0,sy=0;queue[0]=i;seen[i]=1;
  while(j<t){const k=queue[j++],x=k%w,y=k/w|0;sx+=x;sy+=y;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
   for(const q of [x>0?k-1:-1,x<w-1?k+1:-1,y>0?k-w:-1,y<h-1?k+w:-1])if(q>=0&&a[q]&&!seen[q]){queue[t++]=q;seen[q]=1}
  }
  const bw=x1-x0+1,bh=y1-y0+1;if(t>n*.003&&bw>10&&bh>13&&bw/bh>.35&&bw/bh<1.65&&y0<h*.78&&t/(bw*bh)>.28){
   let score=t*Math.exp(-Math.abs(Math.log(bw/bh/.76))*.85)*(1-.28*y0/h);if(y1>=h-3)score*=.30;if(bw>w*.76||bh>h*.94)score*=.25;
   comps.push({x0,x1,y0,y1,bw,bh,area:t,score,cx:sx/t,cy:sy/t})
  }
 }
 comps.sort((a,b)=>b.score-a.score);if(!comps.length)return null;
 const c=comps[0],rows=[];for(let y=c.y0;y<=c.y1;y++){let count=0,lo=w,hi=0;for(let x=c.x0;x<=c.x1;x++){if(a[y*w+x]){count++;lo=Math.min(lo,x);hi=Math.max(hi,x)}}rows.push({y,count,lo,hi})}
 const mid=rows.filter(r=>r.y>c.y0+c.bh*.14&&r.y<c.y0+c.bh*.62),wide=mid.sort((x,y)=>y.count-x.count).slice(0,Math.max(3,Math.round(c.bh*.18)));if(!wide.length)return null;
 let fw=wide.reduce((s,r)=>s+r.hi-r.lo+1,0)/wide.length,fx=wide.reduce((s,r)=>s+(r.lo+r.hi)/2,0)/wide.length;
 if(fw<12)return null;
 // The lower connected neck is intentionally excluded.
 let top=c.y0+Math.max(0,c.bh*.01),fh=Math.min(c.bh,fw*1.43),bottom=top+fh;
 // Find the eyes using dark horizontal features relative to nearby skin.
 function eye(side){let bx=fx+side*fw*.235,by=top+fh*.35,best=-Infinity,out={x:bx,y:by};
  for(let yy=Math.max(2,Math.round(top+fh*.23));yy<Math.min(h-2,top+fh*.47);yy++)for(let xx=Math.max(2,Math.round(bx-fw*.12));xx<Math.min(w-2,bx+fw*.12);xx++){
   let i=yy*w+xx,rad=Math.max(2,Math.round(fw*.058)),s=0,k=0;for(let dy=-rad;dy<=rad;dy+=rad)for(let dx=-rad;dx<=rad;dx+=rad){let q=(yy+dy)*w+xx+dx;if(q>=0&&q<n){s+=Y[q];k++}}
   let contrast=s/k-Y[i],v=contrast-0.40*Math.abs(xx-bx)-.35*Math.abs(yy-by);if(v>best){best=v;out={x:xx,y:yy}}
  }return {...out,score:best}
 }
 let left=eye(-1),right=eye(1);if(Math.abs(left.y-right.y)>fh*.14){const y=(left.y+right.y)/2;left.y=y;right.y=y}
 if(smartDist(left,right)<fw*.23||smartDist(left,right)>fw*.78){left={x:fx-fw*.23,y:top+fh*.38};right={x:fx+fw*.23,y:top+fh*.38}}
 // Search the lower face for red/dark lip contrast; avoid neck/jaw.
 let mouth={x:fx,y:top+fh*.76},best=-Infinity;for(let yy=Math.round(top+fh*.70);yy<Math.min(h-2,top+fh*.87);yy++){let s=0,ct=0;for(let xx=Math.max(1,Math.round(fx-fw*.22));xx<Math.min(w-1,fx+fw*.22);xx++){const i=yy*w+xx,j=i*4;let r=rgba[j],g=rgba[j+1],b=rgba[j+2],rad=Math.max(2,Math.round(fh*.05)),up=Y[Math.max(0,i-rad*w)],down=Y[Math.min(n-1,i+rad*w)];s+=(r-g)*.25+(up+down-2*Y[i])*.52;ct++}if(ct){let v=s/ct- Math.abs(yy-(top+fh*.76))*.85;if(v>best){best=v;mouth.y=yy}}}
 const face={x:fx/w,y:(top+fh*.5)/h,rx:fw*.51/w,ry:fh*.5/h,top:top/h,bottom:bottom/h,left:{x:left.x/w,y:left.y/h},right:{x:right.x/w,y:right.y/h},mouth:{x:mouth.x/w,y:mouth.y/h},width:fw/w,height:fh/h};
 let hair=new Uint8Array(n),hs=[];const xmin=Math.max(0,Math.floor(fx-fw*1.0)),xmax=Math.min(w-1,Math.ceil(fx+fw*1.0)),ymin=Math.max(0,Math.floor(top-fh*.36)),ymax=Math.min(h-1,Math.ceil(bottom+fh*.32));
 // Learn hair tone from the upper and side bands, away from facial skin.
 for(let y=ymin;y<=Math.min(ymax,top+fh*.6);y++)for(let x=xmin;x<=xmax;x++){const i=y*w+x,dx=Math.abs(x-fx)/fw,dy=(y-top)/fh;if((dy<.12&&dx<.58||dx>.51&&dx<.88)&&!a[i]&&Y[i]<160)hs.push(Y[i])}
 hs.sort((a,b)=>a-b);const hairTone=hs[Math.floor(hs.length*.45)]??50,limit=Math.min(174,Math.max(66,hairTone+42));
 let hairCount=0;for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){let dx=(x-fx)/(fw*.54),dy=(y-(top+fh*.5))/(fh*.56),i=y*w+x;
   let outside=dx*dx+dy*dy>1.02||y<top+fh*.10,bodyBlue=rgba[i*4+2]>rgba[i*4]+12;
   if(outside&&!a[i]&&!bodyBlue&&Y[i]<limit&&Math.abs(x-fx)<fw*.98){hair[i]=255;hairCount++}
 }
 return {face,hair:hairCount>n*.002?hair:null,w,h,quality:"approximate"};
}
if(typeof module!=="undefined"&&module.exports)module.exports={smartOfflineDetect};
const SMART_MESH={
 oval:[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109],
 lips:[61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185],
 lipHole:[78,95,88,178,87,14,317,402,318,324,308,415,310,311,312,13,82,81,80,191],
 eyeL:[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246],
 eyeR:[362,382,381,380,374,373,390,249,263,466,388,387,386,385,384,398],
 browL:[70,63,105,66,107,55,65,52,53,46],
 browR:[336,296,334,293,300,276,283,282,295,285],
 irisL:[468,469,470,471,472],irisR:[473,474,475,476,477]
};
function smartEllipse(ctx,p,rx,ry,angle=0){ctx.beginPath();ctx.ellipse(p.x,p.y,Math.max(.2,rx),Math.max(.2,ry),angle,0,Math.PI*2);ctx.fill()}
function smartPoly(ctx,pts){if(pts.length<3||pts.some(p=>!p))return;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill()}
function smartMask(w,h,fn,soft=1){const raw=smartCanvas(w,h),a=raw.getContext("2d");a.fillStyle="white";fn(a);if(!soft)return raw;const out=smartCanvas(w,h),c=out.getContext("2d");c.filter=`blur(${soft}px)`;c.drawImage(raw,0,0);return out}
function smartByteMask(bytes,w,h,soft=1){return smartMask(w,h,c=>{const d=c.createImageData(w,h);for(let i=0;i<bytes.length;i++){let k=i*4;d.data[k]=d.data[k+1]=d.data[k+2]=255;d.data[k+3]=bytes[i]}c.putImageData(d,0,0)},soft)}
function smartMeshMasks(mesh,w,h){
 const p=i=>({x:mesh[i].x*w,y:mesh[i].y*h}),poly=(ctx,ids)=>smartPoly(ctx,ids.map(p));
 const oval=SMART_MESH.oval.map(p), minX=Math.min(...oval.map(q=>q.x)),maxX=Math.max(...oval.map(q=>q.x)), minY=Math.min(...oval.map(q=>q.y)),maxY=Math.max(...oval.map(q=>q.y)),fw=maxX-minX,fh=maxY-minY;
 const eyeL=smartAvg(SMART_MESH.eyeL.map(p)),eyeR=smartAvg(SMART_MESH.eyeR.map(p)),mouth=smartAvg(SMART_MESH.lips.map(p)),center=smartAvg([p(10),p(152),p(234),p(454)]),ang=Math.atan2(eyeR.y-eyeL.y,eyeR.x-eyeL.x);
 const masks={},soft=Math.max(.7,fw*.014),mask=(id,fn,blur=soft)=>masks[id]=smartMask(w,h,fn,blur);
 const skinEx=c=>{c.globalCompositeOperation="destination-out";poly(c,SMART_MESH.lips);poly(c,SMART_MESH.eyeL);poly(c,SMART_MESH.eyeR);poly(c,SMART_MESH.browL);poly(c,SMART_MESH.browR);c.globalCompositeOperation="source-over"};
 mask("skin",c=>{poly(c,SMART_MESH.oval);skinEx(c)},soft*1.6);
 mask("lips",c=>{poly(c,SMART_MESH.lips);c.globalCompositeOperation="destination-out";poly(c,SMART_MESH.lipHole)},soft*.50);
 mask("eyes",c=>{poly(c,SMART_MESH.eyeL);poly(c,SMART_MESH.eyeR)},soft*.5);
 mask("iris",c=>{for(const [eye,ids] of [[eyeL,SMART_MESH.irisL],[eyeR,SMART_MESH.irisR]]){if(mesh.length>=478){const q=p(ids[0]),r=Math.max(1,smartDist(p(ids[1]),p(ids[3]))/2);smartEllipse(c,q,r*.93,r*.93)}else smartEllipse(c,eye,fw*.035,fw*.035)}},soft*.55);
 mask("brows",c=>{poly(c,SMART_MESH.browL);poly(c,SMART_MESH.browR)},soft*.7);
 mask("shadow",c=>{for(const [ids,eye] of [[SMART_MESH.eyeL,eyeL],[SMART_MESH.eyeR,eyeR]]){smartEllipse(c,{x:eye.x,y:eye.y-fh*.04},fw*.135,fh*.061,ang);c.globalCompositeOperation="destination-out";poly(c,ids);c.globalCompositeOperation="source-over"}},soft*1.4);
 mask("under",c=>{for(const eye of [eyeL,eyeR])smartEllipse(c,{x:eye.x,y:eye.y+fh*.075},fw*.133,fh*.048,ang)},soft*2);
 mask("cheeks",c=>{for(const id of [50,280])smartEllipse(c,p(id),fw*.16,fh*.10,ang)},soft*3);
 return {masks,face:{x:center.x/w,y:center.y/h,rx:fw*.5/w,ry:fh*.5/h,left:{x:eyeL.x/w,y:eyeL.y/h},right:{x:eyeR.x/w,y:eyeR.y/h},mouth:{x:mouth.x/w,y:mouth.y/h},width:fw/w,height:fh/h}};
}
function smartApproxMasks(result,w,h){
 const f=result.face,px=q=>({x:q.x*w,y:q.y*h}),cx=f.x*w,cy=f.y*h,fw=f.width*w,fh=f.height*h,L=px(f.left),R=px(f.right),M=px(f.mouth),angle=Math.atan2(R.y-L.y,R.x-L.x),so=Math.max(.8,fw*.026),masks={};
 const mask=(id,fn,blur=so)=>masks[id]=smartMask(w,h,fn,blur);
 mask("skin",c=>{smartEllipse(c,{x:cx,y:cy},fw*.49,fh*.49);c.globalCompositeOperation="destination-out";for(const eye of [L,R]){smartEllipse(c,eye,fw*.138,fh*.065,angle);smartEllipse(c,{x:eye.x,y:eye.y-fh*.095},fw*.135,fh*.031,angle)}smartEllipse(c,M,fw*.25,fh*.074,angle)},so*1.5);
 mask("lips",c=>smartEllipse(c,M,fw*.218,fh*.042,angle),so*.8);
 mask("eyes",c=>{for(const eye of [L,R])smartEllipse(c,eye,fw*.106,fh*.043,angle)},so*.6);
 mask("iris",c=>{for(const eye of [L,R])smartEllipse(c,eye,fw*.030,fw*.030)},so*.5);
 mask("brows",c=>{for(const eye of [L,R])smartEllipse(c,{x:eye.x,y:eye.y-fh*.083},fw*.123,fh*.021,angle)},so*.7);
 mask("shadow",c=>{for(const eye of [L,R])smartEllipse(c,{x:eye.x,y:eye.y-fh*.043},fw*.116,fh*.036,angle)},so*1.3);
 mask("under",c=>{for(const eye of [L,R])smartEllipse(c,{x:eye.x,y:eye.y+fh*.069},fw*.128,fh*.041,angle)},so*1.7);
 mask("cheeks",c=>{for(const s of [-1,1])smartEllipse(c,{x:cx+s*fw*.28,y:(L.y+R.y)/2+fh*.20},fw*.135,fh*.10,angle)},so*2);
 if(result.hair){const m=smartByteMask(result.hair,result.w,result.h,1.4);masks.hair=smartMask(w,h,c=>c.drawImage(m,0,0,w,h),1)}
 return {masks,face:f};
}
function smartSegMasks(bytes,sw,sh,w,h){
 const masks={};for(const [name,id] of [["hair",1],["clothes",4],["background",0],["bodySkin",2],["faceSkin",3]]){const a=new Uint8Array(bytes.length);let n=0;for(let i=0;i<a.length;i++)if(bytes[i]===id){a[i]=255;n++}if(n<a.length*.002)continue;const m=smartByteMask(a,sw,sh,1);masks[name]=smartMask(w,h,c=>c.drawImage(m,0,0,w,h),1.1)}
 return masks;
}
function smartVisible(){return tab==="beauty"&&!smart.manual}
function smartCurrent(id,seq){return smart.id===id&&smart.seq===seq&&layer()?.id===id}
function smartUpdate(){if(smartVisible()||(typeof maskTab==="function"&&maskTab()&&!ms.drag&&!ms.busy))renderTools();render()}
function smartReset(l){smart.seq++;smart.id=l?.id||null;smart.src=l?.src||null;smart.model=null;smart.pending=false;smart.phase="";smart.warning="";smart.preview=null;smart.previewBase=null;smart.show=false;smart.look=null;smart.faceIndex=0}
function smartSelectRegion(region){if(!SMART_EFFECTS[region])return;smartCancelPreview();smart.region=region;smart.effect=SMART_EFFECTS[region][0][0];smart.color=SMART_DEFAULTS[region];smart.strength=region==="background"?45:region==="hair"?65:48;smart.look=null;smart.show=true;renderTools();renderBeautyGuide()}
function smartCancelPreview(){cancelAnimationFrame(smart.frame);smart.frame=0;smart.preview=null;smart.previewBase=null;if(smartVisible())render()}
function smartEnsure(force=false){
 const l=layer();if(l?.type!=="image")return;
 if(smart.id!==l.id||smart.src!==l.src){smartReset(l)}
 if((smart.model||smart.pending||smart.phase)&&!force)return;
 smart.pending=true;smart.phase="Identificando áreas da foto…";smart.warning="";const id=l.id,seq=++smart.seq,src=l.src;
 setTimeout(async()=>{try{
  const im=await loadImg(src);if(!smartCurrent(id,seq))return;
  const sw=Math.min(1,650/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.max(1,Math.round(im.naturalWidth*sw)),h=Math.max(1,Math.round(im.naturalHeight*sw));
  const input=smartCanvas(w,h),ctx=input.getContext("2d",{willReadFrequently:true});ctx.drawImage(im,0,0,w,h);
  const smallScale=Math.min(1,480/Math.max(w,h)),fw=Math.max(1,Math.round(w*smallScale)),fh=Math.max(1,Math.round(h*smallScale)),fallback=smartCanvas(fw,fh),fc=fallback.getContext("2d",{willReadFrequently:true});fc.drawImage(input,0,0,fw,fh);
  const approx=smartOfflineDetect(fc.getImageData(0,0,fw,fh).data,fw,fh);
  if(approx){smart.model={...smartApproxMasks(approx,w,h),w,h,engine:"approximate",faces:[]};smart.phase="Áreas aproximadas identificadas";smartUpdate()}
  else{smart.phase="Buscando rosto com o detector…";smartUpdate()}
  // Offline file retains the built-in fallback, with no external connection.
  if(location.protocol==="file:"||!navigator.onLine){smart.pending=false;smart.warning=approx?"Modo offline: confira as áreas aproximadas.":"Não encontrei um rosto com segurança. Use a marcação manual.";smartUpdate();return}
  if(smartModelFailed&&!force){smart.pending=false;smart.warning=approx?"Detector avançado indisponível; confira a seleção aproximada.":"Não encontrei um rosto com segurança.";smartUpdate();return}
  // Finish both analyses before replacing masks; existing previews stay stable.
  let mesh=null,segs=null,errors=0;
  await Promise.allSettled([
   (async()=>{try{const f=await smartFaceModel();mesh=f.detect(input).faceLandmarks||[]}catch(e){errors++}})(),
   (async()=>{try{const s=await smartSegModel();s.segment(input,r=>{const m=r.categoryMask;if(m)segs={bytes:new Uint8Array(m.getAsUint8Array()),w:m.width,h:m.height}})}catch(e){errors++}})()
  ]);
  if(!smartCurrent(id,seq))return;
  if(mesh?.length){const faces=mesh.slice().sort((a,b)=>Math.abs(b[454].x-b[234].x)-Math.abs(a[454].x-a[234].x));smart.model={...smartMeshMasks(faces[0],w,h),w,h,faces,engine:"precise"}}
  if(segs){if(!smart.model)smart.model={masks:{},w,h,faces:[],engine:"segmentation"};Object.assign(smart.model.masks,smartSegMasks(segs.bytes,segs.w,segs.h,w,h));if(!smart.model.masks.skin&&smart.model.masks.faceSkin)smart.model.masks.skin=smart.model.masks.faceSkin;smart.model.segmented=true}
  smart.pending=false;smartModelFailed=errors===2;smart.phase=smart.model?.engine==="precise"?"Rosto identificado":smart.model?.engine==="segmentation"?"Regiões identificadas":smart.model?"Áreas aproximadas identificadas":"Nenhuma área identificada";
  smart.warning=smart.model?.engine==="approximate"?"A detecção facial é aproximada: confira a seleção antes de aplicar.":!smart.model?"Não encontrei um rosto com segurança. Você ainda pode usar os pincéis.":errors?"Algumas regiões podem não estar disponíveis.":"";
  if(smart.model&&!smart.model.masks[smart.region]){smart.region=SMART_REGIONS.find(r=>smart.model.masks[r[0]])?.[0]||"skin";smart.effect=SMART_EFFECTS[smart.region][0][0];smart.color=SMART_DEFAULTS[smart.region]}
  if(smart.preview)smartBuildPreview();smartUpdate()
 }catch(e){if(smartCurrent(id,seq)){smart.pending=false;smart.phase="Detecção indisponível";smart.warning="Tente outra fotografia ou use os pincéis avançados.";smartUpdate()}}},0)
}
function smartPanel(){
 const l=layer(),photo=l?.type==="image";
 if(!photo)return '<div class="smart-intro"><b>Edite sem precisar desenhar</b><p>Importe uma foto para identificar as áreas e editar com um clique.</p></div>'+btn("import","＋ Importar fotografia","wide")+'<button class="secondary wide" data-smart-manual>Ferramentas manuais</button>';
 smartEnsure();
 const model=smart.model,masks=model?.masks||{},available=Object.keys(masks).length,region=smart.region,effect=smart.effect,has=!!masks[region];
 let html='<div class="smart-quick"><button data-smart-auto-light>Melhorar luz</button><button data-smart-filters>Filtros de um clique</button><button data-pro-open="highlight" class="highlight-shortcut">Reduzir luz estourada</button></div><div class="smart-intro"><div class="smart-status"><i class="'+(smart.pending?'working':available?'found':'')+'"></i><b>'+esc(smart.phase||"Preparando fotografia")+'</b></div><p>'+(smart.pending?"A análise local está em andamento.":available?"Escolha uma área e veja a edição na foto.":"A detecção não encontrou áreas com confiança.")+'</p>'+(model?.engine==="approximate"?'<small>Seleção aproximada • confira o contorno</small>':model?.engine==="precise"?'<small>Detecção facial por pontos</small>':'')+'</div>';
 if(smart.warning)html+='<p class="smart-warning">'+esc(smart.warning)+'</p>';
 if(model?.faces?.length>1)html+='<label class="smart-label">Rosto a editar</label><select id="smartFace">'+model.faces.map((_,i)=>'<option value="'+i+'" '+(i===smart.faceIndex?'selected':'')+'>Rosto '+(i+1)+'</option>').join("")+'</select>';
 html+='<div class="smart-section-title"><b>1. Escolha a área</b><button data-smart-detect '+(smart.pending?'disabled':'')+'>Identificar de novo</button></div><div class="smart-region-grid">'+SMART_REGIONS.map(([id,name,desc])=>'<button class="smart-region '+(id===region?'active':'')+'" data-smart-region="'+id+'" '+(!masks[id]?'disabled':'')+'><b>'+esc(name)+'</b><small>'+esc(desc)+'</small></button>').join("")+'</div>';
 if(has){
  html+='<div class="smart-section-title"><b>2. Escolha o efeito</b><button data-smart-show>'+ (smart.show?"Ocultar área":"Ver área")+'</button></div><div class="smart-effects">'+SMART_EFFECTS[region].map(([id,name])=>'<button data-smart-effect="'+id+'" class="'+(id===effect?'active':'')+'">'+esc(name)+'</button>').join("")+'</div>';
  if(["lipstick","lipgloss","lipliner","iris","blush","highlighter","bronzer","contour","brow","eyeshadow","eyeliner","foundation","concealer","hairColor","hairTint","highlights","lowLights"].includes(effect)){
   const pal=region==="hair"||region==="clothes"||region==="background"?HAIR_COLORS:region==="eyes"?EYE_COLORS:region==="skin"||region==="under"?SKIN_COLORS:MAKEUP_COLORS;
   html+='<div class="smart-section-title"><b>Cor</b><input id="smartColor" type="color" value="'+smart.color+'" aria-label="Cor personalizada"></div><div class="smart-colors">'+pal.map(([name,c])=>'<button title="'+esc(name)+'" aria-label="'+esc(name)+'" data-smart-color="'+c+'" style="--swatch:'+c+'" class="'+(c===smart.color?'active':'')+'"></button>').join("")+'</div>';
  }
  html+='<label class="smart-slider"><span>Intensidade <output id="smartStrengthValue">'+smart.strength+'%</output></span><input type="range" min="0" max="100" value="'+smart.strength+'" id="smartStrength" aria-label="Intensidade automática"></label><div class="smart-actions"><button data-smart-preview class="secondary">'+(smart.preview?"Atualizar prévia":"Experimentar")+'</button><button data-smart-apply class="primary">Aplicar</button></div>';
  if(smart.preview)html+='<button data-smart-cancel class="secondary wide">Cancelar prévia</button>';
 }
 if(masks.lips&&masks.cheeks&&masks.shadow){html+='<div class="smart-section-title"><b>Maquiagem completa</b></div><div class="smart-looks">'+READY_MAKEUP.map(([name,desc,lip,blush,shadow],i)=>'<button data-smart-look="'+i+'" class="'+(smart.look===i?'active':'')+'"><span><i style="background:'+lip+'"></i><i style="background:'+blush+'"></i><i style="background:'+shadow+'"></i></span><b>'+esc(name)+'</b></button>').join("")+'</div>'}
 html+='<div class="smart-bottom"><button data-smart-auto-light class="secondary wide">Melhorar iluminação da foto</button>'+btn("beauty-undo","↶ Desfazer alteração","wide")+btn("beauty-reset","Restaurar antes da beleza","wide")+'<button data-smart-manual class="secondary wide">Pincéis e ajustes avançados</button></div><small class="smart-privacy">Processamento local. Nenhuma fotografia é enviada para análise.</small>';
 return html;
}
function smartMaskFor(effect,region,masks){return masks[effect==="iris"&&masks.iris?"iris":region]}
function smartApplyEffect(surface,mask,effect,color,intensity){
 if(!mask||intensity<=0)return;
 const w=surface.width,h=surface.height,c=surface.getContext("2d",{willReadFrequently:true}),tmp=smartCanvas(w,h),tc=tmp.getContext("2d",{willReadFrequently:true});tc.drawImage(mask,0,0,w,h);
 const alpha=tc.getImageData(0,0,w,h).data,im=c.getImageData(0,0,w,h),d=im.data,col=rgbFromHex(color),blurred=["smooth","even","foundation","concealer","hairSmooth","detail","blur"].includes(effect);
 let blur=null;if(blurred){tc.clearRect(0,0,w,h);tc.filter=`blur(${effect==="blur"?Math.max(5,Math.min(32,w*.016)):Math.max(1.2,Math.min(8,w*.0038))}px)`;tc.drawImage(surface,0,0);tc.filter="none";blur=tc.getImageData(0,0,w,h).data}
 for(let i=0;i<d.length;i+=4){
  const a=alpha[i+3]/255*intensity;if(a<.004||d[i+3]===0)continue;
  const r=d[i],g=d[i+1],b=d[i+2],lum=.299*r+.587*g+.114*b,orig=[r,g,b];let dest=orig.slice(),k=a;
  switch(effect){
  case "smooth":case "hairSmooth":dest=orig.map((v,j)=>v+(blur[i+j]-v)*Math.max(.15,1-Math.abs(blur[i+j]-v)/70));k*=.86;break;
  case "even":dest=orig.map((v,j)=>v*.48+blur[i+j]*.52);k*=.8;break;
  case "brighten":case "undereye":dest=orig.map(v=>v+(255-v)*(effect==="undereye"?.23:.27));break;
  case "matte":dest=orig.map(v=>v-Math.max(0,lum-137)*.36);break;
  case "foundation":case "concealer":dest=orig.map((v,j)=>v*.59+col[j]*(.54+lum/255*.60)*.30+blur[i+j]*.11);if(effect==="concealer")dest=dest.map(v=>v+(255-v)*.12);k*=.74;break;
  case "detail":dest=orig.map((v,j)=>v+(v-blur[i+j])*.95);break;
  case "blur":dest=orig.map((v,j)=>blur[i+j]);break;
  case "darken":dest=orig.map(v=>v*.48);break;
  case "hairDesaturate":dest=[lum,lum,lum];break;
  case "hairSaturation":dest=orig.map(v=>lum+(v-lum)*1.65);break;
  case "hairShine":dest=orig.map(v=>v+(255-v)*(.10+.18*lum/255));break;
  case "hairColor":case "hairTint":case "highlights":case "lowLights":{let shade=.39+lum/255*.98;dest=col.map((v,j)=>v*shade+(orig[j]-lum)*.23);if(effect==="highlights")dest=dest.map((v,j)=>Math.max(v,orig[j]+(255-orig[j])*.19));if(effect==="lowLights")dest=dest.map((v,j)=>Math.min(v,orig[j]*.74));k*=effect==="hairTint"?.42:.84;break}
  case "highlighter":dest=orig.map((v,j)=>v+(col[j]-v)*.29+(255-v)*.14);k*=.76;break;
  case "lipgloss":dest=col.map((v,j)=>orig[j]*.38+v*(.57+lum/255*.53)*.62+(255-orig[j])*.10);k*=.92;break;
  case "contour":case "bronzer":dest=col.map((v,j)=>orig[j]*.51+v*(.45+lum/255*.86)*.49);k*=.72;break;
  case "brow":case "eyeliner":case "lipliner":dest=col.map((v,j)=>v*.82+orig[j]*.18);k*=.66;break;
  default:dest=col.map((v,j)=>v*(.53+lum/255*.83)+(orig[j]-lum)*.17);k*=effect==="blush"||effect==="eyeshadow"?.55:.84;
  }
  for(let j=0;j<3;j++)d[i+j]=orig[j]+(dest[j]-orig[j])*k;
 }
 c.putImageData(im,0,0)
}
function smartSurface(l,preview){
 const im=getImg(l.src);if(!im||!smart.model)return null;
 const mw=im.naturalWidth||im.width,mh=im.naturalHeight||im.height,scale=Math.min(1,(preview?1500:6000)/Math.max(mw,mh),Math.sqrt((preview?2300000:24000000)/(mw*mh))),surface=smartCanvas(Math.max(1,Math.round(mw*scale)),Math.max(1,Math.round(mh*scale)));
 surface.getContext("2d",{willReadFrequently:true}).drawImage(im,0,0,surface.width,surface.height);
 const masks=smart.model.masks,str=smart.strength/100;
 if(smart.look!==null){const look=READY_MAKEUP[smart.look];if(!look)return null;const [,desc,lip,blush,shadow,glow,level]=look,amount=str*level;
  smartApplyEffect(surface,masks.skin,"smooth",glow,amount*.40);smartApplyEffect(surface,masks.lips,"lipstick",lip,amount);smartApplyEffect(surface,masks.cheeks,"blush",blush,amount);smartApplyEffect(surface,masks.shadow,"eyeshadow",shadow,amount*.88);smartApplyEffect(surface,masks.under,"undereye",glow,amount*.35);
 }else{const mask=smartMaskFor(smart.effect,smart.region,masks);if(!mask)return null;smartApplyEffect(surface,mask,smart.effect,smart.color,str)}
 return surface
}
function smartBuildPreview(){const l=layer();if(!smartVisible()||l?.id!==smart.id||l.src!==smart.src||!smart.model)return;const surface=smartSurface(l,true);if(surface){smart.preview=surface;smart.previewBase=l.src;smart.show=false;leaveOriginal();render()}}
function smartSchedulePreview(){smart.show=false;cancelAnimationFrame(smart.frame);smart.frame=requestAnimationFrame(()=>{smart.frame=0;smartBuildPreview()})}
function smartPreviewFor(l){return smartVisible()&&smart.preview&&smart.id===l.id&&smart.previewBase===l.src?smart.preview:null}
async function smartApply(){
 const l=layer();if(beautyBusy||!l||l.src!==smart.src||!smart.model)return;if(smart.strength<=0){notify("Aumente a intensidade para aplicar.");return}
 leaveOriginal();smart.show=false;const surface=smartSurface(l,false);if(!surface)return;beautyBusy=true;
 try{const old=l.src,src=surface.toDataURL("image/png");await loadImg(src);if(!doc.layers.includes(l)||l.src!==old)return;if(!l.originalSrc)l.originalSrc=l.src;if(!l.beautyOriginalSrc)l.beautyOriginalSrc=l.src;l.src=src;smart.src=src;smart.preview=null;smart.previewBase=null;smart.look=null;commit();notify("Edição aplicada à área selecionada.");renderTools()}catch(e){notify("Não foi possível aplicar a edição.")}finally{beautyBusy=false}
}
async function smartAutoLight(){const l=layer();if(l?.type!=="image"||beautyBusy)return;smartCancelPreview();leaveOriginal();const d=beginBeautyDraft(l);if(!d)return;const im=d.c.getImageData(0,0,d.surface.width,d.surface.height),data=im.data;
 // Shadow lift protects highlights instead of blowing out the window/background.
 for(let i=0;i<data.length;i+=4){if(!data[i+3])continue;const y=(data[i]*.299+data[i+1]*.587+data[i+2]*.114)/255,lift=255*.22*Math.sin(Math.PI*y)*Math.pow(1-y,1.05);for(let j=0;j<3;j++)data[i+j]=smartClamp(data[i+j]+lift,0,255)}
 d.c.putImageData(im,0,0);d.changed=true;beautyDraft=d;await finishBeauty();if(layer()?.id===l.id){smart.src=l.src;renderTools()}
}
function smartOverlay(){
 const o=$("smartOverlay"),l=layer();if(!o)return;if(!smartVisible()||!smart.show||original||l?.id!==smart.id||!smart.model?.masks[smart.region]){o.hidden=true;return}
 o.hidden=false;const w=Math.max(1,Math.round(doc.w*Math.min(1,950/doc.w))),h=Math.max(1,Math.round(doc.h*w/doc.w));if(o.width!==w||o.height!==h){o.width=w;o.height=h}const c=o.getContext("2d");c.clearRect(0,0,w,h);c.save();c.scale(w/doc.w,h/doc.h);c.translate(l.x,l.y);c.rotate(l.rotation*Math.PI/180);c.scale(l.flipX?-1:1,l.flipY?-1:1);
 const mask=smartMaskFor(smart.effect,smart.region,smart.model.masks);if(mask){const recolor=smartCanvas(mask.width,mask.height),r=recolor.getContext("2d");r.drawImage(mask,0,0);r.globalCompositeOperation="source-in";r.fillStyle="rgba(181,150,255,.55)";r.fillRect(0,0,mask.width,mask.height);drawPhoto(c,recolor,-l.w/2,-l.h/2,l.w,l.h,l.fit);}
 c.restore()
}
function smartChooseAt(e){
 const l=layer(),m=smart.model;if(!l||!m||l.id!==smart.id)return;const p=sourcePoint(l,pos(e),m.w,m.h);if(!p)return;
 for(const region of ["lips","eyes","brows","shadow","under","cheeks","skin","hair","clothes","background"]){const mask=m.masks[region];if(mask&&mask.getContext("2d").getImageData(Math.floor(p.x),Math.floor(p.y),1,1).data[3]>90){smartSelectRegion(region);return}}
 notify("Escolha uma das áreas identificadas no painel.")
}
function smartClick(e){
 const b=e.target.closest("[data-smart-manual],[data-smart-auto],[data-smart-detect],[data-smart-region],[data-smart-effect],[data-smart-color],[data-smart-show],[data-smart-preview],[data-smart-cancel],[data-smart-apply],[data-smart-look],[data-smart-auto-light],[data-smart-filters]");if(!b)return;
 if(b.hasAttribute("data-smart-manual")){smartCancelPreview();smart.manual=true;mode=beautyState.section==="looks"?"beauty-guide":"beauty";renderTools();renderBeautyGuide();return}
 if(b.hasAttribute("data-smart-auto")){smart.manual=false;mode="smart";renderTools();renderBeautyGuide();return}
 if(!smartVisible()||beautyBusy)return;
 if(b.hasAttribute("data-smart-filters")){document.querySelector('[data-tab="filters"]').click();return}
 if(b.hasAttribute("data-smart-detect")){smartCancelPreview();smartEnsure(true);renderTools();return}
 if(b.dataset.smartRegion){smartSelectRegion(b.dataset.smartRegion);return}
 if(b.hasAttribute("data-smart-show")){smart.show=!smart.show;renderTools();renderBeautyGuide();return}
 if(b.dataset.smartEffect){smart.effect=b.dataset.smartEffect;smart.look=null;smartBuildPreview();renderTools();return}
 if(b.dataset.smartColor){smart.color=b.dataset.smartColor;smart.look=null;smartBuildPreview();renderTools();return}
 if(b.dataset.smartLook!==undefined){smart.look=+b.dataset.smartLook;smart.strength=85;smartBuildPreview();renderTools();return}
 if(b.hasAttribute("data-smart-preview")){smartBuildPreview();renderTools();return}
 if(b.hasAttribute("data-smart-cancel")){smartCancelPreview();smart.look=null;renderTools();return}
 if(b.hasAttribute("data-smart-apply")){smartApply();return}
 if(b.hasAttribute("data-smart-auto-light"))smartAutoLight();
}
function smartInput(e){
 if(!smartVisible())return;
 if(e.target.id==="smartStrength"){smart.strength=+e.target.value;const o=$("smartStrengthValue");if(o)o.textContent=smart.strength+"%";smartSchedulePreview()}
 if(e.target.id==="smartColor"){smart.color=e.target.value;smart.look=null;smartSchedulePreview()}
}
function smartChange(e){if(e.target.id==="smartFace"&&smart.model?.faces?.length){smartCancelPreview();smart.faceIndex=+e.target.value;const m=smart.model,seg=Object.fromEntries(["hair","clothes","background"].filter(k=>m.masks[k]).map(k=>[k,m.masks[k]]));Object.assign(m,smartMeshMasks(m.faces[smart.faceIndex],m.w,m.h));Object.assign(m.masks,seg);smart.show=true;renderTools();renderBeautyGuide()}}
