'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const months=Object.keys(data.months).sort(), end=months.length-1;
const hr=document.documentElement.lang==='hr', tr=(a,b)=>hr?b:a;
const langs=tr('en-GB','hr-HR'), integer=new Intl.NumberFormat(langs,{useGrouping:true});
const N=x=>Number.isFinite(x)?integer.format(x):'—';
const pct=(x,d=1)=>Number.isFinite(x)?x.toFixed(d).replace('.',tr('.',','))+tr('%',' %'):'—';
const mn=tr('January February March April May June July August September October November December','Siječanj Veljača Ožujak Travanj Svibanj Lipanj Srpanj Kolovoz Rujan Listopad Studeni Prosinac').split(' ');
const short=tr('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec','sij. velj. ožu. tra. svi. lip. srp. kol. ruj. lis. stu. pro.').split(' ');
const label=(i,brief=false)=>{
 if(!months[i])return '—';
 const [y,m]=months[i].split('-');
 return (brief?short:mn)[+m-1]+' '+y+(hr?'.':'');
};
const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const chnames={panel:tr('Selected news sites','Odabrani portali'),web:tr('All web pages','Sve web stranice'),print:tr('Print','Tisak'),radio:tr('Radio','Radio'),tv:tr('Television','Televizija'),facebook:'Facebook',twitter:'X / Twitter',youtube:'YouTube',instagram:'Instagram',tiktok:'TikTok',forum:tr('Forums','Forumi'),reddit:'Reddit',comment:tr('Comment feed','Komentari'),threads:'Threads',bluesky:'Bluesky'};
const topicNames={tax:'Porezi i doprinosi',budget:'Proračuni i rebalansi',eu:'Fondovi EU-a',aid:'Subvencije i potpore',expenditure:'Javna potrošnja',local:'Lokalne javne financije',benefits:'Mirovine i naknade',governance:'Nadzor i javna nabava',investment:'Javna ulaganja',debt:'Dug i jamstva',pay:'Plaće u javnom sektoru',balance:'Saldo i fiskalna pravila'};
const actorNames={cabinet:'Vlada ili premijer',municipal:'Gradska i općinska vijeća',finance:'Ministarstvo ili ministar financija',social:'Mirovinske, zdravstvene i službe zapošljavanja',parliament:'Sabor i odbori',taxagency:'Porezna i carinska uprava',centralbank:'Hrvatska narodna banka',grants:'Agencije i fondovi za potpore',oversight:'Fiskalni nadzor i revizija'};
const titleNames={share:tr('Fiscal share','Udio fiskalnih objava'),count:tr('Fiscal items','Fiskalne objave'),title:tr('In headlines','U naslovima'),s_n:tr('Stricter fiscal share','Udio po strožem kriteriju'),a_any:tr('Institution mentions','Spomen institucija')};
const topicKeys=Object.keys(data.topics).map(k=>'t_'+k),actorKeys=Object.keys(data.actors).map(k=>'a_'+k);
for(const [k,v]of Object.entries(data.topics))titleNames['t_'+k]=tr(v,topicNames[k]);
for(const [k,v]of Object.entries(data.actors))titleNames['a_'+k]=tr(v,actorNames[k]);
const opt=(k,v)=>'<option value="'+E(k)+'">'+E(v)+'</option>';
const group=(label,ks)=>'<optgroup label="'+label+'">'+ks.map(k=>opt(k,titleNames[k])).join('')+'</optgroup>';
const url=new URLSearchParams(location.search);
// Show the historical year on its own. Pool only full years of the later source.
let seasonYear = /^202[1-5]$/.test(url.get('year')) ? url.get('year') : '';
let seasonMonth = /^(?:[1-9]|1[0-2])$/.test(url.get('season')) ? Number(url.get('season'))-1 : 7;

function drawSeason() {
 const bars = $('#seasonBars');
 const years = seasonYear ? [seasonYear] : ['2022','2023','2024','2025'];
 const totals = mn.map((name,i) => {
  const values = years.map(y => data.months[y+'-'+String(i+1).padStart(2,'0')].panel);
  const items = values.reduce((sum,r) => sum+r.n,0);
  const base = values.reduce((sum,r) => sum+r.base,0);
  return {items,base,value:100*items/base};
 });
 bars.innerHTML = totals.map((r,i) => {
  const tip = mn[i]+' · '+pct(r.value)+' · '+N(r.items)+' / '+N(r.base);
  const lab = short[i].replace('.','');
  return '<button class="bar" data-season="'+i+'" title="'+tip+'" aria-label="'+tip+'" aria-pressed="'+(i===seasonMonth)+'"><i style="height:'+(r.value/12*100)+'%"></i><span>'+lab+'</span></button>';
 }).join('');
 const r = totals[seasonMonth];
 const period = seasonYear==='2021'?tr('2021 · Earlier source','2021. · Raniji izvor'):(seasonYear||'2022–25');
 $('#seasonResult').textContent = period+' · '+mn[seasonMonth]+'  ·  '+pct(r.value)+'  ·  '+N(r.items)+tr(' of ',' od ')+N(r.base)+tr(' items',' objava');
}
function returnToChart(){
 const target=$('#channel');
 target.focus({preventScroll:true});
 $('#tracker').scrollIntoView({block:'start'});
}
// The lead always describes the latest complete month, independently of chart filters.
function drawLead(){
 const points=months.slice(-13).map(m=>data.months[m].panel);
 if(points.length!==13||points.some(r=>!r?.base||!Number.isFinite(r.n)))return;
 const values=points.map(r=>100*r.n/r.base);
 const lo=Math.floor(Math.min(...values)), hi=Math.ceil(Math.max(...values));
 const pairs=values.map((v,i)=>[8+i*32,78-68*(v-lo)/(hi-lo||1)]);
 const path=pairs.map(([x,y])=>x+','+y.toFixed(2)).join(' ');
 const svg=$('#spark svg');
 if(!svg)return;
 svg.innerHTML='<polygon points="8,87 '+path+' 392,87" fill="#f2f2f2"/>'+
   '<polyline points="'+path+'" stroke="#0a0a0a" stroke-width="2.6" stroke-linejoin="round" fill="none"/>'+
   pairs.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===0||i===12?5:3)+'" stroke="#0a0a0a" stroke-width="2" fill="'+(i===0||i===12?'#0a0a0a':'white')+'"><title>'+label(end-12+i)+' · '+pct(values[i])+'</title></circle>').join('');
 $('#spark').hidden=false;
}
function setupExtras(){
 drawLead();
 const headline=$('a[href="#comparison"]');
 if(headline)headline.hidden=false;
 for(const link of $$('[data-latest]'))link.addEventListener('click',()=>{
   ch='panel';lag=12;metric='share';span=24;
   selectMonth(end);
 });

 $('#season').hidden=false;
 $('#seasonYear').value=seasonYear;
 $('#seasonYear').onchange=e=>{seasonYear=e.target.value;drawSeason();updateAddress()};
 $('#seasonBars').onclick=e=>{
  const bar=e.target.closest('button');
  if(!bar)return;
  seasonMonth=Number(bar.dataset.season);
  drawSeason();updateAddress();
  $('#seasonBars [aria-pressed=true]').focus({preventScroll:true});
 };
 drawSeason();
 const venues={cabinet:tr('Cabinet','Vlada'),parliament:'Sabor',gazette:tr('Official Gazette','Narodne novine')};
 $('#calendarRows').innerHTML=data.events.slice().reverse().map(ev=>{
  const day=Number(ev.date.slice(8))+(hr?'. ':' ')+short[Number(ev.date.slice(5,7))-1]+' '+ev.date.slice(0,4)+(hr?'.':'');
  const stage=ev.stage==='launch'?tr('Budget','Proračun'):tr('Revision','Rebalans');
  return '<tr><td><button data-date="'+ev.date.slice(0,7)+'">'+day+'</button></td><td>'+stage+' '+ev.year+(hr?'.':'')+'</td><td><a href="'+E(ev.url)+'" target="_blank" rel="noopener">'+venues[ev.venue]+tr(' (HR)','')+' ↗</a></td></tr>';
 }).join('');
 $('#calendarRows').onclick=e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  $('#calendar').open=false;
  selectMonth(months.indexOf(btn.dataset.date));
  returnToChart();
 };
 $('#euLink').onclick=e=>{
  e.preventDefault();
  ch='panel';metric='t_eu';span=12;lag=12;
  selectMonth(months.indexOf('2025-12'));
  focusTrend();
 };
 // Include the budget-calendar link recreated when the chart is redrawn.
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a)return;
  if(a.hash==='#outlets'&&a.closest('#discover,.reportBrief'))switchView(0);
  if(a.hash==='#findings'&&a.closest('#discover,.reportBrief')){
    seasonYear='';seasonMonth=7;$('#seasonYear').value='';drawSeason();updateAddress();
  }
  const target=document.getElementById(a.hash.slice(1));
  if(target?.tagName==='DETAILS')target.open=true;
 });
 $('#json').hidden=false;
 $('#json').onclick=()=>{
  const blob=new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download='Croatian-Fiscal-Media-'+months[0]+'-'+months[end]+'.json';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),3000);
 };
}

