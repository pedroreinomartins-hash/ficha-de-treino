/* Link de convite do Personal (fixo, sem validade).
   - Cada Personal tem um link próprio: ?convite=<token>. O token é o id de um documento em "linksConvite"
     e funciona como segredo: só o dono consegue listar o seu; os demais só leem pelo id exato.
   - Quem abre o link guarda o token no aparelho (sobrevive ao cadastro e à confirmação de e-mail).
     Depois de entrar, vê quem convidou e decide se aceita. Como o convite partiu do Personal,
     o aceite do aluno já cria o vínculo ATIVO, sem nova aprovação.
   - "Gerar novo link" cria outro token e apaga o anterior, que deixa de funcionar.
   Carregado depois de rede.js e antes de app.js; só define funções e trata cliques próprios. */
const CL_KEY='ft4.convLink';
const clGet=()=>{try{return localStorage.getItem(CL_KEY)||''}catch(e){return ''}};
const clSet=t=>{try{t?localStorage.setItem(CL_KEY,t):localStorage.removeItem(CL_KEY)}catch(e){}};
/* Captura o token assim que a página abre e limpa o endereço (para não reaplicar ao recarregar). */
(function(){try{const q=new URLSearchParams(location.search);if(!q.has('convite'))return;
 const t=(q.get('convite')||'').trim().toUpperCase();if(/^[A-Z0-9]{10,20}$/.test(t))clSet(t);
 q.delete('convite');const s=q.toString();history.replaceState(null,'',location.pathname+(s?'?'+s:'')+location.hash)}catch(e){}})();

