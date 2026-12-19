export function object(value: unknown, name: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error(name + ': expected object')
  return value as Record<string, unknown>
}
function str(v: unknown, key: string) { if (typeof v !== 'string' || !v.trim()) throw new Error(key + ': expected nonempty string'); return v }
function num(v: unknown, key: string, min=0, max=Infinity) { if (typeof v !== 'number' || !Number.isFinite(v) || v<min || v>max) throw new Error(key + ': invalid number'); return v }
function list(v: unknown, key: string): unknown[] { if (!Array.isArray(v) || !v.length) throw new Error(key + ': expected nonempty list'); return v }
function link(v: unknown) { const value=str(v,'source URL'); if (new URL(value).protocol !== 'https:') throw new Error('Source must use HTTPS'); return value }
function parseStat(v: unknown) {
 const s=object(v,'stat')
 if (s.status!=='verified' && s.status!=='unverified') throw new Error('Invalid verification status')
 const value=typeof s.value === 'number' ? num(s.value,'stat value') : str(s.value,'stat value')
 return {id:str(s.id,'id'),label:str(s.label,'label'),value,unit:str(s.unit,'unit'),as_of:str(s.as_of,'as of'),source_name:str(s.source_name,'source'),source_url:link(s.source_url),cumulative_or_period:str(s.cumulative_or_period,'period'),status:s.status,qualifier:typeof s.qualifier==='string'?s.qualifier:'',note:str(s.note,'note')}
}
export type Stat=ReturnType<typeof parseStat>
export function parseStats(v: unknown) {
 const rows=list(v,'stats').map(parseStat)
 if (new Set(rows.map(s=>s.id)).size!==rows.length) throw new Error('Duplicate stat ID')
 return rows
}
export function verifiedStat(stats:readonly Stat[], id:string) {
 return stats.find(s=>s.id===id&&s.status==='verified')
}
function metric(v: unknown) { const x=object(v,'metric'); return {recall:num(x.recall,'recall',0,1),auc:num(x.auc,'AUC',0,1)} }
export function parseResults(v: unknown) {
 const r=object(v,'results')
 if(typeof r.placeholder!=='boolean') throw new Error('Missing placeholder flag')
 const scenarios=list(r.scenarios,'scenarios').map(v=>{const s=object(v,'scenario');return {epsilon:num(s.epsilon,'epsilon',0,100),...metric(s),attackAuc:num(s.attackAuc,'attack AUC',0,1)}})
 if (scenarios.some((s,i)=>i>0&&s.epsilon<=(scenarios[i-1]?.epsilon??0))) throw new Error('Epsilon presets must be strictly increasing')
 let experiment: {datasetVersion:string;split:string;seed:string;accountant:string;delta:number;attack:string}|null=null
 if(!r.placeholder){
   const e=object(r.experiment,'measured experiment metadata')
   experiment={datasetVersion:str(e.datasetVersion,'dataset version'),split:str(e.split,'split'),seed:str(e.seed,'seed'),accountant:str(e.accountant,'accountant'),delta:num(e.delta,'delta',Number.MIN_VALUE,1),attack:str(e.attack,'attack protocol')}
 }
 return {dataset:str(r.dataset,'dataset'),placeholder:r.placeholder,protocol:str(r.protocol,'protocol'),fixedFpr:num(r.fixedFpr,'fixed FPR',0,1),isolated:metric(r.isolated),scenarios,experiment}
}
export function parseDatasets(v:unknown) {
 return list(v,'datasets').map(x=>{const d=object(x,'dataset'); return {name:str(d.name,'dataset name'),url:link(d.url),origin:str(d.origin,'origin'),licence:str(d.licence,'licence'),licence_url:d.licence_url===undefined?undefined:link(d.licence_url),role:str(d.role,'role')}})
}
