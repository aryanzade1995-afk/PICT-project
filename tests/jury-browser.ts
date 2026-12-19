import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {mkdir,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
await mkdir('.qa/jury',{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const url=server.resolvedUrls!.local[0]!
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']})
const raw=JSON.parse(await readFile('src/data/stats.json','utf8')) as {id:string;status:string}[]
try{
 for(const colorScheme of ['dark','light'] as const){
  for(const width of [1440,768,360]){
   const page=await browser.newPage({viewport:{width,height:width===1440?950:900},colorScheme})
   page.setDefaultTimeout(8000)
   const errors:string[]=[]
   page.on('pageerror',err=>errors.push(err.message))
   page.on('request',req=>{if(!req.url().startsWith(url))errors.push('External URL: '+req.url())})
   await page.goto(url)
   await page.getByRole('heading',{name:/Fraud crosses banks/}).waitFor()
   await page.locator('[data-renderer="three"]').waitFor()
   await page.waitForTimeout(350)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'home overflow '+width)
   await page.screenshot({path:'.qa/jury/home-'+colorScheme+'-'+width+'.png'})
   await page.getByRole('button',{name:'Pause trail'}).click()
   await page.getByLabel('Perspective').selectOption('B')
   await page.getByText('Bank B sees its incoming leg', {exact:false}).first().waitFor()
   await page.getByRole('link',{name:'Demo',exact:true}).click()
   await page.getByRole('heading',{name:'From isolated to collaborative.'}).waitFor()
   await page.getByRole('button',{name:'Run federated round'}).click()
   await page.getByRole('button',{name:'Pause round'}).click()
   await page.getByRole('button',{name:'Next step'}).click()
   await page.getByText('Local training',{exact:true}).first().waitFor()
   await page.getByRole('button',{name:'Next step'}).click()
   await page.getByText('Only model-update particles move toward the aggregator.',{exact:false}).waitFor()
   await page.locator('.federationPanel').scrollIntoViewIfNeeded()
   await page.screenshot({path:'.qa/jury/federation-'+colorScheme+'-'+width+'.png'})
   await page.locator('#epsilon').fill('4')
   await page.getByText('0.69',{exact:true}).waitFor()
   assert.ok(await page.getByText('Illustrative placeholder, not a measured result',{exact:true}).count()>=6)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'demo overflow '+width)
   await page.locator('.demoMetrics').scrollIntoViewIfNeeded()
   await page.screenshot({path:'.qa/jury/demo-'+colorScheme+'-'+width+'.png'})
   await page.getByRole('link',{name:'Data & sources',exact:true}).click()
   await page.getByRole('heading',{name:'Evidence, datasets and limits.'}).waitFor()
   const ids=await page.locator('[data-stat]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-stat')))
   assert.ok(ids.every(id=>raw.some(s=>s.id===id&&s.status==='verified')))
   await page.screenshot({path:'.qa/jury/data-'+colorScheme+'-'+width+'.png'})
   await page.getByLabel('Status',{exact:true}).selectOption('unverified')
   assert.equal(await page.locator('[data-stat]').count(),0)
   assert.ok(await page.getByText('UNVERIFIED · value withheld',{exact:true}).count()>0)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'data overflow '+width)
   assert.deepEqual(errors,[])
   await page.close()
  }
 }
 const reduced=await browser.newPage({colorScheme:'dark',reducedMotion:'reduce',viewport:{width:360,height:900}})
 await reduced.goto(url)
 await reduced.locator('[data-renderer="static"]').waitFor()
 await reduced.getByText('Reduced motion · static map',{exact:true}).waitFor()
 await reduced.getByRole('button',{name:'Switch to light theme'}).click()
 await reduced.getByRole('button',{name:'Switch to dark theme'}).waitFor()
 await reduced.screenshot({path:'.qa/jury/reduced-light.png'})
 await reduced.getByRole('link',{name:'Demo',exact:true}).click()
 await reduced.getByRole('button',{name:'Next step'}).click()
 await reduced.getByText('Local training',{exact:true}).first().waitFor()
 const fallback=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--disable-webgl','--disable-webgl2']})
 try{
  const page=await fallback.newPage({colorScheme:'dark',viewport:{width:1440,height:900}})
  await page.goto(url)
  await page.getByText('WebGL unavailable · static map',{exact:true}).waitFor()
  await page.getByRole('button',{name:'Bank B',exact:true}).click()
  await page.locator('.sceneSelection').filter({hasText:'Bank B'}).waitFor()
  await page.screenshot({path:'.qa/jury/no-webgl-dark.png'})
 }finally{await fallback.close()}
 console.log('Passed dark/light at 1440, 768, 360; demo controls; data filtering; reduced motion; disabled WebGL; no external requests.')
}finally{await browser.close();await server.close()}
