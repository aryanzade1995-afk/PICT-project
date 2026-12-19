import type {Mode,View} from './graph'
export type SceneProps={mode:Mode;view:View;playing:boolean;phase:number;epsilon:number;selected:number;theme:'dark'|'light';onSelect:(index:number)=>void;onUnavailable:()=>void}
