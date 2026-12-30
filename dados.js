'use strict';
/* Análise HE/ABS: dados, leitura do relatório e contas */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MES=['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'];
const MESN=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const nf=(v,d=1)=>v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const h=(v,d=1)=>nf(v,d)+'\u00a0h', pc=(v,d=1)=>nf(v,d)+'%';
const soma=(a,f)=>a.reduce((t,x)=>t+f(x),0), r2=v=>Math.round(v*100)/100;
const cap=s=>s.toLowerCase().replace(/(^|[\s/])(?!(?:de|da|do|dos|das|e)\s)\S/g,c=>c.toUpperCase());
const acento=s=>s.replace(/Digestao/g,'Digestão').replace(/Clarificacao/g,'Clarificação').replace(/Manutencao/g,'Manutenção');
const rot=(k,l)=>{const[a,m]=k.split('-');return l?`${MESN[m-1]} de ${a}`:`${MES[m-1].toLowerCase()}/${a.slice(2)}`};
const KEY='horacheia:dados', TEMAS={noite:'Turno da noite',alvorada:'Alvorada',dia:'Meio-dia',bauxita:'Bauxita'};
const TIPOS={folga:'Folga ou compensação',banco:'Banco de horas',treino:'Treinamento',trab:'Trabalhou, faltou marcar',falta:'Ausência'};
const NOVO=()=>({v:1,f:[],anos:{},notas:{},aj:{},nm:{},lim:{he:2,ab:1.5},lp:2,cp:1,anon:false,tema:'noite'});
// troca o mês de um fechamento levando junto anotações e horas completadas
function trocaChave(d,de,para){const f=d.f.find(f=>f.key===de);if(!f||d.f.some(f=>f.key===para))return false;f.key=para;for(const o of[d.notas,d.aj])for(const k of Object.keys(o))if(k.startsWith(de+'|')){o[para+k.slice(de.length)]=o[k];delete o[k]}return true}
const chave=(a,m)=>`${a}-${String(m).padStart(2,'0')}`;
// fechamento que cruza dois meses leva o nome do primeiro
function mesInicial(d){for(const f of d.f){const[a,m]=f.key.split('-').map(Number),[p,q]=f.partes;if(f.partes.length===2&&q===m&&q===p%12+1)trocaChave(d,f.key,chave(p===12?a-1:a,p))}d.cp=1;return d}
let S=NOVO(), semMemoria=false;
function validar(d){
  const n=v=>typeof v==='number'&&isFinite(v)&&v>=0, ob=o=>o&&typeof o==='object'&&!Array.isArray(o);
  if(!d||d.v!==1||!Array.isArray(d.f)||!ob(d.notas)||!n(d.lim?.he)||!n(d.lim?.ab))return null;
  const okF=f=>{
    if(!/^\d{4}-\d{2}$/.test(f?.key)||!Array.isArray(f.partes)||!f.partes.every(m=>m>=1&&m<=12)||!Array.isArray(f.pessoas)||!ob(f.areas))return false;
    for(const p of f.pessoas){if(typeof p.id!=='string'||typeof p.nome!=='string'||!ob(p.m))return false;
      for(const c of Object.values(p.m))if(![c.n,c.a,c.f].every(n)||!Object.values(c.x||{}).every(n)||!Object.values(c.o||{}).every(n))return false}
    return true};
  if(!d.f.every(okF))return null;const anos=ob(d.anos)?d.anos:{};
  if(!Object.entries(anos).every(([k,v])=>/^\d{4}$/.test(k)&&Array.isArray(v?.f)&&v.f.length&&v.f.every(okF)))return null;
  const aj=ob(d.aj)?d.aj:{};
  for(const q of Object.values(aj)){if(!ob(q))return null;for(const m of Object.values(q)){if(!ob(m))return null;
    if(!Object.entries(m.g||{}).every(([k,v])=>TIPOS[k]&&n(v)))return null;
    if(!Object.values(m.ov||{}).every(o=>n(o?.de)&&n(o?.para)))return null}}
  const lim=!d.lp&&d.lim.he===5&&d.lim.ab===3?{he:2,ab:1.5}:{he:d.lim.he||2,ab:d.lim.ab||1.5};
  const pronto={...NOVO(),f:d.f,anos,notas:d.notas,aj,nm:ob(d.nm)?d.nm:{},lim,anon:!!d.anon,tema:TEMAS[d.tema]?d.tema:'noite'};
  return d.cp?pronto:mesInicial(pronto);
}
try{const t=localStorage.getItem(KEY);if(t){const d=validar(JSON.parse(t));if(d)S=d}}catch(e){semMemoria=true}

