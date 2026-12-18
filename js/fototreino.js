/* Foto do treino: imagem para compartilhar com os dados do treino realizado (com foto do aluno ou só o cartão).
   A foto não sai do celular: é desenhada num canvas e compartilhada/salva como JPG. */
const FT_FMT={v:{w:1080,h:1920,n:'Vertical (stories)'},h:{w:1200,h:630,n:'Horizontal (Facebook)'}};
const ftDiaS=['dom','seg','ter','qua','qui','sex','sáb'],ftMes=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function ftData(t){const d=new Date(t);return `${ftDiaS[d.getDay()]}, ${d.getDate()} ${ftMes[d.getMonth()]} ${d.getFullYear()}`}
function cssVar(n){try{return getComputedStyle(document.documentElement).getPropertyValue(n).trim()||''}catch(e){return ''}}
/* Maior carga de cada exercício nesta sessão contra as sessões anteriores do mesmo aluno. */
function ftRecorde(s){if(s.corrida)return null;const prev={};
 sessDe(s.alunoId).filter(x=>x.inicio<s.inicio&&x.id!==s.id).forEach(x=>Object.values(x.ex||{}).forEach(r=>{const k=nk(r.n);const m=Math.max(0,...r.sets.map(y=>+y.kg||0));if(m>(prev[k]||0))prev[k]=m}));
 let best=null,n=0;Object.values(s.ex||{}).forEach(r=>{const m=Math.max(0,...r.sets.map(y=>+y.kg||0)),p=prev[nk(r.n)]||0;if(m>0&&p>0&&m>p){n++;const g=(m-p)/p;if(!best||g>best.g)best={n:r.n,kg:m,g}}});
 return best?{...best,total:n}:null}
function ftDados(s){const p=perfil(s.alunoId),pid=p?.personalId;const px=pid?(pub(pid)||{nome:nomeP(pid)}):null;
 const li=Math.max(0,LETRAS.indexOf(s.letra));const d={titulo:s.treinoNome||(s.corrida?'Corrida':'Treino'),letra:s.letra||'',cor:cssVar('--t'+(li%5))||'#0D7F86',data:ftData(s.inicio),
  sub:s.corrida?'Corrida concluída':'Treino concluído',pers:px&&px.nome?{nome:px.nome,cref:px.cref?crefTxt(px):''}:null,rec:ftRecorde(s),ex:[]};
 if(s.corrida){const c=s.corrida;d.stats=[[fmtDist(c.dist),'distância'],[fmtHMS(c.tempo),'tempo'],[fmtRitmo(c.ritmo),'ritmo médio']];return d}
 let series=0,reps=0,vol=0;
 Object.values(s.ex||{}).forEach(r=>{if(!r.sets.length)return;let mx=0;const rs=new Set();
  r.sets.forEach(x=>{series++;if(x.sec!=null)return;const all=[x,...(x.x||[])];all.forEach(y=>{reps+=+y.reps||0;vol+=(+y.kg||0)*(+y.reps||0)});mx=Math.max(mx,+x.kg||0);rs.add(+x.reps||0)});
  const tempo=r.sets.every(x=>x.sec!=null);
  d.ex.push([r.n,tempo?`${r.sets.length} × ${fmtSec(r.sets[0].sec)}`:(rs.size===1?`${r.sets.length} × ${[...rs][0]}`:`${r.sets.length} séries`)+(mx>0?` · ${fmtKg(mx)} kg`:'')])});
 d.stats=[[Math.max(1,Math.round(s.dur/60))+' min','duração'],[Math.round(vol).toLocaleString('pt-BR')+' kg','peso levantado'],[String(series),'séries'],[String(reps),'repetições']];
 return d}
