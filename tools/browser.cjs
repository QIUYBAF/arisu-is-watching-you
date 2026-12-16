'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),app=path.join(root,'Arisu-V5'),out=path.join(root,'dist','Arisu-V5');
const files=['index.html','project.json','preview.jpg','poster.jpg','cache/plates.js','live/stage.css',
  ...['ink','face','hair','hands','sailor','objects','type','school'].map(k=>'art/'+k+'.js'),
  ...['plates','rig','fibres','actor','render','main'].map(k=>'live/'+k+'.js')];
async function launch(){
 const {chromium}=require('playwright');
 const opts={headless:true,args:['--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding']};
 if(process.env.ARISU_BROWSER)return chromium.launch({...opts,executablePath:process.env.ARISU_BROWSER});
 if(process.platform==='win32'&&fs.existsSync(path.join(process.env['ProgramFiles(x86)']||'','Microsoft/Edge/Application/msedge.exe')))
  return chromium.launch({...opts,channel:'msedge'});
 return chromium.launch(opts);
}
module.exports={launch,root,files,app,out};
