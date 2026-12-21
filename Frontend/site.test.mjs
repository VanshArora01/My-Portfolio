import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const read = filename => readFileSync(new URL(filename, import.meta.url),'utf8')
const html = read('./index.html')

test('All local scripts, style sheets, downloads and anchors resolve', () => {
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
  assert.equal(ids.length,new Set(ids).size)
  for (const [,ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
    if (ref.startsWith('#')) assert.ok(ids.includes(ref.slice(1)),ref)
    if (ref.startsWith('./')) assert.ok(read(ref).length>50,ref)
  }
  for(const [,id] of html.matchAll(/data-open="(\w+)"/g)) assert.ok(html.includes('<dialog id="'+id+'"'))
})
test('Packed model has valid vertices, normals and triangle indices',()=>{
  const [vertices,faces]=runInNewContext(read('site/mesh.js')+';bust')
  const v=Buffer.from(vertices,'base64'), f=Buffer.from(faces,'base64')
  assert.equal(v.length%14,0)
  assert.equal(f.length%6,0)
  assert.ok(f.length/6>10000)
  for(let i=0;i<f.length;i+=2) assert.ok(f.readUInt16LE(i)<v.length/14)
})
test('Every stop has a unique project, artwork and non-placeholder links',()=>{
  const data=read('site/projects.js').split('let current =')[0]
  const rows=runInNewContext(data+'; projects.map((p,i)=>({...p,visual:computer(p,i)}))')
  assert.equal(rows.length,9)
  assert.equal(new Set(rows.map(p=>p.name)).size,9)
  for (const p of rows){
    assert.ok(p.story.length>75 && p.intro && p.tech)
    assert.ok(!p.visual.includes('undefined'))
    for (const url of [p.demo,p.source].filter(Boolean)) assert.equal(new URL(url).protocol,'https:')
  }
})
test('Assistant can give useful project and skill answers without a connection',()=>{
  const projects=read('site/projects.js').split('let current =')[0]
  const answers=read('site/portfolio.js').split('const answers=')[1].split('const log=')[0]
  const reply=runInNewContext(projects+';const answers='+answers+';localReply',{settings:{email:'local@example.com'}})
  for(const q of ['Best projects?', 'Tech stack?', 'Hackathon wins?', 'DevOS', 'Where did he study?']) assert.ok(reply(q)?.length>40)
  assert.match(reply('Contact'),/local@example.com/)
  assert.equal(reply('What is the weather?'),undefined)
})
test('Server supports legacy links and never serves backend files',async t=>{
  const proc=spawn(process.execPath,['site.mjs','dev','--port','0'],{cwd:fileURLToPath(new URL('.',import.meta.url)),windowsHide:true})
  t.after(()=>proc.kill())
  const [output]=await once(proc.stdout,'data')
  const url=output.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0]
  const get=path=>fetch(url+path,{redirect:'manual'})
  for (const [path,target] of Object.entries({work:'work',about:'about',contact:'contact',terminal:'assistant',resume:'resume'})){
    const response=await get('/'+path)
    assert.equal(response.headers.get('location'),'/#'+target)
  }
  assert.equal((await get('/Backend/index.js')).status,404)
  assert.equal((await get('/site/portrait.js')).status,200)
  assert.equal((await get('/Vansh_Arora_Resume.pdf')).headers.get('content-type'),'application/pdf')
})
