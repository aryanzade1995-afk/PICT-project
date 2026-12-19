import {StrictMode,Suspense,lazy,useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {HashRouter,Routes,Route,NavLink,Navigate,useLocation} from 'react-router-dom'
import {Moon,Sun,ArrowUpRight} from 'lucide-react'
import {loadData,type Data} from './data'
import './jury/site.css'
const Home=lazy(()=>import('./jury/Home'))
const Demo=lazy(()=>import('./jury/Demo'))
const Sources=lazy(()=>import('./jury/Data'))
type Theme='dark'|'light'
function App({data}:{data:Data}){
 const [theme,setTheme]=useState<Theme>(()=>{const saved=localStorage.getItem('accord-theme');return saved==='dark'||saved==='light'?saved:matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'})
 const [manual,setManual]=useState(()=>Boolean(localStorage.getItem('accord-theme')))
 const location=useLocation()
 useEffect(()=>{document.documentElement.dataset.theme=theme},[theme])
 useEffect(()=>{window.scrollTo(0,0)},[location.pathname])
 useEffect(()=>{const q=matchMedia('(prefers-color-scheme: light)'),change=()=>{if(!manual)setTheme(q.matches?'light':'dark')};q.addEventListener('change',change);return()=>q.removeEventListener('change',change)},[manual])
 function toggle(){const next=theme==='dark'?'light':'dark';setTheme(next);setManual(true);localStorage.setItem('accord-theme',next)}
 return <><a className="skipLink" href="#main" onClick={e=>{e.preventDefault();document.getElementById('main')?.focus()}}>Skip to content</a><header className="topbar"><div className="wrap topbarInner"><NavLink className="wordmark" to="/"><img src="./accord.svg" alt=""/>Accord <span>FT-07</span></NavLink><nav aria-label="Main navigation"><NavLink to="/" end>Home</NavLink><NavLink to="/demo">Demo</NavLink><NavLink to="/data">Data & sources</NavLink></nav><button className="themeButton" onClick={toggle} aria-label={'Switch to '+(theme==='dark'?'light':'dark')+' theme'} title={'Switch to '+(theme==='dark'?'light':'dark')+' theme'}>{theme==='dark'?<Sun size={19}/>:<Moon size={19}/>}</button></div></header><main id="main" tabIndex={-1}><Suspense fallback={<div className="wrap loading" role="status">Loading section…</div>}><Routes><Route path="/" element={<Home data={data} theme={theme}/>}/><Route path="/demo" element={<Demo data={data} theme={theme}/>}/><Route path="/data" element={<Sources data={data} theme={theme}/>}/><Route path="*" element={<Navigate replace to="/"/>}/></Routes></Suspense></main><footer className="siteFooter"><div className="wrap"><div><strong>Accord · FT-07</strong><p>Privacy-Preserving Collaborative Fraud Intelligence Network</p></div><span>Browser-only prototype · no live banks</span><NavLink to="/data">Sources and limitations <ArrowUpRight size={15}/></NavLink></div></footer></>
}
const root=createRoot(document.getElementById('root')!)
try{const data=loadData();root.render(<StrictMode><HashRouter><App data={data}/></HashRouter></StrictMode>)}catch(error){root.render(<main className="wrap loading" role="alert"><h1>Data validation failed</h1><p>Numbers are withheld until the local JSON files pass validation.</p><pre>{error instanceof Error?error.message:'Invalid data'}</pre></main>)}
