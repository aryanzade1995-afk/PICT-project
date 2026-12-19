import statsJson from './stats.json'
import demoJson from './demo-results.json'
import datasetJson from './datasets.json'
import {parseStats,parseResults,parseDatasets,verifiedStat,type Stat} from './schema'
export type Data = {stats:ReturnType<typeof parseStats>;results:ReturnType<typeof parseResults>;datasets:ReturnType<typeof parseDatasets>}
export function loadData(): Data {
 return {stats:parseStats(statsJson),results:parseResults(demoJson),datasets:parseDatasets(datasetJson)}
}
export function getStat(data: Data, id:string) {return verifiedStat(data.stats,id)}
export function formatted(s:Stat) {
 const number=typeof s.value==='number'?s.value.toLocaleString('en-IN',{maximumFractionDigits:2}):s.value
 return s.qualifier + number + (s.unit==='date'||s.unit==='status'?'':s.unit==='%'?'%':' '+s.unit)
}
