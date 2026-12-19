import { createContext, useContext, useEffect, useRef, type Dispatch, type ReactNode } from 'react'
import { X } from 'lucide-react'
import type { State, reducer } from './model'

export const Context = createContext<{s:State,send:Dispatch<Parameters<typeof reducer>[1]>}>(null!)
export const useApp=()=>useContext(Context)
export function Modal({children,close,title,drawer=false}:{children:ReactNode,close:()=>void,title:string,drawer?:boolean}) {
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const dialog=ref.current!
    dialog.showModal()
    return ()=>dialog.close()
  },[])
  return <dialog className={drawer?'drawer':''} ref={ref} aria-label={title}
    onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}}>
    <div className="dialogBody">
      <div className="row spread"><h2>{title}</h2><button className="icon" aria-label="Close" onClick={close}><X/></button></div>
      {children}
    </div>
  </dialog>
}
