import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parseStats,parseResults,parseDatasets,verifiedStat} from '../src/data/schema.ts'
import {graph,links,legVisible} from '../src/jury/graph.ts'
const read=(name:string)=>JSON.parse(readFileSync(new URL('../src/data/'+name,import.meta.url),'utf8'))
test('entire registry validates; withheld statistics cannot be selected for display',()=>{
 const rows=parseStats(read('stats.json'))
 assert.ok(rows.length>25)
 assert.equal(verifiedStat(rows,'upi')?.value,24.07)
 assert.equal(verifiedStat(rows,'ncrp25')?.value,24.02)
 assert.equal(verifiedStat(rows,'dpdp_day'),undefined)
 assert.throws(()=>parseStats([...rows,rows[0]]),/Duplicate/)
 assert.throws(()=>parseStats([{...rows[0],status:'maybe'}]),/status/)
 assert.throws(()=>parseStats([{...rows[0],source_url:'javascript:alert(1)'}]),/HTTPS/)
})
test('placeholder and measured metrics are schema-checked',()=>{
 const raw=read('demo-results.json')
 const r=parseResults(raw);assert.equal(r.placeholder,true);assert.equal(r.fixedFpr,.01)
 assert.throws(()=>parseResults({...raw,placeholder:false}),/metadata/)
 assert.throws(()=>parseResults({...raw,isolated:{recall:1.4,auc:.7}}),/invalid/)
 assert.throws(()=>parseResults({...raw,scenarios:[raw.scenarios[0],raw.scenarios[0]]}),/increasing/)
 assert.equal(parseDatasets(read('datasets.json')).length,5)
})
test('one selected leg per bank, narration all, only hub-connected clients in federation',()=>{
 assert.equal(graph('chain').length,5)
 for(const v of ['A','B','C'] as const)assert.equal(links('chain').filter((_,i)=>legVisible(v,i)).length,1)
 assert.equal(links('chain').filter((_,i)=>legVisible('all',i)).length,4)
 assert.equal(graph('federation').length,6)
 assert.ok(links('federation').every(([,target])=>target===5))
})

test('fact display values are not hard-coded in jury presentation components',()=>{
 const stats=parseStats(read('stats.json'))
 const source=['Home.tsx','Demo.tsx','Data.tsx','Stats.tsx'].map(name=>readFileSync(new URL('../src/jury/'+name,import.meta.url),'utf8')).join('\n')
 for(const st of stats){
  if(st.unit==='status')continue
  const value=typeof st.value==='number'?st.value.toLocaleString('en-IN',{maximumFractionDigits:2}):st.value
  const label=st.unit==='date'||st.unit==='status'?value:st.unit==='%'?value+'%':value+' '+st.unit
  assert.ok(!source.includes(label),'Hard-coded statistic: '+st.id)
 }
})
