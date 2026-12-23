// Run before the first paint. Direct links and saved motion preferences skip the opener.
;(()=>{
  if((location.hash && location.hash!=='#home') || matchMedia('(prefers-reduced-motion: reduce)').matches)return
  try{if(localStorage.getItem('va-journey-motion')==='off')return}catch{}
  const root=document.documentElement
  root.dataset.intro='play'
  const events=['pointerdown','wheel','keydown','scroll']
  function finish(){
    delete root.dataset.intro
    for(const name of events)window.removeEventListener(name,finish)
  }
  for(const name of events)window.addEventListener(name,finish,{passive:true})
  window.addEventListener('DOMContentLoaded',()=>{
    if(!root.dataset.intro)return
    const opener=document.querySelector('.intro')
    const levels = Array.from({length:26},(_,n)=>{
      const height = Math.round(14 + n*2.2 + 24*Math.sin(n*2.6)**2)
      return '<i style="--level:'+height+'%;--lag:-'+((n*97)%850)+'ms"></i>'
    }).join('')
    opener.querySelectorAll('.sound').forEach(el=>el.innerHTML=levels)
    opener.addEventListener('animationend',e=>{if(e.target===opener)finish(e)})
    opener.onclick=finish
    setTimeout(finish,2900)
  },{once:true})
})()
