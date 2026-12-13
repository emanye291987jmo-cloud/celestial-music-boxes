const esbuild=require('esbuild'),fs=require('fs');
const code=esbuild.buildSync({entryPoints:['main.js'],define:{ABYSS:'false'},bundle:true,write:false,minify:true,target:'es2020',legalComments:'none'}).outputFiles[0].text;
const pages={
 TITLE:'昼夜之间',EN:'SOLAR ECLIPSE',OP:'04',
 TEXT:'白昼在琴声里慢慢合拢。<br>最后一线日光，留给守灯人。',
 ABOUT:'拖动进度条，月影跟着指尖移动。曲终停在全食，按播放可重新看见太阳。'
};
const page=fs.readFileSync('frame.html','utf8').replace(/%%([A-Z]+)%%/g,(_,k)=>pages[k])
 .replace('/*script*/',()=>code.replace(/<\/script/gi,'<\\/script'))
 .replace('/*license*/',()=>fs.readFileSync('node_modules/three/LICENSE','utf8'));
fs.writeFileSync('../星轨·日食八音盒.html',page);
console.log('昼夜之间',Buffer.byteLength(page));
