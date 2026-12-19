import { useEffect, useRef, useState } from 'react'
import * as T from './vendor/three.module.min.js'
import { chainNodes, federationNodes, edges, visibleEdges, visibleNodes, type SceneMode, type Observer } from './sceneModel'

type Props={mode:SceneMode;observer:Observer;active:number;progress:number;playing:boolean;onSelect:(i:number)=>void;online?:boolean[];stage?:number;failed?:boolean}
type NodeMesh={group:T.Group;ring:T.Mesh<T.TorusGeometry,T.MeshBasicMaterial>;light:T.Mesh<T.OctahedronGeometry,T.MeshStandardMaterial>;anchor:T.Vector3}
function material(color:number,metalness=.35,roughness=.4,emissive=0){
 return new T.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:.28})
}
function object<G extends T.BufferGeometry,M extends T.Material>(parent:T.Object3D,geo:G,mat:M,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m
}
function nodeMesh(scene:T.Scene,p:T.Vector3,color:number,kind:'bank'|'person'|'exit'|'hub'):NodeMesh{
 const group=new T.Group();scene.add(group);group.position.copy(p)
 const base=material(0x122d41,.55,.38)
 const side=material(0x234d68,.4,.32)
 const accent=material(color,.25,.26,color)
 object(group,new T.CylinderGeometry(1.08,1.14,.18,6),base,0,.09)
 object(group,new T.CylinderGeometry(.99,1.08,.1,6),side,0,.23)
 const ring=object(group,new T.TorusGeometry(1.04,.026,8,48),new T.MeshBasicMaterial({color,transparent:true,opacity:.8}),0,.30)
 ring.rotation.x=-Math.PI/2
 if(kind==='bank'){
   object(group,new T.BoxGeometry(1.26,.15,.85),side,0,.38)
   object(group,new T.BoxGeometry(.76,.85,.47),material(0x173c53),0,.83)
   for(const x of [-.48,-.16,.16,.48]){
     object(group,new T.BoxGeometry(.12,.73,.15),accent,x,.86,.36)
   }
   object(group,new T.BoxGeometry(1.34,.13,.86),side,0,1.29)
   object(group,new T.CylinderGeometry(.05,.77,.45,4),material(0x295b74),0,1.56).rotation.y=Math.PI/4
 }else if(kind==='hub'){
   for(let i=0;i<3;i++){
     object(group,new T.CylinderGeometry(.62,.62,.27,32),side,0,.48+i*.32)
     object(group,new T.TorusGeometry(.60,.025,8,36),new T.MeshBasicMaterial({color}),0,.62+i*.32).rotation.x=-Math.PI/2
   }
 }else{
   object(group,new T.CylinderGeometry(.62,.67,.16,16),side,0,.39)
   if(kind==='person'){
     object(group,new T.SphereGeometry(.27,24,12),accent,0,1.24)
     object(group,new T.CylinderGeometry(.29,.43,.43,20),side,0,.79)
   }else{
     object(group,new T.BoxGeometry(.89,.77,.68),side,0,.85)
     object(group,new T.BoxGeometry(.71,.56,.08),accent,0,.85,.38)
     object(group,new T.BoxGeometry(.35,.055,.09),base,0,.86,.44)
   }
 }
 const light=object(group,new T.OctahedronGeometry(.10),accent,0,kind==='bank'?1.92:1.68)
 return {group,ring,light,anchor:new T.Vector3(p.x,.12,p.z+1.13)}
}

