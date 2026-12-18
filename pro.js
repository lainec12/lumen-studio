"use strict";
/* Lúmen Revelação — non-destructive photo development and a live RGB histogram.
   All operations use the local browser canvas. */
const PRO_KEYS={
 exposure:[-3,3,.05,0,"Exposição"," EV"],contrast:[-100,100,1,0,"Contraste",""],highlights:[-100,100,1,0,"Realces (luz estourada)",""],shadows:[-100,100,1,0,"Sombras",""],whites:[-100,100,1,0,"Brancos",""],blacks:[-100,100,1,0,"Pretos",""],gamma:[-100,100,1,0,"Tons médios",""],
 temperature:[-100,100,1,0,"Temperatura",""],tint:[-100,100,1,0,"Matiz verde/magenta",""],saturation:[-100,100,1,0,"Saturação",""],vibrance:[-100,100,1,0,"Vivacidade",""],
 clarity:[-100,100,1,0,"Claridade",""],texture:[-100,100,1,0,"Textura",""],dehaze:[-100,100,1,0,"Desembaçar",""],sharpen:[0,100,1,0,"Nitidez",""],denoise:[0,100,1,0,"Redução de ruído",""],
 curveBlack:[-100,100,1,0,"Sombras da curva",""],curveMid:[-100,100,1,0,"Meios-tons da curva",""],curveWhite:[-100,100,1,0,"Altas luzes da curva",""],vignette:[-100,100,1,0,"Vinheta",""],grain:[0,100,1,0,"Granulação",""]
};
const PRO_COLORS=[["red","Vermelho","#d84e5e",0],["orange","Laranja / pele","#e29c56",30],["yellow","Amarelo","#e3ca63",60],["green","Verde","#5faa69",120],["aqua","Ciano","#42b9bd",180],["blue","Azul","#598bd6",240],["purple","Roxo","#956cd6",285],["pink","Magenta","#d86cae",330]];
const PRO_PRESETS=[
 ["highlight","Reduzir luz estourada","Suaviza brancos e altas luzes",{highlights:-78,whites:-32,shadows:12}],
 ["backlight","Corrigir contraluz","Levanta a pessoa, contém a janela",{highlights:-72,whites:-24,shadows:62,exposure:.15,vibrance:7}],
 ["portrait","Retrato natural","Contraste suave, pele e luz equilibradas",{highlights:-23,shadows:24,contrast:-8,texture:-14,vibrance:10}],
 ["detail","Detalhes profissionais","Textura e contraste moderados",{clarity:22,texture:18,sharpen:32,highlights:-15,shadows:13}],
 ["interior","Interior com pouca luz","Abre sombras e controla ruído",{exposure:.45,shadows:46,highlights:-38,denoise:30}],
 ["outdoor","Luz do dia","Corrige contraste e realces",{highlights:-40,whites:-12,shadows:18,vibrance:14,dehaze:8}],
 ["matte","Acabamento editorial","Contraste suave e preto levantado",{curveBlack:25,curveMid:5,curveWhite:-12,saturation:-12,temperature:8}],
 ["neutral","Cor neutra","Equilíbrio de tons e detalhes",{highlights:-17,shadows:12,vibrance:6,sharpen:12}]
];
let proTab="light",proHue="orange",proClipping=false,proFrame=0;
const proCache=[];
function proClamp(n,a,b){return Math.max(a,Math.min(b,n))}
function proDefaults(){let x={};for(let k in PRO_KEYS)x[k]=0;x.hsl={};return x}
function proSettings(l){const p=proDefaults();if(l?.pro&&typeof l.pro==="object"){for(const k in PRO_KEYS){const v=+l.pro[k];if(Number.isFinite(v))p[k]=proClamp(v,PRO_KEYS[k][0],PRO_KEYS[k][1])}for(const [id] of PRO_COLORS){const q=l.pro.hsl?.[id];if(q)p.hsl[id]={h:proClamp(+q.h||0,-100,100),s:proClamp(+q.s||0,-100,100),l:proClamp(+q.l||0,-100,100)}}}return p}
function proActive(p){return Object.keys(PRO_KEYS).some(k=>p[k]!==0)||Object.values(p.hsl).some(x=>x.h||x.s||x.l)}
function proTone(y,p){
 // A continuous, weighted response: realces act only near highlights and
 // shadows act only on darker midtones, preserving detail already captured.
 let x=y*Math.pow(2,p.exposure*.44);
 x=proClamp(x,0,1.27);let v=proClamp(x,0,1);
 v+=(p.highlights/100)*.28*Math.pow(v,3.3);
 v+=(p.whites/100)*.22*Math.pow(proClamp((v-.56)/.44,0,1),2);
 v+=(p.shadows/100)*.36*Math.sin(Math.PI*proClamp(v,0,1))*Math.pow(1-proClamp(v,0,1),1.8);
 v+=(p.blacks/100)*.17*Math.pow(1-proClamp(v,0,1),3.2);
 v=.5+(v-.5)*(1+p.contrast/100*.60);
 v=Math.pow(proClamp(v,0,1),Math.exp(-p.gamma/100*.50));
 v+=p.curveBlack/100*.18*Math.max(0,1-v*2.1);
 v+=p.curveMid/100*.22*Math.sin(Math.PI*proClamp(v,0,1));
 v+=p.curveWhite/100*.19*Math.pow(proClamp(v,0,1),2.2);
 v=(v-.5)*(1+p.dehaze/100*.27)+.5;
 return proClamp(v,0,1)
}
function proRGBtoHSL(r,g,b){const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;if(d<.000001)return [0,0,l];let h;if(max===r)h=((g-b)/d+6)%6;else if(max===g)h=(b-r)/d+2;else h=(r-g)/d+4;return [h*60,d/(1-Math.abs(2*l-1)),l]}
function proHSLtoRGB(h,s,l){h=((h%360)+360)%360;const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs(h/60%2-1)),m=l-c/2;let v=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return v.map(q=>q+m)}
function proProcess(data,w,h,p,blur=null){
 const hslActive=Object.values(p.hsl).some(x=>x.h||x.s||x.l),lut=new Float32Array(2049);
 for(let i=0;i<lut.length;i++)lut[i]=proTone(i/2048,p);
 const mx=(w-1)/2,my=(h-1)/2,grain=p.grain/100;let seed=93471;
 for(let i=0;i<data.length;i+=4){if(!data[i+3])continue;
  let r=data[i]/255,g=data[i+1]/255,b=data[i+2]/255,lum=.2126*r+.7152*g+.0722*b,y=lut[Math.min(2048,Math.round(lum*2048))],gain=lum>.025?y/lum:1;
  // Scale chroma gently, rather than clipping individual channels.
  let chroma=proClamp(Math.sqrt(Math.max(.2,gain)),.65,1.45);r=y+(r-lum)*chroma;g=y+(g-lum)*chroma;b=y+(b-lum)*chroma;
  const warm=p.temperature/100*.12,tint=p.tint/100*.075,wb=.36+.64*Math.sin(Math.PI*y);
  r+=warm*wb+tint*.56*wb;b-=warm*.91*wb-tint*.5*wb;g-=tint*.72*wb;
  let gray=.2126*r+.7152*g+.0722*b,existing=Math.max(r,g,b)-Math.min(r,g,b),sat=1+p.saturation/100+(p.vibrance/100)*Math.max(0,1-existing)*.72;
  r=gray+(r-gray)*sat;g=gray+(g-gray)*sat;b=gray+(b-gray)*sat;
  if(hslActive){let [hue,s,l]=proRGBtoHSL(proClamp(r,0,1),proClamp(g,0,1),proClamp(b,0,1)),dh=0,ds=0,dl=0;for(const [id,, ,center] of PRO_COLORS){const adj=p.hsl[id];if(!adj)continue;const dist=Math.min(Math.abs(hue-center),360-Math.abs(hue-center)),a=Math.max(0,1-dist/42)*Math.min(1,s*4);dh+=adj.h*.55*a;ds+=adj.s/100*a;dl+=adj.l/100*.29*a}if(dh||ds||dl)[r,g,b]=proHSLtoRGB(hue+dh,proClamp(s*(1+ds),0,1),proClamp(l+dl,0,1))}
  if(blur){let delta=((data[i]-blur[i])*.2126+(data[i+1]-blur[i+1])*.7152+(data[i+2]-blur[i+2])*.0722)/255,amount=p.clarity/100*.55+p.texture/100*.48+p.sharpen/100*.75-p.denoise/100*.85;let detail=delta*amount;if(Math.abs(delta)<.02&&p.denoise>0)detail-=delta*p.denoise/100*.55;r+=detail;g+=detail;b+=detail}
  if(p.vignette){const x=(i/4)%w,yy=(i/4/w)|0,d=Math.hypot((x-mx)/Math.max(1,mx),(yy-my)/Math.max(1,my)),fade=proClamp((d-.32)/1.1,0,1),v=fade*fade*p.vignette/100*.30;r+=v;g+=v;b+=v}
  if(grain){seed=(1664525*seed+1013904223)>>>0;const v=((seed>>>24)/255-.5)*grain*.16;r+=v;g+=v;b+=v}
  data[i]=proClamp(r,0,1)*255;data[i+1]=proClamp(g,0,1)*255;data[i+2]=proClamp(b,0,1)*255;
 }
 return data
}
if(typeof module!=="undefined"&&module.exports)module.exports={proTone,proProcess,proSettings,proDefaults,PRO_PRESETS};
function proSurface(im,l,limit=1800){
 const p=proSettings(l);if(!proActive(p))return im;
 const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;
 const scale=Math.min(1,limit/Math.max(iw,ih),Math.sqrt(30000000/(iw*ih))),w=Math.max(1,Math.round(iw*scale)),h=Math.max(1,Math.round(ih*scale)),key=JSON.stringify([w,h,p]);
 const cached=proCache.find(o=>o.im===im&&o.key===key);if(cached)return cached.cv;
 const cv=document.createElement("canvas");cv.width=w;cv.height=h;const c=cv.getContext("2d",{willReadFrequently:true});c.drawImage(im,0,0,w,h);const image=c.getImageData(0,0,w,h);
 let blurred=null;if(p.clarity||p.texture||p.sharpen||p.denoise){const b=document.createElement("canvas");b.width=w;b.height=h;const bc=b.getContext("2d",{willReadFrequently:true});bc.filter=`blur(${Math.min(5,Math.max(1,w/1000))}px)`;bc.drawImage(cv,0,0);blurred=bc.getImageData(0,0,w,h).data}
 proProcess(image.data,w,h,p,blurred);c.putImageData(image,0,0);proCache.unshift({im,key,cv});if(proCache.length>4)proCache.pop();return cv
}
function proLabel(k,p){const [min,max,step,zero,label,suffix]=PRO_KEYS[k],val=p[k],v=k==="exposure"?Number(val).toFixed(2):Math.round(val);return `<label class="pro-slider"><span>${label}<output data-pro-value="${k}">${v>0?"+":""}${v}${suffix}</output></span><input type="range" data-pro="${k}" min="${min}" max="${max}" step="${step}" value="${val}" aria-label="${label}"><button data-pro-zero="${k}" aria-label="Restaurar ${label}" title="Restaurar">↺</button></label>`}
function proPanel(){
 const l=layer();if(l?.type!=="image")return needPhoto();const p=proSettings(l);
 let html=`<div class="pro-hist"><div class="pro-head"><b>Histograma RGB da foto</b><button data-pro-clip class="${proClipping?"active":""}" aria-pressed="${proClipping}">Cortes</button></div><canvas id="proHistogram" width="240" height="99"></canvas><div class="pro-histlabels"><span>Sombras</span><span>Realces</span></div><div id="proClipStats" class="pro-stats"></div></div><div class="pro-presets"><button data-pro-preset="highlight">Reduzir luz estourada</button><button data-pro-preset="backlight">Corrigir contraluz</button></div><div class="pro-tabs">${[["light","Luz"],["color","Cor"],["curve","Curva"],["detail","Detalhe"]].map(([k,n])=>`<button data-pro-tab="${k}" class="${proTab===k?"active":""}">${n}</button>`).join("")}</div>`;
 if(proTab==="light"){html+=`<p class="pro-note">Reduza realces e brancos para controlar o brilho. Detalhes totalmente perdidos pela câmera não podem ser reconstruídos.</p>`+["exposure","contrast","highlights","shadows","whites","blacks","gamma"].map(k=>proLabel(k,p)).join("")}
 else if(proTab==="color"){
  html+=["temperature","tint","vibrance","saturation"].map(k=>proLabel(k,p)).join("")+`<div class="pro-head"><b>Misturador HSL</b><small>Cor seletiva</small></div><div class="pro-colors">${PRO_COLORS.map(([k,n,c])=>`<button data-pro-hue="${k}" class="${k===proHue?"active":""}" aria-label="${n}" title="${n}" style="--c:${c}"></button>`).join("")}</div><p class="pro-note">${PRO_COLORS.find(x=>x[0]===proHue)[1]}</p>`+[[ "h","Matiz"],["s","Saturação da cor"],["l","Luminosidade da cor"]].map(([k,n])=>`<label class="pro-slider"><span>${n}<output data-pro-hsl-value="${k}">${p.hsl[proHue]?.[k]||0}</output></span><input type="range" min="-100" max="100" step="1" value="${p.hsl[proHue]?.[k]||0}" data-pro-hsl="${k}" aria-label="${n}"><button data-pro-zero-hsl="${k}" aria-label="Restaurar ${n}">↺</button></label>`).join("")
 }else if(proTab==="curve"){html+=`<canvas id="proCurve" class="pro-curve" width="240" height="162"></canvas>`+["curveBlack","curveMid","curveWhite"].map(k=>proLabel(k,p)).join("")}
 else html+=["clarity","texture","dehaze","sharpen","denoise","vignette","grain"].map(k=>proLabel(k,p)).join("");
 html+=`<div class="pro-head"><b>Revelação pronta</b></div><div class="pro-other">${PRO_PRESETS.slice(2).map(([id,name,desc])=>`<button data-pro-preset="${id}"><b>${name}</b><small>${desc}</small></button>`).join("")}</div><button data-pro-reset class="secondary wide">Restaurar revelação</button><p class="pro-note">A revelação é não destrutiva: os parâmetros são guardados no projeto e podem ser reajustados.</p>`;
 return html
}
function proHistogram(){
 const graph=$("proHistogram");if(!graph||tab!=="pro")return;const l=layer(),raw=l?.type==="image"?getImg(original&&l.originalSrc?l.originalSrc:l.src):null;if(!raw)return;const im=original?raw:plusSurface(proSurface(raw,l,240),l,240),sm=document.createElement("canvas");sm.width=240;sm.height=Math.max(1,Math.round(240*(im.naturalHeight||im.height)/(im.naturalWidth||im.width)));const s=sm.getContext("2d",{willReadFrequently:true});paintLook(s,im,sm.width,sm.height,original?defAdj():l.adj,original?{}:l.lookEffects,"stretch");const d=s.getImageData(0,0,sm.width,sm.height).data,bins=[new Uint32Array(128),new Uint32Array(128),new Uint32Array(128),new Uint32Array(128)];let dark=0,white=0,total=0;
 for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;total++;const r=d[i],g=d[i+1],b=d[i+2],lum=r*.2126+g*.7152+b*.0722;bins[0][r>>1]++;bins[1][g>>1]++;bins[2][b>>1]++;bins[3][Math.min(127,lum>>1)]++;if(Math.min(r,g,b)<4)dark++;if(Math.max(r,g,b)>251)white++}
 const c=graph.getContext("2d"),w=graph.width,h=graph.height;c.clearRect(0,0,w,h);let max=Math.max(1,...bins.flatMap(x=>Array.from(x)));c.strokeStyle="#8883";for(let j=1;j<4;j++){c.beginPath();c.moveTo(w*j/4,0);c.lineTo(w*j/4,h);c.stroke()}
 for(let k=0;k<4;k++){c.fillStyle=["#f66a6880","#5bcf8580","#73aaff80","#d9def050"][k];c.beginPath();c.moveTo(0,h);for(let i=0;i<128;i++)c.lineTo(i*w/127,h-Math.sqrt(bins[k][i]/max)*(h-5));c.lineTo(w,h);c.closePath();c.fill()}
 const stats=$("proClipStats");if(stats)stats.textContent=`Pretos em corte: ${total?(dark/total*100).toFixed(1):0}% · altas luzes: ${total?(white/total*100).toFixed(1):0}%`;
 const curve=$("proCurve");if(curve){const p=proSettings(layer()),cx=curve.getContext("2d"),cw=curve.width,ch=curve.height;cx.clearRect(0,0,cw,ch);cx.strokeStyle="#7774";for(let j=0;j<=4;j++){cx.beginPath();cx.moveTo(j*cw/4,0);cx.lineTo(j*cw/4,ch);cx.moveTo(0,j*ch/4);cx.lineTo(cw,j*ch/4);cx.stroke()}cx.strokeStyle="#8888";cx.beginPath();cx.moveTo(0,ch);cx.lineTo(cw,0);cx.stroke();cx.strokeStyle="#b39aff";cx.lineWidth=2.3;cx.beginPath();for(let x=0;x<=cw;x++){const y=ch*(1-proTone(x/cw,p));x?cx.lineTo(x,y):cx.moveTo(x,y)}cx.stroke()}
}
function proOverlay(){const o=$("proClipOverlay");if(!o)return;if(!proClipping||tab!=="pro"||original||!layer()){o.hidden=true;return}o.hidden=false;const w=Math.min(850,canvas.width),h=Math.max(1,Math.round(w*canvas.height/canvas.width));o.width=w;o.height=h;const c=o.getContext("2d",{willReadFrequently:true}),l=layer(),raw=getImg(l.src);c.clearRect(0,0,w,h);if(!raw||!l.visible){o.hidden=true;return}const im=plusSurface(proSurface(raw,l,850),l,850),tmp=document.createElement("canvas"),iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;tmp.width=Math.max(1,Math.min(850,iw));tmp.height=Math.max(1,Math.round(ih*tmp.width/iw));paintLook(tmp.getContext("2d"),im,tmp.width,tmp.height,l.adj,l.lookEffects,"stretch");c.save();c.scale(w/doc.w,h/doc.h);c.translate(l.x,l.y);c.rotate(l.rotation*Math.PI/180);c.scale(l.flipX?-1:1,l.flipY?-1:1);drawPhoto(c,tmp,-l.w/2,-l.h/2,l.w,l.h,l.fit);c.restore();const d=c.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){let r=d.data[i],g=d.data[i+1],b=d.data[i+2],a=d.data[i+3];if(!a){continue}if(Math.max(r,g,b)>251){d.data[i]=255;d.data[i+1]=42;d.data[i+2]=56;d.data[i+3]=118}else if(Math.min(r,g,b)<4){d.data[i]=32;d.data[i+1]=104;d.data[i+2]=255;d.data[i+3]=115}else d.data[i+3]=0}c.putImageData(d,0,0)}
function proRefresh(){cancelAnimationFrame(proFrame);proFrame=requestAnimationFrame(()=>{proFrame=0;render();proHistogram()})}
function proPreset(id){const l=selectPhotoForEdit();if(!l)return notify("Importe uma fotografia.");const pr=PRO_PRESETS.find(p=>p[0]===id);if(!pr)return;leaveOriginal();l.pro={...proSettings(l),...pr[3]};commit();renderTools();notify(pr[1]+" aplicado.")}
function proClick(e){const b=e.target.closest("[data-pro-preset],[data-pro-tab],[data-pro-hue],[data-pro-zero],[data-pro-zero-hsl],[data-pro-reset],[data-pro-clip],[data-pro-open]");if(!b)return;
 if(b.hasAttribute("data-pro-open")){document.querySelector('[data-tab="pro"]').click();if(b.dataset.proOpen)proPreset(b.dataset.proOpen);return}
 if(tab!=="pro"||!layer())return;const l=layer();
 if(b.dataset.proPreset){proPreset(b.dataset.proPreset);return}
 if(b.dataset.proTab){proTab=b.dataset.proTab;renderTools();return}
 if(b.dataset.proHue){proHue=b.dataset.proHue;renderTools();return}
 if(b.hasAttribute("data-pro-clip")){proClipping=!proClipping;renderTools();proOverlay();return}
 leaveOriginal();l.pro=proSettings(l);
 if(b.dataset.proZero)l.pro[b.dataset.proZero]=0;else if(b.dataset.proZeroHsl){if(!l.pro.hsl[proHue])l.pro.hsl[proHue]={h:0,s:0,l:0};l.pro.hsl[proHue][b.dataset.proZeroHsl]=0}else if(b.hasAttribute("data-pro-reset"))l.pro=proDefaults();else return;commit();renderTools()
}
function proInput(e){const el=e.target;if(tab!=="pro"||(!el.dataset.pro&&!el.dataset.proHsl)||layer()?.type!=="image")return;leaveOriginal();const l=layer();l.pro=proSettings(l);if(el.dataset.pro){const k=el.dataset.pro,v=+el.value;l.pro[k]=v;const out=document.querySelector('[data-pro-value="'+k+'"]');if(out)out.textContent=(v>0?"+":"")+(k==="exposure"?v.toFixed(2):v)+PRO_KEYS[k][5]}else{const k=el.dataset.proHsl,v=+el.value;if(!l.pro.hsl[proHue])l.pro.hsl[proHue]={h:0,s:0,l:0};l.pro.hsl[proHue][k]=v;const out=document.querySelector('[data-pro-hsl-value="'+k+'"]');if(out)out.textContent=v}proRefresh()}
function proChange(e){if(tab==="pro"&&(e.target.dataset.pro||e.target.dataset.proHsl)){commit();proHistogram();proOverlay()}}
