import {useState} from 'react'
import {Link} from 'react-router-dom'
import {ChainPanel,FederationPanel} from './SceneFrame'
import type {Data} from '../data'
type Results=Data['results']
const percentage=(n:number)=>(n*100).toLocaleString('en-IN',{maximumFractionDigits:1})+'%'
function Placeholder({results}:{results:Results}){return results.placeholder?<span className="placeholder">Illustrative placeholder, not a measured result</span>:null}
export default function Demo({data,theme}:{data:Data;theme:'dark'|'light'}){
 const {results}=data
 const [index,setIndex]=useState(Math.min(2,results.scenarios.length-1))
 const scenario=results.scenarios[index]!
 return <div className="wrap pageContent">
  <div className="pageHeading"><p className="eyebrow">Interactive walkthrough</p><h1>From isolated to collaborative.</h1><p>Inspect what the bank can see, replay the exchange, and explore the privacy–utility tradeoff.</p></div>
  <section className="demoSection"><div className="demoIntro"><h2>Trace the payment</h2><p>Choose a bank's perspective. The rest of the chain is dimmed only for demonstration, not a real capability to view other institutions.</p></div><ChainPanel theme={theme}/></section>
  <section className="demoSection"><div className="demoIntro"><h2>Exchange model updates</h2><p>Each conceptual client retains its records. Run one round to watch model updates travel to the aggregator, followed by a returning candidate.</p></div><FederationPanel theme={theme} epsilon={scenario.epsilon}/></section>
  <section className="demoMetrics">
   <div className="sectionIntro"><div><p className="eyebrow">Evaluation</p><h2>Choose the privacy budget.</h2></div><p>{results.protocol} Epsilon is a privacy-loss bound only when produced by a valid accountant. Attack AUC measures empirical membership discrimination, not a privacy guarantee.</p></div>
   <div className="privacyGrid"><div className="privacySlider"><label htmlFor="epsilon">Illustrative epsilon (ε) preset</label><div className="epsilonValue">{scenario.epsilon}<Placeholder results={results}/></div><input id="epsilon" type="range" min={0} max={results.scenarios.length-1} value={index} onChange={e=>setIndex(Number(e.target.value))} aria-valuetext={'Epsilon '+scenario.epsilon}/><div className="rangeEnds"><span>More noise</span><span>Less noise</span></div><p>The slider selects fixed JSON presets and changes visual packet spread. It is not a privacy calculation.</p><Link to="/data" className="inlineLink">Inspect dataset and source plan ↗</Link></div><div className="privacyMetric"><span>Membership-inference attack AUC</span><strong>{scenario.attackAuc.toFixed(2)}</strong><Placeholder results={results}/><p>Closer to chance indicates weaker discrimination under this particular hypothetical attack. A failed attack alone cannot establish privacy.</p></div></div>
   <div className="resultPanel"><div><h3>Isolated vs federated</h3><p>{results.dataset} · Fixed FPR: {percentage(results.fixedFpr)} <Placeholder results={results}/></p></div><table><caption className="srOnly">Model evaluation, illustrative unless measured metadata is supplied</caption><thead><tr><th scope="col">Metric</th><th scope="col">Isolated</th><th scope="col">Federated</th></tr></thead><tbody>{([{name:'Recall at fixed FPR',a:percentage(results.isolated.recall),b:percentage(scenario.recall)},{name:'ROC AUC',a:results.isolated.auc.toFixed(2),b:scenario.auc.toFixed(2)}]).map(r=><tr key={r.name}><th scope="row">{r.name}</th><td><strong>{r.a}</strong><Placeholder results={results}/></td><td><strong>{r.b}</strong><Placeholder results={results}/></td></tr>)}</tbody></table><p className="note">No training or membership attack has run in the current prototype. Results do not represent any Indian bank.</p>{results.experiment&&<div className="note">Experiment: {results.experiment.datasetVersion} · {results.experiment.split} · {results.experiment.accountant} · delta: {results.experiment.delta} · attack: {results.experiment.attack} · seed: {results.experiment.seed}</div>}</div>
  </section>
 </div>
}