function SceneCanvasInner(props:Props){
 const host=useRef<HTMLDivElement>(null)
 const canvas=useRef<HTMLCanvasElement>(null)
 const tags=useRef<(HTMLButtonElement|null)[]>([])
 const current=useRef(props);current.current=props
 const [webgl,setWebgl]=useState<'loading'|'ready'|'fallback'>('loading')
 const labels=props.mode==='chain'?chainNodes:federationNodes
 const shown=visibleNodes(props.mode,props.observer)
 useEffect(()=>{
   const el=host.current!,surface=canvas.current!
   const scene=new T.Scene()
   scene.background=new T.Color(0x081520)
   let renderer:T.WebGLRenderer
   try{
     renderer=new T.WebGLRenderer({canvas:surface,antialias:true,powerPreference:'low-power'})
     renderer.setPixelRatio(Math.min(devicePixelRatio,1.55))
     renderer.outputColorSpace=T.SRGBColorSpace
     renderer.toneMapping=T.ACESFilmicToneMapping
     renderer.toneMappingExposure=1.4
   }catch{setWebgl('fallback');return}
   const camera=new T.OrthographicCamera(-8,8,5,-5,.1,90)
   camera.position.set(0,10,15);camera.lookAt(0,.25,0)
   scene.add(new T.AmbientLight(0xafc8f2,2.15))
   const key=new T.DirectionalLight(0x8ecaff,3);key.position.set(-3,7,6);scene.add(key)
   const rim=new T.DirectionalLight(0x45ffce,2.1);rim.position.set(5,4,-5);scene.add(rim)
   const pointerLight=new T.PointLight(0x4bf7d0,7,12,1.8);pointerLight.position.set(0,4,6);scene.add(pointerLight)
   const floor=object(scene,new T.BoxGeometry(45,.07,35),material(0x0a1c2b,.12,.85),0,-.18)
   floor.position.y=-.16
   const grid=new T.GridHelper(36,60,0x355164,0x18354a);grid.position.y=-.10;scene.add(grid)
   const points:T.Vector3[]=[]
   for(let x=-14;x<=14;x+=.75)for(let z=-10;z<=10;z+=.75)points.push(new T.Vector3(x,-.075,z))
   scene.add(new T.Points(new T.BufferGeometry().setFromPoints(points),new T.PointsMaterial({color:0x44798b,size:.025,transparent:true,opacity:.55})))
   const coords=props.mode==='chain'
     ?[-5.6,-2.8,0,2.8,5.6].map((x,i)=>new T.Vector3(x,0,i%2===0?-.42:.38))
     :[new T.Vector3(-4.5,0,1.45),new T.Vector3(0,0,2),new T.Vector3(4.5,0,1.45),new T.Vector3(0,0,-2.8)]
   const nodes=coords.map((point,i)=>nodeMesh(scene,point,labels[i].color,props.mode==='chain'?(i===0?'person':i===4?'exit':'bank'):(i===3?'hub':'bank')))
   const routes=edges(props.mode).map(([a,b])=>{
      const p=coords[a],q=coords[b]
      const curve=new T.CubicBezierCurve3(new T.Vector3(p.x,.65,p.z),new T.Vector3(p.x+(q.x-p.x)*.3,1.05,p.z+(q.z-p.z)*.18),new T.Vector3(p.x+(q.x-p.x)*.7,1.05,p.z+(q.z-p.z)*.82),new T.Vector3(q.x,.65,q.z))
      const path=object(scene,new T.TubeGeometry(curve,38,.028,6,false),new T.MeshBasicMaterial({color:0x1c5263,transparent:true,opacity:.8}))
      const glow=object(scene,new T.TubeGeometry(curve,38,.073,6,false),new T.MeshBasicMaterial({color:0x27d9bf,transparent:true,opacity:.08}))
      const packet=object(scene,new T.SphereGeometry(.13,18,10),new T.MeshBasicMaterial({color:0xadffeb}))
      const halo=object(scene,new T.SphereGeometry(.21,16,8),new T.MeshBasicMaterial({color:0x42e7d1,transparent:true,opacity:.21}))
      return {path,glow,packet,halo,curve,a}
   })
   let width=1,height=1,raf=0,intersecting=true,disposed=false,contextLost=false
   const reduced=matchMedia('(prefers-reduced-motion: reduce)')
   const target={x:0,y:0},pose={x:0,y:0}
   const resize=()=>{
     width=Math.max(1,el.clientWidth);height=Math.max(1,el.clientHeight)
     const aspect=width/height, halfWidth=props.mode==='chain'?7.5:6.45
     const halfHeight=Math.max(props.mode==='chain'?3.0:4.15,halfWidth/aspect)
     camera.left=-halfHeight*aspect;camera.right=halfHeight*aspect;camera.top=halfHeight;camera.bottom=-halfHeight
     camera.updateProjectionMatrix();renderer.setSize(width,height,false)
   }
   const ro=new ResizeObserver(resize);ro.observe(el);resize()
   const io=new IntersectionObserver(entries=>{intersecting=entries[0].isIntersecting});io.observe(el)
   function move(e:PointerEvent){
     if(reduced.matches||e.pointerType!=='mouse')return
     const box=el.getBoundingClientRect()
     target.x=(e.clientX-box.left)/box.width*2-1;target.y=(e.clientY-box.top)/box.height*2-1
   }
   function leave(){target.x=0;target.y=0}
   function lost(e:Event){e.preventDefault();contextLost=true;setWebgl('fallback')}
   el.addEventListener('pointermove',move);el.addEventListener('pointerleave',leave);surface.addEventListener('webglcontextlost',lost)
   const pos=new T.Vector3(), projection=new T.Vector3()
   const draw=(time:number)=>{
     if(disposed||contextLost)return
     raf=requestAnimationFrame(draw)
     if(!intersecting||document.hidden)return
     const s=current.current, visible=visibleEdges(s.mode,s.observer), available=visibleNodes(s.mode,s.observer)
     const animate=!reduced.matches
     pose.x+=(target.x-pose.x)*.07;pose.y+=(target.y-pose.y)*.07
     camera.position.set(animate?pose.x*.48:0,10+(animate?pose.y*.5:0),15);camera.lookAt(0,.25,0);camera.updateMatrixWorld()
     pointerLight.position.set(pose.x*6,3,pose.y*3+2)
     nodes.forEach((node,i)=>{
       const selected=s.active===i,online=s.mode==='chain'||i===3||s.online?.[i]!==false
       node.group.visible=available[i]
       node.ring.material.color.set(!online?0xa06462:selected?0xa9ffed:labels[i].color)
       node.ring.material.opacity=selected?.98:.53
       node.ring.scale.set(selected?1.12:1,selected?1.12:1,1)
       node.light.position.y=(s.mode==='chain'&&(i===0||i===4)?1.68:1.92)+(animate&&selected?Math.sin(time*.003)*.10:0)
       node.light.visible=online
       const tag=tags.current[i]
       if(tag){projection.copy(node.anchor).project(camera);tag.style.left=(projection.x*.5+.5)*100+'%';tag.style.top=(-projection.y*.5+.5)*100+'%'}
     })
     routes.forEach((r,i)=>{
       const availableRoute=visible[i]&&(s.mode==='chain'||s.online?.[i]!==false)
       const enabled=availableRoute&&(s.mode==='chain'?i<s.progress||i===Math.min(3,s.progress):!s.failed)
       const active=s.mode==='chain'?i===Math.min(3,s.progress):[2,3,4].includes(s.stage??0)
       const shown=enabled&&active
       r.path.visible=availableRoute
       r.path.material.color.set(enabled?(active?0x6fe6cc:0x2e7985):0x285162)
       r.glow.visible=shown
       r.packet.visible=shown
       r.halo.visible=shown
       const t=animate&&s.playing?((time*.00072+i*.21)%1):.54
       if(shown){r.curve.getPoint(s.mode==='federation'&&s.stage===4?1-t:t,pos);r.packet.position.copy(pos);r.halo.position.copy(pos)}
     })
     renderer.render(scene,camera)
   }
   setWebgl('ready');raf=requestAnimationFrame(draw)
   return ()=>{
     disposed=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect()
     el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave);surface.removeEventListener('webglcontextlost',lost)
     const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>()
     scene.traverse(o=>{const mesh=o as T.Mesh;if(mesh.geometry)geometries.add(mesh.geometry);if(mesh.material){if(Array.isArray(mesh.material))mesh.material.forEach(m=>materials.add(m));else materials.add(mesh.material)}})
     geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer.dispose()
   }
 },[props.mode])
 return <div className={'sceneViewport '+(webgl==='fallback'?'noWebgl':'')} ref={host} data-renderer={webgl}>
   <canvas ref={canvas} aria-hidden="true"/>
   {webgl==='fallback'&&<div className="fallbackScene"><p>3D unavailable · interactive map</p><div>{labels.map((node,i)=>shown[i]&&<button key={node.name} aria-pressed={props.active===i} onClick={()=>props.onSelect(i)}>{node.name}</button>)}</div></div>}
   <div className="sceneLabels">{labels.map((node,i)=><button hidden={!shown[i]||webgl!=='ready'} key={node.name} ref={el=>{tags.current[i]=el}} className={'sceneLabel '+(props.active===i?'chosen':'')} aria-pressed={props.active===i} aria-label={'Inspect '+node.name} onClick={()=>props.onSelect(i)}><b>{node.name}</b><span>{node.sub}</span></button>)}</div>
 </div>
}
export function SceneCanvas(props:Props){return <SceneCanvasInner key={props.mode} {...props}/>}
