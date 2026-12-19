export type Mode='chain'|'federation'
export type View='all'|'A'|'B'|'C'
export type GraphNode={name:string;detail:string;x:number;z:number;type:'person'|'bank'|'exit'|'hub'}
export const chain:GraphNode[]=[
 {name:'Victim',detail:'Payment starts here',x:-5.6,z:0,type:'person'},
 {name:'Bank A',detail:'Sees the first incoming leg',x:-2.8,z:0,type:'bank'},
 {name:'Bank B',detail:'Sees its incoming leg',x:0,z:0,type:'bank'},
 {name:'Bank C',detail:'Sees its incoming leg',x:2.8,z:0,type:'bank'},
 {name:'Cash-out',detail:'Illustrative exit',x:5.6,z:0,type:'exit'}
]
export const federation:GraphNode[]=[
 {name:'Bank A',detail:'Local training',x:-4.7,z:1.5,type:'bank'},
 {name:'Bank B',detail:'Local training',x:-2.8,z:-2.5,type:'bank'},
 {name:'Bank C',detail:'Local training',x:2.8,z:-2.5,type:'bank'},
 {name:'Bank D',detail:'Local training',x:4.7,z:1.5,type:'bank'},
 {name:'Bank E',detail:'Local training',x:0,z:3.5,type:'bank'},
 {name:'Aggregator',detail:'Combines model updates',x:0,z:0,type:'hub'}
]
export const graph=(mode:Mode)=>mode==='chain'?chain:federation
export const links=(mode:Mode):[number,number][]=>mode==='chain'?[[0,1],[1,2],[2,3],[3,4]]:[[0,5],[1,5],[2,5],[3,5],[4,5]]
export const legVisible=(view:View,index:number)=>view==='all'||({A:0,B:1,C:2}[view]===index)
export const phases=['Ready','Local training','Send model updates','Aggregate','Return candidate','Round complete'] as const