/* ---------- Desenho ---------- */
const FC='"Barlow Condensed","Arial Narrow",sans-serif',FB='Barlow,system-ui,sans-serif';
function ftFit(x,t,max){if(x.measureText(t).width<=max)return t;while(t.length>1&&x.measureText(t+'…').width>max)t=t.slice(0,-1);return t.trimEnd()+'…'}
function ftRR(x,X,Y,W,H,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+W,Y,X+W,Y+H,r);x.arcTo(X+W,Y+H,X,Y+H,r);x.arcTo(X,Y+H,X,Y,r);x.arcTo(X,Y,X+W,Y,r);x.closePath()}
function ftTxt(x,t,X,Y,{f,c='#fff',a='left',ls=0,max}){x.font=f;x.fillStyle=c;x.textAlign=a;x.textBaseline='alphabetic';try{x.letterSpacing=ls+'px'}catch(e){}x.fillText(max?ftFit(x,t,max):t,X,Y);try{x.letterSpacing='0px'}catch(e){}}
function ftLum(hex){const m=/^#?([0-9a-f]{6})$/i.exec(hex||'');if(!m)return 0;const n=parseInt(m[1],16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255}
function ftShade(hex,k){const m=/^#?([0-9a-f]{6})$/i.exec(hex||'');if(!m)return hex;const n=parseInt(m[1],16);const f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
function ftFoto(x,W,H){const F=S.ft;if(!F.img){const g=x.createRadialGradient(W*.3,H*.3,10,W*.3,H*.3,Math.max(W,H));g.addColorStop(0,'#5a6b80');g.addColorStop(.7,'#1d2530');x.fillStyle=g;x.fillRect(0,0,W,H);return}
 const iw=F.img.width,ih=F.img.height,sc=Math.max(W/iw,H/ih)*F.zoom,vw=W/sc,vh=H/sc;
 F.cx=Math.min(Math.max(F.cx,vw/2/iw),1-vw/2/iw);F.cy=Math.min(Math.max(F.cy,vh/2/ih),1-vh/2/ih);
 x.drawImage(F.img,F.cx*iw-vw/2,F.cy*ih-vh/2,vw,vh,0,0,W,H)}
function ftDesenha(cv){const F=S.ft,s=S.sessions.find(y=>y.id===F.sid);if(!s||!cv)return;const d=ftDados(s),fmt=FT_FMT[F.fmt],W=fmt.w,H=fmt.h;
 const x=cv.getContext('2d');const foto=F.modo==='foto';
 const ac=cssVar('--accent')||'#FF7A1A',claro=ftLum(ac)>.62,ink=foto?'#fff':(claro?'#1A0B00':'#fff'),mut=foto?'rgba(255,255,255,.82)':(claro?'rgba(26,11,0,.78)':'rgba(255,255,255,.85)');
 if(foto)ftFoto(x,W,H);else{const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,ac);g.addColorStop(1,ftShade(ac,.72));x.fillStyle=g;x.fillRect(0,0,W,H)}
 const rec=F.rec&&d.rec?`🏆 Recorde: ${d.rec.n} ${fmtKg(d.rec.kg)} kg${d.rec.total>1?` (+${d.rec.total-1})`:''}`:'';
 const tile=(X,Y,T)=>{ftRR(x,X,Y,T,T,T*.24);x.fillStyle=foto?d.cor:(claro?'#1A0B00':'#fff');x.fill();ftTxt(x,d.letra,X+T/2,Y+T*.76,{f:`700 ${T*.62}px ${FC}`,c:foto?'#fff':ac,a:'center'})};
 const pers=(X,Y,R,f1,f2,max)=>{x.beginPath();x.arc(X+R,Y,R,0,7);x.fillStyle=foto||!claro?'#fff':'#1A0B00';x.fill();
  ftTxt(x,ini(d.pers.nome),X+R,Y+R*.36,{f:`700 ${R*.95}px ${FC}`,c:foto?'#121821':(claro?'#fff':ac),a:'center'});
  ftTxt(x,'Personal: '+d.pers.nome,X+R*2+R*.6,Y-(d.pers.cref?f2*.15:-f1*.35),{f:`600 ${f1}px ${FB}`,c:ink,max});if(d.pers.cref)ftTxt(x,d.pers.cref,X+R*2+R*.6,Y+f2*1.05,{f:`500 ${f2}px ${FB}`,c:mut,max})};
 const pill=(t,X,Y,f,bg,fg,right)=>{x.font=f;const w=x.measureText(t).width+f.match(/(\d+)px/)[1]*1.3,h=+f.match(/(\d+)px/)[1]*1.85;const X0=right?X-w:X;ftRR(x,X0,Y,w,h,h/2);x.fillStyle=bg;x.fill();ftTxt(x,t,X0+w/2,Y+h*.68,{f,c:fg,a:'center'});return h};
 if(F.fmt==='v'){const P=64;
  ftTxt(x,'PRO TREINO',P,P+62,{f:`700 60px ${FC}`,c:ink,ls:5});
  pill(d.data,W-P,P+4,`600 38px ${FB}`,foto?'rgba(0,0,0,.4)':'rgba(0,0,0,.22)','#fff',true);
  let y=H-P;const blocos=[];
  if(d.pers)blocos.push(['pers',140]);if(rec)blocos.push(['rec',104]);blocos.push(['stats',d.stats.length>3?380:190]);
  const exN=Math.min(d.ex.length,d.ex.length>8?7:8);if(!foto&&d.ex.length)blocos.push(['ex',exN*62+(d.ex.length>exN?62:0)+56]);blocos.push(['tit',180]);
  const tot=blocos.reduce((a,b)=>a+b[1]+40,0);
  if(foto){const g=x.createLinearGradient(0,H-tot-360,0,H-tot+120);g.addColorStop(0,'rgba(8,12,18,0)');g.addColorStop(1,'rgba(8,12,18,.9)');x.fillStyle=g;x.fillRect(0,H-tot-360,W,tot+360);x.fillStyle='rgba(8,12,18,.9)';x.fillRect(0,H-tot+120,W,tot);
   const g2=x.createLinearGradient(0,0,0,260);g2.addColorStop(0,'rgba(0,0,0,.45)');g2.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g2;x.fillRect(0,0,W,260)}
  blocos.forEach(([k,h])=>{const top=y-h;
   if(k==='pers'){x.fillStyle=foto?'rgba(255,255,255,.25)':(claro?'rgba(26,11,0,.25)':'rgba(255,255,255,.3)');x.fillRect(P,top,W-2*P,3);pers(P,top+40+48,48,40,34,W-2*P-140)}
   if(k==='rec')pill(rec,P,top+12,`600 38px ${FB}`,foto?ac:(claro?'#1A0B00':'#fff'),foto?(claro?'#1A0B00':cssVar('--on-accent')||'#1A0B00'):(claro?'#fff':ftShade(ac,.6)));
   if(k==='stats')d.stats.forEach((st,i)=>{const cols=d.stats.length>3?2:3,cw=(W-2*P)/cols,X=P+(i%cols)*cw,Y=top+Math.floor(i/cols)*190;
    ftTxt(x,st[0],X,Y+96,{f:`700 ${cols===3?80:96}px ${FC}`,c:ink,max:cw-20});ftTxt(x,st[1].toUpperCase(),X,Y+148,{f:`600 34px ${FB}`,c:mut,ls:4,max:cw-20})});
   if(k==='ex'){ftRR(x,P,top,W-2*P,h,32);x.fillStyle='rgba(0,0,0,.18)';x.fill();
    d.ex.slice(0,exN).forEach((e,i)=>{const Y=top+28+48+i*62;ftTxt(x,e[0],P+34,Y,{f:`500 38px ${FB}`,c:ink,max:W-2*P-68-330});ftTxt(x,e[1],W-P-34,Y,{f:`500 38px ${FB}`,c:ink,a:'right'})});
    if(d.ex.length>exN)ftTxt(x,`+ ${d.ex.length-exN} exercício${d.ex.length-exN>1?'s':''}`,P+34,top+28+48+exN*62,{f:`500 38px ${FB}`,c:mut})}
   if(k==='tit'){tile(P,top+16,140);ftTxt(x,d.titulo,P+176,top+96,{f:`700 86px ${FC}`,c:ink,max:W-2*P-176});ftTxt(x,d.sub,P+178,top+148,{f:`500 40px ${FB}`,c:mut})}
   y=top-40})}
 else{const P=46,L=foto?640:560;
  if(foto){const g=x.createLinearGradient(0,0,W*.78,0);g.addColorStop(0,'rgba(8,12,18,.92)');g.addColorStop(.62,'rgba(8,12,18,.82)');g.addColorStop(1,'rgba(8,12,18,0)');x.fillStyle=g;x.fillRect(0,0,W,H)}
  ftTxt(x,'PRO TREINO',P,P+30,{f:`700 30px ${FC}`,c:ink,ls:3});
  pill(d.data,foto?W-P:L,P-4,`600 20px ${FB}`,foto?'rgba(0,0,0,.45)':'rgba(0,0,0,.22)','#fff',true);
  tile(P,P+70,84);ftTxt(x,d.titulo,P+104,P+122,{f:`700 54px ${FC}`,c:ink,max:L-P-104});ftTxt(x,d.sub,P+105,P+152,{f:`500 22px ${FB}`,c:mut});
  const cols=d.stats.length>3?2:3,cw=(L-P)/cols;d.stats.forEach((st,i)=>{const X=P+(i%cols)*cw,Y=P+178+Math.floor(i/cols)*86;ftTxt(x,st[0],X,Y+48,{f:`700 52px ${FC}`,c:ink,max:cw-16});ftTxt(x,st[1].toUpperCase(),X,Y+74,{f:`600 16px ${FB}`,c:mut,ls:2,max:cw-16})});
  if(rec)pill(rec,P,P+178+Math.ceil(d.stats.length/cols)*86+8,`600 21px ${FB}`,foto?ac:(claro?'#1A0B00':'#fff'),foto?(claro?'#1A0B00':cssVar('--on-accent')||'#1A0B00'):(claro?'#fff':ftShade(ac,.6)));
  if(d.pers){x.fillStyle=foto?'rgba(255,255,255,.25)':(claro?'rgba(26,11,0,.25)':'rgba(255,255,255,.3)');x.fillRect(P,H-P-78,L-P,2);pers(P,H-P-30,28,22,19,L-P-80)}
  if(!foto&&d.ex.length){const X=L+40,Y=P,Wb=W-X-P,Hb=H-2*P;ftRR(x,X,Y,Wb,Hb,24);x.fillStyle='rgba(0,0,0,.18)';x.fill();
   const n=Math.min(d.ex.length,d.ex.length>10?9:10),lh=Math.min(50,(Hb-40)/(n+(d.ex.length>n?1:0)));
   d.ex.slice(0,n).forEach((e,i)=>{const yy=Y+20+lh*.72+i*lh;ftTxt(x,e[0],X+24,yy,{f:`500 22px ${FB}`,c:ink,max:Wb-48-190});ftTxt(x,e[1],X+Wb-24,yy,{f:`500 22px ${FB}`,c:ink,a:'right'})});
   if(d.ex.length>n)ftTxt(x,`+ ${d.ex.length-n} exercício${d.ex.length-n>1?'s':''}`,X+24,Y+20+lh*.72+n*lh,{f:`500 22px ${FB}`,c:mut})}}}
/* ---------- Tela ---------- */
function ftAbrir(sid){S.ft={sid,back:S.view==='fototreino'?S.ft?.back||'inicio':S.view,modo:'foto',fmt:'v',rec:true,img:null,zoom:1,cx:.5,cy:.5};go('fototreino')}
function viewFotoTreino(){const F=S.ft,s=F&&S.sessions.find(y=>y.id===F.sid);if(!s){S.view='inicio';return viewInicio()}
 const d=ftDados(s),fmt=FT_FMT[F.fmt],foto=F.modo==='foto';
 const seg=(act,opts,cur)=>`<div class="seg" style="grid-template-columns:repeat(${opts.length},1fr)">${opts.map(([k,l])=>`<button data-act="${act}" data-v="${k}" class="${cur===k?'on':''}">${l}</button>`).join('')}</div>`;
 const pega=`<div class="nav2"><label class="btn ${F.img?'ghost':'primary'}" for="ft-cam">📷 Tirar foto</label><label class="btn ghost" for="ft-gal">🖼 Da galeria</label></div><input id="ft-cam" type="file" accept="image/*" capture="user" hidden><input id="ft-gal" type="file" accept="image/*,.heic,.heif" hidden>`;
 return page(dataLonga(s.inicio),'Foto do treino',`<section class="panel">
  ${seg('ftmodo',[['foto','Com foto'],['cartao','Sem foto']],F.modo)}
  ${seg('ftfmt',[['v',FT_FMT.v.n],['h',FT_FMT.h.n]],F.fmt)}
  ${foto?pega:''}${S.fotoMsg?`<div class="small muted">${esc(S.fotoMsg)}</div>`:''}${S.ftErr?`<div class="note bad">${esc(S.ftErr)}</div>`:''}
  <canvas id="ft-cv" class="ftcv ${F.fmt}" width="${fmt.w}" height="${fmt.h}" aria-label="Prévia da imagem do treino"></canvas>
  ${foto&&F.img?`<div class="small muted" style="text-align:center">Arraste a foto para enquadrar. Use o controle (ou dois dedos) para aproximar.</div>
  <label class="row" style="gap:10px"><span class="small muted">−</span><input id="ft-zoom" type="range" min="1" max="4" step="0.01" value="${F.zoom}" class="grow" aria-label="Zoom da foto"><span class="small muted">+</span></label>`:''}
  ${foto&&!F.img?'<div class="small muted" style="text-align:center">Tire uma foto ou escolha uma da galeria. Ela fica só no seu celular.</div>':''}
  ${d.rec?`<label class="check"><input type="checkbox" data-ftrec ${F.rec?'checked':''}>Mostrar selo de recorde (${esc(d.rec.n)} ${fmtKg(d.rec.kg)} kg)</label>`:''}
  <div class="nav2"><button class="btn ghost" data-act="ftbaixar">Salvar imagem</button><button class="btn primary" data-act="ftshare">Compartilhar</button></div>
 </section>`,{back:F.back})}
let ftRaf=0;function ftRedesenha(){cancelAnimationFrame(ftRaf);ftRaf=requestAnimationFrame(()=>ftDesenha($('#ft-cv')))}
function ftLiga(){const cv=$('#ft-cv');if(!cv||!S.ft)return;ftDesenha(cv);
 if(document.fonts&&!ftLiga.ok)Promise.all([`700 40px "Barlow Condensed"`,`600 20px Barlow`,`500 20px Barlow`].map(f=>document.fonts.load(f))).then(()=>{ftLiga.ok=1;ftRedesenha()}).catch(()=>{});
 const F=S.ft,pts=new Map();let d0=0,z0=1;
 cv.onpointerdown=e=>{if(F.modo!=='foto'||!F.img)return;cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2){const [a,b]=[...pts.values()];d0=Math.hypot(a.x-b.x,a.y-b.y);z0=F.zoom}};
 cv.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p||!F.img)return;const fmt=FT_FMT[F.fmt],k=cv.getBoundingClientRect().width/fmt.w;
  if(pts.size===2){p.x=e.clientX;p.y=e.clientY;const [a,b]=[...pts.values()];const dd=Math.hypot(a.x-b.x,a.y-b.y);if(d0>0){F.zoom=Math.min(4,Math.max(1,z0*dd/d0));const z=$('#ft-zoom');if(z)z.value=F.zoom}ftRedesenha();return}
  const sc=Math.max(fmt.w/F.img.width,fmt.h/F.img.height)*F.zoom;F.cx-=(e.clientX-p.x)/k/sc/F.img.width;F.cy-=(e.clientY-p.y)/k/sc/F.img.height;p.x=e.clientX;p.y=e.clientY;ftRedesenha()};
 cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);d0=0};
 cv.onwheel=e=>{if(F.modo!=='foto'||!F.img)return;e.preventDefault();F.zoom=Math.min(4,Math.max(1,F.zoom*(e.deltaY<0?1.08:.93)));const z=$('#ft-zoom');if(z)z.value=F.zoom;ftRedesenha()};
 const z=$('#ft-zoom');if(z)z.oninput=()=>{F.zoom=+z.value;ftRedesenha()}}
