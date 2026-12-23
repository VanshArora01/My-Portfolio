function mintMedal(){
  const inscriptions=[
    'DISASTER MANAGEMENT   ✦   FIRST PLACE   ✦   2025   ✦   ',
    'CIVIC REPORT SYSTEM   ✦   FIRST PLACE   ✦   2024   ✦   '
  ]
  const symbols=[
    '<path fill="currentColor" d="M-61-67H61V-49C61 10 32 42 9 45V64H46V80H-46V64H-9V45C-36 42-61 4-61-49Z"/><path d="M-55-49H-94Q-90 8-41 13M55-49H94Q90 8 41 13" fill="none" stroke="currentColor" stroke-width="11"/><path fill="#29251f" d="M0-47 8-24 32-24 13-9 20 15 0 0-20 15-13-9-32-24-8-24Z"/>',
    '<path fill="currentColor" d="M-96-31 0-88 96-31V-20H-96ZM-75-9H-48V52H-75ZM-14-9H14V52H-14ZM48-9H75V52H48ZM-92 63H92V80H-92Z"/>'
  ]
  const rim=Array.from({length:144},(_,i)=>`<path transform="rotate(${i*2.5})" d="M0-190V-${i%6===0?175:182}"/>`).join('')
  const ridges=Array.from({length:10},(_,i)=>`<i style="--depth:${i-5}"></i>`).join('')
  document.querySelector('.coin .rim').innerHTML=ridges
  function face(i){
    const path='mint-'+i
    return `<svg viewBox="-200 -200 400 400" class="mint mint-${i}">
      <defs>
        <path id="${path}" d="M0-153A153 153 0 1 1 -.1-153Z"/>
        <pattern id="engine-${i}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M1 0V5" stroke="#fff4d7" opacity=".18"/></pattern>
      </defs>
      <g stroke="#f2dbad" fill="none">
        <circle r="195" stroke-width="2"/><circle r="172"/><circle r="142"/>
        <g stroke-width="2">${rim}</g>
        <circle r="134" fill="#110f0d" stroke-opacity=".6"/>
        <circle r="132" fill="url(#engine-${i})"/>
      </g>
      <text fill="#fff9e7" font-size="17" font-weight="700" font-family="monospace"><textPath href="#${path}" textLength="960" lengthAdjust="spacing">${inscriptions[i]}</textPath></text>
      <g class="engraved">${symbols[i]}</g>
    </svg>`
  }
  document.querySelector('.obverse').innerHTML=face(0)
  document.querySelector('.reverse').innerHTML=face(1)
}
mintMedal()
const awardButton=$('.medallion')
awardButton.onclick=()=>{
  const flipped=awardButton.getAttribute('aria-pressed')!=='true'
  awardButton.setAttribute('aria-pressed',flipped)
  awardButton.setAttribute('aria-label','Flip to the '+(flipped?'2025':'2024')+' win')
  $('.flip-hint').textContent='↻ Flip medal · '+(flipped?'2024':'2025')
  $$('.results li').forEach((entry,n)=>entry.classList.toggle('lit',n===Number(flipped)))
}
const layers=$('.layers')
layers.onclick=()=>{
  const open=layers.getAttribute('aria-pressed')!=='true'
  layers.setAttribute('aria-pressed',open)
  layers.setAttribute('aria-label',open?'Stack the checkout layers':'Separate the checkout layers')
  layers.querySelector('.art-tip').textContent=open?'Stack layers ↙':'Separate layers ↗'
}
