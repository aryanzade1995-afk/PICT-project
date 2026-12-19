import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {existsSync} from 'node:fs'
import {writeFile,mkdir} from 'node:fs/promises'
const axePath=existsSync('node_modules/axe-core/axe.min.js')?'node_modules/axe-core/axe.min.js':'.qa/axe.min.js'
if(!existsSync(axePath))throw new Error('Install axe-core or place the verified local release in .qa/axe.min.js')
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const url=server.resolvedUrls!.local[0]!
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']})
const findings:unknown[]=[]
let serious=0
try{
 for(const colorScheme of ['dark','light'] as const){
  for(const width of [1440,360]){
   const page=await browser.newPage({colorScheme,viewport:{width,height:900},reducedMotion:width===360?'reduce':'no-preference'})
   for(const path of ['','demo','data']){
    await page.goto(url+'#/'+path)
    await page.locator('h1').waitFor()
    if(path!=='data')await page.locator('[data-renderer]').first().waitFor()
    await page.evaluate(()=>document.fonts.ready)
    await page.addScriptTag({path:axePath})
    const result=await page.evaluate(async()=>{
     const axe=(window as unknown as {axe:{run:()=>Promise<{violations:{id:string;impact:string;nodes:{target:unknown;failureSummary:string}[]}[]}>}}).axe
     const r=await axe.run()
     return r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))
    })
    serious+=result.filter(v=>v.impact==='serious'||v.impact==='critical').length
    findings.push({path,colorScheme,width,violations:result})
    console.log(path||'home',colorScheme,width,JSON.stringify(result))
   }
   await page.close()
  }
 }
 await mkdir('.qa/jury',{recursive:true})
 await writeFile('.qa/jury/axe-report.json',JSON.stringify(findings,null,2))
 console.log('Serious or critical violation groups:',serious)
 if(serious)process.exitCode=1
}finally{await browser.close();await server.close()}
