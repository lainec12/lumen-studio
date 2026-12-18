"use strict";
/* Lúmen Beauty: tools operate on pixels in the user's browser. No remote model or image upload. */
const BEAUTY_TOOLS={
 face:[
  ["smooth","Suavizar pele","Reduz textura sem apagar os contornos."],
  ["heal","Corrigir imperfeições","Mistura a região com os pixels vizinhos."],
  ["undereye","Suavizar olheiras","Clareia sombras sob os olhos."],
  ["matte","Reduzir brilho","Suaviza reflexos e excesso de luminosidade."],
  ["brighten","Iluminar pele","Iluminação localizada."],
  ["even","Uniformizar tom","Suaviza variações de cor e luminosidade."],
  ["redness","Reduzir vermelhidão","Neutraliza áreas avermelhadas."],
  ["teeth","Clarear dentes","Suaviza tons amarelados."],
  ["redEye","Olhos vermelhos","Corrige o vermelho localizado."],
  ["detail","Definir detalhes","Realça detalhes de olhos e sobrancelhas."],
  ["iris","Cor dos olhos","Tonaliza a região pintada da íris.","#779eae"],
  ["enlarge","Ampliar área","Expansão radial localizada."],
  ["shrink","Reduzir área","Contração radial localizada."]
 ],
 makeup:[
  ["lipstick","Batom","Cor cremosa para os lábios.","#ad3154"],
  ["lipgloss","Gloss labial","Brilho e cor translúcida.","#d66f86"],
  ["lipliner","Contorno labial","Definição de cor com pincel fino.","#77364c"],
  ["blush","Blush","Toque de cor suave nas bochechas.","#db7891"],
  ["eyeshadow","Sombra","Tonalidade para as pálpebras.","#916fa9"],
  ["eyeliner","Delineador","Traço escuro ajustável.","#29212c"],
  ["mascara","Máscara de cílios","Escurecimento e contraste localizado.","#32272b"],
  ["brow","Sobrancelhas","Definição e preenchimento de cor.","#624035"],
  ["foundation","Base","Uniformização com tom ajustável.","#d2a186"],
  ["concealer","Corretivo","Clareamento e mistura localizada.","#e0b69a"],
  ["contour","Contorno","Profundidade de cor suave.","#9b6b54"],
  ["bronzer","Bronzer","Tom quente e dourado.","#b8834c"],
  ["highlighter","Iluminador","Realces luminosos e perolados.","#ffe6c6"],
  ["freckles","Sardas","Pequenos pontos coloridos e naturais.","#976049"],
  ["glitter","Glitter","Partículas decorativas de brilho.","#edcfe7"]
 ],
 hair:[
  ["hairColor","Colorir cabelo","Mistura pigmento preservando textura e luz.","#754c32"],
  ["hairRegion","Colorir região","Seleciona pixels conectados com cor semelhante.","#754c32"],
  ["hairTint","Tonalizante","Adiciona reflexos de cor sutis.","#9c563b"],
  ["highlights","Mechas claras","Clareamento localizado de mechas.","#e6c987"],
  ["lowLights","Mechas escuras","Escurece e dá profundidade.","#533b35"],
  ["hairShine","Brilho capilar","Realça a luminosidade dos fios."],
  ["hairNeutral","Neutralizar amarelo","Reduz reflexos amarelados."],
  ["hairSaturation","Intensificar cor","Aumenta a riqueza do tom."],
  ["hairDesaturate","Desaturar fios","Suaviza cores intensas."],
  ["hairSmooth","Suavizar fios","Suaviza ruído preservando a forma."]
 ]};
