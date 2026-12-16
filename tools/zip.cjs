'use strict';
// 固定文件顺序、UTF-8 文件名及 ZIP 日期。只打包清单中的独立壁纸，不递归扫描本机。
const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib'),crypto=require('node:crypto');
const {root,files,out}=require('./browser.cjs');
const zip=path.join(root,'dist','Arisu_Is_Watching_You_WE_V5.zip');
const parts=[],index=[];let p=0;
function u16(n){const b=Buffer.alloc(2);b.writeUInt16LE(n);return b}
function u32(n){const b=Buffer.alloc(4);b.writeUInt32LE(n);return b}
for(const f of [...files].sort()){
 const name=Buffer.from('Arisu-V5/'+f);
 const data=fs.readFileSync(path.join(out,f));
 if(f==='cache/plates.js'&&data.length<1000000)throw Error('Run npm run build first.');
 const body=z.deflateRawSync(data,{level:8});
 const info=Buffer.concat([u16(20),u16(2048),u16(8),u16(0),u16((46<<9)+(12<<5)+17),u32(z.crc32(data)),u32(body.length),u32(data.length),u16(name.length),u16(0)]);
 const local=Buffer.concat([u32(0x04034b50),info,name]);
 parts.push(local,body);
 index.push(Buffer.concat([u32(0x02014b50),u16(20),info,u16(0),u16(0),u16(0),u32(0),u32(p),name]));
 p+=local.length+body.length;
}
const table=Buffer.concat(index);
const blob=Buffer.concat([...parts,table,u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(table.length),u32(p),u16(0)]);
fs.writeFileSync(zip,blob);
console.log(crypto.createHash('sha256').update(blob).digest('hex')+'  '+path.basename(zip));
