import {ArrowUpRight} from 'lucide-react'
import {getStat,formatted,type Data} from '../data'
import type {Stat} from '../data/schema'
export function Source({stat}:{stat:Stat}){
 return <div className="sourceMeta"><a href={stat.source_url} target="_blank" rel="noreferrer">{stat.source_name} <ArrowUpRight size={11}/></a><span>{stat.as_of} · {stat.cumulative_or_period}</span></div>
}
export function StatView({data,id,detail=false}:{data:Data;id:string;detail?:boolean}){
 const s=getStat(data,id)
 if(!s)return <div className="stat unavailable">Source verification pending</div>
 return <div className="stat" data-stat={s.id}><span className="statLabel">{s.label}</span><strong>{formatted(s)}</strong><Source stat={s}/>{detail&&<p className="note">{s.note}</p>}</div>
}
export function BarChart({data,ids,title,caption}:{data:Data;ids:string[];title:string;caption:string}){
 const rows=ids.map(id=>getStat(data,id))
 if(rows.some(s=>!s||typeof s.value!=='number'))return <div className="barChart"><h3>{title}</h3><p>Source verification pending.</p></div>
 const stats=rows as (Stat & {value:number})[]
 if(new Set(stats.map(s=>s.unit+'|'+s.label)).size!==1)throw new Error('Chart combines different measures')
 const max=Math.max(...stats.map(s=>s.value),1)
 return <figure className="barChart"><figcaption><h3>{title}</h3><p>{caption}</p></figcaption>
  <div className="plot" role="list" aria-label={title}>{stats.map(s=><div role="listitem" key={s.id} data-stat={s.id} className="barRow"><span>{s.as_of}</span><div className="barTrack"><div className="barFill" style={{width:(s.value/max*100)+'%'}}/></div><strong>{formatted(s)}</strong><Source stat={s}/></div>)}</div>
  <div className="axis"><span>0</span><span>{max.toLocaleString('en-IN',{maximumFractionDigits:2})} {stats[0]?.unit}</span></div>
 </figure>
}
