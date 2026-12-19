export type SceneMode = 'chain'|'federation'
export type Observer = 'all'|1|2|3
export const chainNodes = [
 {name:'Victim',sub:'Origin',color:0xffa896},
 {name:'Alder Bank',sub:'Bank A',color:0x69d4ea},
 {name:'Birch Bank',sub:'Bank B',color:0x69d4ea},
 {name:'Cedar Bank',sub:'Bank C',color:0x69d4ea},
 {name:'Cash-out',sub:'Exit',color:0xffa896}
]
export const federationNodes = [
 {name:'Alder Bank',sub:'Client A',color:0x68e4ca},
 {name:'Birch Bank',sub:'Client B',color:0x68e4ca},
 {name:'Cedar Bank',sub:'Client C',color:0x68e4ca},
 {name:'Coordinator',sub:'Shared model',color:0xb0aeff}
]
export function edges(mode:SceneMode): [number,number][] {
 return mode==='chain'?[[0,1],[1,2],[2,3],[3,4]]:[[0,3],[1,3],[2,3]]
}
export function visibleEdges(mode:SceneMode,observer:Observer) {
 return edges(mode).map(([a,b])=>mode==='federation'||observer==='all'||a===observer||b===observer)
}
export function visibleNodes(mode:SceneMode,observer:Observer){
 return (mode==='chain'?chainNodes:federationNodes).map((_,i)=>mode==='federation'||observer==='all'||Math.abs(i-observer)<=1)
}
