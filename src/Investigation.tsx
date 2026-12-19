import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUp, ArrowUpRight, Check, ChevronDown, ChevronRight, Eye, EyeOff, Info, ListFilter, Search, SlidersHorizontal, X } from 'lucide-react'
import { labels, outcomes, rank, reasonTerms, samples, trend, trends, type Bank, type Ranked, type Scenario, type Status } from './model'
import { Modal, useApp } from './ui'

function Chart({rows,k,selected,select,open}:{rows:Ranked[],k:number,selected:string,select:(id:string)=>void,open:(id:string)=>void}){
  const [hover,setHover]=useState('')
  const [info,setInfo]=useState(false)
  const chosen=rows.find(r=>r.id===selected)!
  const active=rows.find(r=>r.id===hover)??chosen
  const allRanks=[chosen.before,chosen.after,k,...rows.filter(r=>['Entered','Left'].includes(r.movement)).flatMap(r=>[r.before,r.after])]
  const start=Math.max(1,Math.min(...allRanks)-1)
  const end=Math.min(rows.length,Math.max(start+5,Math.max(...allRanks)+1))
  const y=(v:number)=>5+90*(v-start)/(end-start)
  const points=rows.filter(r=>Math.min(r.before,r.after)>=start&&Math.max(r.before,r.after)<=end)
    .sort((a,b)=>Number(a.id===active.id)-Number(b.id===active.id))
  const ticks=(key:'before'|'after')=>[active[key],...points.filter(r=>r.movement==='Entered'||r.movement==='Left').map(r=>r[key]),k,k+1,start,end,...points.map(r=>r[key])]
    .reduce((list:number[],n)=>n<=end&&n>=start&&list.every(v=>Math.abs(y(v)-y(n))>=7.4)?[...list,n]:list,[])
  const color=(r:Ranked)=>r.movement==='Entered'?'up':r.movement==='Left'?'down':r.id===active.id?'focus':''
  return <section className="card graph">
    <div className="cardTitle"><h2>Rank comparison</h2>
      <button className="icon tiny" aria-label="About rank comparison" onClick={()=>setInfo(true)}><Info/></button>
      <div className="legend"><span><i/>Entered</span><span><i/>Left</span></div>
    </div>
    <div className="plotTitle"><span>Local model</span><span>Collaborative model</span></div>
    <div className="plot" onPointerLeave={()=>setHover('')}>
      <div className="cut" style={{top:y(k+.5)+'%'}}><span>Top {k}</span></div>
      <div className="lines">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-label={'Paired rankings from '+start+' to '+end+'. See case queue for all ranks.'} role="img">
          {points.map(r=>{
            const d='M 0 '+y(r.before)+' C 38 '+y(r.before)+' 62 '+y(r.after)+' 100 '+y(r.after)
            return <g key={r.id} className={color(r)} onPointerEnter={()=>setHover(r.id)} onClick={()=>{select(r.id);open(r.id)}}>
              <path d={d} vectorEffect="non-scaling-stroke"/>
              <path d={d} className="hit" vectorEffect="non-scaling-stroke"/>
            </g>
          })}
        </svg>
        {(['before','after'] as const).map(key=>points.map(r=>
          <button key={key+r.id} aria-label={r.id+' '+key+' rank '+r[key]} tabIndex={-1}
            className={'point '+key+' '+color(r)} onPointerEnter={()=>setHover(r.id)} onClick={()=>{select(r.id);open(r.id)}} style={{top:y(r[key])+'%'}}>
            {ticks(key).includes(r[key])&&<span>#{r[key]}</span>}
          </button>))}
        <span className={'lineTag '+(active.after>active.before?'negative':active.after===active.before?'neutral':'')} style={{top:(y(active.before)+y(active.after))/2+'%'}}>
          {active.id} <span>{active.before===active.after?'–':active.before>active.after?'↑':'↓'} {Math.abs(active.before-active.after)||''}</span>
        </span>
      </div>
    </div>
    <div className="chartFoot"><span>Ranks {start}–{end} of {rows.length}</span>
      <button onClick={()=>open(active.id)}>Inspect {active.id}<ArrowRight/></button>
    </div>
    {info&&<Modal title="Reading the chart" close={()=>setInfo(false)}><p>Each line follows a case between two model rankings. Rank 1 has highest priority. The dashed line marks the review budget. Select a line or a queue row to inspect the case.</p>
      <p>The chart focuses on the selected case and the cutoff. The queue contains the complete ranks, including ties resolved by case ID.</p></Modal>}
  </section>
}
const percent=(n:number|null)=>n===null?'Unavailable':(n*100).toFixed(1)+'%'
const names={Entered:'Entered review',Left:'Left review',Kept:'In both',Outside:'Outside both'}
const order:Record<Ranked['movement'],number>={Entered:0,Left:1,Kept:2,Outside:3}
function Impact({rows,known,open,select}:{rows:Ranked[],known:Set<string>,open:(id:string)=>void,select:(id:string)=>void}){
  const {s,send}=useApp()
  const changes=rows.filter(r=>order[r.movement]<2).sort((a,b)=>order[a.movement]-order[b.movement])
  const [a,b]=outcomes(rows,known,s.k)
  return <section className="card impact">
    <div className="cardTitle"><h2>{s.reveal?'Review outcomes':'Cutoff changes'}</h2>{!s.reveal&&<span className="count">{changes.length}</span>}
      <label className="scenario"><SlidersHorizontal/> {s.scenario}<ChevronDown/>
        <select aria-label="Scenario" value={s.scenario} onChange={e=>send({type:'scenario',scenario:e.target.value as Scenario})}>
          {['Gain','Regression','Unchanged'].map(o=><option key={o}>{o}</option>)}
        </select>
      </label>
    </div>
    {s.reveal?<div className="outcomes">
      <h3 style={{color:b.hits<a.hits?'var(--rust)':undefined}}>{b.hits===a.hits?'Same fraud count':b.hits>a.hits?'One more fraud reviewed':'One fewer fraud reviewed'}</h3>
      <table><thead><tr><th>Top {s.k}</th><th>Local</th><th>Collab.</th></tr></thead>
      <tbody>{[['Fraud hits',a.hits,b.hits],['False positives',a.falsePositives,b.falsePositives],['Precision',percent(a.precision),percent(b.precision)],['Recall',percent(a.recall),percent(b.recall)]].map(([n,l,g])=><tr key={n}><td>{n}</td><td>{l}</td><td>{g}</td></tr>)}</tbody>
      </table>
    </div>:<>
      <p className="muted">Cases crossing the top {s.k} review threshold.</p>
      <div className="changeList">{changes.map(r=>
        <button className="change" key={r.id} onFocus={()=>select(r.id)} onPointerEnter={()=>select(r.id)} onClick={()=>open(r.id)}>
          <span className={'tile '+r.movement}>{r.movement==='Entered'?<ArrowUpRight/>:<ArrowDownRight/>}</span>
          <span><strong>Case {r.id}</strong><small className={r.movement}>{names[r.movement]}</small></span>
          <span className="rankPair">#{r.before} <ArrowRight/> #{r.after}</span><ChevronRight/>
        </button>)}
      {!changes.length&&<div className="empty"><Check/> Both models selected the same cases.</div>}</div>
    </>}
    <div className="impactFooter">
      <button className="secondary" onClick={()=>send({type:'toggle'})}>{s.reveal?<EyeOff/>:<Eye/>}{s.reveal?'Hide outcomes':'Reveal outcomes'}</button>
      <small>{s.reveal?'Simulated labels · 3 frauds in 30 cases':'Compare results with simulated fraud labels'}</small>
    </div>
  </section>
}

function Case({row,rows,known,close}:{row:Ranked,rows:Ranked[],known:Set<string>,close:()=>void}){
  const {s,send}=useApp()
  const [reason,setReason]=useState('')
  const history=s.history.filter(h=>h.id===row.id&&h.scenario===s.scenario)
  const status=history[0]?.status??'New'
  const review=(status:Status)=>{send({type:'review',status,id:row.id,reason});setReason('')}
  const opposite=rows.filter(r=>r.movement===(row.movement==='Entered'?'Left':'Entered'))
  const terms=reasonTerms(row,'global')
  const band=trends[row.amount<10?1:row.amount<100?0:2]
  const context=trend(band.counts,s.online.length)
  const time=new Date(row.seconds*1000).toISOString().slice(14,19)
  return <Modal close={close} title={'Case '+row.id} drawer>
    <p className="muted">{s.scope} · {row.amount.toFixed(2)} source units · {status}</p>
    <div className="scorePair">{(['local','global'] as const).map(key=>
      <div key={key}><small>{key==='local'?'Local':'Candidate v'+s.published}</small><strong>#{key==='local'?row.before:row.after}</strong>Score {row[key].toFixed(3)}</div>)}</div>
    <p><b className={row.movement}>{names[row.movement]}</b> · Budget {s.k} {s.reveal&&(known.has(row.id)?'· Fraud':'· Legitimate')}</p>
    {order[row.movement]<2&&opposite.map(r=><Link className="textLink" key={r.id} replace to={'/cases/'+r.id}>Inspect {r.movement==='Left'?'displaced':'entering'} case {r.id}<ArrowRight/></Link>)}
    <h3>Score contributions</h3>
    <p className="muted">Illustrative log-odds for anonymous features. Higher scores can change review priority.</p>
    <table><thead><tr><th>Term</th><th>Local</th><th>Collaborative</th></tr></thead><tbody>
      {reasonTerms(row,'local').map((t,i)=><tr key={t.name}><td>{t.name}</td><td>{t.value.toFixed(3)}</td><td>{terms[i].value.toFixed(3)}</td></tr>)}
    </tbody></table>
    <h3>Decision timeline</h3>
    <p>47:00 · Trend window closed<br/>47:{time} · Case scored<br/>{s.reveal?'49:00 · Label revealed':'Label hidden until outcome reveal'}</p>
    <p><strong>{context.state}</strong> · {band.band} source units. {context.current!==undefined?'Flag rate changed from '+percent(context.prior)+' to '+percent(context.current)+'. This context does not influence the score.':'No rate released for this band.'}</p>
    <div className="row links"><Link className="textLink" to="/patterns">Pattern context <ChevronRight/></Link><Link className="textLink" to="/network">Inspect round <ChevronRight/></Link></div>
    <h3>Review decision</h3>
    {status==='New'?<button className="primary" onClick={()=>review('Needs review')}>Mark as needs review</button>:
      status==='Needs review'?<>
        <label>Reason for decision<textarea maxLength={500} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Add a simulated review note" /></label>
        <div className="row"><button className="primary" disabled={!reason.trim()} onClick={()=>review('Escalated')}>Escalate</button>
        <button className="secondary" disabled={!reason.trim()} onClick={()=>review('Dismissed')}>Dismiss</button></div></>:<p>Review complete. No payment action taken.</p>}
    {history.map(h=><p key={h.status} className="log">{h.status} {h.reason&&' · '+h.reason}</p>)}
  </Modal>
}
export function Investigation(){
  const {s,send}=useApp()
  const bank=s.scope as Bank
  const rows=rank(samples(bank,s.scenario),s.k)
  const known=s.reveal?labels(bank,s.scenario):new Set<string>()
  const [query,setQuery]=useState('')
  const [status,setStatus]=useState('All statuses')
  const [tab,setTab]=useState('Changes')
  const [selected,select]=useState('')
  const [limit,setLimit]=useState(10)
  const {id}=useParams()
  const go=useNavigate()
  const lastFocus=useRef<HTMLElement|null>(null)
  const active=rows.find(r=>r.id===id)
  useEffect(()=>{select('');setLimit(10)},[s.k,s.scenario])
  const featured=selected||rows.find(r=>r.movement==='Entered')?.id||rows.find(r=>r.before===s.k)!.id
  const stateOf=(id:string)=>s.history.find(h=>h.id===id&&h.scenario===s.scenario)?.status??'New'
  const filtered=rows.filter(r=>r.id.toLowerCase().includes(query.trim().toLowerCase())&&(status==='All statuses'||stateOf(r.id)===status))
    .sort((a,b)=>tab==='Local'?a.before-b.before:tab==='Collaborative'?a.after-b.after:order[a.movement]-order[b.movement]||Math.abs(b.before-b.after)-Math.abs(a.before-a.after)||a.after-b.after)
  const open=(key:string)=>{lastFocus.current=document.activeElement as HTMLElement;select(key);go('/cases/'+key)}
  if(id&&!active)return <Navigate replace to="/investigate"/>
  return <>
    <div className="heading">
      <div><h1>Investigation queue</h1><p>Compare local and collaborative rankings for {bank}.</p></div>
      <div className="row budget"><span>Review budget</span><label className="secondary">{s.k} cases <ChevronDown/>
        <select aria-label="Review budget" value={s.k} onChange={e=>send({type:'budget',k:Number(e.target.value)})}>{[5,10,20].map(n=><option key={n} value={n}>{n} cases</option>)}</select>
      </label></div>
    </div>
    <div className="duo"><Chart key={s.scenario+s.k} rows={rows} k={s.k} selected={featured} select={select} open={open}/>
      <Impact rows={rows} known={known} select={select} open={open}/></div>
    <section className="card queue">
      <div className="queueHead">
        <h2>Case queue <span className="count">{filtered.length}</span></h2>
        <div className="tabs">{['Changes','Local','Collaborative'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t}</button>)}</div>
        <div className="tools">
          <label className="search"><Search/><input type="text" value={query} placeholder="Search cases" aria-label="Search cases" onChange={e=>setQuery(e.target.value)}/>
            {query&&<button className="icon" aria-label="Clear" onClick={()=>setQuery('')}><X/></button>}</label>
          <label className="secondary filter"><ListFilter/><span>{status==='All statuses'?'Filter':status}</span>
            <select aria-label="Status filter" value={status} onChange={e=>setStatus(e.target.value)}>{['All statuses','New','Needs review','Escalated','Dismissed'].map(t=><option key={t}>{t}</option>)}</select>
          </label>
        </div>
      </div>
      <table className="cases">
        <thead><tr><th>Case ID</th><th>Local <span>rank</span></th><th>Collab<span>orative rank</span></th><th>Shift</th><th>Review cutoff</th><th>{s.reveal?'Outcome':'Status'}</th><th/></tr></thead>
        <tbody>{filtered.slice(0,limit).map(r=>{
          const delta=r.before-r.after
          return <tr key={r.id} className={featured===r.id?'selected':''} onClick={()=>open(r.id)}>
            <td><button onFocus={()=>select(r.id)}>{r.id}</button></td><td>#{r.before}</td><td>#{r.after}</td>
            <td><span className={'shift '+(delta>0?'Entered':delta<0?'Left':'')}>{delta>0?<ArrowUp/>:delta<0?<ArrowDown/>:null}{Math.abs(delta)||'–'}</span></td>
            <td><span className={'tag '+r.movement}>{names[r.movement]}</span></td>
            <td>{s.reveal?known.has(r.id)?'Fraud':'Legitimate':<span className="row"><i className="dot"/>{stateOf(r.id)}</span>}</td>
            <td><ChevronRight/></td>
          </tr>})}</tbody>
      </table>
      {!filtered.length&&<div className="empty">No matching cases. <button className="textLink" onClick={()=>{setQuery('');setStatus('All statuses')}}>Clear filters</button></div>}
      {filtered.length>limit&&<button className="more" onClick={()=>setLimit(limit+10)}>Show more cases <ChevronDown/></button>}
    </section>
    {active&&<Case key={active.id} row={active} known={known} rows={rows} close={()=>{go('/investigate',{replace:true});requestAnimationFrame(()=>lastFocus.current?.focus())}}/>}
  </>
}
