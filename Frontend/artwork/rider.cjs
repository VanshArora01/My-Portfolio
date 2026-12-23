// Run from Frontend on Windows to bake the seated Avaturn rig.
const fs=require('fs'),os=require('os'),path=require('path'),save=require('./png.cjs')
const bytes=fs.readFileSync('public/avatar.glb'), gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))

const base=28+bytes.readUInt32LE(12)
function view(id){
  const v=gltf.bufferViews[id]
  return bytes.subarray(base+(v.byteOffset||0),base+(v.byteOffset||0)+v.byteLength)
}
function accessor(id){
  const a=gltf.accessors[id],b=view(a.bufferView)
  const T={5126:Float32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType]
  return new T(b.buffer,b.byteOffset+(a.byteOffset||0),a.count*({SCALAR:1,VEC3:3,VEC2:2,VEC4:4,MAT4:16}[a.type]))
}
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'va-fabric-')),parts=[0,1,3,4,5],maps={}
for(const i of parts){
  const t=gltf.materials[i].pbrMetallicRoughness.baseColorTexture.index
  fs.writeFileSync(path.join(dir,'mat'+i),view(gltf.images[gltf.textures[t].source].bufferView))
}
require('child_process').execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',fs.readFileSync('artwork/materials.ps1','utf8')],{env:{...process.env,VA_MATS:dir},windowsHide:true})
for(const i of parts){
  const a=fs.readFileSync(path.join(dir,'rgba'+i))
  maps[i]={w:a.readUInt32LE(0),h:a.readUInt32LE(4),data:a.subarray(8)}
  for(const prefix of ['rgba','mat'])fs.unlinkSync(path.join(dir,prefix+i))
}
fs.rmdirSync(dir)
const sin=a=>Math.sin(a*Math.PI/180),cos=a=>Math.cos(a*Math.PI/180)
const X=a=>([x,y,z])=>[x,y*cos(a)-z*sin(a),z*cos(a)+y*sin(a)]
const Y=a=>([x,y,z])=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)]
const Z=a=>([x,y,z])=>[x*cos(a)-y*sin(a),y*cos(a)+x*sin(a),z]
const plus=(a,b)=>a.map((v,i)=>v+b[i]),minus=(a,b)=>a.map((v,i)=>v-b[i])
const chain=(...fn)=>v=>fn.reduce((p,f)=>f(p),v)
const rig=gltf.skins[0],ibm=accessor(rig.inverseBindMatrices),rest={},bones={}
rig.joints.forEach((id,i)=>{
  const m=ibm.subarray(i*16,i*16+16)
  rest[id]=[0,4,8].map(k=>-(m[k]*m[12]+m[k+1]*m[13]+m[k+2]*m[14])/(m[k]**2+m[k+1]**2+m[k+2]**2))
})
const turn={Hips:X(-18),Spine:X(-9),Spine1:X(-10),Spine2:X(-9),Neck:X(22),Head:chain(X(21),Y(-14))}
for(const [s,k] of [['Left',1],['Right',-1]]){
  turn[s+'Shoulder']=X(-5)
  turn[s+'Arm']=chain(Z(-k*98),X(-26))
  turn[s+'ForeArm']=chain(Y(-k*107),X(8))
  turn[s+'Hand']=chain(Y(-k*106),X(15))
  turn[s+'UpLeg']=chain(X(k===1?-106:-100),Y(k*5))
  turn[s+'Leg']=chain(X(k===1?-53:-26),Y(k*4))
  turn[s+'Foot']=chain(X(k===1?-34:-17),Y(k*9))
}
function bind(id,parent){
  const joint=gltf.nodes[id],rotation=turn[joint.name]||parent?.rotation||X(0)
  const origin=parent?parent.point(rest[id]):rest[id]
  bones[id]={rotation,point:p=>plus(origin,rotation(minus(p,rest[id])))}
  for(const child of joint.children||[])bind(child,bones[id])
}
bind(51)
const W=1800,H=1680,buf=new Uint8ClampedArray(W*H*4),depth=new Float32Array(W*H).fill(-10)
const cam=chain(Y(55),X(7))
function project(v,n,u=0,t=0){
  const [x,y,z]=cam(v)
  return [520+x*1040,1930-y*1040,z,...cam(n),u,t]
}
function triangle(a,b,c,part,solid){
  const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0])))
  const y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(H-1,Math.ceil(Math.max(a[1],b[1],c[1])))
  const den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
  if(Math.abs(den)<.001)return
  const map=maps[part]
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/den
    if(u<0||u>1)continue
    const v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/den,w=1-u-v
    if(v<0||w<0)continue
    const at=i=>a[i]*u+b[i]*v+c[i]*w
    const z=at(2),id=y*W+x
    if(z<depth[id])continue
    let r,g,bv
    const nx=at(3),ny=at(4),nz=at(5)
    if(solid)[r,g,bv]=solid
    else if(part===2){
      const shine=Math.pow(Math.max(0,-nx*.27+ny*.72+nz*.65),4)
      r=10+shine*85;g=20+shine*128;bv=25+shine*140
    }else{
      const i=(Math.floor((1+at(6)%1)%1*map.w)+Math.floor((1+at(7)%1)%1*map.h)*map.w)*4
      if(map.data[i+3]<80)continue
      r=map.data[i+2];g=map.data[i+1];bv=map.data[i]
      const key=Math.max(0,-nx*.44+ny*.75+nz*.48),bounce=Math.max(0,-ny),edge=Math.pow(1-Math.abs(nz),3)
      const sun=Math.max(0,-nx*.72+ny*.68-nz*.13)**3
      const intensity=.61+.55*key+.11*bounce
      const rim=65*sun+16*edge
      if(part===5 && at(8)<.967 && bv>r){
        r=22+r*1.75;g=42+g*1.78;bv=57+bv*1.85
      }
      if(part===4){
        const leather=Math.min(253,90+g*2.1)
        r=leather;g=leather;bv=leather*.97
      }
      if(part===3){r*=.52;g*=.59;bv*=.68}
      if(part===0){r*=1.1;g*=1.055}
      r=r*intensity+rim;g=g*intensity+rim*1.06+2;bv=bv*intensity+rim*1.18+6
    }
    depth[id]=z
    buf.set([r,g,bv,255],id*4)
  }
}
for(const [part,mesh] of gltf.meshes.entries()){
  const p=mesh.primitives[0],attr=key=>accessor(p.attributes[key])
  const pos=attr('POSITION'),normal=attr('NORMAL'),uv=attr('TEXCOORD_0'),joints=attr('JOINTS_0'),weights=attr('WEIGHTS_0'),ids=accessor(p.indices)
  const verts=[]
  for(let i=0;i<pos.length/3;i++){
    const a=[0,0,0],n=[0,0,0]
    for(let k=i*4;k<i*4+4;k++){
      if(weights[k]<.0001)continue
      const bone=bones[rig.joints[joints[k]]],q=bone.point(pos.subarray(3*i,3*i+3)),d=bone.rotation(normal.subarray(3*i,3*i+3))
      for(let j=0;j<3;j++){a[j]+=q[j]*weights[k];n[j]+=d[j]*weights[k]}
    }
    verts.push([...project(a,n,uv[2*i],uv[2*i+1]),pos[3*i+1]])
  }
  for(let i=0;i<ids.length;i+=3)triangle(verts[ids[i]],verts[ids[i+1]],verts[ids[i+2]],part)
}
// Aluminium laptop, with an inlaid lime VA mark on the lid.
function quad(coords,color){
  const [a,b,c,d]=coords.map(p=>project(p,[0,1,0]))
  triangle(a,b,c,7,color);triangle(a,c,d,7,color)
}
function plate(x0,z0,x1,z1,y,color){quad([[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]],color)}
plate(-.204,.156,.204,.438,1.142,[138,155,164])
plate(-.181,.254,.181,.421,1.144,[28,31,39])
quad([[-.204,1.129,.156],[-.204,1.142,.156],[-.204,1.142,.438],[-.204,1.129,.438]],[38,46,57])
function lid(x,y,d=0){return [x,1.132+y,.438+y*.34+d]}
function patch(x,y,w,h,d,color){quad([lid(x,y,d),lid(x+w,y,d),lid(x+w,y+h,d),lid(x,y+h,d)],color)}
patch(-.204,0,.408,.259,0,[208,221,224])
patch(-.201,.002,.403,.254,.002,[58,68,81])
for(const x of [-.028,0]){
  quad([lid(x,.15,.003),lid(x+.01,.15,.003),lid(x+.021,.119,.003),lid(x+.015,.108,.003)],[217,255,96])
  quad([lid(x+.015,.108,.003),lid(x+.026,.108,.003),lid(x+.04,.15,.003),lid(x+.03,.15,.003)],[217,255,96])
}
const small=new Uint8ClampedArray(W*H)
for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){
  const i=y*W+x,o=y*W+2*x
  for(let j=0;j<4;j++)small[o+j]=(buf[4*i+j]+buf[4*i+4+j]+buf[4*(i+W)+j]+buf[4*(i+W)+4+j])/4
}
save('site/rider.png',W/2,H/2,small)