let ix=months.indexOf(url.get('month'));if(ix<0)ix=end;
let ch=Object.hasOwn(chnames,url.get('media'))?url.get('media'):'panel';
let metric=Object.hasOwn(titleNames,url.get('measure'))?url.get('measure'):'share';
let lag=url.get('compare')==='1'?1:12;
let span=['12','24','0'].includes(url.get('span'))?+url.get('span'):24;
let start=0,stop=end,expanded={topics:false,actors:false},card=0,mode=0;
// One time axis, two independent sources. A negative index means no comparison.
const [earlierSource,laterSource]=data.sources;
const boundary=months.indexOf(laterSource.first);
const historical=i=>i>=0 && i<boundary;
const mixedView=()=>start<boundary && stop>=boundary;
const sourceChange=tr('The source changed in January 2022.','Izvor podataka promijenio se u siječnju 2022.');
let prior=-1;
const web=()=>['web','panel'].includes(ch);
const row=(i,c=ch)=>data.months[months[i]]?.[c];
const val=(i,key=metric,c=ch)=>{
 const a=row(i,c);
 if(!a)return null;
 const n=a[key==='share'||key==='count'?'n':key],d=key==='title'?a.position_n:['share','count','s_n'].includes(key)?a.base:a.n;
 if(!Number.isFinite(n)||(!d&&key!=='count'))return null;
 return {n,d,v:key==='count'?n:100*n/d};
};
const show=(a,k=metric)=>!a?'—':k==='count'?N(a.v):a.v>0&&a.v<.05?tr('<0.1%','<0,1 %'):pct(a.v);
const delta=(k,compact=false)=>{
 const a=val(ix,k), b=val(prior,k);
 if(!a||!b)return '—';
 const x=a.v-b.v,sign=x>0?'+':x<0?'−':'';
 if(k==='count')return sign+N(Math.abs(x));
 const abs=Math.abs(x);
 const points=compact?tr(' pp',' p. b.'):tr(abs.toFixed(1)==='1.0'?' percentage point':' percentage points',' postotnih bodova');
 return sign+(abs>0&&abs<.05?tr('<0.05','<0,05'):abs.toFixed(1).replace('.',tr('.',',')))+points;
};
const tiles=()=>['share','count',web()?'title':'s_n','a_any'];
const shortCmp=()=>prior<0?tr('No comparison','Bez usporedbe'):label(prior,true);
function setRange(){
 const range=span||months.length;
 // Keep the 12-month view inside one collection, including either side of the change.
 const first=span===12&&!historical(ix)?boundary:0;
 const last=span===12&&historical(ix)?boundary-1:end;
 stop=Math.max(Math.min(last,ix+Math.floor(range/5)),first+range-1);
 start=stop-range+1;
}
function selectMonth(i,refit=true){
 if(i<0||i>end)return;
 ix=i;
 if(refit||ix<start||ix>stop)setRange();
 render();
}
function updateAddress(){
 const params=new URLSearchParams();
 if(ix!==end)params.set('month',months[ix]);
 if($('#annualPeriods')?.getAttribute('aria-pressed')==='true')params.set('period','annual');
 if($('#periodCounts')?.checked)params.set('days','1');
 if(ch!=='panel')params.set('media',ch);
 if(metric!=='share')params.set('measure',metric);
 if(lag!==12)params.set('compare',lag);
 if(span!==24)params.set('span',span);
 if($('#volume').open)params.set('volume',1);
 if($('#consistent').open)params.set('fixed',1);
 if(card)params.set('card',card);
 if(mode)params.set('mode',mode);
 if(seasonYear)params.set('year',seasonYear);
 if(seasonMonth!==7)params.set('season',seasonMonth+1);
 reportLinks(params);
 const q=params.size?'?'+params:'';
 $('#language').setAttribute('href',tr('explorer-hr.html','explorer.html')+q+location.hash);
 if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+q+location.hash);
}
function focusTrend(){
 if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+location.search+'#trend');
 updateAddress();
 $('#measure').focus({preventScroll:true});
 $('#trend').scrollIntoView({block:'start'});
}
function pickMetric(k,focus=false){
 metric=k;
 render();
 if(focus){
  focusTrend();
 }
}
function controls(){
 $('#asof').textContent=label(ix);
 $('#asofLabel').textContent=historical(ix)?tr('Earlier source','Raniji izvor'):ix===end?tr('Latest complete month','Posljednji puni mjesec'):tr('Selected month','Odabrani mjesec');
 $('#month').value=months[ix];$('#channel').value=ch;$('#compare').value=lag;
 $('#back').disabled=ix===0;$('#forward').disabled=ix===end;
 $('#measure').innerHTML=group(tr('Overview','Pregled'),['share','count','s_n',...(web()?['title']:[]),'a_any'])+group(tr('Topics','Teme'),topicKeys)+group(tr('Institutions','Institucije'),actorKeys);
 $('#measure').value=metric;
 $$('[data-range]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.range===span)));
 const prevKey=document.activeElement?.dataset.key;
 $('#tiles').innerHTML=tiles().map(k=>{
  const a=val(ix,k),b=val(prior,k);
  const title=k==='share'?tr('Fiscal items among all monitored items','Fiskalne objave među svim praćenim objavama'):k==='count'?tr('Total items matching the fiscal screen','Broj fiskalnih objava'):k==='title'?tr('Fiscal matches in the headline among items with recorded position','Prvo podudaranje u naslovu među objavama s poznatim položajem'):k==='s_n'?tr('Items with stronger evidence among all recorded items','Objave po strožem kriteriju među svim objavama'):tr('Fiscal items naming one or more tracked institutions','Fiskalne objave koje spominju barem jednu od praćenih institucija');
  return '<button data-key="'+k+'" title="'+title+'" aria-pressed="'+(k===metric)+'"><span class="tileName">'+titleNames[k]+'</span><strong>'+show(a,k)+'</strong><span class="tileExplain">'+E(interpretation(k,a))+'</span><span class="smallDiff">'+(a&&b?'<b>'+E(delta(k))+'</b> '+tr('vs ','prema ')+shortCmp():!a?tr('Unavailable','Nedostupno'):tr('No comparison','Bez usporedbe'))+'</span></button>';
 }).join('');
 if(prevKey)$('#tiles [data-key="'+prevKey+'"]')?.focus({preventScroll:true});
}
function explain(i=ix){
 const a=val(i),r=row(i);
 if(!a)return !r?tr('No items recorded for this channel and month.','Za ovaj medij i mjesec nema zabilježenih objava.'):tr('No reportable figure this month.','Za ovaj mjesec nema dostupne vrijednosti.');
 if(metric==='count'&&!Number.isFinite(r.base))return tr(N(a.n)+' matches, total unavailable',N(a.n)+' podudaranja, ukupan broj nedostupan');
 if(metric==='count')return tr(N(a.n)+' matches among '+N(r.base)+' monitored items',N(a.n)+' fiskalnih od ukupno '+N(r.base)+' objava');
 const part=hr?N(a.n)+' od '+N(a.d):N(a.n)+' of '+N(a.d);
 if(metric==='share')return part+tr(' monitored items matched fiscal wording',' praćenih objava s fiskalnim pojmovima');
 if(metric==='s_n')return part+tr(' monitored items met the stricter criteria',' praćenih objava po strožem kriteriju');
 if(metric==='title')return part+tr(' fiscal items with a known match position first matched in the title',' fiskalnih objava s poznatim položajem ima prvo podudaranje u naslovu');
 if(metric==='a_any')return part+tr(' fiscal items mention at least one of nine institutional groups',' fiskalnih objava spominje barem jednu od devet skupina institucija');
 return part+tr(' fiscal items',' fiskalnih objava');
}
function detail(){
 const a=val(ix),b=val(prior);
 $('#ratio').textContent=(a&&b?shortCmp()+' → '+label(ix,true)+' · ':'')+explain();
 $('#legend').innerHTML='<span class="now">'+label(ix,true)+' <b>'+show(a)+'</b></span>'+(b?'<span class="then">'+shortCmp()+' <b>'+show(b)+'</b></span>':'')+(a&&b?'<strong>'+E(delta(metric))+'</strong>':'');
 $('#rangeInfo').textContent=tr('Select a point to change month','Odaberite točku za promjenu mjeseca');
 $('#announce').textContent=[chnames[ch],label(ix),titleNames[metric],show(a),explain(),delta(metric)].join(' · ');
 const links=budgetLinks(ix);
 $('#context').hidden=!links.length;
 $('#context').innerHTML='<span>'+tr('Budget calendar','Proračunski kalendar')+'</span>'+links.join('');
 const caution=[];
 if(historical(ix))caution.push(tr(
   'The 2021 archive came from an earlier collection. Its selection rules are uncertain. Compare months within 2021.',
   'Podaci za 2021. potječu iz ranije zbirke. Pravila odabira nisu posve poznata. Uspoređujte mjesece unutar 2021.'));
 if(ix>=lag&&prior<0)caution.push(sourceChange+tr(
   ' We omit the comparison with '+label(ix-lag,true)+' because coverage may differ.',
   ' Usporedbu s ranijim mjesecom ('+label(ix-lag,true)+') izostavljamo zbog moguće razlike u obuhvatu.'));
 for (const i of [ix,prior]){
  if(i<0)continue;
  const m=months[i], total=Number(new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).getUTCDate()),r=row(i);
  if(!r)caution.push(label(i,true)+tr(' · No observations.',' · Nema objava.'));
  else if(r.active<total)caution.push(label(i,true)+' · '+r.active+'/'+total+tr(' days with observations.',' dana s objavama.'));
  if(['2022-01','2022-02','2022-03','2022-04','2022-06','2022-08'].includes(m))caution.push(label(i,true)+tr(' · Minor archive count discrepancy.',' · Malo odstupanje u arhivi.'));
 }
 if(ch==='comment')caution.push(tr('Collection of comments expanded in August 2026. Compare periods with care.','U kolovozu 2026. proširen je obuhvat komentara. Oprez pri usporedbi razdoblja.'));
 const shown=new Set();
 for(const i of [ix,prior]){
   for(const note of warningsAt(i))if(!shown.has(note)&&!note.startsWith(tr('Some dates','Za neke'))){
     shown.add(note);caution.push(label(i,true)+' · '+note);
   }
 }
 if(crossesBreak()&&!warningsAt(ix).length&&!warningsAt(prior).length)caution.push(tr('The comparison crosses a gap or a large volume change.','Između dva mjeseca usporedbe postoji prekid ili velika promjena ukupnog broja objava.'));
 if(ch==='tv'&&prior>=0&&months[prior]<'2025-09'&&months[ix]>'2025-12')caution.push(warningsAt(months.indexOf('2025-10'))[0]);
 if(ch==='tv')caution.push(tr('The series has no consistent programme-level denominator.','Za stalnu skupinu emisija nemamo usporedivu osnovicu.'));
 if(!web()&&ch!=='print')caution.push(tr('The text available varies by channel. A mention in a title or description may have no spoken counterpart.','Dostupni tekst ovisi o mediju. Spomen u naslovu ili opisu ne mora biti izgovoren.'));
 if(Number.isFinite(row(ix)?.n)&&row(ix).n<100)caution.push(tr('Fewer than 100 fiscal items. Topic and institution details are withheld.','Manje od 100 fiskalnih objava. Detalji tema i institucija nisu prikazani.'));
 else if(!a&&row(ix))caution.push(tr('This value is unavailable or withheld. Missing values appear as gaps.','Vrijednost nije dostupna ili je zaštićena. Praznine su vidljive na grafikonu.'));
 $('#caution').hidden=!caution.length;$('#caution').innerHTML=caution.map(note=>'<p>'+E(note)+'</p>').join('');
 chart();
}

