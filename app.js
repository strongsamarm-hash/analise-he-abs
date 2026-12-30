'use strict';
/* Análise HE/ABS: telas */
let tab='mes',ix=1e9,area='',filtro='todos',busca='';
function salvar(){try{localStorage.setItem(KEY,JSON.stringify(S));semMemoria=false}catch(e){semMemoria=true;aviso('Não consegui salvar neste aparelho. Faça um backup em Ajustes.')}}
const guardaAj=()=>{if(!exemplo)salvar()};
const FIL={todos:()=>true,lim:acima,x:p=>p.x>0,a:p=>p.a>0,g:p=>p.g>0,f:p=>p.f>0};
const semAc=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const ST={'':'','conversar':'A conversar','feito':'Conversado','justificada':'Justificado'};
const svgT=(p,a)=>`<svg viewBox="0 0 120 196" aria-hidden="true">${tanque(p,a)}</svg>`;
function pontos(L){return L.length===1&&L[0].partes.length>1?L[0].partes.map(m=>{
    const c=calc(L[0],area),t={n:0,x:0,a:0};for(const p of c.ps)for(const k in t)t[k]+=p.porM[m][k];return{r:MES[m-1].toLowerCase(),...taxas(t)}}):L.slice(-12).map(f=>{const c=calc(f,area);return{r:rot(f.key),he:c.he,ab:c.ab}})}
function acumulado(L){const P={};for(const f of L)for(const p of calc(f,area).ps){const o=P[p.area+'|'+p.id]??={x:0,a:0,v:0,k:0};o.p=p;o.x+=p.x;o.a+=p.a;o.k++;if(acima(p))o.v++}
  return Object.values(P).filter(o=>o.x||o.a).sort((a,b)=>b.v-a.v||(b.x+b.a)-(a.x+a.a))}
const topo=`<div class="topo"><b>Análise HE/ABS</b><button class="ic" data-a="temas" aria-label="Trocar tema"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a9 9 0 1 0 0 18c2 0 2-1.500 1.200-2.600C12.300 17 13 15 15 15h2.500A3.500 3.500 0 0 0 21 11.500C21 7 17 3 12 3z"/><circle cx="8" cy="10" r="1"/><circle cx="12.500" cy="7.500" r="1"/><circle cx="16.500" cy="10" r="1"/></svg></button><button class="pri" data-a="abrir">Abrir relatório</button></div>`;
const ceu=(d,c='')=>`<div class="ceu"><i class="astro"></i><svg class="hor" viewBox="0 0 800 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${FUMO}${HOR}</svg><div class="dentro ${c}">${topo}${d}</div></div>`;