/* ---------- leitura do XLSX (sem biblioteca) ---------- */
async function abrirZip(buf){
  const v=new DataView(buf),u=new Uint8Array(buf);let e=u.length-22;
  while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;
  if(e<0)throw Error('Este arquivo não é um .xlsx válido.');
  let p=v.getUint32(e+16,true);const n=v.getUint16(e+10,true),o={};
  for(let i=0;i<n;i++){
    const met=v.getUint16(p+10,true),tam=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),off=v.getUint32(p+42,true);
    // o HRES102 grava os caminhos com barra invertida
    const nome=new TextDecoder().decode(u.subarray(p+46,p+46+nl)).replace(/\\/g,'/');
    o[nome]=async()=>{const s=off+30+v.getUint16(off+26,true)+v.getUint16(off+28,true),b=u.subarray(s,s+tam);
      if(!met)return new TextDecoder().decode(b);
      return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()};
    p+=46+nl+xl+cl;
  }
  return o;
}
async function lerXlsx(buf){
  const z=await abrirZip(buf),dom=t=>new DOMParser().parseFromString(t,'application/xml'),tag=(n,t)=>[...n.getElementsByTagNameNS('*',t)];
  const ss=z['xl/sharedStrings.xml']?tag(dom(await z['xl/sharedStrings.xml']()),'si').map(s=>tag(s,'t').map(t=>t.textContent).join('')):[];
  const fl=Object.keys(z).filter(k=>/^xl\/(worksheets\/)?sheet\d*\.xml$/i.test(k)).sort((a,b)=>a.length-b.length||a.localeCompare(b))[0];
  if(!fl)throw Error('Não encontrei nenhuma planilha dentro do arquivo.');
  return tag(dom(await z[fl]()),'row').map(r=>{const o={};for(const c of tag(r,'c')){const col=c.getAttribute('r').replace(/\d/g,''),t=c.getAttribute('t');
    let x=t==='inlineStr'?tag(c,'t').map(q=>q.textContent).join(''):tag(c,'v')[0]?.textContent??'';
    if(t==='s')x=ss[+x]??'';x=x.trim();if(x!=='')o[col]=x}return o});
}
const num=x=>{if(x==null)return 0;let s=String(x).trim();if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');const n=Number(s);return isFinite(n)?n:0};
function interpretar(rows){
  let mc=null,sc=null,area='',pes=null,total=false,emit='',usa=false;const areas={},ps=[],tot={},novas=new Set();
  const cel=(o,m)=>o[m]??={n:0,x:{},a:0,f:0,o:{}};
  for(const r of rows){
    const vals=Object.entries(r),jan=vals.find(([,v])=>v.toUpperCase()==='JAN');
    const rod=vals.find(([,v])=>/HRES102/i.test(v));
    if(rod){const d=rod[1].match(/(\d{2})\/(\d{2})\/(\d{4})/);if(d)emit=`${d[3]}-${d[2]}-${d[1]}`;continue}
    if(jan){mc={};for(const[c,v]of vals){const i=MES.indexOf(v.toUpperCase().slice(0,3));if(i>=0&&v.length<=4)mc[c]=i+1}
      const s=vals.find(([,v])=>/^situaç/i.test(v));if(s)sc=s[0];continue}
    if(/^total da empresa/i.test(r.A||'')){total=true;const s=vals.find(([,v])=>/^situaç/i.test(v));if(s)sc=s[0];continue}
    if(/^\d{4,6}$/.test(r.A||'')&&r.B&&!(sc&&r[sc])&&vals.length===2){if(area!==r.A)pes=null;area=r.A;areas[area]=acento(cap(r.B));continue}
    if(!mc||!sc||!r[sc])continue;
    if(!total&&r.A&&r.B){pes=ps.find(p=>p.id===r.A&&p.area===area);if(!pes){pes={id:r.A,nome:cap(r.B),area,m:{}};ps.push(pes)}}
    const alvo=total?tot:pes?.m;if(!alvo)continue;
    const s=r[sc];
    for(const c in mc){if(r[c]==null)continue;const v=num(r[c]);
      if(/^%|^percentual/i.test(s)){if(v&&!total)usa=true;continue}
      if(!v)continue;const o=cel(alvo,mc[c]),e=s.match(/extra\D*(\d+)\s*%/i);
      if(/^horas normais/i.test(s))o.n+=v;else if(e)o.x[e[1]]=(o.x[e[1]]||0)+v;
      else if(/^aus/i.test(s))o.a+=v;else if(/^f[ée]rias/i.test(s))o.f+=v;
      else{o.o[s]=(o.o[s]||0)+v;novas.add(s)}
    }
  }
  if(!ps.length)throw Error('Não reconheci o formato. O app lê o relatório HRES102, “Resumo de Horas Anual”.');
  const meses=[...new Set(ps.flatMap(p=>Object.keys(p.m).map(Number)))].sort((a,b)=>a-b);
  if(!meses.length)throw Error('O relatório não tem horas lançadas em nenhum mês.');
  // confere a soma das pessoas com o total impresso no próprio relatório
  const conf=[];const sx=o=>soma(Object.values(o?.x||{}),x=>x);
  if(total)for(const m of meses)for(const[k,g]of[['Horas normais',o=>o?.n||0],['Horas extras',sx],['Ausências',o=>o?.a||0],['Férias',o=>o?.f||0]]){
    const a=soma(ps,p=>g(p.m[m])),b=g(tot[m]);if(Math.abs(a-b)>.01*ps.length+.02)conf.push(`${k} em ${MES[m-1]}: pessoas somam ${h(a,2)}, total diz ${h(b,2)}`)}
  return {emit,areas,pessoas:ps,meses,conf,temTotal:total,novas:[...novas],usa};
}
function sugere(d){ // mês e ano mais prováveis do fechamento
  const an=+(d.emit.slice(0,4)||new Date().getFullYear()),me=+(d.emit.slice(5,7)||12),vira=d.meses.length===2&&d.meses[0]===1&&d.meses[1]===12;
  if(vira)return{mes:12,ano:an-1};const u=d.meses.at(-1);return{mes:d.meses.length===2&&d.meses[0]+1===u?d.meses[0]:u,ano:me<u?an-1:an}}
function montar(d,modo,ano,mes){
  const mk=(ms,a,mes)=>({key:chave(a,mes),emit:d.emit,partes:ms,areas:d.areas,
    pessoas:d.pessoas.map(p=>({id:p.id,nome:p.nome,area:p.area,m:Object.fromEntries(ms.filter(m=>p.m[m]).map(m=>[m,p.m[m]]))})).filter(p=>Object.keys(p.m).length)});
  if(modo==='um'){const vira=d.meses.length===2&&d.meses[0]===1&&d.meses[1]===12;return[mk(vira?[12,1]:d.meses,ano,mes||sugere(d).mes)]}
  return d.meses.map(m=>mk([m],ano,m));
}

/* ---------- contas ---------- */
const zero=()=>({n:0,x:{},a:0,f:0,o:{}});
const cx=c=>soma(Object.values(c.x||{}),x=>x), co=c=>soma(Object.values(c.o||{}),x=>x);
let exemplo=null, exAj={}, exNt={};
const AJ=()=>exemplo?exAj:S.aj, NT=()=>exemplo?exNt:S.notas, idp=(f,p)=>(f.src||'')+f.key+'|'+p.area+'|'+p.id;
const CAMPOS={n:'Horas normais',x60:'Extra 60%',x100:'Extra 100%',a:'Ausências',f:'Férias'};
const lerCampo=(c,k)=>k[0]==='x'?(c.x?.[k.slice(1)]||0):c[k];
function referencias(f){ // jornada mais comum da área em cada mês, sempre pelo relatório original
  const o={};
  for(const a of Object.keys(f.areas))for(const m of f.partes){
    const v=f.pessoas.filter(p=>p.area===a&&p.m[m]).map(p=>{const c=p.m[m];return r2(c.n+c.a+c.f+co(c))}),q=[];
    for(const x of v){const g=q.find(g=>Math.abs(g.x-x)<=.03);g?g.k++:q.push({x,k:1})}
    q.sort((a,b)=>b.k-a.k||b.x-a.x);if(q[0]&&q[0].k>=2&&q[0].k>=v.length*.4)o[a+m]=q[0].x;
  }return o;
}
function mesDe(p,m,R,aj){
  const b=p.m[m]||zero(),c={n:b.n,a:b.a,f:b.f,x:{...b.x},o:{...b.o}},A=aj?.[m];let edit=false;
  for(const[k,o]of Object.entries(A?.ov||{}))if(CAMPOS[k]&&Math.abs(lerCampo(b,k)-o.de)<.005){edit=true;if(k[0]==='x')c.x[k.slice(1)]=o.para;else c[k]=o.para}
  let g=R?R-(c.n+c.a+c.f+co(c)):0;if(g<.1)g=0;const g0=r2(g);let ab=0;const cls={};
  for(const[k,v]of Object.entries(A?.g||{})){const u=Math.min(v,g);if(u<=0)continue;g-=u;cls[k]=r2(u);if(k==='falta')c.a+=u;else if(k==='trab')c.n+=u;else ab+=u}
  if(g<.05)g=0;
  return {n:c.n,x:cx(c),x60:c.x[60]||0,x100:c.x[100]||0,a:c.a,f:c.f,o:co(c)+ab,g:0,sm:r2(g),g0, // sem marcação vale zero: sm fica só para consulta
    eq:soma(Object.entries(c.x),([k,v])=>v*(1+k/100)),cls,edit};
}
const taxas=t=>({he:t.n?100*t.x/t.n:0,ab:t.n+t.a?100*t.a/(t.n+t.a):0});
const SOM=['n','x','x60','x100','a','f','o','g','sm','g0','eq'];
function calc(f,area=''){
  const ref=referencias(f),T=Object.fromEntries(SOM.map(k=>[k,0])),aj=AJ();
  const ps=f.pessoas.filter(p=>!area||p.area===area).map(p=>{
    const t=Object.fromEntries(SOM.map(k=>[k,0])),porM={},A=aj[idp(f,p)];let edit=false;
    for(const m of f.partes){const l=porM[m]=mesDe(p,m,ref[p.area+m],A);edit||=l.edit||Object.keys(l.cls).length>0;for(const k of SOM)t[k]+=l[k]}
    return {...p,nome:S.nm[p.id]||p.nome,...t,porM,edit,...taxas(t)}});
  for(const p of ps)for(const k of SOM)T[k]+=p[k];
  return {ps,...T,...taxas(T),abMax:T.n+T.a+T.g?100*(T.a+T.g)/(T.n+T.a+T.g):0,nEdit:ps.filter(p=>p.edit).length};
}
const acima=p=>p.he>S.lim.he||p.ab>S.lim.ab;
// cor do tanque: verde até metade do limite, amarelo até o limite, vermelho acima
const nivel=ab=>ab>S.lim.ab?3:ab>S.lim.ab/2?2:1, NIV=['','baixo','médio','alto'], corAb=ab=>`var(--n${nivel(ab)})`;
const faixas=()=>[`até ${nf(S.lim.ab/2,2)}%`,`até ${nf(S.lim.ab,2)}%`,`acima de ${nf(S.lim.ab,2)}%`];
const peso=p=>Math.max(p.he/S.lim.he,p.ab/S.lim.ab)+(p.g?.05:0);
const nomeP=p=>S.anon?'Matrícula '+p.id:p.nome;
const curto=p=>{if(S.anon)return p.id;const w=p.nome.split(' ').filter((x,i,v)=>v.length<3||i<v.length-1||!/^(filho|junior|júnior|neto|sobrinho|segundo)$/i.test(x));return w.length>1?`${w[0]} ${w[w.length-1]}`:w[0]};
const plural=(n,a,b)=>n===1?a:b.replace('#',['','','Duas','Três','Quatro','Cinco'][n]||n);
const lista=()=>exemplo?exemplo:[...S.f].sort((a,b)=>a.key.localeCompare(b.key));
function achados(c){
  const L=[],conc=k=>{const q=c.ps.filter(p=>p[k]>0).sort((a,b)=>b[k]-a[k]);let s=0,n=0;while(n<q.length&&s<c[k]*.75)s+=q[n++][k];return{q:q.slice(0,n),s:100*s/c[k]}};
  if(c.g>0)L.push(['g',`${h(c.g)} sem informação`,c.ps.filter(p=>p.g).map(p=>`${curto(p)} (${h(p.g)})`).join(', ')+`. Se tudo for ausência, o absenteísmo vai de ${pc(c.ab)} para ${pc(c.abMax)}.`]);
  const d=c.ps.filter(p=>p.x>=1&&p.a>=1);
  if(d.length)L.push(['x',plural(d.length,`${curto(d[0])} aparece nos dois lados`,'# pessoas aparecem nos dois lados'),d.slice(0,4).map(p=>`${curto(p)}: ${h(p.x)} extras e ${h(p.a)} ausentes`).join('; ')+'. A extra pode estar só repondo a ausência.']);
  if(c.a>0){const r=conc('a');L.push(['a',`${plural(r.q.length,'Uma pessoa responde','# pessoas respondem')} por ${pc(r.s,0)} das ausências`,r.q.length>5?'A ausência está espalhada. Procure causa comum: escala, transporte, clima do turno.':r.q.map(p=>`${curto(p)} (${h(p.a)})`).join(', ')+'.'])}
  if(c.x>0){const r=conc('x');L.push(['x',`${plural(r.q.length,'Uma pessoa faz','# pessoas fazem')} ${pc(r.s,0)} da hora extra`,r.q.slice(0,5).map(p=>`${curto(p)} (${h(p.x)})`).join(', ')+(r.q.length<=3&&c.ps.length>4?'. Conhecimento concentrado ou carga mal dividida?':'.')])}
  if(c.x>0&&c.x100/c.x>=.3)L.push(['x',`${pc(100*c.x100/c.x,0)} da hora extra foi a 100%`,`As ${h(c.x)} extras custam o equivalente a cerca de ${h(c.eq)} normais, sem encargos.`]);
  return L;
}
/* ---------- ano ---------- */
const MIN=i=>MESN[i-1].toLowerCase(), mesF=f=>+f.key.slice(5);
function anoSugerido(d){const an=+(d.emit.slice(0,4)||new Date().getFullYear()),me=+(d.emit.slice(5,7)||12);return me<d.meses.at(-1)?an-1:an}
const montarAno=(d,ano)=>({emit:d.emit,f:montar(d,'mes',ano).map(f=>({...f,src:'A'}))});
// meses com bem menos horas por pessoa que os outros: provável período cortado
function mesesCurtos(L){const v=L.map(f=>{const q=f.pessoas.map(p=>soma(Object.values(p.m),c=>c.n+c.a+c.f+co(c))).sort((a,b)=>a-b);return{m:mesF(f),h:q[q.length>>1]||0}}),mx=Math.max(...v.map(x=>x.h),130);return v.filter(x=>x.h<mx*.7)}
function trimestres(L){return[0,1,2,3].map(q=>{const F=L.filter(f=>Math.floor((mesF(f)-1)/3)===q);return F.length?{q:q+1,f:0,...totalAno(F),f:0,ms:F.map(f=>MES[mesF(f)-1].toLowerCase()).join(', ')}:null}).filter(Boolean)}
function achadosAno(L){
  const A=[],M=L.map(f=>{const c=calc(f,area);return{m:mesF(f),he:c.he,ab:c.ab,x:c.x,a:c.a}}),T=totalAno(L),R=acumulado(L);if(M.length<2)return A;
  for(const[k,t,l,z]of[['ab','ausência',S.lim.ab,'a'],['he','hora extra',S.lim.he,'x']]){const p=[...M].sort((a,b)=>b[k]-a[k])[0],n=M.filter(m=>m[k]>l).length;if(p[k]>0)A.push([z,`${MESN[p.m-1]} foi o pico de ${t}`,`Chegou a ${pc(p[k])}, contra ${pc(T[k])} no ano. ${n?`${n===1?'1 mês passou':n+' meses passaram'} do limite de ${pc(l)}.`:`Nenhum mês passou do limite de ${pc(l)}.`}`])}
  const s1=L.filter(f=>mesF(f)<=6),s2=L.filter(f=>mesF(f)>6);
  if(s1.length>=3&&s2.length>=3){const a=totalAno(s1),b=totalAno(s2),d=b.ab-a.ab;A.push(['a',Math.abs(d)<.1?'Os dois semestres empataram na ausência':d>0?'A ausência piorou no segundo semestre':'A ausência melhorou no segundo semestre',`Absenteísmo de ${pc(a.ab)} para ${pc(b.ab)}. Hora extra ${Math.abs(a.he-b.he)<.05?'estável em '+pc(b.he):`de ${pc(a.he)} para ${pc(b.he)}`}.`])}
  for(const[k,t,z]of[['a','da ausência do ano','a'],['x','da hora extra do ano','x']]){const q=R.filter(o=>o[k]>0).sort((a,b)=>b[k]-a[k]);let s=0,n=0;while(n<q.length&&s<T[k]*.6)s+=q[n++][k];if(n)A.push([z,`${plural(n,'Uma pessoa concentra','# pessoas concentram')} ${pc(100*s/T[k],0)} ${t}`,q.slice(0,Math.min(n,5)).map(o=>`${curto(o.p)} (${h(o[k])})`).join(', ')+'.'])}
  const seg=linhasMapa(L).map(o=>{let mx=0,c=0;for(let i=1;i<=12;i++){c=o.m[i]&&acima(o.m[i])?c+1:0;mx=Math.max(mx,c)}return{p:o.p,mx}}).filter(o=>o.mx>=3).sort((a,b)=>b.mx-a.mx);
  if(seg.length)A.push(['a',`${plural(seg.length,'Uma pessoa passou','# pessoas passaram')} do limite por 3 meses seguidos ou mais`,seg.slice(0,5).map(o=>`${curto(o.p)} (${o.mx} meses)`).join(', ')+'. Isso já é padrão, não acaso.']);
  if(M.length>=6){const md=k=>soma(M,m=>m[k])/M.length,ma=md('ab'),mh=md('he'),va=soma(M,m=>(m.ab-ma)**2),vh=soma(M,m=>(m.he-mh)**2),r=va&&vh?soma(M,m=>(m.ab-ma)*(m.he-mh))/Math.sqrt(va*vh):0;if(r>=.6)A.push(['x','Ausência e hora extra sobem juntas','Nos meses com mais ausência também houve mais extra. Sugere cobertura de falta, mas não prova a causa.'])}
  return A;
}
