const esbuild=require('esbuild'),fs=require('fs');
const code=esbuild.buildSync({entryPoints:['main.js'],define:{ABYSS:'false'},bundle:true,write:false,minify:true,target:'es2020',legalComments:'none'}).outputFiles[0].text;
const pages={
 TITLE:'蚀瞳',EN:'THE AWAKENING',OP:'05',
 TEXT:'海水退去，拉莱耶重见天日。<br>守灯人把光投向了天空。',
 ABOUT:'拖动进度条可重访任意时刻。塔灯亮起后，从灯塔拖向巨眼、神殿或触须。轻点灯塔或按 L 可让巨眼暂时闭合。重播会回到白昼。'
};
const page=fs.readFileSync('frame.html','utf8').replace(/%%([A-Z]+)%%/g,(_,k)=>pages[k])
 .replace('/*script*/',()=>code.replace(/<\/script/gi,'<\\/script'))
 .replace('/*license*/',()=>fs.readFileSync('node_modules/three/LICENSE','utf8'));
fs.writeFileSync('../星轨·蚀瞳八音盒.html',page);
console.log('蚀瞳',Buffer.byteLength(page));
