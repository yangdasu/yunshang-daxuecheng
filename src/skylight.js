import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
import exposure from '../spatial/skylight.json'
// The same diffuse daylight factors feed the WebGL and static meshes.
// Hash the quantised positions as well as the size so a changed wing cannot
// inherit a different wall's lighting. Missing entries fall back to full sky.
export function keyFor(mesh){
 let h=17
 const p=mesh.geometry.attributes.position.array
 for(let k=0;k<p.length;k++)h=Math.imul(h^Math.round(p[k]*100),16777619)
 return mesh.name+'#'+p.length+'#'+(h>>>0)
}
export function skylight(city){
 const bytes=unzlibSync(Uint8Array.from(atob(exposure.data),c=>c.charCodeAt(0)))
 city.exposed=new Set()
 for(const group of city.scene.children){
  if(!exposure.groups.includes(group.name))continue
  for(const m of group.children){
   const start=exposure.index[keyFor(m)]
   if(start==null)continue
   city.exposed.add(m)
   const rgb=m.geometry.attributes.color.array
   for(let k=0,j=start;k<rgb.length;k+=3,j++){
    const f=1-bytes[j]/255
    rgb[k]*=f;rgb[k+1]*=f;rgb[k+2]*=f
   }
  }
 }
 return city
}
