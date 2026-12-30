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
// The seasonal comparison uses four complete years of the selected news panel.
let seasonYear = /^(2022|2023|2024|2025)$/.test(url.get('year')) ? url.get('year') : '';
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
 $('#seasonResult').textContent = mn[seasonMonth]+'  ·  '+pct(r.value)+'  ·  '+N(r.items)+tr(' of ',' od ')+N(r.base)+tr(' items',' objava');
}
function returnToChart(){
 const target=$('#channel');
 target.focus({preventScroll:true});
 $('#tracker').scrollIntoView({block:'start'});
}
function setupExtras(){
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
  return '<tr><td><button data-date="'+ev.date.slice(0,7)+'">'+day+'</button></td><td>'+stage+' '+ev.year+(hr?'.':'')+'</td><td><a href="'+E(ev.url)+'" target="_blank" rel="noopener">'+venues[ev.venue]+' ↗</a></td></tr>';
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
  $('#measure').focus({preventScroll:true});
  $('#trend').scrollIntoView({block:'center'});
 };
 document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{
  const target=document.getElementById(a.hash.slice(1));
  if(target?.tagName==='DETAILS')target.open=true;
 }));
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
const web=()=>['web','panel'].includes(ch);
const row=(i,c=ch)=>data.months[months[i]]?.[c];
const val=(i,key=metric,c=ch)=>{
 const a=row(i,c);
 if(!a)return null;
 const n=a[key==='share'||key==='count'?'n':key],d=key==='title'?a.position_n:['share','count','s_n'].includes(key)?a.base:a.n;
 if(!Number.isFinite(n)||(!d&&key!=='count'))return null;
 return {n,d,v:key==='count'?n:100*n/d};
};
const show=(a,k=metric)=>!a?'—':k==='count'?N(a.v):pct(a.v,a.v>0&&a.v<1?2:1);
const delta=(k,i=ix)=>{
 const a=val(i,k), b=val(i-lag,k);
 if(!a||!b)return '—';
 const x=a.v-b.v,sign=x>0?'+':x<0?'−':'';
 if(k==='count')return sign+N(Math.abs(x));
 const abs=Math.abs(x);
 return sign+(abs>0&&abs<.05?tr('<0.05','<0,05'):abs.toFixed(1).replace('.',tr('.',',')))+tr(' pp',' p. b.');
};
const tiles=()=>['share','count',web()?'title':'s_n','a_any'];
const shortCmp=()=>ix-lag<0?tr('No earlier period','Nema ranijeg razdoblja'):label(ix-lag,true);
function setRange(){
 const range=span||months.length;
 stop=Math.max(Math.min(end,ix+Math.floor(range/5)),range-1);
 start=Math.max(0,stop-range+1);
 if(span===0){start=0;stop=end}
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
 if(ch!=='panel')params.set('media',ch);
 if(metric!=='share')params.set('measure',metric);
 if(lag!==12)params.set('compare',lag);
 if(span!==24)params.set('span',span);
 if(card)params.set('card',card);
 if(mode)params.set('mode',mode);
 if(seasonYear)params.set('year',seasonYear);
 if(seasonMonth!==7)params.set('season',seasonMonth+1);
 const q=params.size?'?'+params:'';
 $('#language').setAttribute('href',tr('hr.html','index.html')+q+location.hash);
 if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+q+location.hash);
}
function pickMetric(k,focus=false){
 metric=k;
 render();
 if(focus){
  $('#measure').focus({preventScroll:true});
  $('#trend').scrollIntoView({block:'center'});
 }
}
function controls(){
 $('#month').value=months[ix];$('#channel').value=ch;$('#compare').value=lag;
 $('#back').disabled=ix===0;$('#forward').disabled=ix===end;
 $('#measure').innerHTML=group(tr('Overview','Pregled'),['share','count','s_n',...(web()?['title']:[]),'a_any'])+group(tr('Topics','Teme'),topicKeys)+group(tr('Institutions','Institucije'),actorKeys);
 $('#measure').value=metric;
 $$('[data-range]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.range===span)));
 const prevKey=document.activeElement?.dataset.key;
 $('#tiles').innerHTML=tiles().map(k=>{
  const a=val(ix,k),b=val(ix-lag,k);
  const title=k==='share'?tr('Fiscal items among all monitored items','Fiskalne objave među svim praćenim objavama'):k==='count'?tr('Total items matching the fiscal screen','Broj fiskalnih objava'):k==='title'?tr('Fiscal matches in the headline among items with recorded position','Prvo podudaranje u naslovu među objavama s poznatim položajem'):k==='s_n'?tr('Items with stronger evidence among all recorded items','Objave po strožem kriteriju među svim objavama'):tr('Fiscal items naming one or more tracked institutions','Fiskalne objave koje spominju barem jednu od praćenih institucija');
  return '<button data-key="'+k+'" title="'+title+'" aria-pressed="'+(k===metric)+'"><span class="tileName">'+titleNames[k]+'</span><strong>'+show(a,k)+'</strong><span class="smallDiff">'+(a&&b?'<b>'+E(delta(k))+'</b> '+tr('vs ','prema ')+shortCmp():!a?tr('Unavailable','Nedostupno'):tr('No comparison','Bez usporedbe'))+'</span></button>';
 }).join('');
 if(prevKey)$('#tiles [data-key="'+prevKey+'"]')?.focus({preventScroll:true});
}
function explain(){
 const a=val(ix),r=row(ix);
 if(!a)return !r?tr('No items recorded for this channel and month.','Za ovaj medij i mjesec nema zabilježenih objava.'):tr('No reportable figure this month.','Za ovaj mjesec nema dostupne vrijednosti.');
 if(metric==='count')return tr(N(a.n)+' matches among '+N(r.base)+' monitored items',N(a.n)+' fiskalnih od ukupno '+N(r.base)+' objava');
 const part=hr?N(a.n)+' od '+N(a.d):N(a.n)+' of '+N(a.d);
 if(metric==='share')return part+tr(' monitored items matched fiscal wording',' praćenih objava s fiskalnim pojmovima');
 if(metric==='s_n')return part+tr(' monitored items met the stricter criteria',' praćenih objava po strožem kriteriju');
 if(metric==='title')return part+tr(' fiscal items with a known match position first matched in the title',' fiskalnih objava s poznatim položajem ima prvo podudaranje u naslovu');
 if(metric==='a_any')return part+tr(' fiscal items mention at least one of nine institutional groups',' fiskalnih objava spominje barem jednu od devet skupina institucija');
 return part+tr(' fiscal items',' fiskalnih objava');
}
function chart(){
 const svg=$('#trendchart'), width=Math.floor(svg.getBoundingClientRect().width);
 if(width<60)return;
 const H=width<530?196:228,left=width<530?49:55,right=width-16,top=22,bottom=H-34;
 const a=months.map((s,i)=>val(i)),values=a.slice(start,stop+1).filter(Boolean).map(x=>x.v);
 const highest=Math.max(0,...values)||1;
 const unit=Math.pow(10,Math.floor(Math.log10(highest/4)));
 const step=[1,1.25,1.5,2,2.5,3,4,5,6,7.5,8,10].map(s=>s*unit).find(s=>s>=highest/4)||10*unit;
 const ceiling=4*step, x=i=>left+(i-start)*(right-left)/(stop-start),y=v=>bottom-v*(bottom-top)/ceiling;
 svg.setAttribute('viewBox','0 0 '+width+' '+H);svg.setAttribute('height',H);
 let s='<defs><linearGradient id="tint" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#1554cb" stop-opacity=".16"/><stop offset="1" stop-color="#1554cb" stop-opacity=".012"/></linearGradient></defs>';
 const txt=(u,v,str,align='end')=>'<text x="'+u+'" y="'+v+'" text-anchor="'+align+'">'+E(str)+'</text>';
 for(let n=0;n<=4;n++){
  const t=n*step, v=y(t);
  const str=metric==='count'?N(t):String(+t.toFixed(3)).replace('.',tr('.',','))+'%';
  s+='<line x1="'+left+'" x2="'+right+'" y1="'+v+'" y2="'+v+'" class="guide"/>'+txt(left-9,v+4,str);
 }
 const ticks=Math.min(width<315?2:width<500?3:width<820?5:7,stop-start+1);
 for(let j=0;j<ticks;j++){
  const i=start+Math.round(j*(stop-start)/(ticks-1));
  s+=txt(x(i),H-6,label(i,true),j===0?'start':j===ticks-1?'end':'middle');
 }
 let run=[];
 function draw(){
  if(!run.length)return;
  const path=run.map(i=>x(i)+','+y(a[i].v)).join(' ');
  s+='<polygon points="'+x(run[0])+','+bottom+' '+path+' '+x(run.at(-1))+','+bottom+'" fill="url(#tint)"/><polyline points="'+path+'" stroke="#1554cb" stroke-width="2.8" fill="none" stroke-linejoin="round"/>';
  for(const i of run)if(run.length===1||stop-start<=24)s+='<circle cx="'+x(i)+'" cy="'+y(a[i].v)+'" r="3.3" stroke="#1554cb" stroke-width="1.8" fill="white"/>';
  run=[];
 }
 for(let i=start;i<=stop;i++){if(a[i])run.push(i);else draw()}draw();
 for(const [i,colour] of [[ix-lag,'#ba581c'],[ix,'#1554cb']]){
  if(i<start||i>stop)continue;
  const v=a[i]?y(a[i].v):top;
  s+='<line x1="'+x(i)+'" y1="'+top+'" x2="'+x(i)+'" y2="'+bottom+'" stroke="'+colour+'" stroke-dasharray="3 4" opacity=".7"/>';
  if(a[i])s+='<circle cx="'+x(i)+'" cy="'+v+'" r="10" fill="'+colour+'" opacity=".15"/>';
  if(a[i])s+='<circle cx="'+x(i)+'" cy="'+v+'" r="5.6" stroke="white" stroke-width="2" fill="'+colour+'"/>';
 }
 if(!values.length)s+=txt((left+right)/2,(bottom+top)/2,tr('No values in this period','Nema vrijednosti u ovom razdoblju'),'middle');
 svg.innerHTML=s;
 $('#tooltip').hidden=true;
 const nearest=ev=>Math.max(start,Math.min(stop,Math.round((ev.clientX-svg.getBoundingClientRect().left-left)/(right-left)*(stop-start)+start)));
 svg.onpointermove=ev=>{
  const i=nearest(ev),tip=$('#tooltip');
  tip.textContent=label(i,true)+'  ·  '+show(a[i]);tip.hidden=false;
  tip.style.left=Math.max(0,Math.min(width-tip.offsetWidth,x(i)-tip.offsetWidth/2))+'px';
  tip.style.top=Math.max(-17,(a[i]?y(a[i].v):bottom)-47)+'px';
 };
 svg.onpointerleave=()=>$('#tooltip').hidden=true;
 svg.onclick=ev=>selectMonth(nearest(ev),false);
}
function detail(){
 const a=val(ix),b=val(ix-lag);
 $('#ratio').textContent=explain();
 $('#legend').innerHTML='<span class="now">'+label(ix,true)+' <b>'+show(a)+'</b></span>'+(b?'<span class="then">'+shortCmp()+' <b>'+show(b)+'</b></span>':'')+(a&&b?'<strong>'+E(delta(metric))+'</strong>':'');
 $('#rangeInfo').textContent=tr('Select a point to change month','Odaberite točku za promjenu mjeseca');
 $('#announce').textContent=[chnames[ch],label(ix),titleNames[metric],show(a),explain(),delta(metric)].join(' · ');
 const events=data.events.filter(ev=>ev.date.slice(0,7)===months[ix]);
 const venues={cabinet:tr('Cabinet','Vlada'),parliament:tr('Sabor','Sabor'),gazette:tr('Gazette','Narodne novine')};
 $('#context').hidden=events.length===0;
 $('#context').innerHTML='<span>'+tr('Budget calendar','Proračunski kalendar')+'</span>'+events.map(ev=>{
  const stage=ev.stage==='launch'?tr('budget','proračun'):tr('revision','rebalans');
  const what=hr?stage+' za '+ev.year+'.':ev.year+' '+stage;
  return '<a target="_blank" rel="noopener" href="'+E(ev.url)+'">'+Number(ev.date.slice(-2))+(hr?'. ':' ')+short[Number(ev.date.slice(5,7))-1]+' · '+venues[ev.venue]+' · '+what+' ↗</a>';
 }).join('');
 const caution=[];
 for (const i of [ix,ix-lag]){
  if(i<0)continue;
  const m=months[i], total=Number(new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).getUTCDate()),r=row(i);
  if(!r)caution.push(label(i,true)+tr(' · No observations.',' · Nema objava.'));
  else if(r.active<total)caution.push(label(i,true)+' · '+r.active+'/'+total+tr(' days with observations.',' dana s objavama.'));
  if(['2022-01','2022-02','2022-03','2022-04','2022-06','2022-08'].includes(m))caution.push(label(i,true)+tr(' · Minor archive count discrepancy.',' · Malo odstupanje u arhivi.'));
 }
 if(ch==='comment')caution.push(tr('Collection of comments expanded in August 2026. Compare periods with care.','U kolovozu 2026. proširen je obuhvat komentara. Oprez pri usporedbi razdoblja.'));
 if(ch==='tiktok'&&months[ix]>='2026-11')caution.push(tr('TikTok monitoring changed in November 2026.','Obuhvat TikToka promijenio se u studenome 2026.'));
 if(!web()&&ch!=='print')caution.push(tr('The text available varies by channel. A mention in a title or description may have no spoken counterpart.','Dostupni tekst ovisi o mediju. Spomen u naslovu ili opisu ne mora biti izgovoren.'));
 if(Number.isFinite(row(ix)?.n)&&row(ix).n<100)caution.push(tr('Fewer than 100 fiscal items. Topic and institution details are withheld.','Manje od 100 fiskalnih objava. Detalji tema i institucija nisu prikazani.'));
 else if(!a&&row(ix))caution.push(tr('This value is unavailable or withheld. Missing values appear as gaps.','Vrijednost nije dostupna ili je zaštićena. Praznine su vidljive na grafikonu.'));
 $('#caution').hidden=!caution.length;$('#caution').textContent=caution.join(' ');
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
 root.innerHTML='<div class="columns"><span>'+tr('Share of fiscal items','Udio u fiskalnim objavama')+'</span><span>Δ '+shortCmp()+'</span></div>'+
 rendered.map(([k,a])=>'<button class="trackrow" data-metric="'+k+'" aria-pressed="'+(k===metric)+'" title="'+(a?N(a.n)+' / '+N(a.d):'—')+'"><span>'+titleNames[k]+'</span><b>'+show(a,k)+'</b><span class="diff">'+E(delta(k))+'</span><i style="width:'+(a?a.v:0)+'%"></i></button>').join('')+
 '<button class="toggle" aria-expanded="'+expanded[name]+'" data-expand="'+name+'">'+(expanded[name]?tr('Show fewer','Prikaži manje')+' −':tr('Show all ','Prikaži sve · ')+list.length+' +')+'</button>';
}
function tables(){
 $('#numberRows').innerHTML=months.map((m,i)=>{
  const a=val(i),r=row(i);
  return '<tr class="'+(ix===i?'current':'')+'"><td><button data-ix="'+i+'">'+label(i,true)+'</button></td><td>'+N(a?.n)+'</td><td>'+N(a?.d)+'</td><td>'+(metric==='count'?'—':show(a))+'</td><td>'+N(r?.active)+'</td></tr>';
 }).reverse().join('');
 $('#channelRows').innerHTML=data.platforms.map(c=>{
  const r=row(ix,c);
  return '<tr class="'+(ch===c?'current':'')+'"><td><button data-channel="'+c+'">'+chnames[c]+'</button></td><td>'+N(r?.n)+'</td><td>'+N(r?.base)+'</td><td>'+show(val(ix,'share',c),'share')+'</td><td>'+N(r?.active)+'</td></tr>';
 }).join('');
}
const firstLead=$('#lead').textContent;
function brief(){
 const a=val(ix,'share');
 const allShares=months.map((s,i)=>val(i,'share')?.v);
 const high=ch==='panel'&&a&&allShares.every(Number.isFinite)&&allShares.every((x,j)=>ix===j||x<a.v);
 $('#lead').textContent=high?tr('In '+label(ix)+', '+show(a,'share')+' of items on selected news sites mentioned public finances, the highest share in '+months.length+' months.',
    label(ix)+' ima najveći udio objava o javnom novcu u '+months.length+' mjeseci. Na odabranim portalima taj je udio '+show(a,'share')+'.'):firstLead;
 const change=$('#change');
 change.hidden=true;change.replaceChildren();
 if(!a||ix<lag||![ix,ix-lag].every(i=>row(i)?.active===new Date(Date.UTC(+months[i].slice(0,4),+months[i].slice(5),0)).getUTCDate()&&topicKeys.every(t=>val(i,t))))return;
 const size=t=>Math.abs(val(ix,t).v-val(ix-lag,t).v);
 const order=topicKeys.slice().sort((x,y)=>size(y)-size(x)),k=order[0];
 if(size(k)<.05||size(k)===size(order[1]))return;
 const named=hr?'Najveća promjena među temama':'Largest shift in topic share';
 change.innerHTML='<span class="cap">'+named+'</span> <button class="under" data-metric="'+k+'">'+titleNames[k]+' ↗</button><span>'+shortCmp()+' <strong>'+show(val(ix-lag,k),k)+'</strong> &nbsp;→&nbsp; '+label(ix,true)+' <strong>'+show(val(ix,k),k)+'</strong> &nbsp; ('+E(delta(k))+')</span>';
 change.hidden=false;
}
function render(){
 if(!web()&&metric==='title')metric='share';
 controls();detail();brief();rank('topics',topicKeys,'#topicCaption');rank('actors',actorKeys,'#actorCaption');tables();updateAddress();
}
function exportCsv(){
 const dl=['month,channel,measure,numerator,denominator,percent,active_days,status'];
 months.forEach((m,i)=>{
  const a=val(i),r=row(i);
  dl.push([m,ch,metric,a?.n??'',a?.d??'',a&&metric!=='count'?a.v.toFixed(5):'',r?.active??'',a?'available':r?'withheld_or_unavailable':'no_coverage'].join(','));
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
$('#asof').textContent=label(end);
$('#channel').innerHTML=Object.keys(chnames).map(c=>opt(c,chnames[c])).join('');
$('#month').innerHTML=months.map((m,i)=>opt(m,label(i))).reverse().join('');
$('#month').onchange=e=>selectMonth(months.indexOf(e.target.value));
$('#channel').onchange=e=>{ch=e.target.value;render()};
$('#measure').onchange=e=>pickMetric(e.target.value);
$('#compare').onchange=e=>{lag=Number(e.target.value);render()};
$('#back').onclick=()=>selectMonth(ix-1,false);
$('#forward').onclick=()=>selectMonth(ix+1,false);
$('#reset').onclick=()=>{
 span=24;ch='panel';lag=12;metric='share';expanded.topics=false;expanded.actors=false;
 $('#numbers').open=false;$('#channels').open=false;selectMonth(end);
};
$('#csv').onclick=exportCsv;
$('#activeTracker').addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button)return;
 const a=button.dataset;
 if(a.key)pickMetric(a.key);
 if(a.metric)pickMetric(a.metric,true);
 if(a.expand){
  expanded[a.expand]=!expanded[a.expand];
  const top=button.getBoundingClientRect().top;
  rank(a.expand,a.expand==='topics'?topicKeys:actorKeys,a.expand==='topics'?'#topicCaption':'#actorCaption');
  const next=$('[data-expand="'+a.expand+'"]');next.focus({preventScroll:true});
  if(!expanded[a.expand]&&top>0&&next.getBoundingClientRect().top<0)next.scrollIntoView({block:'center'});
 }
 if(a.range){span=+a.range;setRange();render()}
 if(a.ix){$('#numbers').open=false;selectMonth(+a.ix);returnToChart()}
 if(a.channel){ch=a.channel;metric='share';$('#channels').open=false;render();returnToChart()}
});
function jump(){
 const section=document.getElementById(location.hash.slice(1));
 if(section?.tagName==='DETAILS')section.open=true;
 updateAddress();
}
addEventListener('hashchange',jump);
$('#activeTracker').hidden=false;
showCard(/^[0-3]$/.test(url.get('card'))?Number(url.get('card')):0);
switchView(url.get('mode')==='1'?1:0);
setupExtras();setRange();render();jump();
new ResizeObserver(chart).observe($('#timeline'));


// Preserve reader context, including a direct link to the reports, across languages.
(() => {
 const navLinks=[...document.querySelectorAll('.mainnav a')];
 function indicate(){
   const current=navLinks.find(a=>a.hash===location.hash)||navLinks[0];
   navLinks.forEach(a=>a===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
 }
 window.addEventListener('hashchange',indicate);
 indicate();
})();
