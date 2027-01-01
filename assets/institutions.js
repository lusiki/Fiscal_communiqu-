/* Switch only between the three pooled comparisons. Keep the monthly tracker independent. */
(()=>{
  const controls=document.getElementById('inst-controls');
  const charts=[...document.querySelectorAll('.inst-panel')];
  const buttons=charts.map(chart=>{
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-controls',chart.id);
    button.textContent=chart.querySelector('h3').textContent;
    controls.appendChild(button);
    return button;
  });
  const heading=document.getElementById('measure-title');
  const mentions=heading.textContent;
  const switchTo=index=>{
    heading.textContent=index===2?heading.dataset.claims:mentions;
    charts.forEach((chart,i)=>{
      chart.hidden=i!==index;
      buttons[i].setAttribute('aria-pressed',String(i===index));
    });
  };
  buttons.forEach((button,i)=>button.addEventListener('click',()=>switchTo(i)));
  function matchHash(){
    const anchor=location.hash.slice(1);
    const index=charts.findIndex(chart=>chart.id===anchor);
    if(index>=0)switchTo(index);
    if(anchor==='assessments')switchTo(2);
    if(anchor==='visibility')switchTo(0);
  }
  document.getElementById('assessments').addEventListener('toggle',event=>{
    if(event.currentTarget.open)switchTo(2);
  });
  document.getElementById('visibility').addEventListener('toggle',event=>{
    if(event.currentTarget.open&&location.hash!=='#assessments')switchTo(0);
  });
  controls.hidden=false;
  switchTo(0);
  matchHash();
  addEventListener('hashchange',matchHash);
})();
