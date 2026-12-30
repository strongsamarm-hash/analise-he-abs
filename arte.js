'use strict';
/* Análise HE/ABS: a planta desenhada. O mesmo desenho serve à tela e aos relatórios em PNG. */
let uid=0;
const pol=(x,y,r,g)=>[x+r*Math.sin(g*Math.PI/180),y-r*Math.cos(g*Math.PI/180)].map(v=>v.toFixed(1)).join(' ');
const arco=(x,y,r,a,b)=>`M${pol(x,y,r,a)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${pol(x,y,r,b)}`;
/* manômetro: 0 a max % de hora extra, de -120° a 120°; a faixa quente começa no limite */
function manometro(x,y,r,v,lim,max,num){
  const A=q=>-120+240*Math.min(q,max)/max,g=A(v),pas=max>8?2:1;let t='';
  const nz=num?.145:.27;for(let i=0;i<=max;i+=num?pas:5){const[a,b]=pol(x,y,r*(num?.62:.54),A(i)).split(' ');t+=`<path d="M${pol(x,y,r*.86,A(i))}L${pol(x,y,r*.75,A(i))}" stroke="var(--fk)" stroke-width="${r*.03}"/><text x="${a}" y="${(+b+r*nz*.36).toFixed(1)}" font-size="${(r*nz).toFixed(2)}" text-anchor="middle" fill="var(--fk)" opacity=".72" class="t6">${i}</text>`}
  return`<circle cx="${x}" cy="${y}" r="${r}" fill="var(--met2)"/><circle cx="${x}" cy="${y}" r="${r*.9}" fill="var(--fc)"/><path d="${arco(x,y,r*.8,-120,A(lim))}" fill="none" stroke="var(--ok)" stroke-width="${r*.13}"/><path d="${arco(x,y,r*.8,A(lim),120)}" fill="none" stroke="var(--al)" stroke-width="${r*.13}"/>${t}<text x="${x}" y="${y+r*(num?.56:.66)}" font-size="${(r*(num?.3:.46)).toFixed(2)}" text-anchor="middle" fill="var(--fk)" class="t8">HE</text><g class="ag" style="transform-origin:${x}px ${y}px;--g:${g.toFixed(1)}deg" transform="rotate(${g.toFixed(1)})"><path d="M${x-r*.07} ${y+r*.16}L${x} ${y-r*.7}L${x+r*.07} ${y+r*.16}z" fill="var(--fk)"/></g><circle cx="${x}" cy="${y}" r="${r*.13}" fill="var(--fk)"/>`;
}
/* vapor: uma nuvem a cada ponto percentual de hora extra */
function vapor(x,y,v,k=1){const n=Math.min(7,Math.ceil(v));let s='';for(let i=0;i<n;i++)s+=`<circle class="vp" style="animation-delay:${(-i*.55).toFixed(2)}s" cx="${x+(i%2?1:-1)*k*(2+i*1.6)}" cy="${y-k*(4+i*7)}" r="${k*(5+i*1.5)}" fill="var(--st)" opacity="${(.85-i*.09).toFixed(2)}"/>`;return s}
/* visor: do topo (100%) para baixo. ar = ausência, névoa = sem informação, líquido = trabalhado */
function visor(x,y,w,H,rx,t,faixa,lim,anda){
  const B=t.n+t.a+t.g,id='c'+(++uid);if(!B)return`<rect x="${x}" y="${y}" width="${w}" height="${H}" rx="${rx}" fill="var(--met2)"/><path d="M${x+w*.25} ${y+H*.5}h${w*.5}" stroke="var(--met)" stroke-width="4" stroke-linecap="round"/>`;
  const N=nivel(100*t.a/(t.n+t.a||1)),px=p=>Math.min(H,H*p/faixa),ya=px(100*t.a/B),yg=px(100*(t.a+t.g)/B),o=w*.09,ond=q=>`M${x-w} ${y+yg+q}`+Array.from({length:6},(_,i)=>`q${w/4} ${i%2?o:-o} ${w/2} 0`).join('')+`V${y+H+9}H${x-w}z`;
  return`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${H}" rx="${rx}"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${H}" fill="var(--vid)"/>${t.a>0||t.g>0?`<path class="${anda?'on2':''}" d="${ond(-o*.7)}" fill="var(--n${N}b)"/><path class="${anda?'on1':''}" d="${ond(0)}" fill="var(--n${N})"/>`:`<rect x="${x}" y="${y}" width="${w}" height="${H}" fill="var(--n${N})"/><rect x="${x}" y="${y}" width="${w}" height="${H*.05}" fill="var(--n${N}b)"/>`}${t.g>0?`<rect x="${x}" y="${y+ya}" width="${w}" height="${Math.max(yg-ya,3)}" fill="var(--nev)"/>${yg-ya>12?`<text x="${x+w/2}" y="${y+(ya+yg)/2+w*.13}" font-size="${Math.min(w*.4,(yg-ya)*.9)}" text-anchor="middle" class="t8" fill="var(--nevt)">?</text>`:''}`:''}<rect x="${x+w*.12}" y="${y}" width="${w*.12}" height="${H}" fill="#fff" opacity=".16"/></g><path d="M${x-2} ${y+px(lim)}h${w+4}" stroke="var(--al)" stroke-width="2" stroke-dasharray="4 3"/>`;
}
/* plaqueta que identifica o visor, no mesmo branco do mostrador HE */
const placa=(x,y,w,H)=>`<rect x="${x-w/2}" y="${y}" width="${w}" height="${H}" rx="${H*.3}" fill="var(--fc)" stroke="var(--met2)" stroke-width="${H*.1}"/><text x="${x}" y="${(y+H*.82).toFixed(1)}" font-size="${(H*.86).toFixed(1)}" text-anchor="middle" fill="var(--fk)" class="t8">ABS</text>`;
const metal=id=>`<linearGradient id="${id}"><stop offset="0" stop-color="var(--met2)"/><stop offset=".28" stop-color="var(--met)"/><stop offset=".62" stop-color="var(--met)"/><stop offset="1" stop-color="var(--met2)"/></linearGradient>`;
/* tanque de uma pessoa, em 120 x 196. O visor mostra a faixa de 80% a 100% da jornada */
function tanque(p,anda=true){
  const m='m'+(++uid),al=acima(p);
  return`<defs>${metal(m)}</defs><path d="M-6 170H126" stroke="var(--met2)" stroke-width="9"/><path d="M-6 168H126" stroke="var(--met)" stroke-width="2" opacity=".6"/>${vapor(48,40,p.he).replaceAll('--st','--vap')}<path d="M34 150v34M86 150v34" stroke="var(--met2)" stroke-width="8"/><path d="M26 185h16M78 185h16" stroke="var(--met2)" stroke-width="5" stroke-linecap="round"/><rect x="41" y="42" width="14" height="16" fill="var(--met2)"/><rect x="36" y="40" width="24" height="6" rx="3" fill="var(--met)"/>
  <rect x="14" y="52" width="92" height="112" rx="32" fill="url(#${m})"/><path d="M14 88H106M14 138H106" stroke="var(--met2)" stroke-width="1.5" opacity=".55"/>
  ${al?`<rect x="76" y="42" width="16" height="13" rx="6" fill="var(--al)" class="${anda?'gi':''}"/><rect x="73" y="53" width="22" height="5" rx="2" fill="var(--met2)"/>`:''}
  <rect x="26" y="66" width="36" height="88" rx="13" fill="var(--met2)"/>${visor(29,69,30,82,10,p,20,S.lim.ab,anda)}${placa(44,147,25,12.5)}
  ${manometro(84,92,20,p.he,S.lim.he,10)}<path d="M84 112v12" stroke="var(--met2)" stroke-width="4"/>${p.f>0?`<g><rect x="67" y="126" width="33" height="19" rx="4" fill="var(--fc)"/><circle cx="83.500" cy="138" r="5" fill="#ffb400"/><path d="M71 141.500h25" stroke="var(--fk)" stroke-width="1.500"/><path d="M83.500 128.500v2M75 132l1.500 1.500M92 132l-1.500 1.500" stroke="#ffb400" stroke-width="1.500"/></g>`:''}`;
}
/* a máquina da equipe, em 390 x 300. O visor grande mostra de 90% a 100% */
function maquina(c,anda=true){
  const m='m'+(++uid);
  return`<defs>${metal(m)}</defs><path d="M170 226H290V190" fill="none" stroke="var(--met2)" stroke-width="16" stroke-linejoin="round"/><path d="M170 222H286V190" fill="none" stroke="var(--met)" stroke-width="3" opacity=".7"/>${vapor(100,56,c.he*2,1.7)}
  <path d="M54 250v46M156 250v46" stroke="var(--met2)" stroke-width="15"/><path d="M38 296h32M140 296h32" stroke="var(--met2)" stroke-width="8" stroke-linecap="round"/><rect x="90" y="54" width="24" height="26" fill="var(--met2)"/><rect x="82" y="51" width="40" height="9" rx="4" fill="var(--met)"/>
  <rect x="24" y="72" width="164" height="196" rx="54" fill="url(#${m})"/><path d="M24 126H188M24 222H188" stroke="var(--met2)" stroke-width="2" opacity=".55"/>
  <rect x="46" y="92" width="78" height="156" rx="24" fill="var(--met2)"/>${visor(51,97,68,146,20,c,10,S.lim.ab,anda)}${placa(85,238,50,23)}
  ${[100,98,96,94,92,90].map((v,i)=>`<path d="M127 ${97+i*29.2}h8" stroke="var(--fk2)" stroke-width="2"/><text x="139" y="${101+i*29.2}" font-size="11" class="t6" fill="var(--fk2)">${v}%</text>`).join('')}
  ${manometro(290,136,72,c.he,S.lim.he,6,true)}<path d="M282 206h16v20h-16z" fill="var(--met)"/>`;
}
/* horizonte da refinaria, em 800 x 170 */
const HOR=`<g fill="var(--sil)"><path d="M0 170V128h40V96h12v32h34V62h9v66h16V44h10v84h30v-30a24 24 0 0 1 48 0v30h16v-30a24 24 0 0 1 48 0v30h22V74h26v54h14V24h12v104h12V52h10v76h44V88h70v40h20V60h8v68h10V36h11v92h30v-24a28 28 0 0 1 56 0v24h26V80h40v48h14V20h10v108h22V70h60v58h40v42z"/><path d="M95 78L121 60M343 66L365 48M516 72L534 54M652 40L674 74" stroke="var(--sil)" stroke-width="3"/></g><g fill="var(--luz)"><circle cx="90" cy="70" r="2.500"/><circle cx="116" cy="52" r="2.500"/><circle cx="347" cy="32" r="2.500"/><circle cx="528" cy="44" r="2.500"/><circle cx="655" cy="28" r="2.500"/><rect x="420" y="100" width="5" height="7"/><rect x="436" y="100" width="5" height="7"/><rect x="452" y="100" width="5" height="7"/><rect x="704" y="84" width="5" height="7"/><rect x="722" y="84" width="5" height="7"/></g>`;
const FUMO=`<g fill="var(--st)" opacity=".3">${[[347,18],[528,28],[655,14]].map(([x,y])=>[0,1,2,3].map(i=>`<circle cx="${x+i*11}" cy="${y-i*7}" r="${5+i*4}"/>`).join('')).join('')}</g>`;
/* evolução: acima da linha, pressão; abaixo, nível que caiu */
function espelho(pts,W,H0){
  const lot=pts.length>6,H=lot?H0-20:H0,halo='stroke="var(--bg)" stroke-width="4" paint-order="stroke"';
  const mx=Math.max(...pts.flatMap(p=>[p.he,p.ab]),S.lim.he,S.lim.ab)*1.25,z=H/2,k=(H/2-26)/mx,cw=(W-50)/pts.length,bw=Math.min(cw*.5,W*.13);
  let s=`<path d="M46 ${z-S.lim.he*k}H${W}M46 ${z+S.lim.ab*k}H${W}" stroke="var(--al)" stroke-width="2" stroke-dasharray="6 5"/><text x="0" y="${z-S.lim.he*k+5}" font-size="14" class="t6" fill="var(--alt)">+${nf(S.lim.he)}</text><text x="0" y="${z+S.lim.ab*k+5}" font-size="14" class="t6" fill="var(--alt)">−${nf(S.lim.ab)}</text>`;
  pts.forEach((p,i)=>{const x=50+cw*i+cw/2;s+=`<rect x="${x-bw/2}" y="${z-p.he*k}" width="${bw}" height="${p.he*k}" rx="5" fill="var(--hot)"/><rect x="${x-bw/2}" y="${z}" width="${bw}" height="${p.ab*k}" rx="5" fill="${corAb(p.ab)}"/><text x="${x}" y="${z-p.he*k-8}" text-anchor="middle" font-size="${lot?14:16}" ${halo} class="t6" fill="var(--ink)">${nf(p.he)}</text><text x="${x}" y="${z+p.ab*k+20}" text-anchor="middle" font-size="${lot?14:16}" ${halo} class="t6" fill="var(--ink)">${nf(p.ab)}</text>${lot?`<text x="${x}" y="${H0-4}" font-size="14" text-anchor="middle" fill="var(--mut)" class="t6">${esc(p.r.slice(0,3))}</text>`:`<text x="${x+bw/2+6}" y="${z-6}" font-size="14" fill="var(--mut)" class="t4">${esc(p.r)}</text>`}`});
  return s+`<path d="M46 ${z}H${W}" stroke="var(--ink)" stroke-width="3"/>`;
}

