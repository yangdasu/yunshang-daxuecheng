"""Check packed files, scale, orientation, per-mesh counts, seasons and cameras."""
from pathlib import Path
import bpy,json,os,math,numpy as np
from mathutils import Vector
load=lambda f:json.loads(Path(f).read_text())
file=Path(os.environ.get('BLEND_OUT',Path.cwd()/'build'/'云上贵民_四季校园.blend'))
bpy.ops.wm.open_mainfile(filepath=str(file))
assert len(bpy.data.scenes)==4
assert bpy.context.scene['季节']=='春'
assert not bpy.data.libraries
assert all(im.packed_file for im in bpy.data.images if im.type=='IMAGE')
stats=[]
ref=load('build/glb-metrics.json')
manifest=load(os.environ.get('GLB_IN','build/云上贵民.glb')+'.json')
cameras=load('build/cameras.json')
campus=load('spatial/campus.json')
# Read source extents from the original binary file's JSON table.
def binary(path):
 with open(path,'rb')as glb:
  assert glb.read(4)==b'glTF'
  glb.seek(12);n=int.from_bytes(glb.read(4),'little');glb.read(4)
  return json.loads(glb.read(n))
src=binary(os.environ.get('GLB_IN','build/云上贵民.glb'))
gltf={}
for nd in src['nodes']:
 if 'mesh' not in nd:continue
 p=src['meshes'][nd['mesh']]['primitives'][0]
 refa=src['accessors'][p['attributes']['POSITION']]
 a,b=refa['min'],refa['max']
 gltf[nd['extras']['zone'],nd['extras']['surface']]=([a[0],-b[2],a[1]],[b[0],-a[2],b[1]],src['accessors'][p['indices']]['count']//3)
assert len(gltf)==ref[0]['meshes']
for i,scene in enumerate(bpy.data.scenes):
 bpy.context.window.scene=scene
 bpy.context.view_layer.update()
 s=scene['季节']
 assert s=='春夏秋冬'[i]
 assert scene.unit_settings.scale_length==1 and scene.unit_settings.system=='METRIC'
 assert scene.camera and len([o for o in scene.objects if o.type=='CAMERA'])==len(cameras)
 assert len([o for o in scene.objects if o.type=='LIGHT'])==1
 objs=[o for o in scene.objects if o.type=='MESH']
 refrow=ref[0 if i==3 else 1]
 assert len(objs)==refrow['meshes']
 mats={o['分类']:o.active_material for o in objs}
 assert ('snow' in mats)==('tilesSnow' in mats)==(i==3)
 assert mats['blossom']['texture_id']==['bloom','newleaf','maple','leaf'][i]
 for key,m in mats.items():
  v=manifest[i][key]
  assert v['visible'] and m and m.node_tree and m['texture_id']==(v['texture'] or ''),key
  if v['texture']:
   assert next(n.image.name for n in m.node_tree.nodes if n.type=='TEX_IMAGE')=='校景 · '+v['texture']
  if v['cut']>0:assert any(n.type=='MATH' and n.operation=='GREATER_THAN' for n in m.node_tree.nodes),key
 imgs={n.image for m in mats.values() for n in m.node_tree.nodes if n.type=='TEX_IMAGE'}
 imgs.update(n.image for n in scene.world.node_tree.nodes if n.type=='TEX_ENVIRONMENT')
 for img in imgs:assert img and img.packed_file and min(img.size)>0,img.name
 maxerr=0
 for o in objs:
  assert o.data and len(o.data.polygons)>0 and o.data.color_attributes.get('Color')
  source=gltf[o['原分区'],o['分类']]
  assert len(o.data.polygons)==source[2],(o.name,len(o.data.polygons),source[2])
  pts=np.asarray([o.matrix_world @ Vector(c) for c in o.bound_box])
  err=np.max(np.abs(np.array([pts.min(0),pts.max(0)])-np.asarray(source[:2])))
  maxerr=max(err,maxerr)
  assert err<.002,(o.name,err)
 codes={o['模型图号']for o in scene.objects if '模型图号' in o}
 assert codes=={q['id'] for q in campus['build']},codes
 faces=sum(len(o.data.polygons) for o in objs)
 assert faces==refrow['faces']
 stat={'season':s,'meshes':len(objs),'faces':faces,'images':len(imgs),'materials':len(mats),'collections':len(scene.collection.children),'labels':len(codes),'cameras':len(cameras),'trees':mats['blossom']['texture_id'],'roundtrip_bbox_m':float(maxerr)}
 stats.append(stat)
 print('STATS',stat)
result={'scenes':stats,'images':len([m for m in bpy.data.images if m.packed_file]),'net_meshes':len(bpy.data.meshes)}
Path('build/blend-verified.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print('BLEND_VERIFIED',json.dumps(result,ensure_ascii=False))
if os.environ.get('PREVIEW'):
 for i,scene in enumerate(bpy.data.scenes):
  bpy.context.window.scene=scene
  scene.render.engine='CYCLES'
  scene.cycles.device='CPU';scene.cycles.samples=int(os.environ.get('SPP','3'))
  scene.cycles.max_bounces=2;scene.cycles.use_denoising=True;scene.cycles.transparent_max_bounces=12
  scene.render.resolution_x=int(os.environ.get('RES','832'));scene.render.resolution_y=scene.render.resolution_x*9//16
  scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=94
  for cid in os.environ.get('CAMS','1').split(','):
   key='春夏秋冬'[i]+' · '+cid.zfill(2)+' '
   cam=next(o for o in scene.objects if o.type=='CAMERA' and o.name.startswith(key))
   scene.camera=cam
   scene.render.filepath=str(Path.cwd()/'build'/('check-blend-'+str(i)+'-'+cid+'.jpg'))
   bpy.ops.render.render(write_still=True,scene=scene.name)