function ftArquivo(){return new Promise((ok,er)=>{const cv=document.createElement('canvas'),fmt=FT_FMT[S.ft.fmt];cv.width=fmt.w;cv.height=fmt.h;ftDesenha(cv);
 cv.toBlob(b=>{if(!b)return er(new Error('Não foi possível gerar a imagem.'));const s=S.sessions.find(y=>y.id===S.ft.sid),dt=new Date(s?.inicio||Date.now());
  ok(new File([b],`pro-treino-${dt.getFullYear()}-${pad(dt.getMonth()+1)}-${pad(dt.getDate())}${S.ft.fmt==='h'?'-horizontal':''}.jpg`,{type:'image/jpeg'}))},'image/jpeg',.92)})}
function ftBaixa(f){const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
document.addEventListener('change',async e=>{const el=e.target;
 if((el.id==='ft-cam'||el.id==='ft-gal')&&el.files?.[0]&&S.ft){S.ftErr='';try{const img=await abreImagem(el.files[0]);Object.assign(S.ft,{img,zoom:1,cx:.5,cy:.5,modo:'foto'})}catch(err){S.ftErr=err.message}S.fotoMsg='';render()}
 if(el.matches?.('[data-ftrec]')&&S.ft){S.ft.rec=el.checked;ftRedesenha()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const v=b.dataset.v;
 switch(b.dataset.act){
  case 'ftopen':e.preventDefault();ftAbrir(v);break;
  case 'ftmodo':S.ft.modo=v;S.ftErr='';render();break;
  case 'ftfmt':S.ft.fmt=v;render();break;
  case 'ftbaixar':ftArquivo().then(f=>{ftBaixa(f);toast('Imagem salva. Procure em Downloads ou na galeria.')}).catch(err=>toast(err.message));break;
  case 'ftshare':ftArquivo().then(async f=>{try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Treino concluído'});return}}catch(err){if(err?.name==='AbortError')return}ftBaixa(f);toast('Seu aparelho não abriu o compartilhamento. A imagem foi salva.')}).catch(err=>toast(err.message));break;
 }});
