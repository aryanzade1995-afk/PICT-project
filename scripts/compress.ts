import {readdir,readFile,writeFile} from 'node:fs/promises'
import {gzipSync,brotliCompressSync,constants} from 'node:zlib'
const files=await readdir('dist/assets')
let main=0
for(const name of files.filter(n=>/\.(js|css)$/.test(n))){
 const path='dist/assets/'+name,data=await readFile(path)
 const gz=gzipSync(data,{level:9}),br=brotliCompressSync(data,{params:{[constants.BROTLI_PARAM_QUALITY]:9}})
 await writeFile(path+'.gz',gz);await writeFile(path+'.br',br)
 if(/^index-.*\.js$/.test(name))main=gz.length
 console.log(name, data.length+' raw',gz.length+' gzip',br.length+' brotli')
}
if(main>=200000)throw new Error('Initial JS exceeds 200 KB gzip')
