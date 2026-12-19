import {useState} from 'react'
import {Link} from 'react-router-dom'
import type {Data} from '../data'
import {StatView} from './Stats'
export default function Sources({data}:{data:Data;theme:'dark'|'light'}){
 const [filter,setFilter]=useState<'all'|'verified'|'unverified'>('all')
 const rows=data.stats.filter(s=>filter==='all'||s.status===filter)
 return <div className="wrap pageContent sourcesPage">
  <div className="pageHeading"><p className="eyebrow">Data governance</p><h1>Evidence, datasets and limits.</h1><p>Every benchmark is a proxy. No labelled Indian bank transaction dataset is used; no raw customer rows ship with this frontend.</p></div>
  <div className="dataNotice"><strong>Different measures, different meanings.</strong><p>NCRP records citizen complaints; RBI statistics are bank-reported frauds; NCRB records police cases. Never add, ratio or compare these across systems. CFCFRMS money saved, FRI suspected fraud prevented and declined transaction amounts are distinct.</p></div>
  <section className="sourceSection"><h2>Dataset plan</h2><p>Proposed uses only. No training runs or downloaded fraud rows are included. Confirm licences before use.</p><div className="datasetList">{data.datasets.map(d=><article key={d.name}><div><a href={d.url} target="_blank" rel="noreferrer">{d.name} ↗</a><span className="datasetOrigin">{d.origin}</span></div><p>{d.role}</p><small>{d.licence}{d.licence_url&&<> · <a href={d.licence_url} target="_blank" rel="noreferrer">Licence source ↗</a></>}</small></article>)}</div></section>
  <section className="sourceSection"><div className="sectionIntro"><div><h2>Statistics source register</h2><p>Checked 19 December 2026. Verified means the listed page contained the stated figure; some sources are secondary.</p></div><label className="filterLabel">Status <select aria-label="Status" value={filter} onChange={e=>setFilter(e.target.value as typeof filter)}><option value="all">All entries</option><option value="verified">Verified only</option><option value="unverified">Unverified only</option></select></label></div>
   <div className="sourceRegister">{rows.map(s=>s.status==='verified'?<StatView key={s.id} data={data} id={s.id} detail/>:<article key={s.id} className="stat withheld"><span className="unverifiedBadge">UNVERIFIED · value withheld</span><strong className="withheldTitle">{s.label}</strong><a href={s.source_url} target="_blank" rel="noreferrer">{s.source_name} ↗</a><span className="note">{s.as_of} · {s.cumulative_or_period}</span><p>{s.note}</p></article>)}</div>
  </section>
  <section className="sourceSection"><h2>Primary sources to recheck</h2><ul className="primarySources"><li><a href="https://www.npci.org.in/statistics/monthly-metrics" target="_blank" rel="noreferrer">NPCI monthly metrics</a> — payment volumes</li><li><a href="https://www.rbi.org.in/" target="_blank" rel="noreferrer">RBI</a> — payment and supervisory returns</li><li><a href="https://ncrb.gov.in/" target="_blank" rel="noreferrer">NCRB</a> — police cases</li><li><a href="https://www.pib.gov.in/" target="_blank" rel="noreferrer">PIB</a> — ministry releases</li><li><a href="https://sansad.in/" target="_blank" rel="noreferrer">Parliament</a> — official replies</li></ul><p>These sources provide context, not customer-level labelled rows. <Link to="/demo">Return to the demo</Link>.</p></section>
 </div>
}
