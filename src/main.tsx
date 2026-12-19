import { Component, StrictMode, useEffect, useReducer, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Activity, BookOpen, ChevronDown, ChevronRight, ChevronsUpDown, CircleHelp, FlaskConical, Landmark, Layers, Menu, Network, PanelLeft, RotateCcw, ShieldCheck } from 'lucide-react'
import { banks, initial, reducer, type Scope } from './model'
import { Investigation } from './Investigation'
import { Overview } from './Overview'
import { LayoutDashboard } from 'lucide-react'
import { Federation, Patterns, Privacy, Evidence } from './Network'
import { Context, Modal } from './ui'
import './style.css'
import './mission.css'

const pages = [
  ['overview','Overview',LayoutDashboard],
  ['investigate','Investigation',Layers],['network','Federation',Network],
  ['patterns','Patterns',Activity],['privacy','Privacy',ShieldCheck],
  ['evidence','Evidence',BookOpen]
] as const

function Workspace(){
  const [s,send]=useReducer(reducer,undefined,initial)
  const [popup,setPopup]=useState<''|'help'|'reset'|'menu'>('')
  const [compact,setCompact]=useState(false)
  const [session,setSession]=useState(0)
  const {pathname}=useLocation()
  const go=useNavigate()
  const operator=s.scope==='Consortium'
  const page=pages.find(([key])=>pathname.startsWith('/'+key))??(pathname.startsWith('/cases')?pages[1]:pages[0])
  useEffect(()=>{document.title=page[1]+' · Accord';window.scrollTo(0,0)},[page])
  useEffect(()=>{
    if(!s.running)return
    const id=setTimeout(()=>send({type:'step'}),1500)
    return ()=>clearTimeout(id)
  },[s.running,s.stage])
  function changeScope(scope: Scope){
    send({type:'scope',scope})
    if(scope==='Consortium'||pathname.startsWith('/cases'))go(scope==='Consortium'?'/network':'/investigate',{replace:true})
    setPopup('')
  }
  const close=()=>setPopup('')
  const rail=<>
    <div className="brand"><img src="./accord.svg" alt=""/><span>Accord</span></div>
    <div className="railSection">Workspace</div>
    <nav>{pages.map(([key,label,Icon])=>operator&&key==='investigate'?null:
      <NavLink key={key} aria-label={label} title={label} className={()=>page[0]===key?'navActive':''} to={'/'+key} onClick={close}>
        <Icon/><span>{label}</span>
      </NavLink>)}</nav>
    <div className="railBottom">
      <NavLink to="/network" title="Network status" className="statusTile" onClick={close}>
        <div className="row"><i className={'dot '+(s.online.length<3?'amber':'')}/><b>Federation</b></div>
        <span>{s.online.length} of 3 banks online</span>
        <svg viewBox="0 0 176 45" aria-hidden="true">
          {Array.from({length:10},(_,i)=><path key={i} d={'M-2 '+(23+i*3)+' C54 '+(-30+i*5)+' 99 '+(85-i*5)+' 180 '+(4+i*2)} fill="none" stroke="#48dec7" strokeOpacity={.55-i*.041}/>)}
        </svg>
      </NavLink>
      <button title="Reset demo" onClick={()=>setPopup('reset')}><RotateCcw/><span>Reset demo</span></button>
      <label className="account" title="Change role"><span className="avatar">{operator?'CO':'AS'}</span>
        <span><strong>{operator?'Consortium':'Avery Shah'}</strong><small>{operator?'Operator':'Fraud analyst'}</small></span><ChevronsUpDown/>
        <select aria-label="Role" value={operator?'operator':'analyst'} onChange={e=>changeScope(e.target.value==='operator'?'Consortium':banks[0])}>
          <option value="analyst">Bank analyst</option><option value="operator">Consortium operator</option>
        </select>
      </label>
    </div>
  </>
  return <Context.Provider value={{s,send}}>
    <div className={'app '+(compact?'compact':'')+(page[0]==='overview'?' missionApp':'')}>
      <aside className="rail">{rail}</aside>
      <div className="body">
        <header>
          <button className="icon desk" aria-label="Toggle sidebar" onClick={()=>setCompact(!compact)}><PanelLeft/></button>
          <button className="icon phone" aria-label="Menu" onClick={()=>setPopup('menu')}><Menu/></button>
          <div className="crumb row"><span>Workspace</span><ChevronRight size={14}/><b>{page[1]}</b></div>
          <div className="right row">
            <button className="sim" onClick={()=>setPopup('help')}><FlaskConical/>Simulation</button>
            <label className="bank row"><Landmark/>{s.scope}<ChevronDown size={15}/>
              <select aria-label="Institution" value={s.scope} onChange={e=>changeScope(e.target.value as Scope)}>
                {[...banks,'Consortium'].map(b=><option key={b}>{b}</option>)}
              </select>
            </label>
            <button className="icon help" aria-label="Help" onClick={()=>setPopup('help')}><CircleHelp/></button>
          </div>
        </header>
        <main key={session}><Routes>
          <Route path="/overview" element={<Overview/>}/>
          <Route path="/" element={<Navigate replace to="/overview"/>}/>
          {!operator&&<Route path="/investigate" element={<Investigation key={s.scope}/>}/>}
          {!operator&&<Route path="/cases/:id" element={<Investigation key={s.scope}/>}/>}
          <Route path="/network" element={<Federation/>}/>
          <Route path="/patterns" element={<Patterns/>}/>
          <Route path="/privacy" element={<Privacy/>}/>
          <Route path="/evidence" element={<Evidence/>}/>
          <Route path="*" element={<Navigate replace to={operator?'/network':'/investigate'}/>}/>
        </Routes></main>
      </div>
    </div>
    {popup==='menu'&&<Modal title="Menu" close={close}><aside className="rail inMenu">{rail}</aside></Modal>}
    {popup==='reset'&&<Modal title="Reset demo?" close={close}><p>This clears review notes and replay history across all banks.</p>
      <button className="primary" onClick={()=>{send({type:'reset'});setCompact(false);setSession(n=>n+1);close();go('/investigate',{replace:true})}}>Reset all demo data</button></Modal>}
    {popup==='help'&&<Modal title="Explore the simulation" close={close}>
      <p>These are fictional banks, transactions and model outputs. No money moves. All changes stay in this tab and clear on refresh.</p>
      <ol><li>At Alder Bank, open A14 and inspect the case that lost its place.</li><li>Reveal outcomes. Change the budget from 10 to 20 and compare the result.</li><li>Choose Regression in the scenario menu to test a worse result.</li><li>In Federation, disconnect a bank and run a round. Inspect the Privacy log.</li></ol>
      <button className="primary" onClick={close}>Continue</button></Modal>}
  </Context.Provider>
}
class Boundary extends Component<{children:ReactNode}>{
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?<main><h1>Workspace unavailable</h1><p>Reload to restart the simulation.</p><button onClick={()=>location.reload()}>Reload</button></main>:this.props.children}
}
createRoot(document.getElementById('root')!).render(<StrictMode><Boundary><HashRouter><Workspace/></HashRouter></Boundary></StrictMode>)
