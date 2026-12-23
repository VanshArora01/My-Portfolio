// Encode a rendered RGBA buffer without external packages.
const {deflateSync,crc32}=require('node:zlib')
const u32=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
const chunk=(key,data)=>{
  const bytes=Buffer.concat([Buffer.from(key),data])
  return Buffer.concat([u32(data.length),bytes,u32(crc32(bytes))])
}
module.exports=function save(path,w,h,rgba){
  const lines=Buffer.alloc((w*4+1)*h)
  for(let y=0;y<h;y++){
    const i=y*(w*4+1)
    lines[i]=1
    for(let x=0;x<w*4;x++)lines[i+1+x]=rgba[y*w*4+x]-(x<4?0:rgba[y*w*4+x-4])
  }
  require('node:fs').writeFileSync(path,Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([u32(w),u32(h),Buffer.from([8,6,0,0,0])])),
    chunk('IDAT',deflateSync(lines,{level:9})),chunk('IEND',Buffer.alloc(0))
  ]))
}
