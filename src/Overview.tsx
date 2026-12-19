import { useEffect, useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Box, Eye, EyeOff, Info, LockKeyhole, Network, Pause, Play, RotateCcw, ShieldCheck, SkipForward, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SceneCanvas } from './SceneCanvas'
import { chainNodes, federationNodes, edges, visibleEdges, visibleNodes, type SceneMode, type Observer } from './sceneModel'
import { banks, steps } from './model'
import { useApp } from './ui'

const amounts=['25,000','24,600','24,200','23,800']
const times=['00:00','00:32','01:08','01:44']
const descriptions=[
 'A fictional victim initiates a payment. The full journey is visible only in this walkthrough.',
 'Sees incoming and outgoing transactions involving its own example account. Later legs are outside its view.',
 'Receives a local transfer and can inspect its own onward payment. It cannot inspect the victim’s original transfer.',
 'Sees the final bank-local transfer and cash-out leg. Earlier legs are outside its view.',
 'Illustrative exit from the payment chain. No real accounts or payments are involved.'
]
export function Overview(){
 const {s,send}=useApp()
 const [mode,setMode]=useState<SceneMode>('chain')
 const [observer,setObserver]=useState<Observer>('all')
 const [active,setActive]=useState(2)
 const [progress,setProgress]=useState(0)
 const [playing,setPlaying]=useState(false)
 const [moved,setMoved]=useState(false)
 useEffect(()=>{
   if(!playing||mode!=='chain')return
   const timer=setTimeout(()=>{if(progress>=3){setPlaying(false);setProgress(4)}else setProgress(progress+1)},1350)
   return ()=>clearTimeout(timer)
 },[playing,progress,mode])
 const nodes=mode==='chain'?chainNodes:federationNodes
 const visible=visibleNodes(mode,observer)
 const routes=edges(mode)
 const shown=visibleEdges(mode,observer)
 function selectMode(next:SceneMode){setMode(next);setActive(next==='chain'?(observer==='all'?2:observer):3);setPlaying(false)}
 function selectObserver(next:Observer){setObserver(next);setActive(next==='all'?2:next)}
 function play(){if(playing){setPlaying(false);return}if(progress>=4)setProgress(0);setPlaying(true);setMoved(true)}
 const selected=nodes[active]??nodes[0]
 const selectedIndex=nodes.indexOf(selected)
 const isBank=mode==='federation'&&selectedIndex<3
 const available=visible.filter(Boolean).length
 return <div className="mission">
   <div className="missionTop">
     <div><div className="missionMeta"><span>Network intelligence</span><span className="separator"/> FT-07</div>
       <h1>Investigate the network.</h1><p>Learn across banks while keeping local records private.</p>
     </div>
     <Link to={s.scope==='Consortium'?'/network':'/investigate'} className="missionAction">{s.scope==='Consortium'?'Open federation':'Open investigations'}<ArrowRight/></Link>
   </div>
   <div className="missionMetrics">
     <div><span>Connected institutions</span><strong>{s.online.length}<small> / 3</small></strong><small><i className={'dot '+(s.online.length<3?'amber':'')}/> {s.online.length===3?'Quorum available':'Quorum unavailable'}</small></div>
     <div><span>Shared candidate</span><strong>v{s.published}</strong><small><Network/> Federated model replay</small></div>
     <div><span>Privacy guarantee</span><strong className="unmeasured">Unmeasured</strong><small><LockKeyhole/> DP evaluation pending</small></div>
   </div>
   <section className="explorer" aria-label="Interactive network explorer">
     <div className="explorerBar">
       <div className="explorerTitle"><Box/><div><h2>Network explorer</h2><small>Interactive 3D simulation</small></div></div>
       <div className="explorerTabs" role="group" aria-label="Scene mode">
         <button aria-pressed={mode==='chain'} onClick={()=>selectMode('chain')}>Mule chain</button>
         <button aria-pressed={mode==='federation'} onClick={()=>selectMode('federation')}>Model exchange</button>
       </div>
     </div>
     <div className="explorerGrid">
       <div className="sceneColumn">
         <div className="sceneStage">
           <div className="sceneTopline">
             {mode==='chain'?<label className="observer"><Eye/><span>{observer==='all'?'Full demo view':chainNodes[observer].name+' view'}</span><select aria-label="Bank visibility" value={observer} onChange={e=>selectObserver(e.target.value==='all'?'all':Number(e.target.value) as Observer)}>
               <option value="all">Full demo view</option>{chainNodes.slice(1,4).map((n,i)=><option key={n.name} value={i+1}>{n.name} view</option>)}
             </select></label>:<span className="observer"><ShieldCheck/> Protected update replay</span>}
             <span className="sceneHint">Select a node to inspect</span>
           </div>
           <SceneCanvas mode={mode} observer={observer} active={selectedIndex} progress={progress} playing={mode==='chain'?playing:s.running} onSelect={setActive} stage={s.stage} online={banks.map(b=>s.online.includes(b))} failed={s.failed}/>
           <div className="sceneBottomline">
             <span><i className="miniLine"/> {mode==='chain'?'Illustrative transfer':'Masked model update'}</span>
             <span><EyeOff/> {mode==='chain'&&observer!=='all'?available+' of 5 entities visible':mode==='chain'?'Narrator view only':'Local records stay at bank'}</span>
           </div>
         </div>
         <div className="nodePicker" aria-label="Inspect network entity">
           {nodes.map((n,i)=>visible[i]&&<button key={n.name} aria-pressed={active===i} onClick={()=>setActive(i)}>{n.name}</button>)}
         </div>
         {mode==='chain'?<div className="replayControls">
           <div className="row">
             <button className="missionButton" onClick={play}>{playing?<Pause/>:<Play/>}{playing?'Pause chain':progress>=4?'Replay chain':'Play chain'}</button>
             <button className="missionIcon" aria-label="Next transfer" disabled={progress>=4||playing} onClick={()=>{setProgress(p=>p+1);setMoved(true)}}><SkipForward/></button>
             <button className="missionIcon" aria-label="Reset chain" onClick={()=>{setProgress(0);setPlaying(false);setMoved(false)}}><RotateCcw/></button>
           </div>
           <span>{moved?Math.min(progress,4):0} / 4 legs replayed</span>
         </div>:<div className="replayControls"><div className="row"><button className="missionButton" disabled={s.failed||s.stage===5} onClick={()=>send({type:'run'})}>{s.running?<Pause/>:<Play/>}{s.running?'Pause round':'Play round'}</button><Link className="missionText" to="/network">Round controls <ChevronRight/></Link></div><span>{s.failed?'Aborted':steps[s.stage]} · R{s.round}</span></div>}
       </div>
       <aside className="entityInspector">
          <div className="inspectorLabel"><span>Selected entity</span><span>{String(selectedIndex+1).padStart(2,'0')} / {String(nodes.length).padStart(2,'0')}</span></div>
          <div className="entityTitle"><span className={'entityIcon '+(mode==='chain'&&(selectedIndex===0||selectedIndex===4)?'warm':'')}><Network/></span><div><h3>{selected.name}</h3><small>{selected.sub}</small></div></div>
          <p>{mode==='chain'?descriptions[selectedIndex]:isBank?'Training examples and transaction histories remain at this simulated client. Its prepared model contribution travels to the coordinator.':'The coordinator aggregates protected contributions into a shared candidate. It receives no raw transaction rows in this replay.'}</p>
          {mode==='chain'?<div className="legList">
            <h4>Visible legs</h4>
            {routes.map(([a,b],i)=>shown[i]&&(a===selectedIndex||b===selectedIndex)&&<div key={i} className="leg"><div><span>{nodes[a].name} <ArrowRight/> {nodes[b].name}</span><small>T+{times[i]}</small></div><b>₹{amounts[i]}</b></div>)}
            <small>Illustrative INR amounts, not measured bank data.</small>
          </div>:<div className="legList"><h4>{isBank?'Client status':'Candidate status'}</h4><div className="leg"><span>{isBank?(s.online.includes(banks[selectedIndex])?'Online':'Offline'):'Model version'}</span><b>{isBank?'Simulated':'v'+s.published}</b></div>
            {isBank&&<button className="missionButton" onClick={()=>send({type:'connection',bank:banks[selectedIndex]})}>{s.online.includes(banks[selectedIndex])?'Disconnect '+banks[selectedIndex]:'Reconnect '+banks[selectedIndex]}</button>}
            <small>Model training and protected transport are planned, not measured.</small>
          </div>}
          <div className="inspectorNote"><Info/><span>{mode==='chain'?'The full chain is a teaching fixture. Selecting an institution hides unrelated legs.':'Only simulated messages are animated here. No actual model weights or customer data are sent.'}</span></div>
       </aside>
     </div>
   </section>
   <div className="missionLinks">
     {s.scope!=='Consortium'&&<Link to="/investigate"><span className="missionLinkIcon"><ArrowUpRight/></span><div><h3>Compare case rankings</h3><p>See who enters and leaves the review queue.</p></div><ChevronRight/></Link>}
     <Link to="/network"><span className="missionLinkIcon"><Network/></span><div><h3>Run a federated round</h3><p>Test how the network handles a missing bank.</p></div><ChevronRight/></Link>
     <Link to="/privacy"><span className="missionLinkIcon"><ShieldCheck/></span><div><h3>Inspect the privacy boundary</h3><p>Review allowed fields and rejected exchanges.</p></div><ChevronRight/></Link>
     <Link to="/patterns"><span className="missionLinkIcon"><ArrowDownRight/></span><div><h3>Explore shared patterns</h3><p>Compare pooled rate changes with a baseline.</p></div><ChevronRight/></Link>
   </div>
 </div>
}