function rank(name,keys,caption){
 const root=$('#'+name);
 const list=keys.map(k=>[k,val(ix,k)]).sort((a,b)=>(b[1]?.v??-1)-(a[1]?.v??-1));
 const desc=label(ix,true)+' · '+chnames[ch];
 $(caption).textContent=desc+(val(ix,'count')?' · '+N(row(ix).n)+tr(' fiscal items',' fiskalnih objava'):'');
 if(list.every(r=>!r[1])){
  root.textContent=row(ix)?tr('Breakdown withheld or unavailable.','Raščlamba je zaštićena ili nedostupna.'):tr('No coverage this month.','Nema podataka za ovaj mjesec.');
  return;
 }
 const rendered=expanded[name]?list:list.slice(0,4);
 root.innerHTML='<div class="columns"><span>'+tr('Share of fiscal items','Udio u fiskalnim objavama')+'</span><span>'+(prior<0?'':'Δ ')+shortCmp()+'</span></div>'+
 rendered.map(([k,a])=>'<button class="trackrow" data-metric="'+k+'" aria-pressed="'+(k===metric)+'" title="'+(a?N(a.n)+' / '+N(a.d):'—')+'"><span>'+titleNames[k]+'</span><b>'+show(a,k)+'</b><span class="diff"><span class="fullDiff">'+E(delta(k))+'</span><span class="compactDiff" title="'+E(delta(k))+'">'+E(delta(k,true))+'</span></span><i style="width:'+(a?a.v:0)+'%"></i></button>').join('')+
 '<button class="toggle" aria-expanded="'+expanded[name]+'" data-expand="'+name+'">'+(expanded[name]?tr('Show fewer','Prikaži manje')+' −':tr('Show all ','Prikaži sve · ')+list.length+' +')+'</button>';
}
function tables(){
 $('#numberRows').innerHTML=months.map((m,i)=>{
  const a=val(i),r=row(i);
  const badge=historical(i)?'<small> · '+tr('Earlier source','Raniji izvor')+'</small>':'';
  return '<tr class="'+(ix===i?'current':'')+'"><td><button data-ix="'+i+'">'+label(i,true)+'</button>'+badge+'</td><td>'+N(a?.n)+'</td><td>'+N(a?.d)+'</td><td>'+(metric==='count'?'—':show(a))+'</td><td>'+N(r?.active)+'</td></tr>';
 }).reverse().join('');
 $('#channelRows').innerHTML=data.platforms.map(c=>{
  const r=row(ix,c);
  return '<tr class="'+(ch===c?'current':'')+'"><td><button data-channel="'+c+'">'+chnames[c]+'</button></td><td>'+N(r?.n)+'</td><td>'+N(r?.base)+'</td><td>'+show(val(ix,'share',c),'share')+'</td><td>'+N(r?.active)+'</td></tr>';
 }).join('');
}
function brief(){
 narrative();
 const a=val(ix,'share');
 const change=$('#change');
 change.hidden=true;change.replaceChildren();
 if(!a||prior<0||crossesBreak()||warningsAt(ix).length||warningsAt(prior).length||![ix,prior].every(i=>row(i)?.active===new Date(Date.UTC(+months[i].slice(0,4),+months[i].slice(5),0)).getUTCDate()&&topicKeys.every(t=>val(i,t))))return;
 const size=t=>Math.abs(val(ix,t).v-val(prior,t).v);
 const order=topicKeys.slice().sort((x,y)=>size(y)-size(x)),k=order[0];
 if(size(k)<.05||size(k)===size(order[1]))return;
 const named=hr?'Najveća promjena među temama':'Largest shift in topic share';
 change.innerHTML='<span class="cap">'+named+'</span> <button class="under" data-metric="'+k+'">'+titleNames[k]+' ↗</button><span>'+shortCmp()+' <strong>'+show(val(prior,k),k)+'</strong> &nbsp;→&nbsp; '+label(ix,true)+' <strong>'+show(val(ix,k),k)+'</strong> &nbsp; ('+E(delta(k))+')</span>';
 change.hidden=false;
}
function render(){
 prior=ix>=lag && historical(ix)===historical(ix-lag) ? ix-lag : -1;
 if(!web()&&metric==='title')metric='share';
 controls();detail();brief();rank('topics',topicKeys,'#topicCaption');rank('actors',actorKeys,'#actorCaption');tables();updateAddress();
}
function exportCsv(){
 const dl=['month,channel,measure,numerator,denominator,percent,active_days,status,source'];
 months.forEach((m,i)=>{
  const a=val(i),r=row(i);
  const source=historical(i)?earlierSource.source:laterSource.source;
  dl.push([m,ch,metric,a?.n??'',a?.d??'',a&&metric!=='count'?a.v.toFixed(5):'',r?.active??'',a?'available':r?'withheld_or_unavailable':'no_coverage',source].join(','));
 });
 const obj=URL.createObjectURL(new Blob([dl.join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}));
 const link=document.createElement('a');link.download='CFM-'+ch+'-'+metric+'-'+months[0]+'-'+months[end]+'.csv';link.href=obj;
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(obj),3000);
}
function showCard(index){
 const cards=$$('.card');card=(index+cards.length)%cards.length;
 cards.forEach((c,i)=>c.hidden=i!==card);
 $('#position').textContent='0'+(card+1)+'   /   04';
 updateAddress();
}
function switchView(id){
 mode=id;$$('[data-mode]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===id)));
 $$('[data-view]').forEach(el=>el.hidden=Number(el.dataset.view)!==id);
 updateAddress();
}
$('#prev').onclick=()=>showCard(card-1);$('#next').onclick=()=>showCard(card+1);
const panel=$('.findings');
panel.addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();showCard(card+(e.key==='ArrowRight'?1:-1))}});
let drag;
panel.addEventListener('touchstart',e=>drag=e.touches[0].clientX,{passive:true});
panel.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-drag;if(Math.abs(dx)>50)showCard(card+(dx<0?1:-1))},{passive:true});
$$('[data-mode]').forEach((el,i)=>el.onclick=()=>switchView(i));
$('#channel').innerHTML=Object.keys(chnames).map(c=>opt(c,chnames[c])).join('');
const monthOptions=months.map((m,i)=>opt(m,label(i)));
$('#month').innerHTML='<optgroup label="2022–2026">'+monthOptions.slice(boundary).reverse().join('')+'</optgroup>'+
  '<optgroup label="'+tr('2021 · Earlier source','2021. · Raniji izvor')+'">'+monthOptions.slice(0,boundary).reverse().join('')+'</optgroup>';
