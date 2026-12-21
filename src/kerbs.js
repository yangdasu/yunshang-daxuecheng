// The triangulation has already united all intersecting paths. Follow its
// boundary instead of sweeping two unbroken kerbs along each centreline.
import {plane,surface} from './survey.js'
const garden=new Set(['lawn','meadow','island','gravel'])
const foot=new Set(['walk','slab','hard','promenade','plaza','gate'])
export function kerbs(b){
 const {pts:p,V,T,ix,faces:f,mats}=plane
 const boundary=new Map(),normals=new Map(),tiles=new Map()
 const X=i=>p[i]*.01,Z=i=>p[i+2*V]*.01,Y=i=>p[i+V]*.01
 const surfaceName=i=>mats[ix[i]]
 for(let i=0;i<T;i++){
  const m=surfaceName(i)
  if(!foot.has(m)&&m!=='edge')continue
  for(let k=0;k<3;k++)boundary.set(f[i*3+k]*V+f[i*3+(k+1)%3],m)
 }
 function normal(v,x,z){
  const n=normals.get(v)
  if(n){n[0]+=x;n[1]+=z}
  else normals.set(v,[x,z])
 }
 for(let i=0;i<T;i++){
  const m=surfaceName(i),motor=m==='asphalt'
  if(!motor&&!garden.has(m))continue
  for(let k=0;k<3;k++){
   const a=f[i*3+(k+1)%3],d=f[i*3+k],other=boundary.get(a*V+d)
   if(!other||(motor?other!=='edge':!foot.has(other)))continue
   const dx=X(d)-X(a),dz=Z(d)-Z(a),len=Math.hypot(dx,dz)
   if(len<.045||Math.abs(Y(d)-Y(a))>.22*len+.02)continue
   // Faces wind clockwise in X,Z. Right-hand normal points into paving.
   const u=dz/len,v=-dx/len
   normal(a,u,v);normal(d,u,v)
   const key=Math.floor(X(a)/340)*100+Math.floor(Z(a)/340)
   if(!tiles.has(key))tiles.set(key,[])
   tiles.get(key).push({a,d,u,v,len,motor})
  }
 }
 boundary.clear()
 b.origin(null)
 for(const [id,edges] of tiles){
  b.zone('10 铺装收边与排水石带 · '+id)
  for(const {a,d,u,v,len,motor} of edges){
   const w=motor?.314:.233
   function inset(i){
    let [x,z]=normals.get(i)
    const dot=x*u+z*v
    if(dot<.32){x=u;z=v}
    const scale=w/Math.max(.72*Math.hypot(x,z),x*u+z*v)
    const px=X(i)+scale*x,pz=Z(i)+scale*z
    return [px,surface(px,pz)+.019,pz]
   }
   const A=inset(a),D=inset(d)
   // Do not bridge a retaining wall or fold the cap back at a tiny corner.
   if(Math.abs(A[1]-Y(a))>.103||Math.abs(D[1]-Y(d))>.103||
      (D[2]-A[2])*u-(D[0]-A[0])*v<.008)continue
   const edge=i=>[X(i),Y(i)+.022,Z(i)]
   const repeats=Math.max(1,Math.round(len/(motor?.96:.74)))/8
   b.quad(edge(a),edge(d),D,A,motor?'#ebe9e0':'#cabfae','edging',[0,1,repeats,1,repeats,0,0,0],false,[0,1,0])
  }
 }
}
