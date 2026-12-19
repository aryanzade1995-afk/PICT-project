/* Local typed surface of the pinned Three.js r160 ESM build. Only APIs used by Accord are declared. */
export class Vector3 {
  constructor(x?:number,y?:number,z?:number)
  x:number; y:number; z:number
  set(x:number,y:number,z:number):this
  copy(v:Vector3):this
  project(camera:OrthographicCamera):this
}
export class Color {constructor(value?:number|string);set(value:number|string):this}
export class Object3D {
  position:Vector3; rotation:{x:number;y:number;z:number}; scale:Vector3; visible:boolean
  add(...children:Object3D[]):this
}
export class Group extends Object3D {}
export class Scene extends Object3D {background:Color|null;traverse(fn:(obj:Object3D)=>void):void}
export class OrthographicCamera extends Object3D {
  constructor(l:number,r:number,t:number,b:number,n:number,f:number)
  left:number;right:number;top:number;bottom:number
  lookAt(x:number,y:number,z:number):void
  updateProjectionMatrix():void
  updateMatrixWorld():void
}
export class BufferGeometry {dispose():void;setFromPoints(points:Vector3[]):this}
export class BoxGeometry extends BufferGeometry {constructor(x?:number,y?:number,z?:number)}
export class CylinderGeometry extends BufferGeometry {constructor(top?:number,bottom?:number,height?:number,segments?:number)}
export class SphereGeometry extends BufferGeometry {constructor(radius?:number,width?:number,height?:number)}
export class TorusGeometry extends BufferGeometry {constructor(radius?:number,tube?:number,radial?:number,tubular?:number)}
export class OctahedronGeometry extends BufferGeometry {constructor(radius?:number,detail?:number)}
export class TubeGeometry extends BufferGeometry {constructor(curve:CubicBezierCurve3,segments:number,radius:number,radialSegments:number,closed:boolean)}
export class CubicBezierCurve3 {constructor(a:Vector3,b:Vector3,c:Vector3,d:Vector3);getPoint(t:number,target?:Vector3):Vector3}
export class Material {dispose():void;opacity:number;transparent:boolean;color:Color}
export class MeshStandardMaterial extends Material {constructor(options?:Record<string,unknown>);emissive:Color;emissiveIntensity:number}
export class MeshBasicMaterial extends Material {constructor(options?:Record<string,unknown>)}
export class PointsMaterial extends Material {constructor(options?:Record<string,unknown>)}
export class Mesh<G extends BufferGeometry=BufferGeometry,M extends Material=Material> extends Object3D {constructor(geometry:G,material:M);geometry:G;material:M}
export class Points extends Object3D {constructor(geometry:BufferGeometry,material:PointsMaterial);geometry:BufferGeometry;material:PointsMaterial}
export class AmbientLight extends Object3D {constructor(color:number|string,intensity?:number)}
export class DirectionalLight extends Object3D {constructor(color:number|string,intensity?:number)}
export class PointLight extends Object3D {constructor(color:number|string,intensity?:number,distance?:number,decay?:number)}
export class GridHelper extends Object3D {constructor(size:number,divisions:number,center:number|string,grid:number|string)}
export class WebGLRenderer {
  constructor(options?:{canvas?:HTMLCanvasElement;antialias?:boolean;alpha?:boolean;powerPreference?:string})
  domElement:HTMLCanvasElement;setPixelRatio(ratio:number):void;setSize(w:number,h:number,style?:boolean):void
  render(scene:Scene,camera:OrthographicCamera):void;dispose():void;forceContextLoss():void
  outputColorSpace:string;toneMapping:number;toneMappingExposure:number
}
export const SRGBColorSpace:string
export const ACESFilmicToneMapping:number
