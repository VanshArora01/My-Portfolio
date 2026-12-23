// Run before the first paint. Direct links and saved motion preferences skip the opener.
;(()=>{
  if(location.hash && location.hash!=='#home')return
  try{if(localStorage.getItem('va-journey-motion')==='off')return}catch{}
  const root=document.documentElement
  root.dataset.intro='play'
  root.dataset.reveal='on'
  const events=['pointerdown','wheel','keydown','scroll']
  function finish(e){
    if(e?.type!=='animationend')delete root.dataset.reveal
    delete root.dataset.intro
    for(const name of events)window.removeEventListener(name,finish)
  }
  for(const name of events)window.addEventListener(name,finish,{passive:true})
  window.addEventListener('DOMContentLoaded',()=>{
    if(!root.dataset.intro)return
    const opener=document.querySelector('.intro')
    opener.addEventListener('animationend',e=>{if(e.target===opener)finish(e)})
    opener.onclick=finish
    setTimeout(finish,2550)
  },{once:true})
})()
