(() => {
'use strict';
const {g:G, p:P, d:D, c:C} = voicesPayload;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fold=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').trim();
const hash=()=>new URLSearchParams(location.hash.slice(1));
const hr=document.documentElement.lang==='hr';
const alternate=$('language').getAttribute('href');
const landing=hash().has('view')?hash():new URLSearchParams(location.search);
const t=(a,b)=>hr?b:a;
const loc=()=>t('en-GB','hr-HR');
const fmt=x=>x==null?'—':x.toLocaleString(hr?'de-DE':'en-GB');
const pct=(x,n)=>x==null||!n?'—':(x && 100*x/n<.05?'<0.1'.replace('.',t('.',',')):(100*x/n).toFixed(1).replace('.',t('.',',')))+t('%',' %');
const frac=(x,n)=>fmt(x)+' / '+fmt(n);
const date=d=>new Date(d+'T12:00:00Z').toLocaleDateString(loc(),{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'});
const month=m=>new Date(m+'-01T12:00:00Z').toLocaleDateString(loc(),{month:'long',year:'numeric',timeZone:'UTC'});
const tops={budget:'Proračun i rebalans',tax:'Porezi i doprinosi',eu:'Fondovi EU-a',expenditure:'Javni rashodi',local:'Lokalne javne financije',aid:'Subvencije i olakšice',benefits:'Mirovine i naknade',governance:'Nadzor i javna nabava',investment:'Javna ulaganja',debt:'Dug i jamstva',pay:'Plaće u javnom sektoru',balance:'Saldo i fiskalna pravila'};
const acts={municipal:'Lokalna vijeća i skupštine',cabinet:'Vlada ili predsjednik Vlade',finance:'Ministarstvo ili ministar financija',taxagency:'Porezna i Carinska uprava',social:'Tijela za mirovine, zdravstvo i zapošljavanje',parliament:'Sabor i odbori',centralbank:'Hrvatska narodna banka',grants:'Agencije i fondovi za potpore',oversight:'Fiskalni nadzor i revizija'};
const descriptions={
municipal:['City and municipal councils, city and county assemblies. The wording alone cannot locate a decision.','Gradska i općinska vijeća te gradske i županijske skupštine. Sam izraz ne otkriva gdje je odluka donesena.'],
cabinet:['The Croatian Government’s full title or forms of Andrej Plenković’s name.','Puni naziv Vlade Republike Hrvatske ili oblici imena Andreja Plenkovića.'],
finance:['Ministry or minister of finance, MFIN or forms of Marko Primorac’s name. Three debt rules include ministry wording.','Ministarstvo ili ministar financija, MFIN ili oblici imena Marka Primorca. Tri pravila za dug uključuju naziv ministarstva.'],
social:['Pension insurance, health insurance or employment bodies, including HZMO, HZZO and HZZ.','Tijela za mirovinsko osiguranje, zdravstveno osiguranje ili zapošljavanje, uključujući HZMO, HZZO i HZZ.'],
parliament:['Croatian Parliament or the Finance and Central Budget Committee.','Hrvatski sabor ili Odbor za financije i državni proračun.'],
taxagency:['Tax Administration or Customs Administration wording.','Izrazi za Poreznu upravu ili Carinsku upravu.'],
centralbank:['Hrvatska narodna banka or HNB.','Hrvatska narodna banka ili HNB.'],
grants:['Agricultural payments agency or selected grant acronyms including APPRRR, HAMAG and FZOEU.','Agencija za plaćanja u poljoprivredi ili odabrane kratice, među njima APPRRR, HAMAG i FZOEU.'],
oversight:['Fiscal Policy Commission or State Audit Office. Either name can itself qualify an item for fiscal selection.','Povjerenstvo za fiskalnu politiku ili Državni ured za reviziju. I sam naziv može biti dovoljan za fiskalni odabir.']};
const cats={executive:['Government and ministries','Vlada i ministarstva'],parliament:['Parliament','Sabor'],taxagency:['Tax and customs','Porezi i carine'],social:['Social insurance and employment','Osiguranje i zapošljavanje'],oversight:['Oversight and audit','Nadzor i revizija'],finance:['Financial institutions','Financijske institucije'],grants:['Agencies and funds','Agencije i fondovi'],local:['Local government','Lokalna samouprava'],partners:['Employers, chambers and unions','Poslodavci, komore i sindikati'],research:['Research and statistics','Istraživanje i statistika'],international:['European and international bodies','Europska i međunarodna tijela']};
const officeLink = id => (id==='government'||id==='minfin') ?
 ' · '+jump('officials',id,id==='government'?t('Prime ministers at budget openings','Predsjednici Vlade na predstavljanju proračuna'):t('Finance ministers at budget openings','Ministri financija na predstavljanju proračuna')):'';
const scope=k=>({national:t('National','Nacionalni'),regional:t('Regional','Regionalni'),business:t('Business','Poslovni')})[k];
const topic=k=>t(G.topics[k],tops[k]);
const actor=k=>t(G.actors[k],acts[k]);
const cat=k=>t(...cats[k]);
const stage=k=>k==='initial'?t('Initial proposal','Prijedlog'):t('Revision','Rebalans');
const venue=k=>k==='sabor'?t('Parliament','Sabor'):t('Cabinet','Vlada');
function role(r){
 if(r.role==='substitute')return r.speaker==='Danijela Stepić'?t('Chief state treasurer','Glavna državna rizničarka'):t('State secretary','Državni tajnik');
 if(r.role==='pm') return t('Prime minister',r.speaker==='Jadranka Kosor'?'Predsjednica Vlade':'Predsjednik Vlade');
 return t('Finance minister','Ministar financija');
}
const views=['atlas','groups','compare','counties','people','years','timeline','guide'];
const wrap=(tag,cls,body)=>`<${tag} class="${cls}">${body}</${tag}>`;
const tag=s=>wrap('p','cap',s);
const note=s=>wrap('p','note',s);
const paragraph=s=>wrap('p','caption',s);
const nav=(k,s,v=state.view)=>`<a href="#view=${k}&amp;lang=${hr?'hr':'en'}" data-view="${k}" ${k===v?'aria-current="page"':''}>${s}</a>`;
const button=(act,txt,cls='',disabled=false)=>`<button type="button" class="${cls}" data-do="${act}" ${disabled?'disabled':''}>${txt}</button>`;
const jump=(a,b,c)=>`<button class="jump" data-do="${a}" data-id="${esc(b)}">${esc(c)}</button>`;
const stats=rows=>wrap('div','stats',rows.map(([n,s])=>`<div class="stat"><b>${n}</b><small>${s}</small></div>`).join(''));
const panel=(title,body)=>`<section class="panel"><h3>${title}</h3>${body}</section>`;
const ids=Object.keys;
const options=(a,fn)=>a.map(k=>[k,fn(k)]);
const fill=(w,c='')=>`<span class="track" aria-hidden="true"><span class="fill ${c}" style="--w:${Math.max(0,Math.min(w,100))}%"></span></span>`;
const guard=(x,set,def)=>set.includes(x)?x:def;
const personKeys=[...new Set(P.map(r=>r.key))];
const instKeys=D.rows.map(r=>r.id);
const yKeys=[...new Set(P.map(r=>String(r.year)))].sort().reverse();
const size=10;
const peopleView=()=>['people','years','timeline'].includes(state.view);
const isSmall=()=>matchMedia('(max-width:800px)').matches;
function initial(h){
 return {view:guard(h.get('view'),views,'atlas'),inst:guard(h.get('inst'),instKeys,'government'),person:guard(h.get('person'),personKeys,'marko-primorac'),group:guard(h.get('group'),ids(acts),'finance'),
  left:guard(h.get('left'),ids(tops),'tax'),right:guard(h.get('right'),ids(tops),'eu'),mode:h.get('mode')==='strong'?'strong':'all',
  year:h.get('view')==='timeline'?'':guard(h.get('year'),yKeys,''),venue:guard(h.get('venue'),['sabor','cabinet'],''),stage:guard(h.get('stage'),['initial','revision'],''),
  county:guard(h.get('county'),C.rows.map(r=>r.county),'Grad Zagreb'),category:guard(h.get('category'),ids(cats),''),topic:guard(h.get('topic'),ids(tops),''),q:'',month:guard(h.get('month'),G.months.map(r=>r.month),'2026-11'),page:0};
}
let state=initial(landing);
if(['atlas','people'].includes(state.view))state.q=(landing.get('q')||'').slice(0,200);
function remember(){
 const h=new URLSearchParams({view:state.view,lang:hr?'hr':'en'});
 const keys=peopleView()?['person','year','stage','venue']:state.view==='counties'?['inst','county']:state.view==='atlas'?['inst','category','topic']:['group','mode','month','left','right'];
 for(const key of keys)if(state[key])h.set(key,state[key]);
 const url='#'+h;
 // Keep the search in the language link only. Fragments stay in the browser.
 h.set('lang',hr?'en':'hr');
 if(state.q&&['atlas','people'].includes(state.view))h.set('q',state.q);
 $('language').setAttribute('href',alternate+'#'+h);
 if(location.hash!==url)try{history.replaceState(null,'',url)}catch{}
}
const sel=(k,label,opts)=>`<label><span>${label}</span><select id="${k}" data-field="${k}">${opts.map(([id,n])=>`<option value="${esc(id)}" ${id===state[k]?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
const search=person=>`<label><span>${t('Search','Pretraga')}</span><input id="q" type="search" autocapitalize="off" autocomplete="off" placeholder="${person?t('Name or role','Ime ili dužnost'):t('Name or abbreviation','Naziv ili kratica')}" value="${esc(state.q)}"></label>`;
const topics=()=>options(ids(tops),topic);
const reset=()=>button('reset',t('Reset','Poništi'),'reset');
function tools(){
 const v=state.view;
 const screen=sel('mode',t('Fiscal selection','Fiskalni odabir'),[['all',t('All matches','Sva podudaranja')],['strong',t('Stronger signals · F2/F3','Jače oznake · F2/F3')]]);
 if(v==='guide')return '';
 if(v==='timeline')return wrap('div','tools slim historytools',sel('venue',t('Venue','Mjesto'),[['',t('Both venues','Oba mjesta')],...options(['sabor','cabinet'],venue)])+sel('stage',t('Stage','Faza'),[['',t('All stages','Sve faze')],...options(['initial','revision'],stage)])+reset());
 if(v==='counties')return wrap('div','tools slim',sel('inst',t('Institution','Institucija'),orgOpts())+sel('county',t('County','Županija'),placeOpts())+reset());
 if(v==='atlas')return wrap('div','tools',search(false)+sel('category',t('Institution type','Vrsta institucije'),[['',t('All types','Sve vrste')],...options(ids(cats),cat)])+sel('topic',t('Topic in 2025','Tema 2025.'),[['',t('All topics','Sve teme')],...topics()])+reset());
 if(v==='groups')return wrap('div','tools slim',screen+sel('group',t('Group','Skupina'),options(ids(acts),actor))+reset());
 if(v==='compare')return wrap('div','tools',sel('left',t('First topic','Prva tema'),topics())+sel('right',t('Second topic','Druga tema'),topics())+screen+reset());
 return wrap('div','tools '+(v==='people'?'wide':'people-years'),(v==='people'?search(true):'')+
 sel('year',t('Budget year','Proračunska godina'),[['',t('All years','Sve godine')],...options(yKeys,k=>k)])+
 sel('venue',t('Venue','Mjesto'),[['',t('Both venues','Oba mjesta')],...options(['sabor','cabinet'],venue)])+
 sel('stage',t('Stage','Faza'),[['',t('All stages','Sve faze')],...options(['initial','revision'],stage)])+reset());
}
function layout(){
 document.documentElement.lang=hr?'hr':'en';
 const people=peopleView(),guide=state.view==='guide';
 const names=[t('Institution atlas','Atlas institucija'),t('Budget presenters','Izlagači proračuna'),t('Methods','Metode')];
 const i=guide?2:people?1:0;
 $('skip').textContent=t('Skip to content','Na sadržaj');
 $('nav').setAttribute('aria-label',t('Sections','Cjeline'));
 $('nav').innerHTML=['atlas','people','guide'].map((k,j)=>nav(k,names[j],['atlas','people','guide'][i])).join('');
 const title=guide?t('How to read the data','Kako čitati podatke'):people?t('Who presented the budget?','Tko je predstavio proračun?'):t('Institutions in the news','Institucije u vijestima');
 document.title=title+' · '+t('Institutions & People','Institucije i osobe')+' · Fiscal Media Observatory';
 const desc=guide?t('The atlas follows wording in media coverage. The presenter register follows documented opening statements at official meetings.','Atlas prati izraze u medijskim objavama. Registar izlagača prati zabilježena uvodna izlaganja na sjednicama.'):
 people?t('13 public officials, 88 opening statements and 24 budget years. Explore the original proposals and nine revisions in Cabinet and Parliament.','13 javnih dužnosnika, 88 uvodnih izlaganja i 24 proračunske godine. Istražite prijedloge i devet rebalansa na sjednicama Vlade i Sabora.'):
 t('Search '+D.rows.length+' institutions and organisations across '+fmt(D.n)+' fiscal web items in 2025. A mention alone cannot tell us who spoke.','U '+fmt(D.n)+' objava o javnom novcu iz 2025. tražili smo nazive institucija i organizacija s popisa od '+D.rows.length+' unosa. Sam spomen ne otkriva tko govori.');
 const sub=guide?'':people?nav('people',t('By presenter','Po izlagaču'))+nav('years',t('By budget year','Po godini'))+nav('timeline',t('Timeline','Kronologija')):nav('atlas',t('Directory','Imenik'))+nav('groups',t('Nine groups','Devet skupina'))+nav('compare',t('Compare topics','Usporedite teme'))+nav('counties',t('Counties','Županije'));
 $('main').innerHTML=`<div class="hero"><div><p class="kicker">${people?t('Official records','Službeni izvori'):guide?t('Methods','Metode'):t('Exploratory results','Preliminarni rezultati')} &nbsp; / &nbsp; ${people?'2004–2027':guide?'02.01.2027':'2025'}</p><h1>${title}</h1></div><p class="lede">${desc}</p></div>`+
 (sub?`<div class="sub ${people?'duo':'atlastabs'}">${sub}<small>${people?t('33 budget events','33 proračunska događaja'):t('100 web outlet families','100 skupina portala')}</small></div>`:'')+
 '<div id="filter">'+tools()+'</div><div id="results"></div>';
 $('foot').innerHTML=`<div class="footerline line"><p class="help">${people?t('The year refers to the budget. The date is the sitting. Source links open official sites and require a connection.','Godina označava proračun, a datum sjednicu. Poveznice na službene izvore zahtijevaju internetsku vezu.'):guide?t('Research edition · 2 January 2027','Istraživačko izdanje · 2. siječnja 2027.'):t('Each captured item counts once per label, including reprints. Topics and institutions can overlap. A dash marks a withheld value.','Svaka objava računa se jednom po oznaci, uključujući prenesene vijesti. Teme i institucije mogu se preklapati. Crtica označava zaštićen podatak.')}</p>${guide?'':button('export',t('Save table · CSV','Spremi tablicu · CSV'))}</div><div class="mini"><span>${t('Croatian Fiscal Media','Croatian Fiscal Media')} &nbsp; / &nbsp; 01.2027</span><span>© EuroGeographics for the administrative boundaries</span>${button('top',t('Back to top ↑','Na vrh ↑'),'bare')}</div>`;
 draw();
}
function meter(label,x,n,limit,hot=false){
 return `<div class="meter ${hot?'hot':''}"><span class="mlabel">${label}</span>${fill(x==null?0:100*x/n/limit)}<span class="value">${frac(x,n)}</span><b>${pct(x,n)}</b></div>`;
}
function bars(records){
 const max=Math.max(.001,...records.map(r=>r[1]/r[2]));
 return records.map(([label,x,n,h])=>meter(label,x,n,max,h)).join('');
}
function profileBars(top,sc){
 const rows=ids(tops).map(k=>[topic(k),...top(k),state.view==='atlas'&&k===state.topic]);
 rows.sort((a,b)=>(b[1]==null?-1:b[1]/b[2])-(a[1]==null?-1:a[1]/a[2]));
 return panel(t('By publisher type · full year','Prema vrsti portala · cijela godina'),paragraph(t('Mentions / fiscal items in that outlet group','Spomeni / fiskalne objave u skupini portala'))+bars(sc))+
 panel(t('By fiscal topic · full year','Prema fiskalnoj temi · cijela godina'),paragraph(t('Mentions / all matches for each topic. Bars show shares.','Spomeni / sve objave o pojedinoj temi. Trake prikazuju udjele.'))+bars(rows));
}
const back=()=>button('list',t('↑ Back to list','↑ Na popis'),'back bare');
function score(x,n,text){return `<div class="headline"><b class="quantity">${pct(x,n)}</b><div class="count"><b>${frac(x,n)}</b><br>${text}</div></div>`}
function rowsSection(head,sub,rows,choice,kind,profile){
 const paged=kind==='inst',start=paged?state.page*size:0;
 const stop=paged?Math.min(rows.length,start+size):rows.length;
 const max=Math.max(...rows.map(r=>r.count||0),1);
 const items=rows.slice(start,stop).map((r,i)=>{
  const active=choice===r.id;
  return `<button type="button" class="row" data-do="${kind}" data-id="${esc(r.id)}" aria-pressed="${active}"><span class="index">${active?'→':r.count==null?'—':String(start+i+1).padStart(2,'0')}</span><span class="name">${esc(r.name)}${r.info?wrap('span','key',esc(r.info)):''}</span><span class="num">${fmt(r.count)}</span><span class="rule" style="--w:${100*(r.count||0)/max}%"></span></button>`;
 }).join('');
 const pages=paged&&rows.length>size?`<div class="pager"><span>${start+1}–${stop} / ${rows.length}</span><div class="pagebtns">${button('prev',t('← Previous','← Natrag'),'',!state.page)}${button('next',t('Next →','Dalje →'),'',stop===rows.length)}</div></div>`:'';
 return `<div class="two"><section id="list" tabindex="-1"><div class="mini"><span>${head} · ${rows.length}</span><span>${sub}</span></div><div class="directory">${items}</div>${pages}</section><article id="profile" tabindex="-1">${back()}${profile}</article></div>`;
}
function instRows(){
 const q=fold(state.q);
 return D.rows.filter(r=>(!state.category||r.category===state.category)&&(fold([r.hr,r.en,r.alias,...cats[r.category]].join(' ')).includes(q)||({fina:'fina',hok:'hok',pfp:'pfp',dur:'audit',ek:'ec',rh:'government',mfin:'minfin'})[q]===r.id)).map(r=>({...r,name:hr?r.hr:r.en,info:r.alias||'',count:state.topic?r.topics[state.topic]:r.n})).sort((a,b)=>((b.count??-1)-(a.count??-1))||a.name.localeCompare(b.name,loc()));
}
function directory(){
 const rows=instRows();
 if(!rows.length)return empty();
 if(!rows.some(r=>r.id===state.inst))state.inst=rows[0].id;
 state.page=Math.floor(rows.findIndex(r=>r.id===state.inst)/size);
 const r=rows.find(x=>x.id===state.inst);
 const h=state.topic, n=h?D.topicBases[h]:D.n;
 const q=r.quarters.map((x,i)=>[x,D.quarterBases[i]]);
 const lim=Math.max(.001,...q.map(([x,n])=>x/n));
 const quarters=wrap('div','quarters',q.map(([x,n],i)=>`<div><span class="qmark">${['I–III','IV–VI','VII–IX','X–XII'][i]} / 25</span><b>${pct(x,n)}</b>${fill(x==null?0:100*x/n/lim)}<span class="smallnum">${frac(x,n)}</span></div>`).join(''));
 const annual=h?paragraph(t('Across all 2025 fiscal items','Sve fiskalne objave 2025.')+' · '+frac(r.n,D.n)+' · '+pct(r.n,D.n)):'';
 const extra=r.n!=null&&r.n>=100;
 const profile=tag(cat(r.category))+'<h2>'+esc(r.name)+'</h2>'+wrap('p','alias',esc((hr?r.en:r.hr)+(r.alias?' · '+r.alias:'')))+
 score(r.count,n,h?topic(h)+' · 2025':t('fiscal items with a name match','fiskalnih objava s podudaranjem naziva'))+annual+
 (extra?paragraph(t('Name in the headline','Naziv u naslovu')+' <strong>'+frac(r.title,r.n)+'</strong> &nbsp; · &nbsp; '+t('Outside the nine groups','Izvan devet skupina')+' <strong>'+frac(r.outside,r.n)+'</strong>'):'')+
 `<details><summary>${t('Which words counted?','Koji su se izrazi računali?')}</summary><p class="help">${esc(r.forms)}${r.alias?' · '+esc(r.alias):''}</p><p class="help">${t('The asterisk allows other endings. A vertical line separates alternatives. Name searches ignore case and Croatian diacritics. Names can refer to bodies abroad too.','Zvjezdica dopušta različite nastavke. Okomita crta razdvaja inačice. Pretraga zanemaruje veličinu slova i dijakritičke znakove. Nazivi se mogu odnositi i na strana tijela.')}</p></details>`+
 wrap('div','maplink',nav('counties',t('See local coverage by county →','Pregled po županijama →'))+officeLink(r.id))+
 (extra?panel(t('All topics by quarter','Sve teme po tromjesečjima'),quarters)+profileBars(k=>[r.topics[k],D.topicBases[k]],ids(D.groupBases).map(k=>[scope(k),r.groups[k],D.groupBases[k]])):note(t('Detailed counts are withheld for this entry.','Detaljni podaci za ovu instituciju su zaštićeni.')));
 return rowsSection(t('Institutions','Institucije'),t('Web items','Objave'),rows,state.inst,'inst',profile);
}
function monthlyLabel(){
 const m=G.months.find(m=>m.month===state.month), x=m['a_'+state.group];
 return `<span class="num">${month(m.month)} · <b class="red">${x==null?t('Withheld','Zaštićeno'):pct(x,m.n)}</b><br>${frac(x,m.n)} ${t('fiscal items','fiskalnih objava')}</span>`;
}
function timeline(){
 const series=G.months,k='a_'+state.group, max=Math.max(...series.map(m=>m[k]/m.n));
 const plot=series.map(m=>{
  const label=month(m.month)+' · '+pct(m[k],m.n)+' · '+frac(m[k],m.n);
  return `<button type="button" class="${m[k]==null?'gap':''}" data-do="month" data-id="${m.month}" aria-label="${label}" title="${label}" aria-pressed="${state.month===m.month}"><i style="--h:${100*m[k]/m.n/max}%"></i></button>`;
 }).join('');
 const gaps=series.filter(m=>m[k]==null).length;
 return panel(t('Monthly visibility','Mjesečna vidljivost'),paragraph(t('All fiscal matches · January 2022 – November 2026','Sva fiskalna podudaranja · siječanj 2022. – studeni 2026.'))+
 `<div class="graph">${plot}</div><div class="tickmarks">${[2022,2023,2024,2025,2026].map(y=>'<span>'+y+'</span>').join('')}</div>
 <div class="monthpick">${sel('month',t('Publication month','Mjesec objave'),series.map(r=>[r.month,month(r.month)]))}<div id="monthValue" aria-live="polite">${monthlyLabel()}</div></div>`+
 (gaps?paragraph(t('Dotted gaps mark '+gaps+' withheld months.','Točkice označavaju mjesece sa zaštićenim podacima ('+gaps+').')):''));
}
function groups(){
 const base=G[state.mode],k=state.group,key='a_'+k;
 const rows=ids(acts).map(id=>({id,name:actor(id),count:base['a_'+id]})).sort((a,b)=>b.count-a.count);
 const profile=tag(t('Institutional group · 2025','Skupina institucija · 2025.'))+'<h2>'+actor(k)+'</h2>'+
 wrap('p','alias',t(...descriptions[k]))+score(base[key],base.n,t('fiscal items in the selected screen','fiskalnih objava u odabiru'))+
 timeline()+profileBars(id=>{const r=base.cross.find(c=>c.topic===id);return [r[key],r.n]},base.groups.map(r=>[scope(r.g),r[key],r.n]));
 return rowsSection(t('Groups','Skupine'),t('Items · 2025','Objave · 2025.'),rows,k,'group',profile);
}
function comparison(){
 const base=G[state.mode];
 const pair=[state.left,state.right].map(k=>base.cross.find(r=>r.topic===k));
 const rows=ids(acts).sort((a,b)=>base['a_'+b]-base['a_'+a]);
 const scale=Math.max(...pair.flatMap(r=>rows.map(k=>r['a_'+k]/r.n)));
 const head=pair.map(r=>`<th scope="col">${topic(r.topic)}<br>${fmt(r.n)} ${t('items','objava')}</th>`).join('');
 const body=rows.map(k=>`<tr><td>${jump('drill',k,actor(k))}</td>${pair.map((r,i)=>{
   const x=r['a_'+k];
   return `<td><div class="line"><b>${pct(x,r.n)}</b><span class="smallnum">${fmt(x)}</span></div>${fill(100*x/r.n/scale,i?'redbar':'')}</td>`;
  }).join('')}</tr>`).join('');
 return `<table class="compare"><thead><tr><th scope="col">${t('Institution group','Skupina institucija')}</th>${head}</tr></thead><tbody>${body}</tbody></table>`+note(t('Each percentage uses the topic total at the top of its column. The bars share one scale. Choose a group to see its monthly series.','Nazivnik je broj objava o temi na vrhu stupca. Oba stupca koriste istu ljestvicu. Odabirom skupine otvara se mjesečni niz.'));
}
function mediaContext(){
 const isDir=state.view==='atlas', b=G[state.mode];
 if(isDir)return panel(t('What does the directory add?','Što donosi imenik?'),stats([[fmt(D.any),t('items match at least one of the selected names','objava ima barem jedan od odabranih naziva')],[fmt(D.outsideTotal),t('of these were outside all nine groups','od njih je izvan svih devet skupina')]])+
 note(t('The established groups cover '+frac(G.all.a_any,D.n)+' items. Of the '+fmt(D.outsideBase)+' remaining items, '+pct(D.outsideTotal,D.outsideBase)+' match the new name list. The groups also use office titles and selected officials’ names, so their totals differ.','Postojeće skupine obuhvaćaju '+fmt(G.all.a_any)+' od '+fmt(D.n)+' objava. Od preostalih '+fmt(D.outsideBase)+' objava, '+pct(D.outsideTotal,D.outsideBase)+' odgovara novom popisu naziva. Skupine uključuju i dužnosti te imena pojedinih dužnosnika pa se ukupni brojevi razlikuju.')));
 return note(t('The nine groups occur in '+frac(b.a_any,b.n)+' items in this 2025 selection. The stronger screen requires clearer fiscal evidence anywhere in the item. The 59-month trend always uses the broad selection.','Barem jedna od devet skupina pojavljuje se u '+fmt(b.a_any)+' od '+fmt(b.n)+' objava odabranih za 2025. Uži odabir traži jače fiskalne izraze bilo gdje u objavi. Niz od 59 mjeseci uvijek se temelji na širem odabiru.'));
}
const speechLink=(r,label)=>`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(r.speaker+' · '+date(r.date)+' · '+venue(r.venue))}">${label} ↗</a>`;
function speeches(){
 const q=fold(state.q);
 return P.filter(r=>(!state.year||String(r.year)===state.year)&&(!state.venue||state.venue===r.venue)&&(!state.stage||state.stage===r.stage)&&
 (['years','timeline'].includes(state.view)||!q||fold(r.speaker+' '+role(r)+' '+(r.role==='fm'?'ministar financija finance minister':r.role==='pm'?'predsjednik vlade predsjednica vlade premijer premijerka prime minister':r.speaker==='Danijela Stepić'?'chief state treasurer glavna drzavna riznicarka':'state secretary drzavni tajnik')).includes(q))).reverse();
}
function personList(s){
 const by=new Map();
 for(const r of s){
  if(!by.has(r.key))by.set(r.key,{id:r.key,name:r.speaker,count:0,info:role(r),items:[]});
  const p=by.get(r.key);p.items.push(r);p.count++;
 }
 return [...by.values()].sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'hr'));
}
function people(){
 const people=personList(speeches());
 if(!people.length)return empty();
 if(!people.some(r=>r.id===state.person))state.person=people[0].id;
 const who=people.find(r=>r.id===state.person),s=who.items;
 const recent=s.filter(r=>r.proposal!=null);
 const totals=stats([[fmt(s.length),t('Openings','Izlaganja')],[new Set(s.map(r=>r.event)).size,t('Budget events','Proračunski događaji')],[new Set(s.map(r=>r.year)).size,t('Budget years','Proračunske godine')]]);
 const byFY=`<table class="speech"><thead><tr><th>${t('Budget','Proračun')}</th><th>${t('Sitting / source','Sjednica / izvor')}</th><th>${t('Words & numbers','Riječi i brojevi')}</th></tr></thead><tbody>${s.map(r=>`<tr><td>${jump('yr',r.year,r.year)}<small>${stage(r.stage)}</small></td><td>${speechLink(r,date(r.date))}<small>${venue(r.venue)}</small></td><td>${fmt(r.tokens)}</td></tr>`).join('')}</tbody></table>`;
 const detail=recent.length?panel(t('Which figures appeared?','Koje su brojke spomenute?'),
 paragraph(t('Parliamentary openings for initial budgets, 2021–27. Five figures from the proposal and five from the implementation bill were checked in each speech.','Uvodna izlaganja u Saboru uz prijedloge za 2021. – 2027. U svakom je izlaganju provjereno pet brojki iz prijedloga i pet iz zakona o izvršavanju.'))+
 `<table class="speech"><thead><tr><th>${t('Budget','Proračun')}</th><th>${t('Proposal','Prijedlog')}</th><th>${t('Implementation','Izvršavanje')}</th></tr></thead><tbody>${recent.map(r=>`<tr><td>${jump('yr',r.year,r.year)}</td><td>${r.proposal} / 5${fill(r.proposal*20)}</td><td>${r.bill} / 5${fill(r.bill*20,'redbar')}</td></tr>`).join('')}</tbody></table>`+
 paragraph(t('These counts describe the selected figures only. See Methods for the ten tests.','Broje se samo odabrane brojke. Popis se nalazi u Metodama.'))):'';
 const dates=[...new Set(s.map(r=>r.year))].sort();
 const gov=s[0].role==='pm',toAtlas=button(gov?'govt':'finance',gov?t('Government in the 2025 press →','Vlada u medijima 2025. →'):t('Finance ministry in the 2025 press →','Ministarstvo financija u medijima 2025. →'),'bare');
 const profile=tag(who.info)+'<h2>'+esc(who.name)+'</h2>'+wrap('p','alias',t('Budget years in this selection','Proračunske godine u odabiru')+' · '+dates.join(', '))+totals+toAtlas+
 detail+panel(t('Official opening statements','Službena uvodna izlaganja'),paragraph(t('Select a year to compare presenters. Dates open official sources.','Odaberite godinu za usporedbu izlagača. Datumi otvaraju službene izvore.'))+byFY);
 return rowsSection(t('Presenters','Izlagači'),t('Openings','Izlaganja'),people,state.person,'person',profile);
}
function historyView(){
 const ordered=personList(speeches()).sort((a,b)=>{
  const rank={pm:0,fm:1,substitute:2},a0=a.items.at(-1),b0=b.items.at(-1);
  return rank[a0.role]-rank[b0.role] || a0.date.localeCompare(b0.date);
 });
 if(!ordered.length)return empty();
 const years=yKeys.slice().reverse();
 const ticks=()=>'<div class="historyline histhead"><span class="tooltag">'+t('Presenter','Izlagač')+'</span><div class="yearsaxis">'+years.map(y=>'<span>'+y.slice(2)+'</span>').join('')+'</div></div>';
 const rowPerson=p=>{
   const keys=p.items,first=keys.at(-1),last=keys[0];
   const bars=years.map(y=>{
    const inYear=keys.filter(r=>String(r.year)===y);
    if(!inYear.length)return '<span class="noevent"></span>';
    const ann=inYear.some(r=>r.stage==='initial'),rev=inYear.some(r=>r.stage==='revision');
    const text=esc(p.name+' · '+y+' · '+inYear.map(r=>venue(r.venue)+' '+date(r.date)).join(' / '));
    return '<button class="histyear" type="button" aria-label="'+text+'" title="'+text+'" data-do="yearperson" data-id="'+p.id+'" data-year="'+y+'">'+(ann?'<i></i>':'')+(rev?'<i class="revision"></i>':'')+'</button>';
   }).join('');
   return '<div class="historyline"><div class="histperson">'+jump('who',p.id,p.name)+'<span class="muted">'+date(first.date)+(last.date===first.date?'':' – '+date(last.date))+'</span></div><div class="yearsaxis">'+bars+'</div></div>';
 };
 return note(t('The columns show budget years from 2004 to 2027. The dates beside each name are the first and last recorded openings in this selection. They do not establish a term of office. Select a marked year to see the records.','Stupci označavaju proračunske godine od 2004. do 2027. Uz ime su datumi prvoga i posljednjeg zabilježenog izlaganja u odabiru. Oni ne određuju trajanje mandata. Odaberite označenu godinu za prikaz zapisa.'))+
 '<div class="histlegend"><span><b></b>'+stage('initial')+'</span><span><b class="rev"></b>'+stage('revision')+'</span><span><b class="absent"></b>'+t('No opening in selection','Nema izlaganja u odabiru')+'</span></div>'+
 ['pm','fm','substitute'].map(k=>{
  const rows=ordered.filter(o=>o.items[0].role===k);
  if(!rows.length)return '';
  const titles={pm:t('Prime ministers','Predsjednici Vlade'),fm:t('Finance ministers','Ministri financija'),substitute:t('Other presenters','Ostali izlagači')};
  return panel(titles[k],ticks()+rows.map(rowPerson).join(''));
 }).join('');
}
function years(){
 const s=speeches();
 if(!s.length)return empty();
 const events=[...new Set(s.map(r=>r.event))].sort((a,b)=>s.find(r=>r.event===b).date.localeCompare(s.find(r=>r.event===a).date));
 const venues=state.venue?[state.venue]:['cabinet','sabor'];
 const body=events.map(e=>{
   const all=s.filter(r=>r.event===e);
   return `<tr><td><span class="year">${all[0].year}</span><div class="muted">${stage(all[0].stage)}</div></td>${venues.map(v=>{
     const list=all.filter(r=>r.venue===v).sort((a,b)=>(b.role==='pm')-(a.role==='pm'));
     return `<td data-label="${venue(v)}">${list.length?wrap('span','date',speechLink({...list[0],speaker:venue(v),url:list[0].url.split('#')[0]},date(list[0].date)))+list.map(r=>wrap('div','personLine',jump('who',r.key,r.speaker)+'<br><small>'+role(r)+(r.proposal==null?'':' · '+t('Proposal ','Prijedlog ')+r.proposal+'/5 · '+t('Implementation ','Izvršavanje ')+r.bill+'/5')+'</small>')).join(''):wrap('span','muted',t('No opening in this collection','Zbirka nema uvodno izlaganje'))}</td>`;
   }).join('')}</tr>`;
 }).join('');
 return note(t('Choose a name for all their openings. Dates link to the original sitting. Counts out of five cover the selected fiscal figures only.','Odaberite ime za sva izlaganja te osobe. Datum vodi na službeni zapis sjednice. Brojevi pokazuju koliko je od pet odabranih iznosa ili pokazatelja spomenuto.'))+`<table class="byyear"><thead><tr><th>${t('Budget year','Proračunska godina')}</th>${venues.map(v=>'<th>'+venue(v)+'</th>').join('')}</tr></thead><tbody>${body}</tbody></table>`;
}
function limits(){
 return panel(t('Where the record has gaps','Ograničenja zbirke'),note(t('The archive has no opening by the prime minister for the 2007 proposal. For 2011 and 2014 the finance ministers’ closing turns are outside the register. The only Cabinet records before the 2021 budget are the recovered 2011 and 2014 presentations. In Cabinet for the 2024 proposal, two officials presented in place of the finance minister.','U zbirci nema uvodnog izlaganja predsjednika Vlade za prijedlog za 2007. Završne riječi ministara financija za 2011. i 2014. nisu u registru. Prije prijedloga za 2021. dostupna su samo naknadno pronađena izlaganja na sjednicama Vlade za 2011. i 2014. Za prijedlog za 2024. na Vladi je umjesto ministra financija izlagalo dvoje dužnosnika.')));
}
function guide(){
 const section=(k,h,p)=>'<section>'+tag(k)+'<h3>'+h+'</h3>'+p.map(x=>'<p>'+x+'</p>').join('')+'</section>';
 return wrap('div','guide',
 section('01 / 2025',t('Reading the institution directory','Kako čitati imenik'),[
 t('Of 100 selected web outlet families, 95 had eligible captures in 2025 and 93 had at least one fiscal match. The panel contains '+frac(D.n,G.panel.base)+' fiscal matches among eligible items. A capture can be a reprint, an excerpt or a non-editorial page.','Od 100 odabranih skupina portala, njih 95 ima prihvatljive objave u 2025., a 93 barem jednu fiskalnu objavu. Od '+fmt(G.panel.base)+' prihvatljivih objava, '+fmt(D.n)+' odgovara fiskalnom odabiru. Obuhvaćene su i prenesene vijesti, nepotpuni tekstovi i stranice koje nisu urednički članci.'),
 t('We tested a fixed list of Croatian phrases and abbreviations in headlines and bodies. Spelling variations, ambiguous abbreviations and foreign institutions can cause errors. The English names are navigation labels. No independent reader has confirmed each match.','U naslovima i tekstovima tražili smo odabrane hrvatske izraze i kratice. Razlike u pisanju, višeznačne kratice i strane institucije mogu dovesti do pogrešaka. Engleski nazivi služe za lakše snalaženje. Pojedina podudaranja nisu neovisno provjerena.'),
 t('The topic filter changes the list and the main percentage. The quarterly, publisher and subject profiles always use the full 2025 selection. Each bar uses the fiscal base printed beside it. Publisher categories describe outlets. They cannot establish where the decision applied.','Filtar teme mijenja popis i glavni postotak. Pregledi po tromjesečjima, portalima i temama odnose se na cijelu 2025. Uz svaku traku prikazan je nazivnik. Vrsta portala ne određuje na kojem je području odluka vrijedila.')
 ])+
 section('02 / 2022–2026',t('The nine established groups','Devet postojećih skupina'),[
 t('The original dictionary uses 18 rules. It combines institutions, offices and some personal names. The new directory searches for organisation names separately. A title can match a group without naming an institution. An employer association can appear in the directory while matching none of the nine groups.','Izvorni rječnik ima 18 pravila za institucije, dužnosti i neka osobna imena. Novi imenik zasebno traži nazive organizacija. Dužnost se može povezati sa skupinom bez naziva institucije. Udruga poslodavaca može se pojaviti u imeniku i kada nema nijedne od devet oznaka.'),
 t('The monthly panel contains 684,981 fiscal captures in 59 complete months through November 2026. Publication days use Zagreb time. The original series retains seven dates in 2022 with small source discrepancies. Coverage changes over time.','Mjesečni pregled obuhvaća 684.981 fiskalnu objavu u 59 punih mjeseci do studenoga 2026. Dani objave računaju se po zagrebačkom vremenu. Zadržano je sedam datuma s malim odstupanjima u izvoru iz 2022. Obuhvat se s vremenom mijenja.'),
 t('We withhold positive counts below ten, sensitive complements and detailed profiles for names with fewer than 100 matches. A dash means withheld. Zero means no match found. Platform counters and audience estimates are excluded.','Zaštićeni su pozitivni brojevi manji od deset, povezani podaci iz kojih bi se mogli izračunati i detaljni prikazi za nazive s manje od 100 podudaranja. Crtica označava zaštićen podatak. Nula znači da nema podudaranja. Ne mjerimo čitanost.')
 ])+
 section('03 / 2004–2027',t('Who qualifies as a presenter?','Tko je uključen u registar?'),[
 t('Each record belongs to a named public official giving an opening statement for a proposal or revision. Cabinet and Sabor dates identify the sitting. They do not define anyone’s term of office. We exclude later turns, alternative copies, press coverage and private individuals.','Svaki se zapis odnosi na javnog dužnosnika koji je održao uvodno izlaganje o prijedlogu ili rebalansu. Datumi sjednica Vlade i Sabora ne određuju trajanje mandata. Izostavljene su kasnije rasprave, druge verzije istoga izlaganja, medijske objave i privatne osobe.'),
 t('The register covers 45 parliamentary and 17 Cabinet openings for initial proposals, plus 9 parliamentary and 17 Cabinet openings for revisions. Length counts words and numbers. Parliamentary transcripts and machine-transcribed Cabinet audio differ in precision.','Za prijedloge je dostupno 45 izlaganja u Saboru i 17 na Vladi, a za rebalanse 9 u Saboru i 17 na Vladi. Duljina obuhvaća riječi i brojeve. Saborski zapisi i strojni prijepisi zvuka sa sjednica Vlade razlikuju se po preciznosti.')
 ])+
 section('04 / 2021–2027',t('What the two scores measure','Što znače dva broja?'),[
 t('We checked 14 parliamentary opening statements for five figures from each initial proposal. These cover revenue, expenditure, real GDP growth, deficit and debt. The last two use shares of GDP.','U 14 uvodnih izlaganja u Saboru provjerili smo pet brojki iz svakog prijedloga proračuna. To su prihodi, rashodi, realni rast BDP-a, manjak i dug. Posljednja dva pokazatelja izražena su udjelom u BDP-u.'),
 t('The implementation bill contributes five more amounts. They cover borrowing and repayment of principal for the state and for extra-budgetary entities, plus new guarantees. Each match counts once at the recorded precision. These checks cover selected numbers only. They cannot grade accuracy or performance.','U prijedlogu zakona o izvršavanju provjereno je još pet iznosa. Obuhvaćaju zaduživanje i otplatu glavnice za državu i izvanproračunske korisnike te nova jamstva. Svaka se brojka broji jednom uz zadanu preciznost. Ove provjere ne ocjenjuju točnost ili uspješnost izlagača.'),
 t('Sources · Croatian Fiscal Media, December 2026 archive, 2025 institution name search and official records of Parliament and the Croatian Government. Select a date in the presenter register to open the original source.','Izvori · Croatian Fiscal Media, arhiva iz prosinca 2026., pretraga naziva institucija za 2025. te službeni zapisi Hrvatskoga sabora i Vlade Republike Hrvatske. Odabirom datuma u registru izlagača otvara se izvorni zapis.')
 ]));
}
const countyName=row=>row.county.replace(' županija','');
const displayName=r=>hr?r.hr:r.en;
const placeOpts=()=>C.rows.map(r=>[r.county,countyName(r)]).sort((a,b)=>a[1].localeCompare(b[1],'hr'));
const orgOpts=()=>D.rows.map(r=>[r.id,displayName(r)]).sort((a,b)=>a[1].localeCompare(b[1],loc()));
function geography(){
 const k=state.inst, r=D.rows.find(r=>r.id===k),sel=C.rows.find(r=>r.county===state.county);
 const counts=C.rows.map(v=>[countyName(v),v.names[k],v.n,v.county]);
 const visible=counts.filter(a=>a[1]!=null);
 const max=Math.max(.001,...visible.map(a=>a[1]/a[2]));
 const ink=['#fff','#fde6e0','#f6b6a7','#e4765f','#c92a14'];
 const swatch=i=>'<span style="background:'+ink[i]+'"></span>';
 const color=v=>v.names[k]==null?'url(#hidden-cell)':ink[Math.ceil(v.names[k]/v.n*4/max)];
 const content=C.rows.slice().sort((a,b)=>(a.county===state.county)-(b.county===state.county)).map(v=>{
    const label=esc(countyName(v)+' · '+frac(v.names[k],v.n)+' · '+pct(v.names[k],v.n));
    const active=v.county===state.county;
    return '<path class="county '+(active?'active':'')+'" data-do="county" data-id="'+v.county+'" fill="'+color(v)+'" d="'+v.path+'"><title>'+label+'</title></path>';
 }).join('');
 const svg='<svg class="map" viewBox="0 0 442 433" role="img" aria-label="'+esc(t('County shares for ','Udjeli po županijama za ')+displayName(r))+'"><defs><pattern id="hidden-cell" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#fafafa"/><path d="M0 5L5 0" fill="none" stroke="#bdbdbd" stroke-width="1"/></pattern></defs><g stroke="#383838" stroke-width=".58" stroke-linejoin="round" fill-rule="evenodd">'+content+'</g></svg>';
 const legend='<div class="legend">'+(visible.length?'0 '+ink.map((_,i)=>swatch(i)).join('')+' '+(visible.some(a=>a[1]>0)?pct(max,1):'0%'):'')+' <i></i> '+t('Withheld','Zaštićeno')+'</div>';
 const map='<div class="carto">'+svg+legend+paragraph('© EuroGeographics for the administrative boundaries · GISCO 2024')+'</div>';
 const help=t('Each item has fiscal wording close to a city or municipal government reference. The institution can appear anywhere in that same item. Counties overlap.','U svakoj je objavi fiskalni izraz blizu spomena grada ili općine kao tijela vlasti. Institucija može biti spomenuta bilo gdje u istoj objavi. Županije se preklapaju.');
 const names=D.rows.filter(o=>sel.names[o.id]!=null&&sel.names[o.id]>0).sort((a,b)=>sel.names[b.id]-sel.names[a.id]).slice(0,5);
 const also=names.map(o=>'<div class="line related">'+jump('mapinst',o.id,displayName(o))+'<span class="num">'+fmt(sel.names[o.id])+'</span></div>').join('');
 const recap=tag(t('Selected county · 2025','Odabrana županija · 2025.'))+'<h2>'+esc(sel.county)+'</h2>'+
 score(sel.names[k],sel.n,t('locally linked items mentioning this institution','lokalno povezanih objava u kojima se spominje ova institucija'))+
 note(help)+panel(t('Most frequent names with reportable counts','Najčešći nazivi s dostupnim podacima'),also||note(t('No reportable positive matches.','Nema pozitivnih podudaranja za prikaz.')));

 counts.sort((a,b)=>(b[1]==null?-1:b[1]/b[2])-(a[1]==null?-1:a[1]/a[2]));
 const table=counts.map(([name,x,n,c])=>meter(jump('county',c,name),x,n,max,state.county===c)).join('');
 return '<div class="geotitle">'+tag(t('Institutional mentions · 2025','Spomeni institucija · 2025.'))+'<h2>'+esc(displayName(r))+'</h2>'+
 note(t('The map groups '+fmt(C.n)+' fiscal web items by the county of the local government mentioned. Select a county to explore its coverage.','Na karti je '+fmt(C.n)+' fiskalnih objava razvrstano prema županiji spomenutoga grada ili općine. Za pregled odaberite županiju.'))+
 (visible.length?'':note(t('All county counts for this name are withheld. Try another institution.','Za ovaj su naziv svi županijski podaci zaštićeni. Odaberite drugu instituciju.')))+'</div>'+
 '<div class="two geo">'+map+'<article id="profile" tabindex="-1">'+recap+'</article></div>'+
 panel(t('Across all 21 counties','Pregled po županijama'),paragraph(t('Name matches / fiscal items linked to a local government in each county. The scale adjusts to the highest visible share.','Podudaranja naziva / fiskalne objave povezane s gradom ili općinom u županiji. Ljestvica se prilagođava najvećem vidljivom udjelu.'))+table)+
 note(t('The county comes from a 556-unit local government register. Fiscal words must fall within 235 characters of a local authority reference under the existing rules. These are exploratory text matches. They cannot establish a publisher’s location, jurisdiction or spending.','Županija se određuje prema registru 556 jedinica lokalne samouprave. Postojeće pravilo traži fiskalni izraz do 235 znakova od spomena lokalne vlasti. Ta podudaranja ne utvrđuju lokaciju nakladnika, nadležnost ili potrošnju.'))+
 button('viewinst',t('View institution profile →','Otvori profil institucije →'),'bare');
}
function empty(){return wrap('div','empty',t('No entries match this selection. Try another spelling or reset the filters.','Nema rezultata za ovaj odabir. Promijenite upit ili poništite filtre.'))}
function draw(){
 const view=state.view;
 $('results').innerHTML=({atlas:directory,groups,compare:comparison,counties:geography,people,years,timeline:historyView,guide})[view]()+ (peopleView()?limits():['guide','counties'].includes(view)?'':mediaContext());
 remember();
 $('live').textContent=$('profile')?.querySelector('h2')?.textContent||$('results').querySelector('.empty')?.textContent||'';
}
function move(id){
 const target=$(id);if(!target)return;
 target.focus({preventScroll:true});target.scrollIntoView({block:'start'});
}
function selectItem(act,id){
 state[act]=id;
 draw();if(act==='group')$('group').value=id;
 if(isSmall())move('profile');
 else{
  const cur=document.querySelector('[data-do="'+act+'"][aria-pressed=true]');
  if(cur)cur.focus({preventScroll:true});
  if($('profile').getBoundingClientRect().top<0)move('profile');
 }
}
function go(k,props={}){
 state={...state,view:k,q:'',page:0,...props};if(k==='timeline')state.year='';layout();window.scrollTo(0,0);$('main').focus({preventScroll:true});
}
function pickMonth(m){
 state.month=m;
 $('month').value=m;$('monthValue').innerHTML=monthlyLabel();
 document.querySelectorAll('.graph button').forEach(b=>b.setAttribute('aria-pressed',String(m===b.dataset.id)));
 remember();
}
function save(){
 const a=[],v=state.view;
 if(v==='atlas'){
   a.push(['name_hr','name_en','topic','items','base','all_2025','title_2025','outside_groups_2025','national','regional','business','Q1','Q2','Q3','Q4',...ids(tops)]);
   for(const r of instRows())a.push([r.hr,r.en,state.topic||'all',r.count,state.topic?D.topicBases[state.topic]:D.n,r.n,r.title,r.outside,...['national','regional','business'].map(x=>r.groups[x]),...r.quarters,...ids(tops).map(x=>r.topics[x])]);
 }else if(v==='counties'){
   a.push(['name_hr','institution_code','county','items','county_base','year']);
   for(const r of C.rows)a.push([D.rows.find(o=>o.id===state.inst).hr,state.inst,r.county,r.names[state.inst],r.n,2025]);
 }else if(peopleView()){
   const keys=['event','year','date','stage','venue','speaker','role','tokens','proposal','bill','url'];
   a.push(keys);speeches().forEach(r=>a.push(keys.map(k=>k==='role'?role(r):r[k])));
 }else if(v==='groups'){
   const k='a_'+state.group;
   a.push(['group','period','selection','breakdown','mentions','base']);
   const b=G[state.mode];
   for(const r of [b,...b.groups,...b.cross])a.push([state.group,'2025',state.mode,r.g||r.topic||'all',r[k],r.n]);
   for(const r of G.months)a.push([state.group,r.month,'all','all',r[k],r.n]);
 }else if(v==='compare'){
   a.push(['group','period','selection','topic','mentions','base']);
   for(const k of ids(acts))for(const topic of [state.left,state.right]){
     const r=G[state.mode].cross.find(c=>c.topic===topic);
     a.push([k,'2025',state.mode,topic,r['a_'+k],r.n]);
   }
 }
 const csv=a.map(row=>row.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(';')).join('\r\n');
 const blob=new Blob(['\ufeff'+csv+'\r\n'],{type:'text/csv;charset=utf-8'});
 const ael=document.createElement('a');ael.href=URL.createObjectURL(blob);ael.download='CFM-'+v+'-v1.csv';
 document.body.appendChild(ael);ael.click();ael.remove();setTimeout(()=>URL.revokeObjectURL(ael.href),2000);
}
document.addEventListener('click',e=>{
 const item=e.target.closest('[data-do],[data-view]');if(!item)return;
 if(e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();
 const {do:act,id,view}=item.dataset;
 if(view){go(view,view==='people'&&state.view!=='years'?{year:'',venue:'',stage:''}:{});return}
 if(act==='officials'){const pm=id==='government';go('people',{year:'',stage:'',venue:'',person:pm?'andrej-plenkovic':'marko-primorac',q:pm?t('Prime minister','premijer'):t('Finance minister','ministar financija')});return}
 if(act==='govt'||act==='finance'){go('atlas',{inst:act==='govt'?'government':'minfin',category:'',topic:''});if(isSmall())move('profile');return}
 if(act==='viewinst'){go('atlas',{category:'',topic:''});if(isSmall())move('profile');return}
 if(act==='county'||act==='mapinst'){
   const k=act==='county'?'county':'inst';
   state[k]=id;$(k).value=id;draw();
   if(isSmall()||$('profile').getBoundingClientRect().top<0)move('profile');
   return;
 }
 if(act==='reset'){const k=state.view;state=initial(new URLSearchParams());go(k);return}
 if(['inst','person','group'].includes(act)){selectItem(act,id);return}
 if(act==='top'){window.scrollTo(0,0);$('main').focus({preventScroll:true});return}
 if(act==='list'){move('list');return}
 if(act==='month'){pickMonth(id);return}
 if(act==='prev'||act==='next'){state.inst=instRows()[(state.page+(act==='prev'?-1:1))*size].id;draw();move('list');return}
 if(act==='drill'){go('groups',{group:id});return}
 if(act==='yearperson'){go('people',{year:item.dataset.year,person:id});if(isSmall())move('profile');return}
 if(act==='yr'){go('years',{year:id,stage:'',venue:''});return}
 if(act==='who'){go('people',{person:id,year:'',venue:'',stage:''});if(isSmall())move('profile');return}
 if(act==='export')save();
});
document.addEventListener('input',e=>{
 if(e.target.id!=='q')return;
 state.q=e.target.value;state.page=0;
 if(state.view==='atlas')state.inst='';
 if(state.view==='people')state.person='';
 draw();
});
document.addEventListener('change',e=>{
 const k=e.target.dataset.field;if(!k)return;
 if(k==='month'){pickMonth(e.target.value);return}
 const old=state[k];state[k]=e.target.value;
 if((k==='left'||k==='right')&&state.left===state.right){
  const other=k==='left'?'right':'left';state[other]=old;$(other).value=old;
 }
 if(k==='category'||k==='topic')state.inst='';
 draw();
});
window.addEventListener('hashchange',()=>{if(hash().has('view')){state=initial(hash());layout()}});
layout();

})();
