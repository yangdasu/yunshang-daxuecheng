import * as T from 'three'
import {campusData,woodSite} from './survey.js'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'

// The original mesh remains below the surface and is the low-power fallback.
// Reproject the shore and the actual bridge, then ripple the reflection by world position.
export function lake(scene,rig){
 const shapes=campusData.sites.water.filter((_,i)=>campusData.sites.waterHeights[i]===-27.85).map(([outline])=>
  new T.Shape(outline.map(([x,z])=>new T.Vector2(x-woodSite.x,woodSite.z-z))))
 const view=new T.ShapeGeometry(shapes)
 const water=new Reflector(view,{
  textureWidth:896,textureHeight:640,multisample:0,clipBias:.0002,
  shader:{
   name:'Baichuan water',
   uniforms:{color:{value:new T.Color()},textureMatrix:{value:null},tDiffuse:{value:null},time:{value:0},wind:{value:0},fog:{value:new T.Color()},fogK:{value:.0044}},
   vertexShader:`
    varying vec4 tex;
    varying vec3 pos;
    uniform mat4 textureMatrix;
    void main() {
     vec4 v=vec4(position,1.);
     pos=(modelMatrix*v).xyz;
     tex=textureMatrix*v;
     gl_Position=projectionMatrix*modelViewMatrix*v;
    }`,
   fragmentShader:`
    varying vec4 tex;
    varying vec3 pos;
    uniform sampler2D tDiffuse;
    uniform float time;
    uniform vec3 color;
    uniform vec3 fog;
    uniform float wind,fogK;
    void main(){
      vec2 q=pos.xz;
      float dist=length(cameraPosition-pos);
      float v=abs((cameraPosition.y-pos.y)/max(dist,.01));
      float a=sin(dot(q,vec2(6.21,3.7))+.76*time+sin(3.7*q.y+time));
      float b=sin(dot(q,vec2(-3.2,12.21))-.75*time+cos(7.2*q.x));
      float c=sin(dot(q,vec2(12.3,9.8))+1.25*time+sin(1.83*q.x-.9*q.y));
      float r=.55*a+.32*b+.13*c;
      vec2 perturb=vec2(c+b*.7,r*2.);
      vec2 coord=tex.xy/tex.w;
      coord+=perturb*mix(.0033,.0009,smoothstep(.08,.83,v))*wind;
      vec3 surface=texture2D(tDiffuse,clamp(coord,vec2(.002),vec2(.998))).rgb;
      float fresnel=.16+.61*pow(1.-clamp(v,0.,1.),2.72);
      float caustic=.9+.064*r+.04*sin(.5*q.x+.31*time+sin(.62*q.y));
      vec3 col=mix(color*caustic,surface*vec3(.86,.94,.95),fresnel);
      col+=smoothstep(.83,1.,r)*.06*surface;
      gl_FragColor=vec4(mix(col,fog,1.-exp(-dist*dist*fogK*fogK)),1.);
      #include <colorspace_fragment>
    }`
  }
 })
 // Unsigned byte color buffers work even when float color render targets are unavailable.
 water.getRenderTarget().texture.type=T.UnsignedByteType
 water.rotation.x=-Math.PI/2;water.position.set(woodSite.x,-27.824,woodSite.z);water.name='近悦湖 · 实时倒影'
 water.visible=false
 scene.add(water)
 const u=water.material.uniforms
 return function refresh(t,s){
  const eye=rig.cam.position
  water.visible=(s.quality>0||s.camera)&&s.kind!=='overview'&&s.kind!=='room'&&
   Math.hypot(eye.x-1361,eye.z+107,(eye.y+27.85)*.89)<189&&eye.y>-27.7
  if(!water.visible)return
  u.time.value=t
  u.wind.value=s.sky===3?1.66:.84
  u.color.value.setHex([0x44817c,0x2e7a76,0x547b71,0x477e89][s.season])
    .lerp(new T.Color(0x25374a),rig.darkness*.92)
  u.fog.value.copy(rig.scene.fog.color)
  u.fogK.value=rig.scene.fog.density
 }
}
