import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const read = file => readFileSync(new URL(file, import.meta.url),'utf8')
const data=read('site/projects.js').split('function setupExhibits')[0]
const {projects,markup}=runInNewContext(data+';({projects,markup:exhibitsMarkup()})')
const html=read('index.html')
test('All assets and navigation targets resolve',()=>{
  const ids=new Set([...((html+markup).matchAll(/\sid="([^"]+)"/g))].map(m=>m[1]))
  for(const [,ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
    if(ref.startsWith('./'))assert.ok(read(ref).length>50,ref)
    if(ref.startsWith('#'))assert.ok(ids.has(ref.slice(1)),ref)
  }
  const scripts=[...html.matchAll(/<script.*?src="\.\/(.*?)"/g)].map(m=>m[1])
  assert.doesNotThrow(()=>new Function(scripts.map(read).join('\n;\n')))
  assert.match(html,/class="rider" src="\.\/site\/vansh\.png"/)
  assert.doesNotMatch(html,/hero-knight|portrait-window|class="secret"/)
})
test('The restored 3D portrait has valid mesh data',()=>{
  const [vertices,faces]=runInNewContext(read('site/mesh.js')+';bust')
  const v=Buffer.from(vertices,'base64'),f=Buffer.from(faces,'base64')
  assert.equal(v.length%14,0)
  assert.equal(f.length%6,0)
  assert.ok(f.length/6>10000)
  for(let i=0;i<f.length;i+=2)assert.ok(f.readUInt16LE(i)<v.length/14)
})
test('Nine projects and two interactive featured exhibits are present',()=>{
  assert.equal(projects.length,9)
  assert.equal(new Set(projects.map(p=>p.name)).size,9)
  assert.equal(markup.match(/class="model"/g).length,2)
  assert.deepEqual([...markup.matchAll(/data-project="(\d+)"/g)].map(m=>Number(m[1])),[0,2])
  assert.doesNotMatch(markup,/khudkojano|ecoexchange/i)
  assert.doesNotMatch(markup,/undefined|NaN/)
  for(const p of projects){
    assert.ok(p.story.length>75 && p.intro && p.tech)
    for(const url of [p.demo,p.source].filter(Boolean))assert.equal(new URL(url).protocol,'https:')
  }
})
test('Camera route passes through all seven destinations',()=>{
  const journey=read('site/journey.js')
  const stops=runInNewContext(journey.slice(journey.indexOf('const stops='),journey.indexOf('const lastStop'))+';stops')
  const {points,at,view,project}=runInNewContext(read('site/atlas.js')+';atlas',{ease:t=>{const x=Math.max(0,Math.min(1,t));return x*x*(3-2*x)}})
  assert.equal(stops.length,7)
  assert.equal(stops[5][0],'nexus')
  assert.deepEqual(Array.from(stops.slice(0,4),s=>s[0]),['home','about','work','response'])
  assert.doesNotMatch(html,/class="profile-nav"/)
  assert.deepEqual([...markup.matchAll(/data-destination="([^"]+)"/g)].map(m=>m[1]),['work','response'])
  assert.equal(points.length,stops.length)
  points.forEach((p,i)=>{
    assert.ok(at(i).every((v,j)=>Math.abs(v-p[j])<1e-6))
    assert.ok(project(p,view(i),390,844).every(x=>Math.abs(x)<1e-6))
    assert.ok((html+markup).includes('id="'+stops[i][0]+'"'))
  })
})
test('Motion starts on and remembers explicit preference',()=>{
  for(const state of [null,'off','on']){
    const button={setAttribute(){},querySelector(){return {}}}
    const document={documentElement:{dataset:{}},querySelector(){return button}}
    runInNewContext(read('site/settings.js'),{document,localStorage:{getItem(){return state}},window:{dispatchEvent(){}},Event})
    assert.equal(document.documentElement.dataset.motion,state==='off'?'off':'on')
    button.onclick()
    assert.equal(document.documentElement.dataset.motion,state==='off'?'on':'off')
  }
})
test('Server supports the restored links and keeps backend files private',async t=>{
  const proc=spawn(process.execPath,['site.mjs','dev','--port','0'],{cwd:fileURLToPath(new URL('.',import.meta.url)),windowsHide:true})
  t.after(()=>proc.kill())
  const [output]=await once(proc.stdout,'data')
  const url=output.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0]
  const get=path=>fetch(url+path,{redirect:'manual'})
  for(const [path,target] of Object.entries({work:'work',about:'about',archive:'archive',contact:'contact',terminal:'work',resume:'resume',lab:'nexus',nexus:'nexus',tools:'archive'})){
    assert.equal((await get('/'+path)).headers.get('location'),'/#'+target)
  }
  assert.equal((await get('/site/portrait.js')).status,200)
  assert.equal((await get('/site/va-monogram.svg')).status,200)
  assert.equal((await get('/Backend/index.js')).status,404)
})
test('Opening experience assets, monogram geometry, and state machine contract hold',()=>{
  const svg=read('site/va-monogram.svg')
  assert.match(svg,/id="va-glyph-v"/)
  assert.match(svg,/id="va-glyph-a"/)
  assert.match(svg,/id="va-glyph-bar"/)
  assert.match(html,/class="intro"/)
  assert.match(html,/class="intro-skip"/)
  assert.match(html,/id="wm-portal-rim"/)
  assert.match(html,/class="wm-sky-layer"/)
  const intro=read('site/intro.js')
  for(const state of ['BOOT','INTRO','WAITING_FOR_ASSETS','TRANSITION_TO_HERO','INTERACTIVE','SKIPPED','FALLBACK']){
    assert.ok(intro.includes(state),'missing state '+state)
  }
  assert.ok(intro.includes('window.playVAIntro'))
  assert.ok(intro.includes('prefers-reduced-motion'))
  // Deep link bypass: must immediately enter INTERACTIVE without playing overlay
  const ds={}
  runInNewContext(intro,{
    document:{documentElement:{dataset:ds},querySelector:()=>null,fonts:null},
    window:{addEventListener(){},removeEventListener(){},scrollTo(){}},
    location:{hash:'#work'},
    localStorage:{getItem:()=>null},
    sessionStorage:{getItem:()=>null,setItem(){}},
    matchMedia:()=>({matches:false}),
    performance:{now:()=>0},
    requestAnimationFrame:()=>0,
    cancelAnimationFrame(){},
    setTimeout,clearTimeout,Image:function(){},
    innerWidth:1440,innerHeight:900
  })
  assert.equal(ds.introState,'INTERACTIVE')
  assert.equal(ds.intro,undefined)
})