/* mapa do ano: uma linha por pessoa, um quadro por mês. Metade de cima é extra, de baixo é ausência */
const nomeMapa=p=>{const w=curto(p).split(' ');return S.anon||w.length<2?w[0]:`${w[0]} ${w[1][0]}.`};
function mapa(R,N=30){
  const X=112,c=22,H=30+R.length*28,f=(v,l)=>v>0?Math.min(1,.28+.72*v/(l*3)).toFixed(2):0;
  return{H,s:MES.map((m,i)=>`<text x="${X+i*c+c/2-1}" y="16" font-size="11" class="t6" text-anchor="middle" fill="var(--mut)">${m[0]}</text>`).join('')+R.map((o,j)=>{const y=26+j*28;return`<text x="0" y="${y+16}" font-size="12.500" class="t6" fill="var(--ink)">${esc(nomeMapa(o.p))}</text>`+MES.map((_,i)=>{const p=o.m[i+1],x=X+i*c;if(!p)return`<rect x="${x+8}" y="${y+10}" width="4" height="4" rx="2" fill="var(--line)"/>`;return`<rect x="${x}" y="${y}" width="20" height="24" rx="5" fill="var(--pan)"/><path d="M${x} ${y+11.500}V${y+5}q0-5 5-5h10q5 0 5 5v6.500z" fill="var(--hot)" opacity="${f(p.he,S.lim.he)}"/><path d="M${x} ${y+12.500}v6.500q0 5 5 5h10q5 0 5-5v-6.500z" fill="${corAb(p.ab)}" opacity="${p.a>0?1:0}"/>${acima(p)?`<rect x="${x+.75}" y="${y+.75}" width="18.500" height="22.500" rx="4.500" fill="none" stroke="var(--al)" stroke-width="1.750"/>`:''}`}).join('')}).join('')};
}
/* ---------- relatórios em PNG ---------- */
const VARS=['c0','c1','sil','luz','bg','ink','mut','pan','line','met','met2','liq','liq2','vid','nev','nevt','hot','hott','st','vap','n1','n1b','n2','n2b','n3','n3b','fc','fk','fk2','ok','al','alt','ceu','astro'];
let FT=null;
async function fontes(){
  if(FT)return FT;const f=async u=>{const b=await(await fetch(u)).blob();return new Promise((r,j)=>{const l=new FileReader();l.onload=()=>r(l.result);l.onerror=j;l.readAsDataURL(b)})};
  const[a,b,c]=window.HC_FONTES||await Promise.all(['fonts/titulo.woff2','fonts/texto.woff2','fonts/texto6.woff2'].map(f));
  return FT=`@font-face{font-family:Titulo;font-weight:800;src:url(${a})}@font-face{font-family:Texto;font-weight:400;src:url(${b})}@font-face{font-family:Texto;font-weight:600;src:url(${c})}`;
}
const med=document.createElement('canvas').getContext('2d');
function quebra(s,fo,w){med.font=fo;const L=[];for(const p of s.split(' ')){const u=L.at(-1);if(u&&med.measureText(u+' '+p).width<=w)L[L.length-1]=u+' '+p;else L.push(p)}return L}
const W=1080,M=64;
function folha(){ // pequeno montador: vai empilhando blocos de cima para baixo
  const P={y:0,s:'',
    t(s,x,y,z,c='ink',cl='t4',a='start'){P.s+=`<text x="${x}" y="${y}" font-size="${z}" class="${cl}" fill="var(--${c})" text-anchor="${a}">${esc(s).replace(/ {2,}/g,m=>'\u00a0'.repeat(m.length+1))}</text>`},
    par(s,z,c,cl,w=W-2*M,x=M,lh=1.35){const fo=`${cl==='t8'?800:cl==='t6'?600:400} ${z}px ${cl==='t8'?'Titulo':'Texto'}`;for(const l of quebra(s,fo,w)){P.y+=z*lh;P.t(l,x,P.y,z,c,cl)}},
    capa(tit,sub,H){P.s+=`<defs><linearGradient id="ceu" x2="0" y2="1"><stop stop-color="var(--c0)"/><stop offset="1" stop-color="var(--c1)"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#ceu)"/><circle cx="${W-170}" cy="150" r="66" fill="var(--astro)"/><svg x="0" y="${H-235}" width="${W}" height="235" viewBox="0 0 800 174" preserveAspectRatio="none" overflow="visible">${FUMO}${HOR}</svg>`;
      P.t('Análise HE/ABS',M,76,30,'ceu','t6');P.t(tit,M,170,96,'ceu','t8');P.t(sub,M,220,29,'ceu','t4');P.y=H},
    sec(s){P.y+=78;P.t(s,M,P.y,52,'ink','t8');P.y+=14},
    ach(L,ab){for(const[k,a,b]of L){P.y+=30;const y0=P.y;P.y+=4;P.par(a,36,'ink','t8',W-2*M-40,M+34,1.15);P.par(b,25,'mut','t4',W-2*M-40,M+34);P.s+=`<rect x="${M}" y="${y0+8}" width="16" height="${P.y-y0}" rx="8" fill="var(--${k==='x'?'hot':k==='a'?'n'+nivel(ab??0):'nev'})"/>`;P.y+=8}},
    niv(){P.y+=46;let x=M;faixas().forEach((t,i)=>{const s=`${['','Baixo','Médio','Alto'][i+1]}: ${t}`;P.s+=`<rect x="${x}" y="${P.y-21}" width="26" height="26" rx="7" fill="var(--n${i+1})"/>`;P.t(s,x+36,P.y,24,'mut');med.font='400 24px Texto';x+=62+med.measureText(s).width})},
    barras(ps,k,cor,txt){const mx=Math.max(...ps.map(p=>p[k]),.1);for(const p of ps){P.y+=74;P.t(curto(p),M,P.y,30,'ink','t6');P.t(txt(p),W-M,P.y,27,'mut','t4','end');P.s+=`<rect x="${M}" y="${P.y+14}" width="${W-2*M}" height="26" rx="13" fill="var(--pan)"/><rect x="${M}" y="${P.y+14}" width="${Math.max(26,(W-2*M)*p[k]/mx)}" height="26" rx="13" fill="${cor==='ab'?corAb(p.ab):`var(--${cor})`}"/>`;P.y+=22}P.y+=34},
    pe(f,c){P.y+=70;P.s+=`<path d="M${M} ${P.y}H${W-M}" stroke="var(--line)" stroke-width="3"/>`;P.y+=8;
      P.par(`Fonte: HRES102${f.emit?', emitido em '+f.emit.split('-').reverse().join('/'):''}. Limites: extra ${pc(S.lim.he)}, absenteísmo ${pc(S.lim.ab)}. Sem marcação conta como zero.${c.nEdit?` ${c.nEdit===1?'1 pessoa teve':c.nEdit+' pessoas tiveram'} lançamento editado pelo gestor.`:''}${exemplo?' EQUIPE FICTÍCIA.':''}`,23,'mut','t4');P.y+=50}};
  return P;
}
async function gerar(tipo,pid){
  const anual=tipo==='evolucao'||tipo==='compara';
  await fontes();await Promise.all(['800 40px Titulo','400 20px Texto','600 20px Texto'].map(x=>document.fonts.load(x)));
  const L=anual?listaAno():lista(),f=anual?L.at(-1):L[ix],c=calc(f,area),P=folha(),onde=(area?f.areas[area]:Object.keys(f.areas).length>1?'Todas as áreas':Object.values(f.areas)[0])+', '+c.ps.length+' pessoas',mes=rot(f.key,1);
  const selo=(v,l)=>v>l?`acima do limite de ${pc(l)}`:`dentro do limite de ${pc(l)}`;
  const num=(x,v,l,t,s)=>{P.t(pc(v),x,P.y+130,140,'ink','t8');P.t(t,x,P.y+176,31,'ink','t6');P.t(s,x,P.y+216,26,'mut');P.t((v>l?'▲ ':'✓ ')+selo(v,l),x,P.y+256,26,v>l?'alt':'ink','t6')};
  const planta=(ps,cols=4)=>{const w=(W-2*M)/cols;ps.forEach((p,i)=>{const x=M+(i%cols)*w,y=P.y+Math.floor(i/cols)*(w*1.633+124);P.s+=`<svg x="${x}" y="${y}" width="${w}" height="${w*1.633}" viewBox="0 0 120 196" overflow="visible">${tanque(p,false)}</svg>`;const nl=quebra(curto(p),"600 25px Texto",w-14);nl.forEach((l,j)=>P.t(l,x+w/2,y+w*1.633+26+j*29,25,'ink','t6','middle'));P.t([p.x&&'+'+h(p.x),p.a&&'−'+h(p.a)].filter(Boolean).join('  ')||(p.f?'férias':'cheio'),x+w/2,y+w*1.633+58+(nl.length-1)*29,23,'mut','t4','middle')});P.y+=Math.ceil(ps.length/cols)*(w*1.633+124)};
  const por=k=>c.ps.filter(p=>p[k]>0).sort((a,b)=>b[k]-a[k]).slice(0,10);
  if(tipo==='geral'){
    P.capa(mes,onde,850);P.s+=`<svg x="150" y="250" width="780" height="600" viewBox="0 0 390 300" overflow="visible">${maquina(c,false)}</svg>`;P.y+=20;
    num(M,c.ab,S.lim.ab,'absenteísmo',h(c.a)+' que baixaram o nível');num(W/2+20,c.he,S.lim.he,'hora extra',h(c.x)+' de pressão');P.y+=270;
    P.sec('O que o mês diz');P.ach(achados(c),c.ab);
    P.sec('Tanques que pedem atenção');P.niv();P.y+=62;const at=[...c.ps].filter(p=>p.x||p.a||p.g).sort((a,b)=>peso(b)-peso(a)).slice(0,8);if(at.length)planta(at);else P.par('Todos os tanques cheios, sem pressão extra.',28,'mut','t4');
  }else if(tipo==='extra'){
    P.capa('Hora extra',mes+'. '+onde,700);P.s+=`<g transform="translate(${W/2-290*2.900} ${465-136*2.900}) scale(2.900)">${manometro(290,136,72,c.he,S.lim.he,6,true)}</g>`;P.y+=20;
    num(M,c.he,S.lim.he,'sobre as horas normais',h(c.x)+' no total');P.t(h(c.eq),W/2+20,P.y+130,96,'ink','t8');P.t('equivalentes em custo',W/2+20,P.y+176,31,'ink','t6');P.t(`${h(c.x60)} a 60% e ${h(c.x100)} a 100%`,W/2+20,P.y+216,26,'mut');P.t('sem encargos e reflexos',W/2+20,P.y+256,26,'mut');P.y+=270;
    P.sec('Quem segura a pressão');const q=por('x');if(q.length)P.barras(q,'x','hot',p=>`${h(p.x)}  (${pc(p.he)})${p.he>S.lim.he?' ▲':''}`);else P.par('Nenhuma hora extra.',28,'mut','t4');
    P.sec('Leitura');P.ach(achados(c).filter(a=>a[0]==='x'));
  }else if(tipo==='ausencia'){
    P.capa('Ausências',mes+'. '+onde,850);P.s+=`<svg x="${W/2-230}" y="250" width="460" height="600" viewBox="-5 0 230 300" overflow="visible">${maquina(c,false).replace(/<path d="M170 226H290.*?opacity="\.7"\/>/,'').replace(/<circle cx="290"[\s\S]*$/,'')}</svg>`;P.y+=20;
    num(M,c.ab,S.lim.ab,'absenteísmo',h(c.a)+' ausentes');P.t(String(c.ps.filter(p=>p.a>0).length),W/2+20,P.y+130,140,'ink','t8');P.t('pessoas com ausência',W/2+20,P.y+176,31,'ink','t6');P.t(`de ${c.ps.length} no total`,W/2+20,P.y+216,26,'mut');P.y+=270;
    P.sec('Onde o nível baixou');const q=por('a');if(q.length){P.niv();P.barras(q,'a','ab',p=>`${h(p.a)}  (${pc(p.ab)})${p.ab>S.lim.ab?' ▲':''}`)}else P.par('Nenhuma ausência.',28,'mut','t4');
    if(c.g){P.sec('Falta esclarecer');P.barras(por('g'),'g','nev',p=>h(p.g))}
    P.sec('Leitura');P.ach(achados(c).filter(a=>a[0]!=='x'),c.ab);
  }else if(tipo==='compara'){
    const K=comparar(L);P.capa('Mês contra mês',`${rot(K.fa.key,1)} e ${rot(K.fb.key,1).toLowerCase()}. ${area&&f.areas[area]?f.areas[area]:'Todas as áreas'}`,430);
    for(const[t,k,l]of[['Absenteísmo','ab',S.lim.ab],['Hora extra','he',S.lim.he]]){P.sec(t);P.t(pc(K.a[k]),M,P.y+120,120,'mut','t8');P.t(rot(K.fa.key),M,P.y+162,27,'mut');P.t('→',W/2-60,P.y+105,70,'mut','t4','middle');P.t(pc(K.b[k]),W/2+20,P.y+120,120,K.b[k]>l?'alt':'ink','t8');P.t(`${rot(K.fb.key)}, ${muda(K.a[k],K.b[k])}`,W/2+20,P.y+162,27,'ink','t6');P.y+=170}
    P.sec('Quem mais mudou');if(!K.q.length)P.par('Ninguém mudou de forma relevante.',28,'mut','t4');for(const q of K.q){P.y+=66;P.t(curto(q.p),M,P.y,30,'ink','t6');P.t(`extra ${pc(q.a.he)} → ${pc(q.b.he)}   ausência ${pc(q.a.ab)} → ${pc(q.b.ab)}`,M,P.y+32,25,'mut');P.y+=18}
  }else if(tipo==='evolucao'){
    const LA=L.filter(f=>f.key.startsWith(ano)),A=totalAno(LA);P.capa('Ano de '+ano,`${LA.length===1?'1 mês':LA.length+' meses'}, de ${MIN(mesF(LA[0]))} a ${MIN(mesF(LA.at(-1)))}. ${area?(areasAno(LA)[area]||''):'Todas as áreas'}`,850);P.s+=`<svg x="150" y="250" width="780" height="600" viewBox="0 0 390 300" overflow="visible">${maquina(A,false)}</svg>`;P.y+=20;
    num(M,A.ab,S.lim.ab,'absenteísmo acumulado',h(A.a)+' ausentes');num(W/2+20,A.he,S.lim.he,'hora extra acumulada',`${h(A.x)}, custo de ${h(A.eq)}`);P.y+=270;{const X=achadosAno(LA);if(X.length){P.sec('O que o ano diz');P.ach(X,A.ab)}const tr=trimestres(LA);if(tr.length>1){P.sec('Trimestre a trimestre');P.niv();P.y+=62;const w=(W-2*M)/4;tr.forEach((q,i)=>{const x=M+i*w;P.s+=`<svg x="${x}" y="${P.y}" width="${w}" height="${w*1.633}" viewBox="0 0 120 196" overflow="visible">${tanque(q,false)}</svg>`;P.t(q.q+'º trimestre',x+w/2,P.y+w*1.633+30,26,'ink','t6','middle');P.t(`ABS ${pc(q.ab)}  HE ${pc(q.he)}`,x+w/2,P.y+w*1.633+64,23,'mut','t4','middle')});P.y+=w*1.633+74}}P.sec('Pressão acima, nível abaixo');P.par('Acima da linha, % de hora extra. Abaixo, % de absenteísmo. Tracejado: limites.',26,'mut','t4');P.y+=20;
    P.s+=`<svg x="${M}" y="${P.y}" width="${W-2*M}" height="640" viewBox="0 0 640 430">${espelho(pontos(LA),640,430)}</svg>`;P.y+=640;
    const Q=mapa(linhasMapa(LA)),z=(W-2*M)/376;P.sec('Mapa do ano');P.par('Em cima, hora extra: quanto mais forte o azul, maior. Embaixo, ausência na cor do nível. Contorno: passou de algum limite.',26,'mut','t4');P.niv();P.y+=24;P.s+=`<svg x="${M}" y="${P.y}" width="${W-2*M}" height="${Q.H*z}" viewBox="0 0 376 ${Q.H}">${Q.s}</svg>`;P.y+=Q.H*z;
    const R=acumulado(LA);P.sec('Quem se repete');R.slice(0,10).forEach(o=>{P.y+=52;P.t(curto(o.p),M,P.y,28,'ink','t6');P.t(`+${h(o.x)}   −${h(o.a)}   acima em ${o.v} de ${o.k}`,W-M,P.y,26,'mut','t4','end')});
  }else{
    const p=c.ps.find(q=>q.area+'|'+q.id===pid);P.capa(nomeP(p).length>24?curto(p):nomeP(p),mes+'. '+f.areas[p.area],880);P.s+=`<svg x="${W/2-190}" y="270" width="380" height="621" viewBox="0 0 120 196" overflow="visible">${tanque(p,false)}</svg>`;P.y+=20;
    num(M,p.ab,S.lim.ab,'absenteísmo',h(p.a)+' ausentes');num(W/2+20,p.he,S.lim.he,'hora extra',h(p.x)+' extras');P.y+=270;P.sec('Horas do fechamento');
    for(const[t,k]of[['Normais','n'],['Extra 60%','x60'],['Extra 100%','x100'],['Ausências','a'],['Férias','f'],['Abonadas','o'],['Sem informação','g']])if(k==='n'||p[k]){P.y+=52;P.t(t,M,P.y,28,'ink','t6');P.t(f.partes.length>1?f.partes.map(m=>`${MES[m-1].toLowerCase()} ${nf(p.porM[m][k],2)}`).join('   '):'',W-M-190,P.y,25,'mut','t4','end');P.t(h(p[k],2),W-M,P.y,28,'ink','t6','end')}
  }
  P.pe(tipo==='evolucao'||tipo==='compara'?{emit:''}:f,tipo==='evolucao'?totalAno(L.filter(f=>f.key.startsWith(ano))):tipo==='compara'?comparar(L).b:c);
  const cs=getComputedStyle(document.documentElement),H=Math.ceil(P.y),
    svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="${VARS.map(v=>`--${v}:${cs.getPropertyValue('--'+v).trim()}`).join(';')}"><style>${FT}.t4{font:400 1em Texto}.t6{font:600 1em Texto}.t8{font:800 1em Titulo}</style><rect width="${W}" height="${H}" fill="var(--bg)"/>${P.s.replace(/<text([^>]*?)font-size="([\d.]+)"([^>]*?)class="(t\d)"/g,(_,a,z,b,k)=>`<text${a}${b}style="font:${k==='t8'?800:k==='t6'?600:400} ${z}px ${k==='t8'?'Titulo':'Texto'}"`)}</svg>`;
  const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await im.decode();await new Promise(r=>setTimeout(r,120));
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.getContext('2d').drawImage(im,0,0);
  const nm=tipo==='pessoa'?'pessoa-'+pid.split('|')[1]:tipo;
  return{blob:await new Promise(r=>cv.toBlob(r,'image/png')),nome:`analise-he-abs-${tipo==='evolucao'?'ano-'+ano:tipo==='compara'?`${comparar(L).fa.key}-com-${comparar(L).fb.key}`:nm+'-'+f.key}.png`,url:cv.toDataURL('image/png')};
}
