const esbuild=require('esbuild'),fs=require('fs');
for(let abyss of [false,true]){
 const moduleName=abyss?'blackhole':'solar',name=abyss?'事件视界':'日心仪';
 if(!fs.existsSync(moduleName+'.js'))continue;
 const entry=fs.readFileSync('main.js','utf8').replace('./cosmic.js','./'+moduleName+'.js');
 const bundle=esbuild.buildSync({stdin:{contents:entry,resolveDir:__dirname,loader:'js'},define:{ABYSS:String(abyss)},bundle:true,write:false,minify:true,target:'es2020',legalComments:'none'}).outputFiles[0].text;
 const html=fs.readFileSync('frame.html','utf8')
  .replaceAll('%%TITLE%%',name)
  .replaceAll('%%EN%%',abyss?'EVENT HORIZON':'SOLAR ORRERY')
  .replaceAll('%%OP%%',abyss?'03':'02')
  .replace('%%TEXT%%',abyss?'一枚音符离开钟盘，<br>绕过光环，落入寂静。':'星图是海，日光是风。<br>拧动发条，小船就起航。')
  .replace('%%ABOUT%%',abyss?'金色音符随主旋律升起，在黑洞周围盘旋，最终被吞没。暂停或拖动进度条，可以细看这一瞬。':'船尾的灯随琴音明灭，航迹渐渐连成星座。每首曲子结束时，小船都将回到出发处。')
  .replace('/*script*/',()=>bundle.replace(/<\/script/gi,'<\\/script')).replace('/*license*/',()=>fs.readFileSync('node_modules/three/LICENSE','utf8'));
 const output='../星轨·'+(abyss?'黑洞':'太阳系')+'八音盒.html';
 fs.writeFileSync(output,html);console.log(name+'  '+Buffer.byteLength(html))
}