$('#month').onchange=e=>selectMonth(months.indexOf(e.target.value));
$('#channel').onchange=e=>{ch=e.target.value;render()};
$('#measure').onchange=e=>pickMetric(e.target.value);
$('#compare').onchange=e=>{lag=Number(e.target.value);render()};
$('#back').onclick=()=>selectMonth(ix-1,false);
$('#forward').onclick=()=>selectMonth(ix+1,false);
$('#reset').onclick=()=>{
 span=24;ch='panel';lag=12;metric='share';expanded.topics=false;expanded.actors=false;
 $('#numbers').open=false;$('#channels').open=false;$('#volume').open=false;$('#consistent').open=false;selectMonth(end);
};
$('#csv').onclick=exportCsv;
$('#activeTracker').addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button)return;
 const a=button.dataset;
 if(a.key)pickMetric(a.key,matchMedia('(max-width:760px)').matches);
 if(a.metric)pickMetric(a.metric,true);
 if(a.expand){
  expanded[a.expand]=!expanded[a.expand];
  const top=button.getBoundingClientRect().top;
  rank(a.expand,a.expand==='topics'?topicKeys:actorKeys,a.expand==='topics'?'#topicCaption':'#actorCaption');
  const next=$('[data-expand="'+a.expand+'"]');next.focus({preventScroll:true});
  if(!expanded[a.expand]&&top>0&&next.getBoundingClientRect().top<0)next.scrollIntoView({block:'center'});
 }
 if(a.range){span=+a.range;setRange();render()}
  if(a.peak){selectMonth(+a.peak,false);$('#selectPoint').focus({preventScroll:true})}
 if(a.ix){$('#numbers').open=false;selectMonth(+a.ix);returnToChart()}
 if(a.channel){ch=a.channel;metric='share';$('#channels').open=false;render();returnToChart()}
});
function jump(){
 const section=document.getElementById(location.hash.slice(1));
 if(section?.tagName==='DETAILS')section.open=true;
 updateAddress();
}
addEventListener('hashchange',jump);
// Retain the section the reader opened when they change language or share a link.
for(const section of $$('#first-media, .reportBrief')){
 section.addEventListener('toggle',()=>{
   if(location.protocol==='file:')return;
   const hash='#'+section.id;
   if(!section.open&&location.hash!==hash)return;
   const target=section.open?hash:section.id==='first-media'?'#overview':'#reports';
   history.replaceState(null,'',location.pathname+location.search+target);
   updateAddress();
 });
}
// Interactive observation and chart code precede the initial render.
// Descriptive rules use only published counts. A gap is never a zero.
function interpretation(k,a){
 if(!a)return tr('No publishable value for this month.','Za ovaj mjesec nema dostupne vrijednosti.');
 if(k==='count')return tr('This many recorded items mentioned public money this month.','Toliko smo objava o javnom novcu pronašli tijekom mjeseca.');
 if(!a.n){
  const group=k==='title'?tr('comparable fiscal items','usporedivih fiskalnih objava'):k==='a_any'?tr('fiscal items','fiskalnih objava'):tr('recorded items','zabilježenih objava');
  return tr('No matches among '+N(a.d)+' '+group+' this month.','Ovaj mjesec nema podudaranja u skupini od '+N(a.d)+' '+group+'.');
 }
 const v=Math.round(a.v),scale=v===0||v===100;
 const en=scale?N(a.n)+' of '+N(a.d):'About '+v+' in 100';
 const hrn=scale?N(a.n)+' od '+N(a.d):'Otprilike '+v+' od 100';
 if(k==='share')return tr(en+' recorded items mention public money.',hrn+' '+(ch==='panel'?'objava na praćenim portalima':'zabilježenih objava')+' spominje javni novac.');
 if(k==='title')return tr('In '+en.toLowerCase()+' comparable fiscal items, the first match is in the headline.','U '+hrn.toLowerCase()+' usporedivih fiskalnih objava prvi smo takav izraz pronašli već u naslovu.');
 if(k==='s_n')return tr(en+' recorded items meet the stricter fiscal test.',hrn+' zabilježenih objava zadovoljava stroži kriterij.');
 return tr(en+' fiscal items mention at least one tracked institution.',hrn+' fiskalnih objava spominje barem jednu od praćenih institucija.');
}
const tvBreak=i=>ch==='tv'&&months[i]>='2025-09'&&months[i]<='2025-12';
function warningsAt(i){
 const r=row(i),b=i===boundary?undefined:row(i-1),m=months[i];
 if(!r)return [];
 const notes=[];
 if(tvBreak(i))notes.push(tr('TV coverage changed sharply. From September to December 2025, fiscal items rose from 747 to 1,940, while all recorded items rose from 1,082 to 18,140. The share fell from 69.0% to 10.7%. A fall in editorial interest cannot be inferred.','Velika promjena u obuhvatu televizije. Od rujna do prosinca 2025. broj fiskalnih priloga porastao je sa 747 na 1.940, a svih zabilježenih priloga s 1.082 na 18.140. Udio je pao sa 69,0 % na 10,7 %. Iz toga ne možemo zaključiti da je zanimanje uredništava oslabilo.'));
 if(ch==='tv'&&m==='2026-08')notes.push(tr('A seven-day break in TV records.','Sedam dana bez zapisa s televizije.'));
 if(ch==='comment'&&['2024-04','2024-05','2024-06','2026-08'].includes(m))notes.push(tr('Change in the volume of recorded comments.','Promjena u količini zabilježenih komentara.'));
 if(ch==='tiktok'&&m==='2026-11')notes.push(tr('TikTok monitoring changed this month.','Obuhvat TikToka promijenio se ovaj mjesec.'));
 if(r.active<new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).getUTCDate())notes.push(tr('Some dates have no records.','Za neke dane nema zapisa.'));
 if(i>0&&i!==boundary&&!b)notes.push(tr('No records in the previous month.','Prethodni mjesec nema zapisa.'));
 if(b?.base&&r.base&&Math.max(b.base,r.base)>=1.5*Math.min(b.base,r.base)){
   notes.push(tr('Recorded volume changed from '+N(b.base)+' to '+N(r.base)+' in one month. Check the coverage before interpreting this movement.',
   'Ukupni broj zapisa promijenio se s '+N(b.base)+' na '+N(r.base)+' u mjesec dana. Prije tumačenja provjerite obuhvat.'));
 }
 return notes;
}
function crossesBreak(){
 return prior>=0&&row(ix)&&row(prior)&&months.slice(prior+1,ix).some((m,k)=>!row(prior+1+k)||warningsAt(prior+1+k).length);
}
// Keep the chart title about the chosen measure. The separate table lets readers
// compare three measures with different bases and switch series without losing the dates.
function compareHeadlines(ready){
 const root=$('#comparison');
 const keys=['share','count','title'];
 const eligible=ready&&web()&&keys.includes(metric)&&keys.every(k=>val(ix,k)&&val(prior,k));
 root.hidden=!eligible;
 if(!eligible){root.replaceChildren();return}
 const a=val(ix,'title'),b=val(prior,'title');
 const labels=[tr('Fiscal share','Udio fiskalnih objava'),tr('Fiscal items','Broj fiskalnih objava'),tr('First match in headline','Prvi spomen u naslovu')];
 const rows=keys.map((k,j)=>'<tr><th scope="row"><button type="button" data-metric="'+k+'" aria-pressed="'+(k===metric)+'">'+labels[j]+'</button></th>'+
   [prior,ix].map(i=>'<td>'+E(show(val(i,k),k))+'</td>').join('')+'</tr>').join('');
 const rise=a.n>b.n&&a.v<b.v&&pct(a.v)!==pct(b.v);
 const caption=rise?tr('More headline matches, a smaller share','Više spomena u naslovu, manji udio')
   :tr('Fiscal mentions in articles and headlines','Spominjanje javnog novca u tekstu i naslovu');
 const note=rise?tr('First matches in headlines rose from '+N(b.n)+' to '+N(a.n)+'. The number of fiscal items with a known match position grew faster, from '+N(b.d)+' to '+N(a.d)+'. That is why the headline share fell.',
   'Broj prvih spomena u naslovu porastao je s '+N(b.n)+' na '+N(a.n)+'. Broj fiskalnih objava s poznatim mjestom prvog spomena rastao je brže, s '+N(b.d)+' na '+N(a.d)+'. Zato se udio smanjio.')
   :tr('Headline share uses only fiscal items with a known first match position.','Udio prvih spomena u naslovu računamo samo za fiskalne objave u kojima znamo mjesto prvog spomena.')+
     ' '+shortCmp()+' · '+N(b.n)+' / '+N(b.d)+' → '+label(ix,true)+' · '+N(a.n)+' / '+N(a.d)+'.';
 root.innerHTML='<div><h4>'+caption+'</h4><p>'+note+'</p>'+
   (ch==='panel'&&ix===end&&lag===12?'<a hreflang="hr" href="downloads/javne-financije-u-hrvatskom-medijskom-prostoru.html#stranica-19">'+tr('Read the November analysis (Croatian)','Analiza za studeni')+' →</a>':'')+
   '</div><div><table><caption>'+E(chnames[ch])+'</caption><thead><tr><th scope="col">'+tr('Measure','Pokazatelj')+'</th><th scope="col">'+shortCmp()+'</th><th scope="col">'+label(ix,true)+'</th></tr></thead><tbody>'+rows+'</tbody></table><small>'+
   tr('Select a measure to chart it.','Odaberite pokazatelj za prikaz na grafikonu.')+'</small></div>';
}
function narrative(){
 const a=val(ix),b=val(prior);
 let heading=titleNames[metric]+' · '+label(ix,true)+' · '+(a?show(a):tr('no available value','nema dostupne vrijednosti'));
 let copy=explain();
 const ready=a&&b&&[ix,prior].every(i=>!warningsAt(i).length)&&!crossesBreak();
 if(a&&b){
   const count=metric==='count',up=a.v>b.v,equal=show(a)===show(b);
   heading=titleNames[metric]+' · '+show(b)+' → '+show(a);
   if(!ready)heading=titleNames[metric]+' · '+label(ix,true)+' · '+show(a);
   const format=x=>N(x.n)+(Number.isFinite(x.d)?tr(' of ',' od ')+N(x.d):'');
   const denominator=metric==='title'?tr('comparable fiscal items','usporedivih fiskalnih objava'):['share','count','s_n'].includes(metric)?tr('all recorded items','svih zabilježenih objava'):tr('fiscal items','fiskalnih objava');
   copy=tr('The base is the number of '+denominator+'. ','Osnovica je broj '+denominator+'. ')+shortCmp()+' · '+format(b)+' → '+label(ix,true)+' · '+format(a)+'.';
   if(count&&a.n!==b.n)copy+=' '+tr('The fiscal count '+(up?'rose':'fell')+' by '+N(Math.abs(a.n-b.n))+'.','Broj fiskalnih objava '+(up?'porastao je':'pao je')+' za '+N(Math.abs(a.n-b.n))+'.');
   if(!count&&!equal&&((up&&a.n>=b.n)||(!up&&a.n<=b.n)))copy+=' '+tr('The share '+(up?'rose':'fell')+' from '+show(b)+' to '+show(a)+'.','Udio je '+(up?'porastao':'pao')+' s '+show(b)+' na '+show(a)+'.');
   if(!count&&a.n>b.n&&a.v<b.v&&!equal)copy+=tr(' The count rose, but the base grew faster, so the share fell.',' Broj podudaranja porastao je, ali je osnovica rasla brže pa je udio pao.');
   if(!count&&a.n<b.n&&a.v>b.v&&!equal)copy+=tr(' The count fell, but the base shrank faster, so the share rose.',' Broj podudaranja pao je, ali se osnovica smanjila još brže pa je udio porastao.');
 }else if(a){
   copy+=tr('. There is no comparable earlier value for this selection.','. Za ovu usporedbu nema dostupne ranije vrijednosti.');
 }
 $('#insightTitle').textContent=heading;
 $('#observation').innerHTML='<b>'+E(chnames[ch]+' · '+label(ix))+'</b><p>'+E(copy)+'</p>';
 compareHeadlines(ready);
 $('#observation').hidden=metric==='title'&&!$('#comparison').hidden;
 const fixed=$('#consistent');
 fixed.hidden=!web()||!roster.months[months[ix]];
 if(!fixed.hidden){
   const sample=roster.months[months[ix]],past=roster.months[months[prior]];
   const format=v=>pct(100*v.n/v.base)+' ('+N(v.n)+' / '+N(v.base)+')';
   const pctOf=x=>100*x.n/x.base;
    const same=past&&Math.sign(pctOf(sample.all)-pctOf(past.all))===Math.sign(pctOf(sample.fixed)-pctOf(past.fixed));
    const rounded=past&&['all','fixed'].some(k=>pct(pctOf(sample[k]))===pct(pctOf(past[k])));
    $('#fixedResult').textContent=!past?'':rounded?tr('At one decimal place, at least one group shows no change.','Nakon zaokruživanja na jednu decimalu barem jedna skupina ima isti udio u oba mjeseca.'):same?tr('The direction of change is the same in both groups.','Smjer promjene udjela jednak je u obje skupine.'):tr('The two groups do not show the same direction of change.','Smjer promjene udjela razlikuje se među skupinama.');
   $('#fixedComparison').innerHTML=['all','fixed'].map(key=>'<div><b>'+(key==='all'?tr('All 100 families','Svih 100 obitelji'):tr('Same 53 families','Iste 53 obitelji'))+'</b><p>'+label(ix,true)+' · '+format(sample[key])+'</p>'+(past?'<p>'+shortCmp()+' · '+format(past[key])+'</p>':'')+'</div>').join('');
 }
}
// Both charts share an axis, but summaries use the visible part of one source.
function sourceWindow(){
 return historical(ix)?[start,Math.min(stop,boundary-1)]:[Math.max(start,boundary),stop];
}
function divider(x,top,bottom){
 return '<line class="sourceBreak" x1="'+x+'" x2="'+x+'" y1="'+top+'" y2="'+bottom+
   '" stroke="#0a0a0a" stroke-width="1.5" stroke-dasharray="4 3"><title>'+E(sourceChange)+'</title></line>';
}
function coverageChart(){
 const svg=$('#basechart'),width=svg.clientWidth;
 const r=row(ix),b=row(prior);
 $('#volumeNote').textContent=chnames[ch]+' · '+label(ix,true)+' · '+N(r?.base)+(b?' / '+shortCmp()+' · '+N(b.base):'');
 if(!$('#volume').open||width<80)return;
 let s='',max=0,peak=-1;
 const [lo,hi]=sourceWindow();
 for(let i=start;i<=stop;i++){
   const base=row(i)?.base;
   if(base>max)max=base;
   if(i>=lo&&i<=hi&&base>(row(peak)?.base||0))peak=i;
 }
 const w=width/(stop-start+1);
 for(let i=start;i<=stop;i++){
    const v=row(i)?.base;
    if(!Number.isFinite(v))continue;
    const h=max?100*v/max:0;
    s+='<rect x="'+((i-start)*w)+'" y="'+(131-h)+'" height="'+h+'" width="'+.82*w+'" fill="'+(i===ix?'#c92a14':i===prior?'#8a8a8a':'#cfcfcf')+'"><title>'+label(i)+' · '+N(v)+'</title></rect>';
 }
 if(mixedView())s+=divider((boundary-start-.09)*w,13,131);
 const top=peak>=0?tr('Peak','Vrh')+' · '+label(peak,true)+' · '+N(row(peak).base):tr('No available totals','Nema dostupnih ukupnih brojeva');
 const peakLabel=document.createElement('strong');
 peakLabel.textContent=(mixedView()?tr('Selected source','Odabrani izvor')+' · ':'')+top;
 $('#volumeNote').append(document.createElement('br'),peakLabel);
 if(peak>=0){
   const x=(peak-start+.41)*w;
   s+='<path d="M'+x+' '+(127-100*row(peak).base/max)+' l-4 -7 h8z" fill="#0a0a0a"/>';
 }
 svg.innerHTML=s+'<text x="0" y="150">'+label(start,true)+'</text><text x="'+width+'" y="150" text-anchor="end">'+label(stop,true)+'</text>';
 svg.setAttribute('height',156);
 svg.onclick=e=>selectMonth(start+Math.min(stop-start,Math.max(0,Math.floor((e.clientX-svg.getBoundingClientRect().left)/w))),false);
}
function reportLinks(params){
 const state=new URLSearchParams(params);
 state.set('from',tr('en','hr'));
 for(const link of $$('a[href^="downloads/"]:not([download])')){
   const path=link.getAttribute('href').split(/[?#]/)[0];
   link.setAttribute('href',path+'?'+state+link.hash);
 }
}
function navState(){
 const nav=$$('.toolnav a').filter(a=>$(a.hash));
 if(!nav.length)return;
 const edge=$('header.wrap').getBoundingClientRect().bottom+48;
 const current=nav.filter(a=>{
  const section=$(a.hash);
  return section.getClientRects().length&&section.getBoundingClientRect().top<=edge;
 }).sort((a,b)=>$(b.hash).getBoundingClientRect().top-$(a.hash).getBoundingClientRect().top)[0]||nav[0];
 nav.forEach(a=>a===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
$('#options').onclick=e=>{
 const expanded=$('#selectors').classList.toggle('open');
 e.currentTarget.setAttribute('aria-expanded',String(expanded));
 e.currentTarget.textContent=tr('Change view','Promijenite prikaz')+(expanded?' −':' +');
};
$('#earlier').onclick=()=>selectMonth(ix-1,false);
$('#later').onclick=()=>selectMonth(ix+1,false);
$('#selectPoint').oninput=e=>selectMonth(+e.target.value,false);
$('#volume').addEventListener('toggle',()=>{coverageChart();updateAddress()});
$('#consistent').addEventListener('toggle',updateAddress);
$('#volume').open=url.get('volume')==='1';
$('#consistent').open=url.get('fixed')==='1';
window.addEventListener('scroll',navState,{passive:true});
window.addEventListener('load',navState);
window.addEventListener('resize',navState);
document.addEventListener('toggle',navState,true);


function budgetLinks(i){
 const venues={cabinet:tr('Cabinet','Vlada'),parliament:'Sabor',gazette:tr('Gazette','Narodne novine')};
 return data.events.filter(ev=>ev.date.startsWith(months[i])).map(ev=>{
  const stage=ev.stage==='launch'?tr('budget','proračun'):tr('revision','rebalans');
  const what=hr?stage+' za '+ev.year+'.':ev.year+' '+stage;
  return '<a target="_blank" rel="noopener" href="'+E(ev.url)+'">'+Number(ev.date.slice(-2))+(hr?'. ':' ')+short[Number(ev.date.slice(5,7))-1]+' · '+venues[ev.venue]+' · '+what+tr(' (HR)','')+' ↗</a>';
 });
}
// Preserve the x axis across the count and share views, including absent months.
function chart(){
 const svg=$('#trendchart'),width=Math.floor(svg.getBoundingClientRect().width);
 if(width<60)return;
 const small=width<530,H=small?235:274,left=metric==='count'?69:53,right=width-13,top=39,bottom=H-52;
 const [lo,hi]=sourceWindow();
 const a=months.map((s,i)=>val(i)),values=a.slice(lo,hi+1).filter(Boolean).map(x=>x.v).sort((a,b)=>a-b);
 const visible=a.slice(start,stop+1).filter(Boolean);
 const highest=Math.max(0,...visible.map(point=>point.v))||1;
 const unit=Math.pow(10,Math.floor(Math.log10(highest/4)));
 const step=[1,1.25,1.5,2,2.5,3,4,5,6,7.5,8,10].map(s=>s*unit).find(s=>s>=highest/4)||10*unit;
 const ceiling=4*step,dx=(right-left)/(stop-start),x=i=>left+(i-start)*dx,y=v=>bottom-v*(bottom-top)/ceiling;
 svg.setAttribute('viewBox','0 0 '+width+' '+H);svg.setAttribute('height',H);
 const txt=(u,v,str,align='end')=>'<text x="'+u+'" y="'+v+'" text-anchor="'+align+'">'+E(str)+'</text>';
 const line=(u,v,u2,v2,c,dash='')=>'<line x1="'+u+'" x2="'+u2+'" y1="'+v+'" y2="'+v2+'" stroke="'+c+'" stroke-dasharray="'+dash+'"/>';
 let s='',shaded=false,events=false;
 for(let i=start;i<=stop;i++){
   const issues=warningsAt(i);
   if(issues.length){
     shaded=true;
     s+='<rect class="break" x="'+(x(i)-(i===start?0:dx/2))+'" width="'+(i===start||i===stop?dx/2:dx)+'" y="'+top+'" height="'+(bottom-top)+'" fill="#ececec"><title>'+E(label(i)+' · '+issues.join(' '))+'</title></rect>';
   }
   if(data.events.some(e=>e.date.startsWith(months[i]))){
     events=true;
     s+='<path d="M'+x(i)+' '+(bottom+2)+' l-4 7 h8z" fill="#0a0a0a"/>';
   }
 }
 for(let n=0;n<=4;n++){
  const t=n*step,v=y(t);
  const str=metric==='count'?N(t):String(+t.toFixed(3)).replace('.',tr('.',','))+'%';
  s+=line(left,v,right,v,'#e0e0e0','3 3')+txt(left-7,v+4,str);
 }
 if(span===0){
   for(let i=0;i<=end;i+=12)s+=line(x(i),top,x(i),bottom,'#bdbdbd')+txt(x(i),H-17,months[i].slice(0,4),'middle');
 }else{
   const ticks=width<350?2:small?3:width<820?5:7;
   for(let j=0;j<ticks;j++){
     const i=start+Math.round(j*(stop-start)/(ticks-1));
     s+=txt(x(i),H-17,label(i,true),j===0?'start':j===ticks-1?'end':'middle');
   }
 }
 const notes=[];
 if(mixedView()){
   s+=divider(x(boundary-.5),top-6,bottom);
   notes.push('<span>'+tr(
     'The dashed vertical line marks the January 2022 source change. The peak and median use only months from the selected source.',
     'Okomita isprekidana crta označava promjenu izvora u siječnju 2022. Vrh i medijan odnose se samo na mjesece iz odabranog izvora.')+'</span>');
 }
 let context='';
 if(values.length){
   const k=values.length>>1,med=(values[k]+values[(values.length-1)>>1])/2;
   s+=line(x(lo),y(med),x(hi),y(med),'#8a8a8a','6 4');
   const peak=a.findIndex((v,i)=>i>=lo&&i<=hi&&v?.v===values.at(-1)),px=x(peak),py=y(a[peak].v);
   const cx=Math.min(width-94,Math.max(94,px));
   if(values.at(-1)>values[0]){
    const issue=warningsAt(peak).length>0,links=budgetLinks(peak);
    const annotation=tr('Peak','Vrh')+' · '+label(peak,true)+' · '+show(a[peak]);
    s+=line(cx,25,px,py,'#5c5c5c')+txt(cx,17,annotation+(issue?' ⚠':links.length?' ▲':''),'middle');
    // The selected month has a full explanation, caveats and source links below.
    if(peak!==ix){
     const timing=links.length?' '+tr('Budget calendar','Proračunski kalendar')+' · '+links.join(', '):'';
     const warning=issue?tr(' Check gaps and recorded volume for this month.',' Provjerite obuhvat i broj zapisa za ovaj mjesec.'):'';
     context='<span id="peakContext"><button type="button" data-peak="'+peak+'">'+E(annotation)+'</button> · '+E(explain(peak))+'.'+warning+timing+'</span>';
    }
   }
   notes.push('<span class="median">'+tr('Median','Medijan')+' · '+(metric==='count'?new Intl.NumberFormat(langs).format(med):show({v:med}))+'</span>');
 }
 if(shaded)notes.push('<span class="shaded">'+tr('Check recorded volume or gaps','Provjerite obuhvat ili prekide')+'</span>');
 if(events)notes.push('<a href="#calendar">▲ '+tr('Budget events','Proračunski događaji')+'</a>');
 $('#chartNotes').innerHTML=notes.join('')+context;
 let run=[];
 function draw(){
  if(!run.length)return;
  s+='<polyline points="'+run.map(i=>x(i)+','+y(a[i].v)).join(' ')+'" stroke="#0a0a0a" stroke-width="2.8" fill="none" stroke-linejoin="round"/>';
  for(const i of run)if(run.length===1||stop-start<=24)s+='<circle cx="'+x(i)+'" cy="'+y(a[i].v)+'" r="3" stroke="#0a0a0a" stroke-width="1.8" fill="white"/>';
  run=[];
 }
 for(let i=start;i<=stop;i++){
   if(i===boundary||!a[i])draw();
   if(a[i])run.push(i);
 }
 draw();
 for(const [i,colour] of [[prior,'#8a8a8a'],[ix,'#c92a14']]){
  if(i<start||i>stop)continue;
  const v=a[i]?y(a[i].v):top;
  s+=line(x(i),top,x(i),bottom,colour,i===ix?'':'3 4');
  if(a[i])s+='<circle cx="'+x(i)+'" cy="'+v+'" r="10" fill="'+colour+'" opacity=".15"/><circle cx="'+x(i)+'" cy="'+v+'" r="5.6" stroke="white" stroke-width="2" fill="'+colour+'"/>';
 }
 if(!visible.length)s+=txt((left+right)/2,(bottom+top)/2,tr('No values','Nema vrijednosti'),'middle');
 svg.innerHTML=s;
 $('#tooltip').hidden=true;
 const nearest=ev=>Math.max(start,Math.min(stop,Math.round((ev.clientX-svg.getBoundingClientRect().left-left)/dx+start)));
 svg.onpointerdown=ev=>{if(ev.isPrimary)svg.setPointerCapture(ev.pointerId)};
 svg.onpointermove=ev=>{
  const i=nearest(ev),tip=$('#tooltip');
  if(svg.hasPointerCapture(ev.pointerId)&&i!==ix)selectMonth(i,false);
  tip.textContent=label(i,true)+'  ·  '+show(a[i])+(warningsAt(i).length?' ⚠':'');tip.hidden=false;
  tip.style.left=Math.max(0,Math.min(width-tip.offsetWidth,x(i)-tip.offsetWidth/2))+'px';
  tip.style.top=Math.max(-17,(a[i]?y(a[i].v):bottom)-47)+'px';
 };
 svg.onpointerleave=()=>$('#tooltip').hidden=true;
 svg.onclick=ev=>selectMonth(nearest(ev),false);
 const slider=$('#selectPoint');
 slider.min=start;slider.max=stop;slider.value=ix;
 slider.setAttribute('aria-valuetext',label(ix)+' · '+show(a[ix]));
 $('#selectedDate').textContent=label(ix,true);
 $('#earlier').disabled=ix===0;$('#later').disabled=ix===end;
 coverageChart();
}

$('#activeTracker').hidden=false;
showCard(/^[0-3]$/.test(url.get('card'))?Number(url.get('card')):0);
switchView(url.get('mode')==='1'?1:0);
setupExtras();setRange();render();jump();
new ResizeObserver(chart).observe($('#timeline'));
