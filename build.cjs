// Bundle for offline file URLs. No runtime requests, fonts or imports.
const fs=require('node:fs');
const read=f=>fs.readFileSync('src/'+f,'utf8');
const scripts=['rules','coast','board','peer','app'].map(f=>read(f+'.js')).join('\n');
let page=read('page.html');
// Opt in only after verification of the private repository.
if(process.argv.includes('--github'))page=page.replace(/<button id="repo".*?<\/button>/,
  '<a id="repo" href="https://github.com/GodModeAI2025/klippenvier" target="_blank" rel="noopener noreferrer" aria-label="Privates Projekt auf GitHub öffnen"><i data-icon="git"></i> GitHub</a>');
const html=page.replaceAll('base64,ICON','base64,'+Buffer.from(read('icon.svg')).toString('base64'))
  .replace('/*STYLE*/',()=>read('theme.css')).replace('/*SCRIPTS*/',()=>scripts);
fs.writeFileSync('index.html',html);
