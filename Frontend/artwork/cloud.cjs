// Orthographic volume bake. A single scatter pass lights the cloud from above left.
const save=require('./png.cjs')
const W=1200,H=576,D=138, step=3
const field=new Float32Array(W*H*D), light=new Uint8Array(W*H*D)
const img=new Uint8ClampedArray(W*H*4)
let seed=704
function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const lattice=Float32Array.from({length:128*128*128},()=>random()-.5)
function smooth(t){return t*t*(3-2*t)}
function mix(a,b,t){return a+t*(b-a)}
function slice(x,y,z,u,v){
  const i=x&127,j=(x+1)&127,a=((z&127)<<14)+((y&127)<<7),b=((z&127)<<14)+(((y+1)&127)<<7)
  return mix(mix(lattice[a+i],lattice[a+j],u),mix(lattice[b+i],lattice[b+j],u),v)
}
function noise(a,b,c){
  const x=Math.floor(a),y=Math.floor(b),z=Math.floor(c),u=smooth(a-x),v=smooth(b-y)
  return mix(slice(x,y,z,u,v),slice(x,y,z+1,u,v),smooth(c-z))
}
const puffs=[
 [484,277,209,381,129,171],[739,267,163,235,133,129],
 [164,255,210,94,87,99],[239,197,230,103,103,116],
 [340,148,165,114,105,111],[432,177,163,122,112,120],
 [581,185,205,154,130,136],[725,169,166,93,98,95],
 [827,235,175,106,97,92],[897,273,209,54,66,47],
 [276,291,294,110,74,86],[381,304,311,99,103,81],
 [524,278,305,117,99,95],[669,261,303,115,94,74],
 [779,293,302,107,87,74],[840,268,260,64,69,78],
 [484,351,226,171,81,106],[650,347,180,123,70,111]
]
for(const [cx,cy,cz,rx,ry,rz] of puffs){
  for(let z=Math.max(0,Math.floor((cz-rz-48)/step));z<Math.min(D,(cz+rz+48)/step);z++)
    for(let y=Math.max(0,Math.floor((cy-ry-48)*1.2));y<Math.min(H,(cy+ry+48)*1.2);y++){
      const a=((y/1.2-cy)/ry)**2+((z*step-cz)/rz)**2
      if(a>2.3)continue
      for(let x=Math.max(0,Math.floor((cx-rx-48)*1.2));x<Math.min(W,(cx+rx+48)*1.2);x++){
        const i=(z*H+y)*W+x
        const d=(1-Math.sqrt(a+((x/1.2-cx)/rx)**2))*Math.min(rx,ry,rz)+48
        field[i]=Math.max(field[i],d)
      }
    }
}
for(let z=0;z<D;z++)for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=(z*H+y)*W+x
  if(!field[i])continue
  let d=field[i]-48
  if(d<43){
    const a=x/104,b=y/104,c=z*step/88
    d+=noise(a,b,c)*62+noise(b*2.47,c*2.47,a*2.47)*36+
      noise(c*5.3,a*5.3,b*5.3)*18+noise(a*11,b*11,c*11)*10+
      noise(a*24,c*24,b*24)*5+noise(c*47,b*47,a*47)*2.8
  }
  field[i]=Math.min(.66,Math.max(0,(d+4)*.023))
}
const shadow=new Float32Array(W*D),next=new Float32Array(W*D)
for(let y=0;y<H;y++){
  for(let z=0;z<D-1;z++)for(let x=1;x<W;x++){
    const i=(z*H+y)*W+x,j=z*W+x
    const s=mix(mix(shadow[j],shadow[j-1],.64),mix(shadow[j+W],shadow[j+W-1],.64),.155)
    next[j]=s+field[i]*.17
    light[i]=255*Math.exp(-s*.65)
  }
  shadow.set(next)
}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let tr=1,r=0,g=0,b=0
  for(let z=D-1;z>=0&&tr>.001;z--){
    const i=(z*H+y)*W+x,f=field[i]
    if(f===0)continue
    const sun=light[i]/255
    const a=tr*(1-Math.exp(-f*.55))
    const value=188+65*sun+20*(.5-y/H)+12*(z/D-.5)
    r+=a*(value+4*sun)
    g+=a*(value+5+2*sun)
    b+=a*(value+17-7*sun)
    tr-=a
  }
  if(tr===1)continue
  const n=(y*W+x)*4
  img[n]=r/(1-tr);img[n+1]=g/(1-tr);img[n+2]=b/(1-tr);img[n+3]=255*(1-tr)
}
save('site/cumulus.png',W,H,img)