const MAKEUP_COLORS=[
 ["Nude rosado","#b77b78"],["Nude quente","#bc8a6d"],["Pêssego","#e89b85"],["Rosa claro","#eaa8ba"],["Rosa antigo","#bb7289"],["Rosa vibrante","#e54689"],["Coral","#f06d62"],["Vermelho","#c82e43"],["Vinho","#78283d"],["Bordô","#581d34"],["Malva","#906b91"],["Lavanda","#bea0d3"],["Roxo","#7441a8"],["Cobre","#b56c45"],["Bronze","#b88b58"],["Dourado","#e5bf78"],["Champagne","#f3e2bc"],["Prata","#c0c1cf"],["Azul","#4976c3"],["Verde","#659777"],["Marrom","#704a36"],["Café","#4b2a25"],["Preto","#211b23"],["Pérola","#fff2df"]
];
const HAIR_COLORS=[
 ["Preto natural","#231e23"],["Preto azulado","#242c48"],["Castanho escuro","#4a3028"],["Castanho médio","#79503a"],["Castanho claro","#a47b56"],["Chocolate","#6c3e30"],["Avelã","#956b4d"],["Caramelo","#c2935b"],["Mel","#d4ac68"],["Loiro escuro","#b59a69"],["Loiro médio","#d0b47d"],["Loiro dourado","#e5bf73"],["Loiro platinado","#ece5d8"],["Loiro acinzentado","#b8afa1"],["Ruivo natural","#a95532"],["Cobre intenso","#c66d36"],["Acaju","#823d45"],["Vinho","#702d51"],["Marsala","#9b4256"],["Cinza","#90949c"],["Prata","#c4c9d0"],["Rosa pastel","#eca7c7"],["Rosa intenso","#d84b95"],["Lilás","#ad90d6"],["Roxo","#703da8"],["Azul escuro","#34528d"],["Azul pastel","#98bfed"],["Turquesa","#44aeac"],["Verde esmeralda","#35876c"],["Vermelho fantasia","#d34849"]
];
const SKIN_COLORS=[["Pérola","#f2dfd3"],["Porcelana","#e9c6b2"],["Bege claro","#e2b99f"],["Bege neutro","#ceaa96"],["Pêssego","#d9a788"],["Dourado","#c49672"],["Caramelo","#ae7857"],["Âmbar","#9d694b"],["Castanho","#80523d"],["Café","#5a392e"]];
const EYE_COLORS=[["Castanho","#865e3f"],["Mel","#be9257"],["Avelã","#9a945c"],["Verde","#78945d"],["Azul","#6d98bc"],["Cinza","#8995a6"],["Turquesa","#539b9e"],["Violeta","#8c75b8"]];
const READY_MAKEUP=[
 ["Natural","Cor suave, discreta e luminosa","#b98283","#d29b90","#b59a87","#f8e7cd",.44],
 ["Rosé","Rosa queimado com sombra delicada","#a85775","#d68da7","#bd91b8","#ffe1d5",.58],
 ["Pêssego","Tons quentes e luminosos","#bd7568","#e29a7f","#be9274","#ffe2bc",.55],
 ["Soft glam","Lábios sofisticados e sombra bronze","#a86c68","#c98983","#97704f","#ffdfb2",.64],
 ["Noite elegante","Batom vinho e olhos escuros","#7c2947","#bb6c81","#574260","#e1d5ee",.78],
 ["Editorial","Tons de malva e contraste","#925578","#b57991","#8e699d","#e9d8ed",.72],
 ["Clássico vermelho","Lábios vermelhos e olhos neutros","#c52f43","#cc8292","#9a8073","#f8e6cf",.74],
 ["Dourado","Bronze, mel e brilho quente","#b77d58","#c28a61","#b89552","#ffe9ae",.66],
 ["Lilás criativo","Sombra lavanda e lábios rosados","#b35e96","#dda0c8","#9f78c9","#e5d0ff",.68],
 ["Coral verão","Coral alegre e dourado delicado","#e06562","#e69a82","#d4a274","#ffe5b6",.66]
];
const beautyState={section:"face",tool:"smooth",size:9,strength:38,feather:72,color:"#ad3154",points:[],guideLayer:null,guideVisible:true,guideBase:null,guideAppliedSrc:null,lastLook:null,regionTolerance:35};
let beautyDraft=null,beautyBusy=false,beautyApplying=false,beautyPendingLook=null,beautyRevision=0,beautyRenderFrame=0;
const currentBeautyTool=()=>Object.values(BEAUTY_TOOLS).flat().find(t=>t[0]===beautyState.tool)||BEAUTY_TOOLS.face[0];
function beautyPanel(){
 if(!smart.manual)return smartPanel();
 const l=layer(),photo=l?.type==="image",section=beautyState.section,tool=currentBeautyTool();if(beautyState.guideLayer!==l?.id){beautyState.points=[];beautyState.guideLayer=l?.id||null;beautyState.guideBase=null;beautyState.guideAppliedSrc=null;beautyState.lastLook=null;beautyState.guideVisible=true;}
 let html=`<button data-smart-auto class="primary wide smart-return">Voltar à edição automática</button><div class="beauty-tabs">${[["face","Rosto"],["makeup","Maquiagem"],["hair","Cabelo"],["looks","Looks"]].map(([id,name])=>`<button data-beauty-section="${id}" class="${section===id?"selected":""}">${name}</button>`).join("")}</div>`;
 if(!photo){html+=note("Importe ou selecione uma fotografia para editar. Os efeitos são aplicados manualmente na área escolhida.")+btn("import","＋ Importar fotografia","wide");}
 if(section==="looks"){
  const steps=["Centro do olho à esquerda da foto","Centro do olho à direita da foto","Centro dos lábios"],points=beautyState.points;
  html+=`<div class="beauty-callout"><b>Maquiagem guiada</b><p>Posicione três pontos no rosto de frente. O estúdio calcula áreas aproximadas para os efeitos. Você poderá corrigir tudo com os pincéis. Escolha outro look para substituir a maquiagem guiada atual.</p><div class="beauty-steps">${steps.map((s,i)=>`<div class="${i<points.length?"done":i===points.length?"current":""}"><span>${i<points.length?"✓":i+1}</span>${s}</div>`).join("")}</div><button class="secondary wide" data-beauty-reset-guide ${photo?"":"disabled"}>${points.length?"Reposicionar pontos":"Marcar pontos na foto"}</button>${points.length===3?`<button class="tool-button wide" data-beauty-toggle-guide>${beautyState.guideVisible?"Ocultar pontos":"Mostrar pontos"}</button>`:""}</div>`+
  slider("beauty.strength","Intensidade geral",beautyState.strength,0,100,1,"%")+title("10 maquiagens prontas")+`<div class="makeup-looks">${READY_MAKEUP.map(([name,desc,lip,blush,shadow,glow],i)=>`<button class="makeup-look" data-beauty-look="${i}" ${!photo||points.length!==3?"disabled":""}><span class="makeup-swatches"><i style="background:${lip}"></i><i style="background:${blush}"></i><i style="background:${shadow}"></i><i style="background:${glow}"></i></span><b>${name}</b><small>${desc}</small></button>`).join("")}</div>`+note("Os pontos são manuais; não há detecção automática de rosto. Para fotos de perfil, use os pincéis.");
 }else{
  html+=`<div class="beauty-tools">${BEAUTY_TOOLS[section].map(([id,name,desc,color])=>`<button data-beauty-tool="${id}" class="beauty-tool ${beautyState.tool===id?"active":""}" ${photo?"":"disabled"}><span>${color?`<i style="background:${color}"></i>`:""}</span><b>${name}</b><small>${desc}</small></button>`).join("")}</div>`+
  (photo?`<div class="beauty-controls"><h3>${esc(tool[1])}</h3><p>${esc(tool[2])} ${beautyState.tool==="hairRegion"?"Clique em uma mecha: o preenchimento segue cores semelhantes e conectadas. Ajuste a tolerância conforme a foto.":"Pinte diretamente sobre a área desejada."}</p>${beautyState.tool==="hairRegion"?slider("beauty.regionTolerance","Tolerância de cor",beautyState.regionTolerance,5,100,1):slider("beauty.size","Tamanho do pincel",beautyState.size,1,35,1,"%")}${slider("beauty.strength","Intensidade",beautyState.strength,0,100,1,"%")}${slider("beauty.feather","Suavidade das bordas",beautyState.feather,5,100,1,"%")}</div>`:"");
  if(tool[3]&&photo){const palette=section==="hair"?HAIR_COLORS:beautyState.tool==="iris"?EYE_COLORS:["foundation","concealer"].includes(beautyState.tool)?SKIN_COLORS:MAKEUP_COLORS;
   html+=title(section==="hair"?"30 tons de cabelo":beautyState.tool==="iris"?"Tons de olhos":"Paleta de cores")+field("Cor personalizada",`<input id="beautyColor" type="color" value="${beautyState.color}" aria-label="Cor do pincel">`)+`<div class="beauty-palette">${palette.map(([name,color])=>`<button data-beauty-color="${color}" class="${color.toLowerCase()===beautyState.color.toLowerCase()?"active":""}" title="${esc(name)}" aria-label="${esc(name)}"><span style="background:${color}"></span><small>${esc(name)}</small></button>`).join("")}</div>`;
  }
 }
 html+=photo?title("Controle da edição")+btn("beauty-undo","↶ Desfazer alteração","wide")+btn("beauty-reset","Restaurar antes da beleza","wide")+note("Cada pincelada fica registrada no histórico. As fotos não saem do navegador."):"";return html
}
function setBeautySection(section){if(!["face","makeup","hair","looks"].includes(section)||beautyBusy)return;if(beautyState.section!==section){beautyState.strength=({face:38,makeup:60,hair:66,looks:80})[section];beautyState.size=section==="hair"?14:section==="makeup"?6:9}beautyState.section=section;const item=BEAUTY_TOOLS[section]?.[0];if(item){beautyState.tool=item[0];if(item[3])beautyState.color=item[3]}mode=section==="looks"?"beauty-guide":"beauty";canvas.style.cursor="crosshair";renderTools();document.querySelector(".toolpanel").scrollTop=0;renderBeautyGuide()}
function chooseBeautyTool(id){let item=BEAUTY_TOOLS[beautyState.section]?.find(t=>t[0]===id);if(!item||beautyBusy)return;beautyState.tool=id;if(item[3])beautyState.color=item[3];mode="beauty";renderTools();if($("beautyColor"))$("beautyColor").value=beautyState.color}
function setBeautyColor(c){if(!/^#[0-9a-f]{6}$/i.test(c))return;beautyState.color=c;if($("beautyColor"))$("beautyColor").value=c;document.querySelectorAll("[data-beauty-color]").forEach(b=>b.classList.toggle("active",b.dataset.beautyColor.toLowerCase()===c.toLowerCase()))}
function renderBeautyGuide(){smartOverlay();if(smartVisible()){$("beautyGuide").hidden=true;$("beautyCursor").hidden=true;return}const overlay=$("beautyGuide"),cursor=$("beautyCursor");if(!overlay||!cursor)return;const l=layer();if(tab!=="beauty"||beautyState.section!=="looks"||l?.type!=="image"||beautyState.guideLayer!==l.id||!beautyState.guideVisible){overlay.innerHTML="";overlay.hidden=true;return}overlay.hidden=false;overlay.innerHTML=beautyState.points.map((p,i)=>`<span style="left:${p.x/doc.w*100}%;top:${p.y/doc.h*100}%">${i+1}</span>`).join("");cursor.hidden=true}
function showBeautyCursor(e){if(smartVisible())return;const c=$("beautyCursor"),l=layer();if(!c)return;if(tab!=="beauty"||beautyState.section==="looks"||!l||l.type!=="image"||!l.visible||beautyBusy){c.hidden=true;return}const p=pos(e),r=canvas.getBoundingClientRect();let diam=Math.min(l.w,l.h)*beautyState.size/100*r.width/doc.w;diam=Math.max(6,diam);c.hidden=false;c.style.left=p.x/doc.w*100+"%";c.style.top=p.y/doc.h*100+"%";c.style.width=diam+"px";c.style.height=diam+"px";c.style.borderColor=currentBeautyTool()[3]?beautyState.color:"#fff"}
function beautyPreview(l){return smartPreviewFor(l)|| (beautyDraft?.id===l.id?beautyDraft.surface:null)}
function sourcePoint(l,p,w,h){let q=toLocal(l,p);if(Math.abs(q.x)>l.w/2||Math.abs(q.y)>l.h/2)return null;let x,y;if(l.fit==="cover"){const ratio=Math.max(l.w/w,l.h/h);x=q.x/ratio+w/2;y=q.y/ratio+h/2}else{x=(q.x/l.w+.5)*w;y=(q.y/l.h+.5)*h}return x>=0&&y>=0&&x<w&&y<h?{x,y}:null}
function beginBeautyDraft(l,src=l.src){const im=getImg(src);if(!im)return null;const originalW=im.naturalWidth||im.width,originalH=im.naturalHeight||im.height,scale=Math.min(1,6000/Math.max(originalW,originalH),Math.sqrt(36000000/(originalW*originalH)));const surface=document.createElement("canvas");surface.width=Math.max(1,Math.round(originalW*scale));surface.height=Math.max(1,Math.round(originalH*scale));let c=surface.getContext("2d",{willReadFrequently:true});c.drawImage(im,0,0,surface.width,surface.height);if(scale<1)notify("Retoque local limitado a 6000 px para preservar o desempenho.");return {id:l.id,original:l.src,surface,c,last:null,changed:false,drawing:false}}
function rgbFromHex(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
const mix=(a,b,t)=>a+(b-a)*t;
function paintBeauty(draft,p,tool,options={}){
 const c=draft.c,w=draft.surface.width,h=draft.surface.height,rx=Math.max(1,Math.min(650,options.rx??Math.min(w,h)*beautyState.size/200)),ry=Math.max(1,Math.min(650,options.ry??rx)),angle=options.angle||0,amount=clamp(options.amount??beautyState.strength/100,0,1),feather=clamp(options.feather??beautyState.feather/100,.05,1),color=rgbFromHex(options.color||beautyState.color);
 if(amount<=0)return;
 const cs=Math.cos(angle),sn=Math.sin(angle),extent=Math.ceil(Math.max(rx,ry)*1.3+12),x0=Math.max(0,Math.floor(p.x-extent)),y0=Math.max(0,Math.floor(p.y-extent)),x1=Math.min(w,Math.ceil(p.x+extent)),y1=Math.min(h,Math.ceil(p.y+extent)),pw=x1-x0,ph=y1-y0;if(pw<=0||ph<=0)return;
 let image=c.getImageData(x0,y0,pw,ph),out=image.data,src=new Uint8ClampedArray(out),blurRadius=Math.max(1,Math.min(12,Math.round(Math.min(rx,ry)*.11)));
 const sample=(x,y,k)=>src[(clamp(Math.round(y),0,ph-1)*pw+clamp(Math.round(x),0,pw-1))*4+k];
 const sampleSmooth=(x,y,k)=>{let ix=Math.floor(x),iy=Math.floor(y),dx=x-ix,dy=y-iy;return mix(mix(sample(ix,iy,k),sample(ix+1,iy,k),dx),mix(sample(ix,iy+1,k),sample(ix+1,iy+1,k),dx),dy)};
 const average=(x,y,k)=> (sample(x-blurRadius,y,k)+sample(x+blurRadius,y,k)+sample(x,y-blurRadius,k)+sample(x,y+blurRadius,k)+sample(x-blurRadius,y-blurRadius,k)+sample(x+blurRadius,y+blurRadius,k)+sample(x-blurRadius,y+blurRadius,k)+sample(x+blurRadius,y-blurRadius,k)+sample(x,y,k)*2)/10;
 let healColor=null;if(tool==="heal"){healColor=[0,0,0];let n=0;for(let a=0;a<12;a++){let t=a*Math.PI/6,sx=p.x-x0+Math.cos(t)*rx*.94,sy=p.y-y0+Math.sin(t)*ry*.94;if(sx<0||sy<0||sx>=pw||sy>=ph)continue;for(let k=0;k<3;k++)healColor[k]+=sample(sx,sy,k);n++}healColor=healColor.map(v=>v/Math.max(1,n))}
 for(let y=Math.max(0,Math.floor(p.y-y0-Math.max(rx,ry)));y<Math.min(ph,Math.ceil(p.y-y0+Math.max(rx,ry)));y++)for(let x=Math.max(0,Math.floor(p.x-x0-Math.max(rx,ry)));x<Math.min(pw,Math.ceil(p.x-x0+Math.max(rx,ry)));x++){
  const dx=x+x0-p.x,dy=y+y0-p.y,ax=(dx*cs+dy*sn)/rx,ay=(-dx*sn+dy*cs)/ry,dist=Math.hypot(ax,ay);if(dist>=1)continue;let weight=amount*clamp((1-dist)/feather,0,1);if(weight<.003)continue;
  const j=(y*pw+x)*4;if(src[j+3]<4)continue;const r=src[j],g=src[j+1],b=src[j+2],lum=.299*r+.587*g+.114*b;let target=[r,g,b],factor=weight;
  switch(tool){
  case "smooth":case "hairSmooth":for(let k=0;k<3;k++){let avg=average(x,y,k);target[k]=mix(src[j+k],avg,Math.max(.12,1-Math.abs(avg-src[j+k])/90))}factor*=.92;break;
  case "heal":for(let k=0;k<3;k++)target[k]=mix(healColor[k],average(x,y,k),.23);factor*=.92;break;
  case "undereye":target=[r+(255-r)*.24,g+(255-g)*.26,b+(255-b)*.16];factor*=.78;break;
  case "matte":{let reduce=Math.max(0,lum-155)*.43;target=[r-reduce,g-reduce,b-reduce];break}
  case "brighten":target=[r+(255-r)*.24,g+(255-g)*.24,b+(255-b)*.24];break;
  case "even":{let al=(average(x,y,0)*.299+average(x,y,1)*.587+average(x,y,2)*.114);for(let k=0;k<3;k++)target[k]=mix(src[j+k]+(al-lum)*.65,average(x,y,k),.55);break}
  case "redness":target=[r-Math.max(0,r-g)*.45,g+Math.max(0,r-g)*.22,b];break;
  case "teeth":{let yellow=Math.max(0,(r+g)/2-b),boost=Math.max(0,220-lum)*.16;target=[mix(r,lum,.42)+boost,mix(g,lum,.42)+boost,mix(b,lum,.52)+yellow*.23+boost];break}
  case "redEye":{let red=Math.max(0,r-Math.max(g,b));target=[r-red*.95,g*.80,b*.80];break}
  case "detail":for(let k=0;k<3;k++)target[k]=src[j+k]+(src[j+k]-average(x,y,k))*.9;break;
  case "enlarge":case "shrink":{let f=1+(tool==="enlarge"?-.23:.27)*weight*(1-dist*dist);for(let k=0;k<4;k++)out[j+k]=sampleSmooth(p.x-x0+dx*f,p.y-y0+dy*f,k);continue}
  case "hairNeutral":{let yellow=Math.max(0,Math.min(r,g)-b);target=[r-yellow*.15,g-yellow*.2,b+yellow*.50];break}
  case "hairSaturation":target=[lum+(r-lum)*1.55,lum+(g-lum)*1.55,lum+(b-lum)*1.55];break;
  case "hairDesaturate":target=[mix(r,lum,.65),mix(g,lum,.65),mix(b,lum,.65)];break;
  case "hairShine":{let v=(lum/255)**1.4*.27;target=[r+(255-r)*v,g+(255-g)*v,b+(255-b)*v];break}
  case "hairColor":case "hairTint":case "highlights":case "lowLights":{let shade=.25+lum/255*1.20;target=color.map((v,k)=>v*shade+(src[j+k]-lum)*.16);if(tool==="highlights")target=target.map((v,k)=>Math.max(v,src[j+k]+(255-src[j+k])*.13));if(tool==="lowLights")target=target.map((v,k)=>Math.min(v,src[j+k]*.82));factor*=tool==="hairTint"?.38:.82;break}
  case "foundation":case "concealer":{for(let k=0;k<3;k++)target[k]=mix(src[j+k],color[k]*(.58+lum/255*.62),.53)+(average(x,y,k)-src[j+k])*.22;factor*=.66;if(tool==="concealer")target=target.map(v=>v+(255-v)*.10);break}
  case "highlighter":target=color.map((v,k)=>mix(src[j+k],v,.40)+(255-src[j+k])*.13);factor*=.56;break;
  case "freckles":case "glitter":{let cell=Math.max(4,Math.round(Math.min(w,h)/220)),gx=Math.floor((x+x0)/cell),gy=Math.floor((y+y0)/cell),hash=((gx*73856093)^(gy*19349663))>>>0,xx=(x+x0)%cell,yy=(y+y0)%cell,cx=(hash%cell),cy=((hash>>>9)%cell);if(hash%5!==0||Math.hypot(xx-cx,yy-cy)>Math.max(1,cell*.20))continue;target=tool==="glitter"?color.map(v=>mix(v,255,.5)):color;factor*=.85;break}
  case "lipgloss":target=color.map((v,k)=>mix(src[j+k],v*(.46+lum/255*.70),.48)+(255-src[j+k])*.09);factor*=.85;break;
  case "eyeliner":case "mascara":case "lipliner":case "brow":target=color.map((v,k)=>v*.82+src[j+k]*.18);factor*=.91;break;
  case "contour":case "bronzer":target=color.map((v,k)=>mix(src[j+k],v*(.36+lum/255*.95),.65));factor*=.76;break;
  default:target=color.map((v,k)=>v*(.56+lum/255*.58)+(src[j+k]-lum)*.15);factor*=["blush","eyeshadow"].includes(tool)?.52:.78;
  }
  for(let k=0;k<3;k++)out[j+k]=mix(src[j+k],target[k],factor)
 }
 c.putImageData(image,x0,y0);draft.changed=true;beautyRevision++
}
function beautyFrame(){if(beautyRenderFrame)return;beautyRenderFrame=requestAnimationFrame(()=>{beautyRenderFrame=0;render()})}
function beautyDown(e){
 if(smartVisible()){smartChooseAt(e);return}
 if(beautyBusy)return;const l=layer();if(l?.type!=="image"||!l.visible){notify("Selecione uma fotografia visível no painel Camadas.");return}if(beautyState.section==="looks"){guidePoint(e,l);return}
 const d=beginBeautyDraft(l);if(!d){notify("Aguarde o carregamento da fotografia.");return}const p=sourcePoint(l,pos(e),d.surface.width,d.surface.height);if(!p){notify("Pinte dentro da fotografia selecionada.");return}beautyDraft=d;if(beautyState.tool==="hairRegion"){if(regionColor(d,p)){render();finishBeauty()}else{beautyDraft=null;render()}return}d.drawing=true;d.last=p;canvas.setPointerCapture(e.pointerId);paintBeauty(d,p,beautyState.tool);showBeautyCursor(e);beautyFrame()
}
function beautyMove(e){if(tab==="beauty")showBeautyCursor(e);const d=beautyDraft;if(!d?.drawing||beautyBusy)return;const l=doc.layers.find(m=>m.id===d.id);if(!l)return;const p=sourcePoint(l,pos(e),d.surface.width,d.surface.height);if(!p){d.last=null;return}if(!d.last){paintBeauty(d,p,beautyState.tool);d.last=p;beautyFrame();return}const dx=p.x-d.last.x,dy=p.y-d.last.y,distance=Math.hypot(dx,dy),r=Math.max(2,Math.min(d.surface.width,d.surface.height)*beautyState.size/200),step=Math.max(2,r*.46);if(distance<step*.35)return;const count=Math.min(32,Math.max(1,Math.ceil(distance/step)));for(let i=1;i<=count;i++)paintBeauty(d,{x:d.last.x+dx*i/count,y:d.last.y+dy*i/count},beautyState.tool);d.last=p;beautyFrame()}
async function finishBeauty(){const d=beautyDraft;if(!d||beautyBusy)return;d.drawing=false;if(!d.changed){beautyDraft=null;render();return}const l=doc.layers.find(m=>m.id===d.id);if(!l||l.src!==d.original){beautyDraft=null;render();return}beautyBusy=true;try{const src=d.surface.toDataURL("image/png");await loadImg(src);if(!doc.layers.includes(l)||l.src!==d.original)return;if(!l.originalSrc)l.originalSrc=l.src;if(!l.beautyOriginalSrc)l.beautyOriginalSrc=l.src;l.src=src;beautyDraft=null;commit();if(cache.size>24){for(const key of cache.keys()){if(cache.size<=18)break;if(!doc.layers.some(m=>m.src===key||m.originalSrc===key||m.beautyOriginalSrc===key))cache.delete(key)}}notify("Retoque aplicado.")}catch(e){notify("Não foi possível salvar o retoque.")}finally{beautyBusy=false;beautyDraft=null;render();if(tab==="beauty")renderTools()}}
function guidePoint(e,l){const p=pos(e),im=getImg(l.src);if(!im||!sourcePoint(l,p,im.naturalWidth||im.width,im.naturalHeight||im.height)){notify("Marque os pontos dentro da fotografia.");return}if(beautyState.guideLayer!==l.id){beautyState.guideLayer=l.id;beautyState.points=[];beautyState.guideBase=null;beautyState.guideAppliedSrc=null;beautyState.lastLook=null;beautyState.guideVisible=true}if(beautyState.points.length===3){notify("Escolha um look ou reposicione os pontos.");return}beautyState.points.push(p);renderTools();renderBeautyGuide();if(beautyState.points.length===3)notify("Pontos definidos. Escolha sua maquiagem.")}
async function applyReadyMakeup(index){
 if(!READY_MAKEUP[index]||beautyState.points.length!==3||layer()?.type!=="image")return;
 beautyState.lastLook=index;
 if(beautyBusy||beautyApplying){beautyPendingLook=index;return}
 beautyApplying=true;try{await performReadyMakeup(index)}finally{beautyApplying=false;const next=beautyPendingLook;beautyPendingLook=null;if(next!==null&&tab==="beauty"&&beautyState.section==="looks"&&beautyState.points.length===3)applyReadyMakeup(next)}
}
async function performReadyMakeup(index){
 const l=layer(),look=READY_MAKEUP[index];if(!look||l?.type!=="image"||beautyState.points.length!==3||beautyBusy)return;if(!beautyState.guideBase||l.src!==beautyState.guideAppliedSrc)beautyState.guideBase=l.src;await loadImg(beautyState.guideBase);if(layer()!==l||beautyBusy)return;const draft=beginBeautyDraft(l,beautyState.guideBase);if(!draft)return;let coords=beautyState.points.map(p=>sourcePoint(l,p,draft.surface.width,draft.surface.height));if(coords.some(p=>!p)){notify("Reposicione os pontos no rosto.");return}let [a,b,m]=coords,dx=b.x-a.x,dy=b.y-a.y,D=Math.hypot(dx,dy);if(D<12){notify("Os olhos marcados estão muito próximos.");return}let ux=dx/D,uy=dy/D,vx=-uy,vy=ux,cx=(a.x+b.x)/2,cy=(a.y+b.y)/2;if((m.x-cx)*vx+(m.y-cy)*vy<0){vx=-vx;vy=-vy}const angle=Math.atan2(uy,ux),pos=(p,h,v)=>({x:p.x+ux*h+vx*v,y:p.y+uy*h+vy*v}),[,name2,lip,blush,shadow,glow,level]=look,str=beautyState.strength/100*level;
 beautyDraft=draft;if(l.src!==beautyState.guideBase)draft.changed=true;for(const eye of [a,b]){paintBeauty(draft,pos(eye,0,-D*.095),"eyeshadow",{rx:D*.21,ry:D*.087,angle,color:shadow,amount:str*.87,feather:.88});paintBeauty(draft,pos(eye,0,-D*.049),"eyeliner",{rx:D*.17,ry:D*.021,angle,color:"#352632",amount:str*.45,feather:.7})}
 paintBeauty(draft,pos(a,-D*.10,D*.29),"blush",{rx:D*.25,ry:D*.16,angle,color:blush,amount:str*.82,feather:1});
 paintBeauty(draft,pos(b,D*.10,D*.29),"blush",{rx:D*.25,ry:D*.16,angle,color:blush,amount:str*.82,feather:1});
 paintBeauty(draft,m,"lipstick",{rx:D*.30,ry:D*.079,angle,color:lip,amount:str,feather:.62});
 paintBeauty(draft,pos(m,0,-D*.013),"lipgloss",{rx:D*.18,ry:D*.023,angle,color:lip,amount:str*.55,feather:.95});
 paintBeauty(draft,pos({x:cx,y:cy},0,D*.23),"highlighter",{rx:D*.055,ry:D*.14,angle,color:glow,amount:str*.62,feather:.98});
 beautyState.guideVisible=false;render();await finishBeauty();beautyState.guideAppliedSrc=l.src;notify("Maquiagem "+look[0]+" aplicada. Ajuste os detalhes com os pincéis.")
}
function resetBeauty(){const l=layer();if(l?.type!=="image"||beautyBusy)return;if(!l.beautyOriginalSrc){notify("Nenhum retoque de beleza para restaurar.");return}const src=l.beautyOriginalSrc;delete l.beautyOriginalSrc;beautyState.guideBase=null;beautyState.guideAppliedSrc=null;beautyState.lastLook=null;edit({src});notify("Imagem restaurada para antes dos retoques de beleza.")}
function beautyClick(e){const section=e.target.closest("[data-beauty-section]");if(section)setBeautySection(section.dataset.beautySection);const tool=e.target.closest("[data-beauty-tool]");if(tool)chooseBeautyTool(tool.dataset.beautyTool);const color=e.target.closest("[data-beauty-color]");if(color)setBeautyColor(color.dataset.beautyColor);const ready=e.target.closest("[data-beauty-look]");if(ready)applyReadyMakeup(+ready.dataset.beautyLook);const toggle=e.target.closest("[data-beauty-toggle-guide]");if(toggle){beautyState.guideVisible=!beautyState.guideVisible;renderTools();renderBeautyGuide()}const reset=e.target.closest("[data-beauty-reset-guide]");if(reset){beautyState.points=[];beautyState.guideLayer=layer()?.id;beautyState.guideVisible=true;beautyState.guideBase=null;beautyState.guideAppliedSrc=null;beautyState.lastLook=null;renderTools();renderBeautyGuide();notify("Clique no centro do primeiro olho.")}}
/* Connected color selection. Low-resolution flood mask, high-resolution color application. */
function regionColor(draft,p){
 const w=draft.surface.width,h=draft.surface.height,scale=Math.min(1,900/Math.max(w,h)),mw=Math.max(1,Math.round(w*scale)),mh=Math.max(1,Math.round(h*scale)),mask=document.createElement("canvas");mask.width=mw;mask.height=mh;
 const mc=mask.getContext("2d",{willReadFrequently:true});mc.drawImage(draft.surface,0,0,mw,mh);const colors=mc.getImageData(0,0,mw,mh).data,sx=clamp(Math.floor(p.x/w*mw),0,mw-1),sy=clamp(Math.floor(p.y/h*mh),0,mh-1),seed=(sy*mw+sx),ref=[colors[seed*4],colors[seed*4+1],colors[seed*4+2]],limit=(beautyState.regionTolerance*1.35)**2*3;
 if(colors[seed*4+3]<10){notify("Escolha um ponto opaco da região.");return false}
 const visited=new Uint8Array(mw*mh),queue=new Int32Array(mw*mh),maskImage=mc.createImageData(mw,mh);let head=0,tail=0,count=0,minX=mw,minY=mh,maxX=0,maxY=0;
 const push=n=>{if(n<0||n>=visited.length||visited[n])return;visited[n]=1;const j=n*4;if(colors[j+3]<10)return;let dist=(colors[j]-ref[0])**2+(colors[j+1]-ref[1])**2+(colors[j+2]-ref[2])**2;if(dist<=limit)queue[tail++]=n};
 push(seed);while(head<tail){let n=queue[head++],x=n%mw,y=(n/mw)|0,j=n*4;maskImage.data[j]=maskImage.data[j+1]=maskImage.data[j+2]=255;maskImage.data[j+3]=255;count++;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);if(x>0)push(n-1);if(x<mw-1)push(n+1);if(y>0)push(n-mw);if(y<mh-1)push(n+mw)}
 if(count===0||count>mw*mh*.75){notify(count?"A seleção atingiu quase toda a imagem. Reduza a tolerância ou use o pincel.":"Nenhuma região compatível encontrada.");return false}
 mc.putImageData(maskImage,0,0);const feather=clamp(beautyState.feather/100,0,1),padding=Math.ceil(4+feather*12),x0=Math.max(0,Math.floor((minX-padding)/mw*w)),y0=Math.max(0,Math.floor((minY-padding)/mh*h)),x1=Math.min(w,Math.ceil((maxX+padding+1)/mw*w)),y1=Math.min(h,Math.ceil((maxY+padding+1)/mh*h)),pw=x1-x0,ph=y1-y0,local=document.createElement("canvas");local.width=pw;local.height=ph;const lc=local.getContext("2d",{willReadFrequently:true});lc.filter=`blur(${Math.max(.4,Math.min(12,feather*4/scale))}px)`;lc.drawImage(mask,-x0,-y0,w,h);let alpha=lc.getImageData(0,0,pw,ph).data,img=draft.c.getImageData(x0,y0,pw,ph),d=img.data,color=rgbFromHex(beautyState.color),intensity=beautyState.strength/100;
 if(intensity<=0){notify("Ajuste a intensidade acima de zero.");return false}
 for(let i=0;i<d.length;i+=4){const a=alpha[i+3]/255*intensity*.92;if(a<.004||!d[i+3])continue;const lum=.299*d[i]+.587*d[i+1]+.114*d[i+2],shade=.25+lum/255*1.20;for(let k=0;k<3;k++)d[i+k]=mix(d[i+k],color[k]*shade+(d[i+k]-lum)*.16,a)}
 draft.c.putImageData(img,x0,y0);draft.changed=true;beautyRevision++;return true
}
