import {build} from 'vite'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
const out=resolve('.qa/offline')
await build({configFile:false,base:'./',build:{outDir:out,emptyOutDir:true,chunkSizeWarningLimit:1100,rolldownOptions:{output:{codeSplitting:false}}}})
const read=(file:string)=>readFile(resolve(out,file),'utf8')
let html=await read('index.html')
const script=html.match(/<script type="module" crossorigin src="\.\/(assets\/[^"]+\.js)"><\/script>/)?.[1]
const stylesheet=html.match(/<link rel="stylesheet" crossorigin href="\.\/(assets\/[^"]+\.css)">/)?.[1]
if(!script||!stylesheet)throw new Error('Offline build must have one JS and one CSS entry')
const js=(await read(script)).replace(/<\/script/gi,'<\/script')
const font='data:font/ttf;base64,'+(await readFile(resolve(out,'fonts/Geist.ttf'))).toString('base64')
const css=(await read(stylesheet)).replace(/\.\.\/fonts\/Geist\.ttf/g,font)
const icon='data:image/svg+xml;base64,'+(await readFile(resolve(out,'accord.svg'))).toString('base64')
html=html.replace(/<script type="module" crossorigin src="\.\/(assets\/[^"]+\.js)"><\/script>/,()=>'<script type="module">'+js+'</script>').replace(/<link rel="stylesheet" crossorigin href="\.\/(assets\/[^"]+\.css)">/,()=>'<style>'+css+'</style>').replaceAll('./accord.svg',icon)
await mkdir('dist',{recursive:true})
await writeFile('dist/Accord.html',html)
console.log('Created offline copy, characters:',html.length)
