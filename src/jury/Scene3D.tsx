import {useEffect,useRef} from 'react'
import * as T from '../vendor/three.module.min.js'
import {graph,links,legVisible} from './graph'
import type {SceneProps} from './sceneTypes'

export default function Scene3D(props:SceneProps){
 const host=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null)
 const labelRefs=useRef<(HTMLButtonElement|null)[]>([])
 const latest=useRef(props);latest.current=props
 const invalidate=useRef<()=>void>(()=>{})
 useEffect(()=>{invalidate.current()},[props])
 useEffect(()=>{
  const el=host.current,surface=canvas.current
  if(!el||!surface)return
  let renderer:T.WebGLRenderer
  try{renderer=new T.WebGLRenderer({canvas:surface,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.outputColorSpace=T.SRGBColorSpace}
  catch{latest.current.onUnavailable();return}
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,4,-4,.1,80)
  const geometries:T.BufferGeometry[]=[],materials:T.Material[]=[]
  const g=<G extends T.BufferGeometry>(geometry:G)=>{geometries.push(geometry);return geometry}
  const m=<M extends T.Material>(material:M)=>{materials.push(material);return material}
  const standard=(color:number)=>m(new T.MeshStandardMaterial({color,metalness:.12,roughness:.56}))
  const basic=(color:number,opacity=1)=>m(new T.MeshBasicMaterial({color,transparent:opacity<1,opacity}))
  function mesh<G extends T.BufferGeometry,M extends T.Material>(parent:T.Object3D,geo:G,mat:M,x=0,y=0,z=0){
    const item=new T.Mesh(geo,mat);item.position.set(x,y,z);parent.add(item);return item
  }
  const style=getComputedStyle(el)
  const css=(token:string,fallback:string)=>style.getPropertyValue(token).trim()||fallback
  const baseColor=css('--scene-bank','#274153'),accent=css('--accent','#5ce5cf'),coral=css('--fraud','#ff8c7c')
  const bankMat=standard(0x294a60);bankMat.color.set(baseColor)
  const roofMat=standard(0x2e7182);roofMat.color.set(css('--scene-roof','#2e7182'))
  const highlight=standard(0x5ce5cf);highlight.color.set(accent)
  const personMat=standard(0xa7c5cf);personMat.color.set(css('--scene-person','#a7c5cf'))
  const plate=g(new T.CylinderGeometry(.94,1,.15,6)),base=g(new T.BoxGeometry(1.28,.13,.87)),column=g(new T.BoxGeometry(.12,.68,.17)),body=g(new T.BoxGeometry(.8,.58,.62)),roof=g(new T.CylinderGeometry(.035,.79,.38,4)),sphere=g(new T.SphereGeometry(.24,18,12)),ringGeo=g(new T.TorusGeometry(.92,.022,6,48)),packetGeometry=g(new T.SphereGeometry(.075,12,8))
  const ambient=new T.AmbientLight(0xe5f0ff,1.8),light=new T.DirectionalLight(0xc2e6ff,2.5)
  light.position.set(-2,6,6);scene.add(ambient,light)
  scene.background=new T.Color(css('--scene-bg','#0d202d'))
  const grid=new T.GridHelper(30,42,css('--scene-grid-center','#38505d'),css('--scene-grid','#263d49'));grid.position.y=-.14;scene.add(grid)
  const nodes=graph(props.mode).map((node,i)=>{
    const group=new T.Group();group.position.set(node.x,0,node.z);scene.add(group)
    mesh(group,plate,bankMat,0,.08)
    const ring=mesh(group,ringGeo,basic(0x5ce5cf,.6),0,.19);ring.rotation.x=-Math.PI/2
    if(node.type==='bank'){
      mesh(group,base,roofMat,0,.25);mesh(group,body,bankMat,0,.63)
      for(const x of [-.45,-.15,.15,.45])mesh(group,column,highlight,x,.65,.36)
      mesh(group,base,roofMat,0,1.04);mesh(group,roof,roofMat,0,1.28).rotation.y=Math.PI/4
    } else if(node.type==='hub'){
      const cylinder=g(new T.CylinderGeometry(.63,.63,.22,32))
      for(let j=0;j<3;j++){mesh(group,cylinder,bankMat,0,.34+j*.3);mesh(group,ringGeo,highlight,0,.47+j*.30).rotation.x=-Math.PI/2}
    } else if(node.type==='person'){
      mesh(group,g(new T.CylinderGeometry(.24,.4,.48,18)),bankMat,0,.49);mesh(group,sphere,personMat,0,.91)
    } else {mesh(group,body,roofMat,0,.55);mesh(group,g(new T.BoxGeometry(.56,.2,.05)),personMat,0,.62,.34);mesh(group,g(new T.BoxGeometry(.36,.05,.06)),bankMat,0,.62,.38)}
    return {ring,anchor:new T.Vector3(node.x,.1,node.z+1.05),i}
  })
  const routes=links(props.mode).map(([a,b],i)=>{
   const n=graph(props.mode)[a]!,q=graph(props.mode)[b]!
   const curve=new T.CubicBezierCurve3(new T.Vector3(n.x,.46,n.z),new T.Vector3(n.x+(q.x-n.x)*.28,.88,n.z+(q.z-n.z)*.28),new T.Vector3(n.x+(q.x-n.x)*.72,.88,n.z+(q.z-n.z)*.72),new T.Vector3(q.x,.46,q.z))
   const path=mesh(scene,g(new T.TubeGeometry(curve,30,.027,6,false)),basic(0x567382,.65))
   const packetMat=basic(0x5ce5cf);packetMat.color.set(props.mode==='chain'?coral:accent)
   const packets=Array.from({length:3},()=>mesh(scene,packetGeometry,packetMat))
   return {i,curve,path,packets}
  })
  let frame=0,disposed=false,onscreen=true,lost=false,dirty=true,previous=0,clock=0
  const pose={x:0,y:0},target={x:0,y:0}
  const projection=new T.Vector3(),position=new T.Vector3()
  function request(){dirty=true;if(!frame&&!disposed&&!lost&&onscreen&&!document.hidden)frame=requestAnimationFrame(draw)}
  invalidate.current=request
  function resize(){
    const w=Math.max(el!.clientWidth,1),h=Math.max(el!.clientHeight,1),aspect=w/h
    const half=Math.max(props.mode==='chain'?2.55:4.2,(props.mode==='chain'?7.6:6.25)/aspect)
    camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();renderer.setSize(w,h,false);request()
  }
  function draw(t:number){
    frame=0;if(disposed||lost||!onscreen||document.hidden)return
    const current=latest.current,dt=previous?Math.min((t-previous)/1000,.035):.016;previous=t
    const ease=1-Math.exp(-8*dt);pose.x+=(target.x-pose.x)*ease;pose.y+=(target.y-pose.y)*ease
    camera.position.set(pose.x*.55,9.5+pose.y*.48,15);camera.lookAt(0,.1,0);camera.updateMatrixWorld()
    if(current.playing)clock+=dt
    nodes.forEach(({ring,anchor,i})=>{
      const selected=i===current.selected
      ring.material.color.set(selected?accent:css('--scene-muted','#547180'));ring.material.opacity=selected?1:.45
      projection.copy(anchor).project(camera)
      const label=labelRefs.current[i];if(label){label.style.left=(projection.x*.5+.5)*100+'%';label.style.top=(-projection.y*.5+.5)*100+'%'}
    })
    routes.forEach(({i,curve,path,packets})=>{
      const active=current.mode==='chain'?legVisible(current.view,i):current.phase>=2&&current.phase<=4
      path.material.color.set(active?accent:css('--scene-muted','#547180'));path.material.opacity=active?1:.22
      const flow=current.mode==='chain'||(current.phase===2||current.phase===4)
      packets.forEach((packet,j)=>{
        packet.visible=active&&flow&&(current.playing||current.mode==='federation')
        if(packet.visible){const time=(clock*.42+j*.33+i*.13)%1;curve.getPoint(current.mode==='federation'&&current.phase===4?1-time:time,position)
          if(current.mode==='federation'){const spread=0.14/Math.sqrt(Math.max(current.epsilon,.1));position.y+=Math.sin(time*18+j*2)*spread;position.z+=Math.cos(time*13+j*3)*spread}
          packet.position.copy(position)
        }
      })
    })
    renderer.render(scene,camera);dirty=false
    if(current.playing||Math.abs(target.x-pose.x)+Math.abs(target.y-pose.y)>.003||dirty)frame=requestAnimationFrame(draw)
  }
  const ro=new ResizeObserver(resize);ro.observe(el);resize()
  const io=new IntersectionObserver(([entry])=>{onscreen=Boolean(entry?.isIntersecting);if(onscreen){previous=0;request()}else{cancelAnimationFrame(frame);frame=0}});io.observe(el)
  const move=(e:PointerEvent)=>{if(e.pointerType!=='mouse')return;const box=el.getBoundingClientRect();target.x=(e.clientX-box.left)/box.width*2-1;target.y=(e.clientY-box.top)/box.height*2-1;request()}
  const leave=()=>{target.x=0;target.y=0;request()}
  const visibility=()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0}else{previous=0;request()}}
  const contextLost=(e:Event)=>{e.preventDefault();lost=true;latest.current.onUnavailable()}
  el.addEventListener('pointermove',move);el.addEventListener('pointerleave',leave);document.addEventListener('visibilitychange',visibility);surface.addEventListener('webglcontextlost',contextLost)
  return ()=>{disposed=true;cancelAnimationFrame(frame);ro.disconnect();io.disconnect();el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave);document.removeEventListener('visibilitychange',visibility);surface.removeEventListener('webglcontextlost',contextLost);geometries.forEach(x=>x.dispose());materials.forEach(x=>x.dispose());(grid as unknown as {geometry:T.BufferGeometry;material:T.Material}).geometry.dispose();(grid as unknown as {material:T.Material}).material.dispose();renderer.dispose()}
 },[props.mode,props.theme])
 return <div ref={host} className="sceneCanvas" data-renderer="three"><canvas ref={canvas} role="img" aria-label={props.mode==='chain'?'Five fictional payment nodes, with selected bank leg highlighted':'Five clients around a model aggregator'}/><div className="renderLabels">{graph(props.mode).map((node,i)=><button key={node.name} ref={e=>{labelRefs.current[i]=e}} onClick={()=>props.onSelect(i)} aria-label={'Inspect '+node.name} aria-pressed={props.selected===i}>{node.name}</button>)}</div></div>
}
