export const banks = ['Alder Bank', 'Birch Bank', 'Cedar Bank'] as const
export type Bank = typeof banks[number]
export type Scope = Bank | 'Consortium'
export type Status = 'New' | 'Needs review' | 'Escalated' | 'Dismissed'
export type Scenario = 'Gain' | 'Regression' | 'Unchanged'
export type Vote = 'Entered' | 'Left' | 'Kept' | 'Outside'
export type RecordRow = {
  id: string, seconds: number, amount: number, local: number, global: number
}
export type Ranked = RecordRow & { before: number, after: number, movement: Vote }
export type Review = { id: string, status: Status, reason: string, bank: Bank, scenario: Scenario }
export const steps = ['Ready', 'Train locally', 'Protect updates', 'Aggregate', 'Publish', 'Evaluate']
export type State = {
  scope: Scope, scenario: Scenario, k: number, reveal: boolean, history: Review[],
  stage: number, running: boolean, failed: boolean, round: number, published: number,
  online: Bank[], log: string[]
}
export function initial(): State {
  return { scope: banks[0], scenario:'Gain', k:10, reveal:false, history:[],
    stage:0, running:false, failed:false, round:8, published:7,
    online:[...banks], log:['Candidate v7 published · 3 participants'] }
}

// Bank IDs and scores are synthetic. Labels are joined only for retrospective evaluation.
export function samples(bank: Bank, scenario: Scenario): RecordRow[] {
  const index = banks.indexOf(bank)
  const ids = Array.from({length:30}, (_,i)=>i+1)
  const order = [...ids]
  if (scenario !== 'Unchanged') {
    for (const [from,to] of [[[14,4]],[[17,2],[12,7]],[[13,5],[23,8]]][index]) {
      order.splice(to-1,0,...order.splice(order.indexOf(from),1))
    }
  }
  const scores = (pos:number)=>Math.round(980 - pos*21 - (pos%3)*6 - index*2) / 1000
  return ids.map(n=>({
    id:bank[0]+String(n).padStart(2,'0'), seconds: 169200 + (n*179 + index*51)%3500,
    amount: n===14 ? 62.35 : (n*9237%22641 + 200)/100,
    local:scores(n), global:scores(order.indexOf(n)+1)
  }))
}
export function rank(rows:RecordRow[], k:number): Ranked[] {
  const sorted = (key:'local'|'global')=>[...rows].sort((a,b)=>b[key]-a[key] || a.id.localeCompare(b.id))
  const after = new Map(sorted('global').map((row,i)=>[row.id,i+1]))
  return sorted('local').map((row,i)=>{
    const position=after.get(row.id)!
    return {...row,before:i+1,after:position,
      movement:i<k ? (position<=k?'Kept':'Left') : (position<=k?'Entered':'Outside')}
  })
}
export function labels(bank: Bank, scenario: Scenario) {
  return new Set((scenario==='Regression' ? [3,10,22] : [3,[14,17,13][banks.indexOf(bank)],22])
    .map(n=>bank[0]+String(n).padStart(2,'0')))
}
export function outcomes(rows: Ranked[], known: Set<string>, budget: number) {
  const k = Math.min(budget,rows.length)
  const fraud = rows.filter(r=>known.has(r.id))
  return (['before','after'] as const).map(key=>{
    const hits=fraud.filter(r=>r[key]<=k).length
    return {hits, falsePositives:k-hits, recall:fraud.length ? hits/fraud.length:null,
      precision:k ? hits/k:null}
  })
}
export const reasonTerms = (row:RecordRow, key:'local'|'global')=>{
  const score=row[key]
  const logit=Math.log(score/(1-score))
  const parts = [logit*0.62,logit*0.38+0.32,-0.18,-0.14]
  return ['V14','V4','V10','Intercept'].map((name,i)=>({name,value:parts[i]}))
}

type Action = {type:'reset'|'toggle'|'step'|'restart'|'run'|'reject'} |
  {type:'scope', scope:Scope} | {type:'scenario', scenario:Scenario} | {type:'budget',k:number} |
  {type:'review',id:string,status:Status,reason:string} | {type:'connection',bank:Bank}
function event(s: State, message:string) { return [message,...s.log] }
export function reducer(s:State,a:Action): State {
  switch(a.type) {
    case 'reset': return initial()
    case 'scope': return {...s,scope:a.scope,reveal:false,running:false}
    case 'scenario': return {...s,scenario:a.scenario,reveal:false}
    case 'budget': return {...s,k:a.k}
    case 'toggle': return {...s,reveal:!s.reveal}
    case 'review': {
      if(s.scope==='Consortium' || !samples(s.scope,s.scenario).some(r=>r.id===a.id)) return s
      const last=s.history.find(h=>h.id===a.id&&h.scenario===s.scenario)
      if(last ? last.status!=='Needs review'|| !['Escalated','Dismissed'].includes(a.status)||!a.reason.trim()
        : a.status!=='Needs review') return s
      return {...s,history:[{id:a.id,bank:s.scope,scenario:s.scenario,status:a.status,reason:a.reason.trim()},...s.history]}
    }
    case 'connection': {
      const joining = !s.online.includes(a.bank)
      const online=joining ? [...s.online,a.bank] : s.online.filter(b=>b!==a.bank)
      const failed=s.failed || (!joining && s.stage>0 && s.stage<4)
      return {...s,online,failed,running:failed?false:s.running,
        log:event(s,a.bank+(joining?' reconnected':' disconnected')+(failed&&!s.failed?' · round aborted':''))}
    }
    case 'restart': return {...s,stage:0,running:false,failed:false,round:s.round+1,
      log:event(s,'Round '+(s.round+1)+' initialized')}
    case 'run': return s.failed||s.stage===5 ? s : {...s,running:!s.running}
    case 'reject': return {...s,log:event(s,'Blocked field · customer_id · value discarded')}
    case 'step': {
      if(s.failed||s.stage===5) return s
      if(s.online.length<3 && s.stage<4) return {...s,running:false,failed:true,
        log:event(s,'Round '+s.round+' aborted · insufficient participants')}
      const stage=s.stage+1
      return {...s,stage,running:s.running&&stage<5,published:stage===4?s.round:s.published,
        log:event(s,'Round '+s.round+' · '+steps[stage])}
    }
  }
}

type Bucket = [number, number, number, number] // prior flags, volume, current flags, volume
export const trends: {band:string,counts:Bucket[]}[] = [
  {band:'10 to <100',counts:[[30,3000,30,1000],[18,1800,15,600],[12,1200,5,400]]},
  {band:'Below 10',counts:[[4,500,8,200],[1,80,0,29],[2,300,3,100]]},
  {band:'100 and above',counts:[[0,600,3,100],[0,400,1,150],[0,600,2,120]]}
]
export function trend(counts:Bucket[],online:number) {
  if(online<3 || counts.length!==3 || counts.some(([,p,,c])=>Math.min(p,c)<30))
    return {state:'Insufficient support'} as const
  const sum=(i:number)=>counts.reduce((total,row)=>total+row[i],0)
  const prior=sum(0)/sum(1)
  if (!prior) return {state:'No comparable baseline'} as const
  const current=sum(2)/sum(3)
  const multiple=counts.filter(([a,b,c,d])=>c/d>a/b).length>=2
  return {state:multiple && current>=2*prior ? 'Candidate pattern':'No shared rise',prior,current,multiple} as const
}