function novoToken(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',n=12,r=new Uint32Array(n);crypto.getRandomValues(r);let t='';for(let i=0;i<n;i++)t+=A[r[i]%A.length];return t}
const linkDe=t=>location.origin+location.pathname.replace(/[^/]*$/,'')+'?convite='+t;

/* ---------- Lado do Personal ---------- */
let linkLoad=false;
async function carregarLink(){if(linkLoad||!fdb||!S.p)return;linkLoad=true;
 try{const sn=await fdb.collection('linksConvite').where('personalId','==',S.me).get();
  const docs=sn.docs.sort((a,b)=>(b.data().criado||0)-(a.data().criado||0));
  if(docs.length)S.linkTok=docs[0].id;
  else{const t=novoToken();await fdb.collection('linksConvite').doc(t).set({personalId:S.me,criado:Date.now()});S.linkTok=t}
 }catch(e){console.warn('link convite',e);S.linkTok='';S.linkErr=true}
 linkLoad=false;soft()}
async function gerarNovoLink(){const old=S.linkTok,t=novoToken();const b=fdb.batch();
 b.set(fdb.collection('linksConvite').doc(t),{personalId:S.me,criado:Date.now()});
 if(old)b.delete(fdb.collection('linksConvite').doc(old));
 await b.commit();S.linkTok=t}
function msgWhats(link){const n=S.pdoc?.nome||ME()?.nome||'';
 return `Oi! Aqui é ${n}, seu Personal. Vou acompanhar seus treinos pelo app Pro Treino. Toque no link para criar sua conta e entrar na minha carteira de alunos:\n${link}`}
function linkCard(){if(!S.p)return '';
 if(S.linkTok===undefined){setTimeout(carregarLink,0);return `<section class="panel" style="gap:6px"><div class="eyebrow">Link de convite</div><div class="small muted">Preparando o seu link…</div></section>`}
 if(!S.linkTok)return `<section class="panel" style="gap:6px"><div class="eyebrow">Link de convite</div><div class="note warn">Não foi possível preparar o link agora. Confira a conexão.</div><button class="btn sm ghost" style="align-self:flex-start" data-act="lkretry">Tentar de novo</button></section>`;
 const L=linkDe(S.linkTok),C=S.conf;
 return `<section class="panel" style="gap:8px"><div class="eyebrow">Link de convite</div>
  <div class="small" style="word-break:break-all;padding:8px 10px;border:1px solid var(--line);border-radius:10px">${esc(L)}</div>
  <div class="nav2"><a class="btn primary" href="https://wa.me/?text=${encodeURIComponent(msgWhats(L))}" target="_blank" rel="noopener">WhatsApp</a><button class="btn ghost" data-act="copylink" data-v="${esc(L)}">Copiar link</button></div>
  <div class="small muted">Quem abrir o link, criar a conta (ou entrar) e aceitar já entra direto na sua carteira, sem você precisar aprovar. O link não expira. Se ele vazar, gere outro: o anterior para de funcionar.</div>
  ${C==='novolink'?`<div class="miniconf"><span class="grow">Gerar novo link? O atual deixa de funcionar.</span><button class="btn sm danger" data-act="lknovo">Gerar</button><button class="btn sm ghost" data-act="conf" data-v="">Não</button></div>`:`<button class="btn sm ghost" style="align-self:flex-start" data-act="conf" data-v="novolink">Gerar novo link</button>`}</section>`}

/* ---------- Lado de quem recebeu o link ---------- */
/* Retorna a tela do convite enquanto houver um token pendente; '' quando não há nada a mostrar. */
function conviteLinkGate(){const t=clGet();if(!t||S.g||!ME())return '';
 const L=S.cl;
 if(!L||L.t!==t){S.cl={t,st:'load'};setTimeout(()=>resolverLink(t),0);return viewConviteLink()}
 if(L.st==='fim')return '';
 return viewConviteLink()}
async function resolverLink(t){const L=S.cl;
 try{const d=await fdb.collection('linksConvite').doc(t).get();
  if(!d.exists){L.st='erro';L.msg='Este link de convite não vale mais. Peça um link novo ao seu Personal.';return render()}
  const pid=d.data().personalId;
  if(pid===S.me){clSet('');L.st='fim';toast('Esse é o seu próprio link de convite.');return render()}
  if(ME()?.personalId===pid){clSet('');L.st='fim';toast(`${nomeP(pid)||'Esse Personal'} já acompanha seus treinos.`);return render()}
  const x=await fdb.collection('personais').doc(pid).get();
  if(!x.exists){L.st='erro';L.msg='Este Personal não está mais ativo no app.';return render()}
  Object.assign(L,{st:'ok',pid,x:{...x.data(),id:pid}});render()
 }catch(e){console.warn('convite link',e);L.st='erro';L.msg='Não foi possível abrir o convite. Confira a conexão e tente de novo.';L.retry=true;render()}}
function viewConviteLink(){const L=S.cl||{};
 const wrap=b=>`<main class="wrap" style="max-width:520px"><header style="padding-top:6vh"><div class="eyebrow">Convite</div><h1>Seu Personal</h1></header>${b}</main>`;
 if(L.st==='load')return wrap(`<section class="panel"><div class="muted">Abrindo o convite…</div></section>`);
 if(L.st==='erro')return wrap(`<section class="panel"><div class="note bad">${esc(L.msg)}</div>${L.retry?'<button class="btn primary" data-act="lkre">Tentar de novo</button>':''}<button class="btn ghost" data-act="lkno">Continuar sem Personal</button></section>`);
 const x=L.x,atual=ME()?.personalId?nomeP(ME().personalId):'';
 const local=[x.cidade,x.uf].filter(Boolean).join(' · ');
 return wrap(`<section class="panel" style="gap:12px">
  <div class="row">${avatar({id:x.id,nome:x.nome,foto:x.foto,papel:'aluno'})}<div class="grow"><h2 style="margin:0">${esc(x.nome)}</h2>${local?`<div class="small muted">${esc(local)}</div>`:''}<div>${selo(x)}</div></div></div>
  <div><b>${esc(x.nome)}</b> convidou você para acompanhar seus treinos no app.</div>
  ${atual?`<div class="note warn">Hoje você é acompanhado por <b>${esc(atual)}</b>. Ao aceitar, esse acompanhamento é encerrado e ${esc(x.nome)} passa a ser o seu Personal.</div>`:''}
  <div class="small muted">${esc(CONSENT)}</div><label class="check"><input type="checkbox" id="lk-ok">Li e autorizo</label>
  ${L.err?`<div class="note bad">${esc(L.err)}</div>`:''}
  <div class="nav2"><button class="btn ghost" data-act="lkno" ${L.busy?'disabled':''}>Agora não</button><button class="btn primary" data-act="lkaceita" ${L.busy?'disabled':''}>${L.busy?'Aceitando…':'Aceitar'}</button></div></section>`)}
async function aceitarLink(){const L=S.cl,pid=L.pid;
 /* Se o mesmo Personal já tinha mandado convite por e-mail, aceita esse em vez de criar outro. */
 const pend=vincs().find(v=>v.personalId===pid&&v.status==='pendente'&&v.iniciadoPor==='personal'&&(v.alunoId===S.me||(!v.alunoId&&v.alunoEmail===emailMe()&&verificado())));
 if(pend){await alunoAceita(pend)}
 else{const outros=vincs().filter(x=>x.alunoId===S.me&&x.status==='ativo');
  const v={id:uid('v'),alunoId:S.me,alunoEmail:emailMe(),alunoNome:ME().nome,personalId:pid,personalNome:L.x.nome||'Personal',status:'ativo',iniciadoPor:'link',via:'link',token:L.t,criado:Date.now(),respondido:Date.now(),consentimento:{versao:TERMOS_V,em:Date.now(),texto:CONSENT}};
  await setDoc('vinculos',v);
  for(const o of outros)await upd('vinculos',o.id,{status:'encerrado',encerrado:Date.now(),encerradoPor:'aluno'});
  await aplicarVinculo(v.id,pid)}
 /* Pedidos do próprio aluno ao mesmo Personal que ficaram pendentes perdem o sentido. */
 for(const s of vincs().filter(v=>v.alunoId===S.me&&v.personalId===pid&&v.status==='pendente'&&v.iniciadoPor==='aluno'))
  await upd('vinculos',s.id,{status:'cancelado',respondido:Date.now()}).catch(()=>{});
 return L.x.nome}

document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const v=b.dataset.v;
 switch(b.dataset.act){
  case 'copylink':{const t=v;const ok=()=>toast('Link copiado. Cole na conversa com o aluno.');try{navigator.clipboard.writeText(t).then(ok,()=>toast(t))}catch(_){toast(t)}break}
  case 'lknovo':gerarNovoLink().then(()=>{S.conf=null;toast('Novo link gerado. O anterior não funciona mais.');render()}).catch(err=>{console.warn(err);S.conf=null;toast('Não foi possível gerar o novo link. '+errMsg(err));render()});break;
  case 'lkretry':S.linkTok=undefined;S.linkErr=false;render();break;
  case 'lkre':S.cl=null;render();break;
  case 'lkno':clSet('');if(S.cl)S.cl.st='fim';render();break;
  case 'lkaceita':{const L=S.cl;if(!$('#lk-ok')?.checked){L.err='Marque “Li e autorizo” para aceitar o convite.';render();break}
   L.err='';L.busy=true;render();
   aceitarLink().then(n=>{clSet('');L.st='fim';L.busy=false;S.view='inicio';toast(`Pronto! ${n} agora acompanha seus treinos.`);render()})
    .catch(err=>{console.warn(err);L.busy=false;L.err='Não foi possível aceitar: '+errMsg(err);render()});break}
 }
});
