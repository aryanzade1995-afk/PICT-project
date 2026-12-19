import {lazy,Suspense,useEffect,useState} from 'react'
import {Eye,Pause,Play,RotateCcw} from 'lucide-react'
import {graph,links,legVisible,phases,type Mode,type View} from './graph'
import type {SceneProps} from './sceneTypes'
const Scene3D=lazy(()=>import('./Scene3D'))
export function useReducedMotion(){
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setReduced(media.matches);media.addEventListener('change',change);return()=>media.removeEventListener('change',change)},[])
 return reduced
}
function MapFallback({mode,view,phase,selected}:Pick<SceneProps,'mode'|'view'|'phase'|'selected'>){
 const nodes=graph(mode)
 const point=(i:number)=>{const n=nodes[i]!;return [320+n.x*48,145+n.z*29] as const}
 return <svg viewBox="0 0 640 285" className="fallbackMap" role="img" aria-label={mode==='chain'?'Static payment trail with selected leg highlighted':'Static model exchange map'}>
  {links(mode).map(([a,b],i)=>{const [x,y]=point(a),[u,v]=point(b);const active=mode==='chain'?legVisible(view,i):phase>=2&&phase<=4
   return <path key={i} d={'M'+x+' '+y+' Q'+((x+u)/2)+' '+((y+v)/2-18)+' '+u+' '+v} stroke={active?'var(--accent)':'var(--scene-muted)'} strokeWidth={active?3:1.5} opacity={active?1:.4} fill="none"/>})}
  {nodes.map((n,i)=>{const [x,y]=point(i);return <g key={n.name} transform={'translate('+x+' '+y+')'}><circle r="26" fill="var(--scene-bank)" stroke={selected===i?'var(--accent)':'var(--scene-muted)'} strokeWidth={selected===i?3:1}/><path d={n.type==='bank'?'M-14 -5 L0 -15 L14 -5 M-12 -3V12 M-4 -3V12 M4 -3V12 M12 -3V12 M-15 14H15':n.type==='hub'?'M-14 -10H14V10H-14Z M-9 -3H9 M-9 4H9':n.type==='person'?'M-10 14V5 Q0 -3 10 5V14 M0 -16a7 7 0 1 0 .01 0':'M-14 -10H14V10H-14Z M-8 0H8'} stroke="var(--scene-person)" fill="none" strokeWidth="2"/><text y="43" textAnchor="middle" className="svgNodeLabel">{n.name}</text></g>})}
 </svg>
}
export function SceneFrame({mode,theme,playing,phase,epsilon,view,selected,onSelect,reduced,onStatic}:{mode:Mode;theme:'dark'|'light';playing:boolean;phase:number;epsilon:number;view:View;selected:number;onSelect:(i:number)=>void;reduced:boolean;onStatic?:()=>void}){
 const [unavailable,setUnavailable]=useState(false)
 const props={mode,theme,playing,phase,epsilon,view,selected,onSelect,onUnavailable:()=>{setUnavailable(true);onStatic?.()}}
 const fallback=<div className="sceneFallback" data-renderer="static"><MapFallback {...props}/><span>{reduced?'Reduced motion · static map':unavailable?'WebGL unavailable · static map':'Preparing 3D scene'}</span></div>
 return <div className="sceneFrame" data-theme={theme}>
  {reduced||unavailable?fallback:<Suspense fallback={fallback}><Scene3D {...props}/></Suspense>}
  <div className="nodeButtons" aria-label="Select entity">{graph(mode).map((n,i)=><button key={n.name} aria-pressed={i===selected} onClick={()=>onSelect(i)}>{n.name}</button>)}</div>
  <p className="sceneSelection" aria-live="polite"><strong>{graph(mode)[selected]?.name}</strong> · {graph(mode)[selected]?.detail}</p>
 </div>
}
export function ChainPanel({theme,ambient=false}:{theme:'dark'|'light';ambient?:boolean}){
 const reduced=useReducedMotion()
 const [view,setView]=useState<View>('A'),[playing,setPlaying]=useState(ambient),[selected,setSelected]=useState(1)
 const [staticOnly,setStaticOnly]=useState(false)
 const effective=playing&&!reduced&&!staticOnly
 return <section className="visualPanel" aria-label="Mule chain demonstration">
  <div className="visualHead"><span><i className="statusDot"/> Money trail <small>Fictional walkthrough</small></span><button className="iconControl" disabled={reduced||staticOnly} aria-label={effective?'Pause trail':'Play trail'} onClick={()=>setPlaying(v=>!v)}>{effective?<Pause size={16}/>:<Play size={16}/>}<span>{effective?'Pause':'Play'}</span></button></div>
  <div className="viewControl"><Eye size={16}/><label htmlFor={ambient?'hero-view':'demo-view'}>Perspective</label><select id={ambient?'hero-view':'demo-view'} value={view} onChange={e=>{const v=e.target.value as View;setView(v);setSelected(v==='all'?0:({A:1,B:2,C:3}[v]))}}><option value="A">Bank A only</option><option value="B">Bank B only</option><option value="C">Bank C only</option><option value="all">Full narrator view</option></select></div>
  <SceneFrame mode="chain" theme={theme} view={view} selected={selected} onSelect={setSelected} playing={effective} phase={0} epsilon={1} reduced={reduced} onStatic={()=>setStaticOnly(true)}/>
  <div className="sceneLegend"><span><i className="legendLine teal"/> Visible leg</span><span><i className="legendLine coral"/> Money flow</span><span><i className="legendLine dim"/> Hidden from bank</span></div>
  <p className="panelCaption">{view==='all'?'Narrator sees the illustrative full chain.':'Bank '+view+' sees its incoming leg in this simplified view. Other legs are shown dimmed for teaching.'} Illustration on synthetic data.</p>
 </section>
}
export function FederationPanel({theme,epsilon}:{theme:'dark'|'light';epsilon:number}){
 const reduced=useReducedMotion()
 const [phase,setPhase]=useState(0),[running,setRunning]=useState(false),[selected,setSelected]=useState(5)
 useEffect(()=>{if(!running||phase>=5)return;const t=setTimeout(()=>{setPhase(v=>v+1);if(phase===4)setRunning(false)},1300);return()=>clearTimeout(t)},[phase,running])
 return <section className="visualPanel federationPanel" aria-label="Federated model exchange">
  <div className="visualHead"><span><i className="statusDot"/> Model exchange <small>Simulated round</small></span><div className="phaseStatus" role="status">{phases[phase]}</div></div>
  <SceneFrame mode="federation" theme={theme} view="all" selected={selected} onSelect={setSelected} playing={running&&!reduced} phase={phase} epsilon={epsilon} reduced={reduced}/>
  <ol className="phaseSteps">{phases.slice(1).map((label,i)=><li className={phase>=i+1?'reached':''} key={label} aria-current={phase===i+1?'step':undefined}>{label}</li>)}</ol>
  <div className="controls"><button className="primaryButton" onClick={()=>{if(running){setRunning(false);return}if(phase>=5)setPhase(0);setRunning(true)}}>{running?<Pause size={16}/>:<Play size={16}/>} {running?'Pause round':phase>0&&phase<5?'Resume round':'Run federated round'}</button><button className="secondaryButton" disabled={running||phase>=5} onClick={()=>setPhase(p=>p+1)}>Next step</button><button className="secondaryButton" onClick={()=>{setPhase(0);setRunning(false)}}><RotateCcw size={15}/> Reset</button></div>
  <p className="panelCaption" aria-live="polite">{phase===1?'Banks prepare a local model update.':phase===2?'Only model-update particles move toward the aggregator.':phase===3?'The aggregator combines updates in this illustration.':phase===4?'The shared candidate returns to clients.':phase===5?'Replay complete. No model was trained or shared.':'Sensitive records stay within the conceptual bank boundary.'} Illustration on synthetic data.</p>
 </section>
}
