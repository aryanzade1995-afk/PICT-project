import { useEffect, useRef, type PointerEvent } from 'react'
import { Activity as ActivityIcon, ArrowRight, Check, CircleAlert, Database, ExternalLink, Landmark, LockKeyhole, Pause, Play, RotateCcw, Server, ShieldCheck, SkipForward, WifiOff } from 'lucide-react'
import { Link } from 'react-router-dom'
import { banks, steps, trend, trends } from './model'
import { useApp } from './ui'

function Title({title,sub}:{title:string,sub:string}){
  return <div className="heading"><div><h1>{title}</h1><p>{sub}</p></div></div>
}
function Diagram(){
  const {s,send}=useApp()
  const frame=useRef(0)
  const halo=useRef<HTMLDivElement>(null)
  const target=useRef([0,0])
  useEffect(()=>()=>cancelAnimationFrame(frame.current),[])
  function point(e:PointerEvent<HTMLDivElement>){
    if(e.pointerType!=='mouse'||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const rect=e.currentTarget.getBoundingClientRect()
    target.current=[e.clientX-rect.left,e.clientY-rect.top]
    if(!frame.current)frame.current=requestAnimationFrame(()=>{
      if(halo.current)halo.current.style.transform='translate('+target.current[0]+'px,'+target.current[1]+'px)'
      frame.current=0
    })
  }
  return <div className="diagram" onPointerMove={point}>
    <div ref={halo} className="halo"/>
    <svg aria-hidden="true" viewBox="0 0 600 300" preserveAspectRatio="none">
      {banks.map((b,i)=>{
        const d='M110 '+(57+i*93)+' C305 '+(57+i*93)+' 305 150 480 150'
        return <g key={b}><path d={d} stroke={s.online.includes(b)?'#4fd6bd':'#697e8d'} strokeDasharray={s.online.includes(b)?'':'5 6'} fill="none" vectorEffect="non-scaling-stroke" strokeWidth="2"/>
          {s.online.includes(b)&&[2,3,4].includes(s.stage)&&!s.failed&&<circle key={s.round+'-'+s.stage} r="4" fill="#8dfde3">
            <animateMotion dur="1s" path={d} keyPoints={s.stage===4?'1;0':'0;1'} keyTimes="0;1" calcMode="linear"/>
          </circle>}
        </g>
      })}
    </svg>
    {banks.map((b,i)=><button key={b} className="bankNode" style={{top:(19+31*i)+'%'}} aria-pressed={s.online.includes(b)}
      aria-label={(s.online.includes(b)?'Disconnect ':'Reconnect ')+b} onClick={()=>send({type:'connection',bank:b})}>
      {s.online.includes(b)?<Landmark/>:<WifiOff/>}<span>{b}<small>{s.online.includes(b)?'Online':'Offline'}</small></span>
    </button>)}
    <div className="server"><Server/><strong>Coordinator</strong><small>Candidate v{s.published}</small></div>
  </div>
}

export function Federation(){
  const {s,send}=useApp()
  const done=s.stage===5
  const locked=done||s.failed
  const phase=['All three banks are required to start.','Banks train on their own fictional records.','Each bank prepares a masked contribution.','The coordinator combines protected contributions.','Banks receive the new candidate version.','Evaluation complete. Scores are fixed demo fixtures.']
  return <>
    <Title title="Federation" sub="Replay a training round across three simulated banks."/>
    <div className="duo">
      <section className="card graph network">
        <div className="cardTitle"><h2>Network topology</h2><span className="count">{s.online.length} / 3 online</span></div>
        <Diagram/>
        <p>Choose a bank to disconnect or reconnect it. Lines represent model traffic only.</p>
      </section>
      <section className="card panel">
        <div className="row spread"><h2>Round {s.round}</h2><span className="tag">{s.failed?'Aborted':steps[s.stage]}</span></div>
        <ol className="steps">{steps.map((step,i)=><li className={s.stage===i?'current':''} key={step}><span>{s.stage>i?<Check/>:i+1}</span>{step}</li>)}</ol>
        <p aria-live="polite">{s.failed?'Round aborted. Candidate v'+s.published+' retained. Reconnect all banks before retrying.':phase[s.stage]}</p>
        <div className="row controls">{locked?<button className="primary" onClick={()=>send({type:'restart'})} disabled={s.online.length<3}><RotateCcw/>{done?'New round':'Retry round'}</button>:<>
          <button className="primary" onClick={()=>send({type:'run'})}>{s.running?<Pause/>:<Play/>}{s.running?'Pause':'Play round'}</button>
          <button className="secondary" disabled={s.running} onClick={()=>send({type:'step'})}><SkipForward/>Next</button></>}</div>
      </section>
    </div>
    <section className="card panel">
      <h2>What left this bank?</h2><p>This simulation models the exchange of masked updates. No training or network exchange takes place. Publishing a new version reuses the illustrative scores.</p>
      <Link className="textLink" to="/privacy">Inspect sharing policy <ArrowRight/></Link>
    </section>
  </>
}

export function Patterns(){
  const {s}=useApp()
  return <>
    <Title title="Shared patterns" sub="Compare flag rates across eligible banks. An increase is a review signal, not a fraud label."/>
    <section className="card panel">
      <div className="row spread"><h2>Amount bands</h2><span className="tag">Candidate v{s.published}</span></div>
      <p>Source units · Elapsed hours 39–45 compared with 45–47 · Fixed score threshold</p>
      {trends.map(item=>{
        const result=trend(item.counts,s.online.length)
        return <article key={item.band} className="pattern">
          <div className="row spread"><b>{item.band}</b><span className={'tag '+(result.state==='Candidate pattern'?'Entered':'')}>{result.state}</span></div>
          {result.current!==undefined?<div className="bars">
            {[result.prior,result.current].map((n,i)=><div key={i}><span>{i?'Current':'Baseline'}</span><div><i style={{width:n/Math.max(result.current,result.prior)*100+'%'}}/></div><b>{(n*100).toFixed(1)}%</b></div>)}
            <p>{(result.current/result.prior).toFixed(1)}× baseline · {result.multiple?'Multiple banks saw an increase':'No shared increase'} · Awaiting outcomes</p>
          </div>:<p>{result.state==='Insufficient support'?'Rates withheld. Every bank must be online and meet the volume floor.':'The prior rate was zero. A relative change cannot be calculated.'}</p>}
        </article>
      })}
    </section>
    <section className="card panel"><h2>When to flag a trend</h2>
      <p>Each bank needs at least 30 observations per window. Two or more banks must see an increase and the pooled rate must at least double. The score cutoff stays fixed when review capacity changes.</p>
      <Link className="textLink" to="/privacy">Inspect release policy <ArrowRight/></Link>
    </section>
  </>
}

export function Privacy(){
  const {s,send}=useApp()
  const review=s.history.filter(h=>h.bank===s.scope&&h.scenario===s.scenario)
  return <>
    <Title title="Privacy inspector" sub="Preview the intended sharing policy and inspect simulated events."/>
    <div className="duo equal">
      <section className="card panel"><LockKeyhole/><h2>Stays at the bank</h2>
        <ul><li>Transactions, labels and account identifiers</li><li>Individual scores, local model weights and losses</li><li>Case notes and review decisions</li></ul></section>
      <section className="card panel"><ShieldCheck/><h2>Sent to coordinator</h2>
        <ul><li>Round, policy and checkpoint identifiers</li><li>Protected updates and protocol messages</li><li>Protected eligibility votes and window counters</li></ul></section>
    </div>
    <section className="card panel"><h2>Exposure checks</h2>
      <p>Participation, timing, message sizes and released aggregates may remain visible. The browser contains synthetic fixtures for all banks. Switching roles only changes the interface.</p>
      <div className="checks">
        <div>Participants<b>{s.online.length} of 3 required</b></div><div>Volume floor<b>30 per bank</b></div>
        <div>Raw record egress<b>Unmeasured</b></div><div>Formal privacy guarantee<b>None</b></div>
      </div>
      <button className="secondary" onClick={()=>send({type:'reject'})}><CircleAlert/>Simulate field rejection</button>
    </section>
    <section className="card panel"><h2>Round history</h2>{s.log.map((v,i)=><div key={s.log.length-i} className="log">#{s.log.length-i} · {v}</div>)}</section>
    {s.scope!=='Consortium'&&<section className="card panel"><h2>{s.scope} review history</h2>{review.length?review.map((r,i)=><div key={i} className="log">{r.id} · {r.status} {r.reason&&'· '+r.reason}</div>):<p>No decisions in this scenario.</p>}</section>}
  </>
}
export function Evidence(){
  return <>
    <Title title="Evidence" sub="Separate published data from illustrative results and future experiments."/>
    <section className="card panel">
      <div className="row spread"><h2>ULB credit card fraud dataset</h2><span className="tag Entered">Published statistics</span></div>
      <p>European card payments over two days in September 2013. The source has no actual bank memberships or cross-bank customer links.</p>
      <div className="checks">{[['Transactions','284,807'],['Fraud labels','492'],['Legitimate','284,315'],['Prevalence',(492/284807*100).toFixed(3)+'%']].map(([k,v])=><div key={k}>{k}<b>{v}</b></div>)}</div>
      <a className="textLink" href="https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud" target="_blank" rel="noreferrer">View source dataset <ExternalLink/></a>
    </section>
    <div className="duo equal">
      <section className="card panel"><Database/><h2>Illustrative scenarios</h2><p>30 fictional cases per bank with three frauds. Gain and Regression use different labels. Unchanged uses identical ranks. Fixed scores and contributions demonstrate the interface only.</p><p>The pattern replay uses separate test counts. No dataset rows or model checkpoints are loaded.</p></section>
      <section className="card panel"><ActivityIcon/><h2>Measured runs</h2><p>No measured run available. A later experiment will split by time (60 / 20 / 20), assign disjoint bank portfolios and test seeds 17, 29 and 43.</p><p>Compare average precision, frauds gained and lost, recall at the same top 1% budget and per-bank regressions.</p></section>
    </div>
    <section className="card panel"><h2>Further reading</h2><div className="links row">
      <a className="textLink" href="https://proceedings.mlr.press/v54/mcmahan17a.html">Federated averaging <ExternalLink/></a>
      <a className="textLink" href="https://flower.ai/docs/examples/flower-secure-aggregation.html">Secure aggregation <ExternalLink/></a>
      <a className="textLink" href="https://www.nist.gov/publications/guidelines-evaluating-differential-privacy-guarantees">NIST privacy guidance <ExternalLink/></a>
    </div></section>
  </>
}