function render(){
  document.documentElement.dataset.theme=S.tema;$('meta[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue('--c0').trim();
  const L=lista();ix=Math.min(Math.max(ix,0),Math.max(L.length-1,0));if(L[ix]&&area&&!L[ix].areas[area])area='';
  const pend=L.length?calc(L[ix]).ps.filter(p=>p.g>0).length:0;
  $$('nav button').forEach(b=>{b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');$('em',b)?.remove();if(b.dataset.tab==='res'&&pend)b.insertAdjacentHTML('beforeend',`<em>${pend}</em>`)});
  const A=$('#app');
  if(tab==='aju')A.innerHTML=ceu('<div class="tela" style="padding-bottom:30px"><h1>Ajustes</h1></div>')+`<main>${telaAjustes()}</main>`;
  else if(!L.length)A.innerHTML=ceu(`<div class="esq"><div class="mes" style="margin-left:0"><h1>Quem falta baixa o nível. Quem faz extra sobe a pressão.</h1></div><p class="frase">Sua equipe vira uma planta. Abra o Resumo de Horas Anual (HRES102) em Excel, do jeito que o sistema gera. O arquivo é lido aqui no aparelho e não vai para lugar nenhum.</p><p><button data-a="exemplo" style="background:#ffffff2e;color:inherit">Ver com equipe fictícia</button></p></div><div class="maq"><svg viewBox="0 0 390 300">${maquina({n:940,a:26,g:18,he:2.6})}</svg></div>`,'lad');
  else A.innerHTML=({mes:telaMes,res:telaCompletar,rel:telaRelatorios,evo:telaEvolucao})[tab](L);
  if(tab==='mes'&&L.length)pinta();
}
const exAviso=()=>exemplo?'<div class="av row"><span style="flex:1">Equipe fictícia, só para conhecer o app.</span><button data-a="sairex" class="pri">Sair do exemplo</button></div>':'';
const cab=(L,t)=>{const f=L[ix];return`<div class="mes"><button data-a="ant" aria-label="Fechamento anterior" ${ix?'':'disabled'}>‹</button><h1>${t||rot(f.key,1)}</h1><button data-a="prox" aria-label="Próximo fechamento" ${ix<L.length-1?'':'disabled'}>›</button></div>`};
function areas(f){const a=Object.entries(f.areas);return a.length>1?`<div class="chips" role="group" aria-label="Área"><button data-area="" aria-pressed="${!area}">Todas as áreas</button>${a.map(([k,v])=>`<button data-area="${esc(k)}" aria-pressed="${area===k}">${esc(v)}</button>`).join('')}</div>`:''}
function telaMes(L){
  const f=L[ix],c=calc(f,area),ant=ix?calc(L[ix-1],area):null,dif=(a,b)=>b==null?'':`<br><span class="mut sm">${Math.abs(a-b)<.05?'igual ao mês anterior':(a>b?'subiu ':'caiu ')+nf(Math.abs(a-b))+' ponto'}</span>`;
  const selo=(v,l)=>`<span class="selo ${v>l?'al':''}">${v>l?'▲ passou de':'✓ abaixo de'} ${pc(l)}</span>`;
  const ex={n:92,a:5,g:4,f:0,he:4.200,ab:5};
  return ceu(`<div class="esq">${cab(L)}<p>${f.partes.length>1?f.partes.map(m=>MES[m-1].toLowerCase()).join(' + ')+', ':''}${c.ps.length} pessoas${f.emit?', emitido em '+f.emit.split('-').reverse().join('/'):''}</p></div><div class="maq"><svg viewBox="0 0 390 300" role="img" aria-label="Absenteísmo ${pc(c.ab)}, hora extra ${pc(c.he)}">${maquina(c)}</svg></div>`,'lad')+
  `<main>${exAviso()}<div class="duo2"><div><span class="gr">${pc(c.ab)}</span><b>absenteísmo, ${h(c.a)}</b>${selo(c.ab,S.lim.ab)}${dif(c.ab,ant?.ab)}</div><div><span class="gr">${pc(c.he)}</span><b>hora extra, ${h(c.x)}</b>${selo(c.he,S.lim.he)}${dif(c.he,ant?.he)}</div></div>
  ${c.g?`<button class="falta" data-tab="res"><span class="gr" style="flex:none">?</span><span><b>${h(c.g)} sem informação</b>Podem levar o absenteísmo a ${pc(c.abMax)}. Toque para completar.</span></button>`:''}
  <section><h2>A planta</h2><p class="mut" style="margin:0 0 8px">Cada pessoa é um tanque. Toque para abrir.</p>${areas(f)}
  <div class="chips" role="group" aria-label="Filtro">${[['todos','Todos'],['lim','Acima do limite'],['x','Com extra'],['a','Com ausência'],['g','Sem informação'],['f','Férias']].map(([k,t])=>`<button data-f="${k}" aria-pressed="${filtro===k}">${t} ${c.ps.filter(FIL[k]).length}</button>`).join('')}</div>
  ${c.ps.length>9?`<input id="busca" type="search" placeholder="Nome ou matrícula" aria-label="Buscar pessoa" value="${esc(busca)}" style="max-width:420px">`:''}<div class="planta" id="planta"></div>
  <div class="leg">${svgT(ex,false)}<div><p><b>Nível</b>: horas cumpridas. O visor mostra dos 80% aos 100% da jornada.</p><p><b>Névoa com ?</b>: horas sem informação.</p><p><b>Ponteiro e vapor</b>: hora extra, de 0 a 10%. O vermelho começa no limite.</p><p><b>Sirene</b>: passou de algum limite.</p></div></div></section>
  <section><h2>O que o mês diz</h2><ul class="ach">${achados(c).map(([k,a,b])=>`<li style="--q:var(--${k==='x'?'hot':k==='a'?'liq':'nev'})"><b>${esc(a)}</b>${esc(b)}</li>`).join('')||'<li style="--q:var(--liq)"><b>Planta estável</b>Nenhuma ausência ou hora extra.</li>'}</ul></section>
  <section><h2>Levar para a gerência</h2><div class="row"><button class="pri" data-r="geral">Relatório do mês em PNG</button><button data-tab="rel">Outros relatórios</button><button data-a="copiar">Copiar texto</button></div></section></main>`;
}
function pinta(){
  const f=lista()[ix],c=calc(f,area),b=semAc(busca.trim());
  $('#planta').innerHTML=c.ps.filter(FIL[filtro]).filter(p=>!b||semAc((S.anon?'':p.nome)+' '+p.id).includes(b)).sort((x,y)=>peso(y)-peso(x)||x.nome.localeCompare(y.nome)).map(p=>{const nt=NT()[idp(f,p)];
    const k=[p.a&&'−'+h(p.a),p.x&&'+'+h(p.x),p.g&&'? '+h(p.g)].filter(Boolean).map(t=>`<i>${t}</i>`).join(' ');
    return`<button class="tq" data-p="${esc(p.area+'|'+p.id)}" aria-label="${esc(nomeP(p))}: ausência ${h(p.a)}, extra ${h(p.x)}${p.g?', sem informação '+h(p.g):''}${acima(p)?', acima do limite':''}">${svgT(p,acima(p)||p.g>0)}<b>${esc(curto(p))}</b><span class="k">${k||(p.n+p.a+p.g?'tanque cheio':'de férias')}${p.edit?'<br><i>✎ completado</i>':''}${nt?.st?`<br><i>${ST[nt.st]}</i>`:''}</span></button>`}).join('')||'<p class="mut" style="grid-column:1/-1;padding:0 8px">Ninguém neste filtro.</p>';
}
/* completar as horas sem informação */
function telaCompletar(L){
  const f=L[ix],c=calc(f,area),pen=[],ok=[];
  for(const p of c.ps)for(const m of f.partes){const q=p.porM[m];if(q.g>0)pen.push([p,m,q]);for(const[k,v]of Object.entries(q.cls))ok.push([p,m,k,v])}
  const mx=Math.max(c.abMax,S.lim.ab*2,c.ab)*1.1;
  return ceu(`<div class="tela" style="padding:0 0 30px">${cab(L)}</div>`)+`<main>${exAviso()}<section style="margin-top:22px"><h2>${pen.length?`${h(c.g)} para esclarecer`:'Tudo esclarecido'}</h2><p class="mut" style="margin:0">São horas que faltam para fechar a jornada comum da área e que o relatório não explica. Diga o que foi cada uma e os índices mudam na hora.</p>${areas(f)}
  <div class="placar"><div><span class="gr">${pc(c.ab)}</span><br>absenteísmo</div><div><div class="regua"><i style="width:${100*c.abMax/mx}%"></i><i style="width:${100*c.ab/mx}%"></i></div><p class="sm" style="margin:6px 0 0">${c.g?`Pode chegar a <b>${pc(c.abMax)}</b> se tudo for ausência.`:'Nenhuma hora em aberto.'} Limite: ${pc(S.lim.ab)}.</p></div></div>
  ${pen.map(([p,m,q],i)=>`<div class="res" data-res="${esc(idp(f,p))}" data-m="${m}"><h3>${esc(curto(p))}</h3><span class="mut">${h(q.g,2)} em ${MESN[m-1].toLowerCase()}, ${esc(f.areas[p.area])}</span><div class="row"><label for="q${i}" style="margin:0">Horas</label><input id="q${i}" type="text" inputmode="decimal" value="${nf(q.g,2)}"><span class="mut sm">diminua para dividir</span></div><div class="row">${Object.entries(TIPOS).map(([k,t])=>`<button data-t="${k}">${t}</button>`).join('')}</div></div>`).join('')}</section>
  ${ok.length?`<section><h2>Já completadas</h2>${ok.map(([p,m,k,v])=>`<div class="row" style="border-top:2px solid var(--line);padding:8px 0"><span style="flex:1"><b>${esc(curto(p))}</b><br><span class="mut sm">${h(v,2)} em ${MES[m-1].toLowerCase()}: ${TIPOS[k]}</span></span><button data-un="${k}" data-res="${esc(idp(f,p))}" data-m="${m}">Refazer</button></div>`).join('')}</section>`:''}
  <section><h2>Corrigir outro dado</h2><p class="mut" style="margin:0 0 8px">Nome, horas normais, extras, ausências ou férias de qualquer pessoa. O valor original fica guardado.</p><select id="quem" aria-label="Pessoa para editar"><option value="">Escolha a pessoa</option>${[...c.ps].sort((a,b)=>a.nome.localeCompare(b.nome)).map(p=>`<option value="${esc(p.area+'|'+p.id)}">${esc(nomeP(p))}${p.edit?' ✎':''}</option>`).join('')}</select></section></main>`;
}
const cpAj=()=>JSON.stringify(AJ());
function mudaAj(id,m,fn,msg){const antes=cpAj(),D=AJ(),o=((D[id]??={})[m]??={});fn(o);
  for(const k of['g','ov'])if(o[k]&&!Object.keys(o[k]).length)delete o[k];if(!Object.keys(o).length)delete D[id][m];if(!Object.keys(D[id]).length)delete D[id];
  guardaAj();const y=scrollY;render();scrollTo(0,y);if(msg)aviso(msg,()=>{const v=JSON.parse(antes);if(exemplo)exAj=v;else S.aj=v;guardaAj();render()})}
function editor(pid){
  const f=lista()[ix],p=calc(f,area).ps.find(p=>p.area+'|'+p.id===pid);if(!p)return;const id=idp(f,p),b=f.pessoas.find(q=>q.id===p.id&&q.area===p.area),D=$('#dedi');
  const val=(m,k)=>p.porM[m].cls&&AJ()[id]?.[m]?.ov?.[k]&&p.porM[m].edit?AJ()[id][m].ov[k].para:lerCampo(b.m[m]||zero(),k);
  D.innerHTML=`<button class="fecha" data-a="fechar" aria-label="Fechar">✕</button><h2>Editar</h2><label for="enm">Nome</label><input id="enm" value="${esc(p.nome)}" maxlength="80" ${S.anon||exemplo?'disabled':''}><div class="scroll" style="margin-top:14px"><table><thead><tr><th>Horas</th>${f.partes.map(m=>`<th>${MES[m-1].toLowerCase()}</th>`).join('')}</tr></thead><tbody>${Object.entries(CAMPOS).map(([k,t])=>`<tr><td>${t}</td>${f.partes.map(m=>`<td><input data-k="${k}" data-m="${m}" type="text" inputmode="decimal" aria-label="${t}, ${MESN[m-1]}" value="${nf(val(m,k),2)}"></td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="mut sm">Corrija aqui o que o relatório trouxe errado. Na próxima importação, a correção só continua valendo se o valor original for o mesmo.</p><div class="row"><button class="pri" id="esv">Salvar</button>${p.edit?'<button id="eor">Voltar ao original</button>':''}</div>`;
  $('#esv').onclick=()=>{const novo={};for(const i of $$('input[data-k]',D)){const v=num(i.value);if(!/^[\d.,\s]*$/.test(i.value)||v<0||v>744){i.focus();return aviso('Confira este valor: use horas entre 0 e 744.')}
      const m=i.dataset.m,k=i.dataset.k,de=lerCampo(b.m[m]||zero(),k);if(Math.abs(v-de)>=.005)(novo[m]??={})[k]={de,para:r2(v)}}
    const nm=$('#enm').value.trim(),nmA=S.nm[p.id],A=AJ(),antes=cpAj();if(!S.anon&&!exemplo){if(nm&&nm!==b.nome)S.nm[p.id]=nm;else if(nm===b.nome)delete S.nm[p.id]}
    for(const m of f.partes){const o=((A[id]??={})[m]??={});if(novo[m])o.ov=novo[m];else delete o.ov;if(!Object.keys(o).length)delete A[id][m]}if(!Object.keys(A[id]).length)delete A[id];
    guardaAj();D.close();$('#dpes').close();const y=scrollY;render();scrollTo(0,y);aviso('Dados corrigidos.',()=>{const v=JSON.parse(antes);if(exemplo)exAj=v;else{S.aj=v;if(nmA)S.nm[p.id]=nmA;else delete S.nm[p.id]}guardaAj();render()})};
  if($('#eor'))$('#eor').onclick=()=>{const antes=cpAj();delete AJ()[id];guardaAj();D.close();$('#dpes').close();render();aviso('Voltou ao original do relatório.',()=>{const v=JSON.parse(antes);if(exemplo)exAj=v;else S.aj=v;guardaAj();render()})};
  D.showModal();
}
/* relatórios */
function telaRelatorios(L){
  const c=calc(L[ix],area),g=(id,t,d,vb,s)=>`<button class="rel" data-r="${id}"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg><span><b>${t}</b>${d}</span></button>`;
  const pior=[...c.ps].sort((a,b)=>peso(b)-peso(a));
  return ceu(`<div class="tela" style="padding:0 0 30px">${cab(L)}</div>`)+`<main>${exAviso()}<section style="margin-top:22px"><h2>Relatórios em PNG</h2><p class="mut" style="margin:0">Saem no tema que você escolheu, prontos para WhatsApp, e-mail ou apresentação.</p>${areas(L[ix])}
  <label class="opt"><input type="checkbox" id="anon" ${S.anon?'checked':''}><span><b>Esconder nomes</b><br>Usa só a matrícula. Recomendado quando sair da sua mão.</span></label>
  <div class="cards">${g('geral','Painel do mês','Índices, leitura crítica e tanques em atenção','0 30 390 270',maquina(c,false))}${g('extra','Hora extra','Quem faz, 60% e 100%, custo equivalente','205 50 170 172',manometro(290,136,72,c.he,S.lim.he,6,true))}${g('ausencia','Ausências','Onde o nível baixou e o que falta esclarecer','-60 60 330 230',maquina({...c,he:0},false).replace(/<path d="M170 226H290.*?opacity="\.7"\/>/,'').replace(/<circle cx="290"[\s\S]*$/,''))}${g('evolucao','Evolução','Mês a mês e quem se repete','0 0 640 300',`<rect width="640" height="300" fill="var(--bg)"/>${espelho(pontos(L),640,300)}`)}</div></section>
  <section><h2>Ficha de uma pessoa</h2><div class="row" style="flex-wrap:nowrap"><select id="qual" aria-label="Pessoa">${pior.map(p=>`<option value="${esc(p.area+'|'+p.id)}">${esc(nomeP(p))}</option>`).join('')}</select><button class="pri" data-a="ficha" style="flex:none">Gerar PNG</button></div></section></main>`;
}
let REL=null;
async function relatorio(t,pid){aviso('Desenhando o relatório…',null,'',true);
  try{REL=await gerar(t,pid)}catch(e){console.error(e);return aviso('Não consegui gerar a imagem neste aparelho.')}
  $('#toast').hidden=true;const D=$('#drel');D.innerHTML=`<button class="fecha" data-a="fechar" aria-label="Fechar">✕</button><h2>Pronto para enviar</h2><p class="mut" style="margin:0">${S.anon?'Sem nomes.':'Contém nomes. Para esconder, ligue em Relatórios.'}</p><img alt="Relatório gerado" src="${REL.url}"><div class="row"><button class="pri" data-a="enviar">Enviar</button><button data-a="baixarrel">Baixar PNG</button></div>`;D.showModal();D.scrollTop=0}
/* evolução */
function telaEvolucao(L){
  const uma=L.length===1&&L[0].partes.length>1,P=pontos(L),R=acumulado(L);
  return ceu('<div class="tela" style="padding-bottom:30px"><h1>Evolução</h1></div>')+`<main>${exAviso()}<section style="margin-top:22px"><h2>Pressão acima, nível abaixo</h2><p class="mut" style="margin:0">Acima da linha, % de hora extra. Abaixo, % de absenteísmo. O tracejado é o limite.${uma?' Como há um só fechamento, comparo as colunas dele.':''}</p>${areas(L[ix])}<div class="scroll"><svg viewBox="0 0 ${Math.max(360,P.length*90+50)} 340" style="width:100%;min-width:${P.length*62}px;max-height:460px;display:block;margin-top:14px" role="img" aria-label="${P.map(p=>`${p.r}: extra ${pc(p.he)}, absenteísmo ${pc(p.ab)}`).join('; ')}">${espelho(P,Math.max(360,P.length*90+50),340)}</svg></div></section>
  <section><h2>Quem se repete</h2><p class="mut" style="margin:0 0 8px">Em quantos fechamentos a pessoa passou do limite. Um é acaso; três seguidos são padrão.</p><div class="scroll"><table><thead><tr><th>Pessoa</th><th>Extra</th><th>Ausente</th><th>Acima</th></tr></thead><tbody>${R.map(o=>`<tr><td>${esc(curto(o.p))}</td><td>${h(o.x)}</td><td>${h(o.a)}</td><td>${o.v} de ${o.k}</td></tr>`).join('')||'<tr><td colspan="4">Sem ocorrências.</td></tr>'}</tbody></table></div><p><button class="pri" data-r="evolucao">Evolução em PNG</button></p></section></main>`;
}
const temasHtml=()=>`<div class="cards">${Object.entries(TEMAS).map(([k,t])=>`<button class="tema" data-theme="${k}" data-tm="${k}" aria-pressed="${S.tema===k}"><svg viewBox="-70 20 260 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="150" cy="60" r="18" fill="var(--astro)"/><svg x="-70" y="120" width="260" height="80" viewBox="260 0 420 170" preserveAspectRatio="none">${HOR}</svg>${tanque({n:90,a:4,g:3,f:0,he:4,ab:4},false)}</svg><span>${t}</span></button>`).join('')}</div>`;
function telaAjustes(){
  return`<section><h2>Tema</h2>${temasHtml()}</section><section><h2>Limites</h2><div class="row" style="flex-wrap:nowrap"><div style="flex:1"><label for="lhe">Hora extra, %</label><input id="lhe" type="number" inputmode="decimal" min="0.1" max="100" step="0.5" value="${S.lim.he}"></div><div style="flex:1"><label for="lab">Absenteísmo, %</label><input id="lab" type="number" inputmode="decimal" min="0.1" max="100" step="0.5" value="${S.lim.ab}"></div></div><label class="opt"><input type="checkbox" id="anon" ${S.anon?'checked':''}><span><b>Esconder nomes</b><br>Na tela e nos relatórios.</span></label></section>
  <section><h2>Fechamentos</h2>${[...S.f].sort((a,b)=>b.key.localeCompare(a.key)).map(f=>`<div class="row" style="border-top:2px solid var(--line);padding:8px 0"><span style="flex:1">${rot(f.key,1)}<br><span class="mut sm">${f.pessoas.length} pessoas</span></span><button data-del="${f.key}">Excluir</button></div>`).join('')||'<p class="mut">Nenhum ainda.</p>'}</section>
  <section><h2>Backup</h2><p class="mut">Tudo fica só neste aparelho. O backup contém nomes e ausências: guarde em lugar restrito.</p>${semMemoria?'<div class="av">Este modo de abertura não guarda dados. Instale o app ou exporte o backup antes de fechar.</div>':''}<div class="row"><button class="pri" data-a="exportar">Exportar backup</button><button data-a="importar">Restaurar backup</button></div></section>
  <section><h2>Como a conta é feita</h2><p><b>Hora extra</b> = extras ÷ horas normais.<br><b>Absenteísmo</b> = ausências ÷ (normais + ausências). Férias e horas abonadas ficam fora.<br><b>Sem informação</b> = jornada mais comum da área no mês menos tudo o que foi lançado.</p><p>O relatório só traz o total do mês. O app não vê o motivo da ausência nem em que dia a hora extra foi feita.</p></section>
  <section><h2>Baliza legal</h2><p class="mut" style="margin:0 0 8px">Só para consulta, equipe ADM. Não altera nenhum índice e não substitui o RH.</p><div class="scroll"><table style="min-width:0"><tbody>${[['Semana','42 h; 40 h a partir de 16/12/2027'],['Hora extra','até 2 h por dia'],['Entre jornadas','11 h de descanso'],['Folga (DSR)','2 dias por semana']].map(([a,b])=>`<tr><td>${a}</td><td style="white-space:normal">${b}</td></tr>`).join('')}</tbody></table></div><p class="mut sm">CLT, arts. 59 e 66, e Emenda Constitucional 141/2026. Conferido em 30/12/2026. Acordo coletivo pode ter regra própria.</p></section>`;
}
/* pessoa */
function pessoa(pid){
  const f=lista()[ix],p=calc(f,area).ps.find(p=>p.area+'|'+p.id===pid);if(!p)return;const k=idp(f,p),nt=NT()[k]||{st:'',tx:''},D=$('#dpes');
  const lin=[['Normais','n'],['Extra 60%','x60'],['Extra 100%','x100'],['Ausências','a'],['Férias','f'],['Abonadas','o'],['Sem informação','g']].filter(([,q])=>q==='n'||p[q]);
  D.innerHTML=`<button class="fecha" data-a="fechar" aria-label="Fechar">✕</button><h2>${esc(nomeP(p))}</h2><p class="mut" style="margin:4px 0 0">${esc(p.id)}, ${esc(f.areas[p.area]||'')}</p><div class="tk">${svgT(p,true)}</div><div class="duo2" style="padding-top:4px"><div><span class="gr">${pc(p.ab)}</span><b>absenteísmo</b></div><div><span class="gr">${pc(p.he)}</span><b>hora extra</b></div></div>
  <div class="scroll"><table><thead><tr><th>Horas</th>${f.partes.map(m=>`<th>${MES[m-1].toLowerCase()}</th>`).join('')}${f.partes.length>1?'<th>Total</th>':''}</tr></thead><tbody>${lin.map(([t,q])=>`<tr><td>${t}</td>${f.partes.map(m=>`<td>${nf(p.porM[m][q],2)}</td>`).join('')}${f.partes.length>1?`<td><b>${nf(p[q],2)}</b></td>`:''}</tr>`).join('')}</tbody></table></div>
  ${p.x>0?`<p class="mut sm" style="margin:10px 0 0">Baliza: pelo limite de 2 h extras por dia, estas ${h(p.x)} precisam estar em pelo menos ${Math.ceil(p.x/2-1e-9)} ${Math.ceil(p.x/2-1e-9)===1?'dia':'dias'}.</p>`:''}
  <div class="row" style="margin-top:12px">${p.g?'<button class="pri" data-a="ircomp">Completar horas</button>':''}<button data-edi="${esc(pid)}">Editar dados</button><button data-r="pessoa" data-pid="${esc(pid)}">Ficha em PNG</button></div>
  <label for="nst">Acompanhamento</label><select id="nst">${Object.entries(ST).map(([a,b])=>`<option value="${a}" ${nt.st===a?'selected':''}>${b||'Sem marcação'}</option>`).join('')}</select><label for="ntx">Anotação</label><textarea id="ntx" maxlength="500" placeholder="O que foi combinado. Não escreva diagnóstico nem motivo de saúde.">${esc(nt.tx)}</textarea><p class="mut sm" style="margin:4px 0 0">Salva sozinha e não sai nos relatórios.</p>`;
  const g=()=>{const st=$('#nst').value,tx=$('#ntx').value;if(st||tx.trim())NT()[k]={st,tx};else delete NT()[k];guardaAj()};$('#nst').onchange=()=>{g();if(tab==='mes')pinta()};$('#ntx').oninput=g;D.showModal();D.scrollTop=0;
}
/* importação */
async function importar(file){if(!file)return;try{if(/\.xls$/i.test(file.name))throw Error('Este é o formato antigo (.xls). Abra no Excel e salve como .xlsx.');mostraImport(interpretar(await lerXlsx(await file.arrayBuffer())))}catch(e){aviso(e.message||'Não consegui ler o arquivo.')}}
function mostraImport(d){
  const D=$('#dimp'),an=+(d.emit.slice(0,4)||new Date().getFullYear()),me=m=>{const v=d.pessoas.filter(p=>p.m[m]).map(p=>{const c=p.m[m];return c.n+c.a+c.f+co(c)}).sort((a,b)=>a-b);return v[v.length>>1]||0};
  const parcial=d.meses.length===2&&d.meses.every(m=>me(m)<130);
  const desenha=()=>{const modo=$('input[name=modo]:checked',D)?.value||(parcial?'um':'mes'),ano=+($('#iano',D)?.value||an),fs=montar(d,modo,ano),ja=fs.filter(f=>S.f.some(g=>g.key===f.key));
    let velhos=0;for(const f of ja)for(const[id,q]of Object.entries(S.aj))if(id.startsWith(f.key+'|')){const p=f.pessoas.find(p=>idp(f,p)===id);for(const[m,o]of Object.entries(q))for(const[k,v]of Object.entries(o.ov||{}))if(!p||Math.abs(lerCampo(p.m[m]||zero(),k)-v.de)>=.005)velhos++}
    D.innerHTML=`<button class="fecha" data-a="fechar" aria-label="Fechar">✕</button><h2>${d.pessoas.length} pessoas</h2><p class="mut" style="margin:4px 0 0">${Object.values(d.areas).map(esc).join(' e ')}. Horas em ${d.meses.map(m=>MES[m-1].toLowerCase()).join(', ')}.</p><div class="av">${!d.temTotal?'O relatório veio sem a página de total. Não pude conferir a soma.':d.conf.length?'<b>⚠ As somas não batem com o total:</b><br>'+d.conf.map(esc).join('<br>'):'✓ A soma das pessoas bate com o total do relatório.'}${d.usa?'<br>O “% H.Extra” individual do relatório não corresponde às horas. O app recalcula.':''}${d.novas.length?`<br>Situações que não conheço, contadas como abonadas: ${d.novas.map(esc).join(', ')}.`:''}</div>
    ${d.meses.length>1?`<label class="opt"><input type="radio" name="modo" value="um" ${modo==='um'?'checked':''}><span><b>Um fechamento só</b><br>Soma as colunas.${parcial?` Sugerido: cada mês traz perto de ${d.meses.map(m=>Math.round(me(m))).join(' e ')} h por pessoa, sinal de período que cruza dois meses.`:''}</span></label><label class="opt"><input type="radio" name="modo" value="mes" ${modo==='mes'?'checked':''}><span><b>Cada coluna é um mês</b><br>Guarda ${d.meses.length} fechamentos.</span></label>`:''}<label for="iano">Ano do fechamento</label><select id="iano">${[an-1,an,an+1].map(a=>`<option ${a===ano?'selected':''}>${a}</option>`).join('')}</select>
    ${ja.length?`<div class="av"><b>Já existe ${ja.map(f=>rot(f.key,1).toLowerCase()).join(' e ')}.</b> Será substituído. Anotações e horas completadas continuam.${velhos?` ${velhos} correção(ões) deixam de valer porque o original mudou.`:''}</div>`:''}<div class="row" style="margin-top:16px"><button class="pri" id="iok">Guardar ${fs.length===1?rot(fs[0].key,1).toLowerCase():fs.length+' fechamentos'}</button></div>`;
    $$('input[name=modo],#iano',D).forEach(e=>e.onchange=desenha);
    $('#iok').onclick=()=>{const antes=S.f;S.f=[...S.f.filter(g=>!fs.some(f=>f.key===g.key)),...fs];exemplo=null;salvar();D.close();tab='mes';area='';filtro='todos';busca='';ix=lista().findIndex(f=>f.key===fs.at(-1).key);render();scrollTo(0,0);if(!semMemoria)aviso('Fechamento guardado.',()=>{S.f=antes;salvar();render()})}};
  D.innerHTML='';desenha();if(!D.open)D.showModal();
}
/* apoio */
function baixar(b,n){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
let tm;function aviso(t,desf,rotulo='Desfazer',fixo){const T=$('#toast');T.textContent=t;if(desf){const b=document.createElement('button');b.textContent=rotulo;b.onclick=()=>{T.hidden=true;desf()};T.append(b)}T.hidden=false;clearTimeout(tm);if(!fixo)tm=setTimeout(()=>T.hidden=true,desf?8000:4500);
  const d=$$('dialog[open]').at(-1);(d||document.body).append(T)}
function confirma(t,ok,f){const D=$('#dconf');D.innerHTML=`<p>${esc(t)}</p><div class="row"><button class="pri" id="cok">${esc(ok)}</button><button data-a="fechar">Cancelar</button></div>`;$('#cok').onclick=()=>{D.close();f()};D.showModal()}
async function restaurar(file){if(!file)return;let d=null;try{d=validar(JSON.parse(await file.text()))}catch(e){}if(!d)return aviso('Este arquivo não é um backup do Análise HE/ABS.');
  confirma(`Restaurar ${d.f.length} fechamento(s)? Isso substitui o que está neste aparelho (${S.f.length}).`,'Restaurar',()=>{const antes=S;S=d;exemplo=null;ix=1e9;salvar();render();aviso('Backup restaurado.',()=>{S=antes;salvar();render()})})}
function ficticio(){const N=['Ana Lima','Bento Rocha','Célia Prado','Davi Nunes','Elisa Moura','Fábio Reis','Gilda Santos','Hugo Teles'],an=new Date().getFullYear()-1,X=[[0,9,0,3,0,0,5,0],[0,12,0,0,2,0,7,0],[4,15,0,0,0,0,9,0]],A=[[0,0,5,0,0,3,0,0],[0,0,9,0,1,0,4,0],[0,2,17,0,0,0,8.5,0]];
  return[10,11,12].map((m,j)=>({key:`${an}-${m}`,emit:'',partes:[m],areas:{'01':'Área Exemplo'},pessoas:N.map((nm,i)=>{const a=A[j][i],f=j===2&&i===3?80:0,g=j===2&&i===7?8:0;return{id:String(100+i),nome:nm,area:'01',m:{[m]:{n:168-a-f-g,x:X[j][i]?{[i===6?100:60]:X[j][i]}:{},a,f,o:{}}}}})}))}
const ACT={abrir:()=>$('#arq').click(),exemplo(){exemplo=ficticio();exAj={};exNt={};ix=2;tab='mes';render()},sairex(){exemplo=null;ix=1e9;tab='mes';render()},ant(){ix--;render()},prox(){ix++;render()},
  temas(){$('#dtem').innerHTML=`<button class="fecha" data-a="fechar" aria-label="Fechar">✕</button><h2>Tema</h2>${temasHtml()}`;$('#dtem').showModal()},importar:()=>$('#arqb').click(),ficha:()=>relatorio('pessoa',$('#qual').value),ircomp(){$('#dpes').close();tab='res';render();scrollTo(0,0)},
  baixarrel(){baixar(REL.blob,REL.nome)},async enviar(){const a=new File([REL.blob],REL.nome,{type:'image/png'});try{if(navigator.canShare?.({files:[a]}))await navigator.share({files:[a],title:'Análise HE/ABS'});else baixar(REL.blob,REL.nome)}catch(e){if(e.name!=='AbortError')baixar(REL.blob,REL.nome)}},
  async copiar(){const f=lista()[ix],c=calc(f,area),t=`Análise HE/ABS, ${rot(f.key,1).toLowerCase()}${area?' ('+f.areas[area]+')':''}\nHora extra: ${pc(c.he,2)} (${h(c.x)})\nAbsenteísmo: ${pc(c.ab,2)} (${h(c.a)})\n\n`+achados(c).map(([,a,b])=>`• ${a}. ${b}`).join('\n');try{await navigator.clipboard.writeText(t);aviso('Texto copiado.')}catch(e){aviso('O aparelho não permitiu copiar.')}},
  exportar(){const d=new Date();baixar(new Blob([JSON.stringify(S)],{type:'application/json'}),`analise-he-abs-backup-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`);aviso('Backup gerado.')}};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b){if(e.target.tagName==='DIALOG')e.target.close();return}const d=b.dataset;
  if(d.a==='fechar')b.closest('dialog').close();else if(d.a)ACT[d.a]();else if(d.r)relatorio(d.r,d.pid);else if(d.edi)editor(d.edi);
  else if(d.tm){S.tema=d.tm;salvar();const y=scrollY;render();scrollTo(0,y);$$('#dtem [data-tm]').forEach(x=>x.setAttribute('aria-pressed',x===b))}
  else if(d.tab){tab=d.tab;render();scrollTo(0,0)}else if('area'in d){area=d.area;const y=scrollY;render();scrollTo(0,y)}
  else if(d.f){filtro=d.f;$$('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));pinta()}else if(d.p)pessoa(d.p);
  else if(d.t){const r=b.closest('.res'),i=$('input',r),v=num(i.value),f=lista()[ix],p=calc(f).ps.find(p=>idp(f,p)===r.dataset.res),g=p.porM[r.dataset.m].g;if(!(v>0)||v>g+.005)return aviso(`Use um valor entre 0 e ${nf(g,2)} h.`);mudaAj(r.dataset.res,r.dataset.m,o=>{(o.g??={})[d.t]=r2((o.g[d.t]||0)+v)},`${h(v,2)} de ${curto(p)}: ${TIPOS[d.t].toLowerCase()}.`)}
  else if(d.un)mudaAj(d.res,d.m,o=>{delete o.g[d.un]},'Horas de volta para completar.');
  else if(d.del){const antes=S.f;S.f=S.f.filter(f=>f.key!==d.del);salvar();render();aviso('Fechamento excluído.',()=>{S.f=antes;salvar();render()})}
});
document.addEventListener('input',e=>{if(e.target.id==='busca'){busca=e.target.value;pinta()}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='arq'){importar(t.files[0]);t.value=''}else if(t.id==='arqb'){restaurar(t.files[0]);t.value=''}
  else if(t.id==='quem'){if(t.value)editor(t.value);t.value=''}
  else if(t.id==='lhe'||t.id==='lab'){const v=parseFloat(t.value),k=t.id==='lhe'?'he':'ab';if(v>0&&v<=100){S.lim[k]=v;salvar();aviso('Limite salvo.')}else t.value=S.lim[k]}
  else if(t.id==='anon'){S.anon=t.checked;salvar();const y=scrollY;render();scrollTo(0,y)}});
if(window.HC_DADOS&&!S.f.length){const d=interpretar(window.HC_DADOS);S.f=montar(d,'um',+d.emit.slice(0,4));try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){semMemoria=true}}
render();
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)&&!window.HC_DADOS){
  const havia=!!navigator.serviceWorker.controller,nova=w=>aviso('Nova versão disponível.',()=>w.postMessage('atualizar'),'Atualizar',true);
  navigator.serviceWorker.register('sw.js').then(r=>{if(r.waiting&&havia)nova(r.waiting);r.addEventListener('updatefound',()=>{const w=r.installing;w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)nova(w)})})}).catch(()=>{});
  let rec=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(havia&&!rec){rec=true;location.reload()}});
}
