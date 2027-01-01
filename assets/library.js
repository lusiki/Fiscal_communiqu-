/* All article text is already in the document. No remote search calls. */
(()=>{
  const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
  const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d').replace(/[^\p{L}\d]+/gu,' ').trim();
  const q=one('#query'),pick=one('#topic'),clear=one('#clear'),swap=one('#language');
  const counterpart=swap.getAttribute('href');
  const tabs=all('[data-topic]'),parts=all('.subject'),params=new URLSearchParams(location.search);
  const hits=all('.entry').map(node=>({node,terms:fold(node.textContent+' '+node.dataset.index),topic:node.parentElement.id}));
  const hr=document.documentElement.lang==='hr';
  q.value=params.get('q')||'';
  const valid=key=>parts.some(el=>el.id===key);
  pick.value=valid(params.get('topic'))?params.get('topic'):'all';
  function draw(){
    const terms=fold(q.value).split(' ').filter(Boolean);
    let shown=0;
    for(const entry of hits){
      entry.node.hidden=!(pick.value==='all'||pick.value===entry.topic)||!terms.every(t=>entry.terms.includes(t));
      if(!entry.node.hidden)shown++;
    }
    for(const group of parts)group.hidden=!group.querySelector('.entry:not([hidden])');
    for(const tab of tabs){
      if(tab.dataset.topic===pick.value)tab.setAttribute('aria-current','true');
      else tab.removeAttribute('aria-current');
    }
    one('#total').textContent=(hr?'Prikazano ':'Showing ')+shown+(hr?' od 75':' of 75');
    clear.hidden=!q.value&&pick.value==='all';
    one('#none').hidden=shown!==0;
    const state=new URLSearchParams();
    if(q.value.trim())state.set('q',q.value.trim());
    if(pick.value!=='all')state.set('topic',pick.value);
    const suffix=state.toString()?'?'+state.toString():'';
    swap.setAttribute('href',counterpart+suffix+(suffix?'#catalogue':location.hash));
    if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+suffix+location.hash);
  }
  function showStart(){
    if(one('#catalogue').getBoundingClientRect().top<0)one('#catalogue').scrollIntoView();
  }
  q.addEventListener('input',()=>{draw();showStart()});
  pick.addEventListener('change',()=>{draw();showStart()});
  for(const a of tabs)a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();pick.value=a.dataset.topic;draw();showStart();
  });
  clear.addEventListener('click',()=>{q.value='';pick.value='all';draw();q.focus({preventScroll:true});showStart()});
  one('.tools').hidden=false;
  one('body').classList.add('filterable');
  draw();
})();
