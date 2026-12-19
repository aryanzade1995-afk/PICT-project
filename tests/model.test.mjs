import test from 'node:test'
import assert from 'node:assert/strict'
import {banks,initial,reducer,samples,labels,outcomes,rank,trend,trends,reasonTerms} from '../src/model.ts'

test('local order, crossing, displaced case and no label leakage',()=>{
  const rows=rank(samples(banks[0],'Gain'),10)
  assert.deepEqual(rows.filter(r=>r.movement==='Entered').map(r=>[r.id,r.before,r.after]),[['A14',14,4]])
  assert.deepEqual(rows.filter(r=>r.movement==='Left').map(r=>r.id),['A10'])
  assert.equal('label' in rows[0],false)
  assert.deepEqual(rows,rank(samples(banks[0],'Regression'),10))
  for(const r of rows) for(const key of ['local','global']){
    const total=reasonTerms(r,key).reduce((a,x)=>a+x.value,0)
    assert.ok(Math.abs(1/(1+Math.exp(-total))-r[key])<1e-8)
  }
})
test('budget explains gains, ties and losses',()=>{
  for (const [k,scenario,want] of [[10,'Gain',[1,2]],[20,'Gain',[2,2]],[10,'Regression',[2,1]],[10,'Unchanged',[1,1]]]){
    const rows=rank(samples(banks[0],scenario),k)
    assert.deepEqual(outcomes(rows,labels(banks[0],scenario),k).map(o=>o.hits),want)
  }
})
test('three disjoint portfolios, ties, undefined recall and capped K',()=>{
  const ids=banks.flatMap(bank=>samples(bank,'Gain').map(r=>r.id))
  assert.equal(new Set(ids).size,90)
  const rows=rank(['B','A'].map(id=>({id,local:0,global:0})),5)
  assert.equal(rows[0].id,'A')
  assert.equal(outcomes(rows,new Set(),5)[0].recall,null)
  assert.equal(outcomes(rows,new Set(),5)[0].falsePositives,2)
  assert.equal(outcomes([],new Set(),10)[0].precision,null)
})
test('dropout aborts, retries get new versions, reset clears everything',()=>{
  const start=initial()
  const act=(type,bank)=>{state=reducer(state,{type,bank})}
  let state=start
  act('run');act('step');act('connection',banks[1])
  assert.ok(state.failed&&!state.running)
  act('step');assert.equal(state.published,7)
  act('connection',banks[1]);act('restart')
  for(let i=0;i<5;i++)act('step')
  assert.equal(state.published,9)
  assert.equal(state.stage,5)
  act('reset');assert.deepEqual(state,start)
})
test('reject unauthorized review, repeated or missing reason',()=>{
  let s=initial()
  const review=(id,status,reason='')=>{s=reducer(s,{type:'review',id,status,reason})}
  review('B03','Needs review')
  review('A03','Dismissed','example')
  assert.equal(s.history.length,0)
  review('A03','Needs review');review('A03','Needs review');review('A03','Dismissed','  ')
  assert.equal(s.history.length,1)
  review('A03','Dismissed','Verified');review('A03','Escalated','again')
  assert.equal(s.history.length,2)
  s=reducer(s,{type:'scope',scope:'Consortium'})
  review('A01','Needs review')
  assert.equal(s.history.length,2)
})
test('trend control cases and quorum',()=>{
  const {prior,current}=trend(trends[0].counts,3)
  assert.equal(current/prior,2.5)
  assert.equal(trend(trends[0].counts,2).state,'Insufficient support')
  assert.equal(trend(trends[1].counts,3).state,'Insufficient support')
  assert.equal(trend(trends[2].counts,3).state,'No comparable baseline')
  const steady=[1,100,2,200]
  for(const vals of [[steady,steady,steady],[[1,100,18,100],steady,steady]])
    assert.equal(trend(vals,3).state,'No shared rise')
})
