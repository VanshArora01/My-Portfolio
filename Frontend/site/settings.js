const settings = {
  contact: 'https://api.web3forms.com/submit',
  formKey: 'e0bc0ce9-110c-4dc6-8f2d-f858d7b5ed46',
  email: 'vansharora2310@gmail.com',
}

const motionControl = document.querySelector('#motion')
function updateMotion(reduced){
  document.documentElement.dataset.motion = reduced ? 'off' : 'on'
  motionControl.setAttribute('aria-pressed',String(!reduced))
  motionControl.title = reduced ? 'Turn on motion' : 'Reduce motion'
  motionControl.querySelector('span').textContent = reduced ? 'Play motion' : 'Motion on'
  window.dispatchEvent(new Event('motionchange'))
}
let savedMotion
try{savedMotion=localStorage.getItem('va-journey-motion')}catch{}
updateMotion(savedMotion === 'off')
motionControl.onclick=()=>{
  updateMotion(document.documentElement.dataset.motion==='on')
  try{localStorage.setItem('va-journey-motion',document.documentElement.dataset.motion)}catch{}
}
const reduceMotion={get matches(){return document.documentElement.dataset.motion==='off'}}
