import test from 'node:test'
import assert from 'node:assert/strict'
import {edges,visibleEdges,visibleNodes} from '../src/sceneModel.ts'

test('each bank observes only incident transaction legs and their endpoints',()=>{
  for(const observer of [1,2,3]){
    const links=edges('chain').filter((_,i)=>visibleEdges('chain',observer)[i])
    assert.equal(links.length,2)
    assert.ok(links.every(edge=>edge.includes(observer)))
    assert.deepEqual(visibleNodes('chain',observer).map((v,i)=>v?i:null).filter(v=>v!==null),[observer-1,observer,observer+1])
  }
  assert.deepEqual(visibleEdges('chain','all'),[true,true,true,true])
})

test('federated model links form a hub without bank-to-bank transfers',()=>{
  assert.deepEqual(edges('federation'),[[0,3],[1,3],[2,3]])
  assert.deepEqual(visibleEdges('federation',2),[true,true,true])
  assert.deepEqual(visibleNodes('federation','all'),[true,true,true,true])
})
