"""Build the four locally projected scenes. Run with Blender in background mode."""
import bpy,json,os,math,sys
from pathlib import Path
from mathutils import Matrix,Vector
here=Path.cwd()
src=Path(os.environ.get('GLB_IN',here/'build'/'云上贵民.glb'))
dst=Path(os.environ.get('BLEND_OUT',here/'build'/'云上贵民_四季校园.blend'))
load=lambda f:json.loads(Path(f).read_text())
rows=load(str(src)+'.json')
campus=load('spatial/campus.json')
buildings={d['id']:d for d in campus['build']}
cams=load('build/cameras.json')
seasons=['01 春 · 花开','02 夏 · 绿荫','03 秋 · 金叶','04 冬 · 白雪']
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(src))
temp=bpy.context.scene
template=[o for o in temp.objects if o.type=='MESH']
project=campus['sites']['project']
images={}
for im in list(bpy.data.images):
 if im.packed_file:
  key=im.name
  images[key]=im;im.name='校景 · '+key
def packed(key,file):
 image=bpy.data.images.load(str(file))
 assert min(image.size)>0,key
 image.name='校景 · '+key
 image.pack()
 images[key]=image
 return image
allkeys={v['texture'] for row in rows for v in row.values() if v['texture']}
for key in sorted(allkeys-images.keys()):
 file,=[f for f in (here/'tex').glob(key+'.*') if f.suffix in ('.png','.jpg','.webp')]
 packed(key,file)
sky=packed('天空',here/'build'/'sky-world.jpg')
def xyz(v):return Vector((v[0],-v[2],v[1]))
base={m.name:m for m in bpy.data.materials}
changed={k for k in rows[0] if len({str(row[k]) for row in rows})>1}
def material(k,i):
 meta=rows[i][k]
 m=base[k] if k not in changed or i==3 else base[k].copy()
 if k in changed and i!=3:m.name='春夏秋冬'[i]+' · '+k
 m['surface_id']=k;m['texture_id']=meta['texture'] or ''
 nt=m.node_tree;nt.nodes.clear()
 def node(tag,x,y,label):
  n=nt.nodes.new(tag);n.location=(x,y);n.label=label;return n
 connect=nt.links.new
 out=node('ShaderNodeOutputMaterial',470,90,'材质输出')
 shader=node('ShaderNodeBsdfPrincipled',140,90,'校园材质')
 connect(shader.outputs[0],out.inputs[0])
 glossy=k=='lake' or k.lower().endswith('glass')
 shader.inputs['Roughness'].default_value=.22 if glossy else .39 if meta['metal'] else .83
 shader.inputs['Metallic'].default_value=.46 if meta['metal'] else .18 if glossy else 0
 vertex=node('ShaderNodeVertexColor',-974,55,'构件颜色')
 vertex.layer_name='Color'
 color=vertex.outputs['Color']
 if meta['texture']:
  tex=node('ShaderNodeTexImage',-990,454,'贴图 · '+meta['texture'])
  tex.image=images[meta['texture']]
  tex.interpolation='Linear';tex.extension='REPEAT'
  combine=node('ShaderNodeMixRGB',-614,212,'贴图与构件颜色')
  combine.blend_type='MULTIPLY';combine.inputs[0].default_value=1
  connect(color,combine.inputs[1]);connect(tex.outputs['Color'],combine.inputs[2]);color=combine.outputs[0]
  if meta['cut'] or meta['opacity']<1:
   alpha=node('ShaderNodeMath',-526,-133,'透明剪裁')
   alpha.operation='GREATER_THAN' if meta['cut'] else 'MULTIPLY'
   alpha.inputs[1].default_value=meta['cut'] or meta['opacity']
   connect(tex.outputs['Alpha'],alpha.inputs[0]);connect(alpha.outputs[0],shader.inputs['Alpha'])
  if k in ('asphalt','walk','snowplaza','stone','goldenTile','promenade','sandstone','limestone','tilewall','wood','tiled','bricks','roof','terra','meadow','lake','turf'):
   bump=node('ShaderNodeBump',-280,-237,'表面细节')
   bump.inputs['Strength'].default_value=.29 if k=='lake' else .14
   bump.inputs['Distance'].default_value=.026 if k=='lake' else .012
   connect(tex.outputs['Color'],bump.inputs['Height']);connect(bump.outputs[0],shader.inputs['Normal'])
 tint=node('ShaderNodeMixRGB',-294,162,'四季色调')
 tint.blend_type='MULTIPLY';tint.inputs[0].default_value=1
 connect(color,tint.inputs[1]);tint.inputs[2].default_value=meta['linear']
 connect(tint.outputs[0],shader.inputs['Base Color'])
 if max(meta['light'])>0:
  shader.inputs['Emission Color'].default_value=[*meta['light'],1]
  shader.inputs['Emission Strength'].default_value=.96
 if k=='lake':
  shader.inputs['Coat Weight'].default_value=.7
  shader.inputs['Coat Roughness'].default_value=.13
 if k=='light':
  shader.inputs['Emission Strength'].default_value=2.2
 m.use_backface_culling=False
 return m
shared={k:material(k,3) for k in base if k not in changed}
variants=[{k:shared[k] if k in shared else material(k,i) for k in base if rows[i][k]['visible']}for i in range(4)]
zones={}
for ob in template:
 name=ob.get('zone',ob.parent.name)
 zones.setdefault(name,[]).append(ob)
assert len(zones)==load('build/glb-metrics.json')[0]['groups']
# Restore practical edit origins. Coordinates remain in the common metre frame.
origin={}
for zone,items in zones.items():
 pts=[Vector(c)for ob in items for c in ob.bound_box]
 center=Vector((min(p[k] for p in pts)+max(p[k] for p in pts)for k in range(3)))*.5
 center.z=min(p.z for p in pts)
 origin[zone]=center
 for ob in items:
  assert ob.matrix_world==Matrix.Identity(4)
  ob.data.transform(Matrix.Translation(-center))
  ob.data.update()
def layer(scene,parent,name,tint):
 c=bpy.data.collections.new(name);parent.children.link(c)
 c.color_tag='COLOR_'+str(tint).zfill(2)
 return c
def heading(name):
 idx=int(name[:2])
 if idx in (1,2,3,7):return ('01 贵山校区',4)
 if idx in (4,5,6,8,12,13):return ('02 百川校区',5)
 if idx==9:return ('03 地形与铺装',3)
 if idx in (10,11):return ('04 道路与桥隧',2)
 if idx in (14,15):return ('05 林木与设施',4)
 return ('06 外围街区',8)
def sceneWorld(scene,i,title):
 scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
 scene.unit_settings.length_unit='METERS'
 scene.render.engine='CYCLES'
 scene.cycles.samples=24;scene.cycles.use_denoising=True
 scene.cycles.transparent_max_bounces=24;scene.cycles.max_bounces=4
 scene.render.resolution_x=1920;scene.render.resolution_y=1080;scene.render.resolution_percentage=100
 scene.view_settings.view_transform='Standard'
 scene.view_settings.exposure=.12
 scene['项目']='云上贵民 · 贵州民族大学'
 scene['季节']='春夏秋冬'[i]
 scene['坐标投影']=project['proj']
 scene['高程参考']=str(project['datum'])+' m，地形经拟合。'
 scene['比例']='1 Blender 单位等于 1 米。+X 东，+Y 北，+Z 上。'
 scene['资料说明']='校园模型依据卫星影像、示意图和照片制作。楼高、路宽、细部及地形含估算，不能用作测绘成果。'
 scene['编辑提示']='四季共享网格，材质按季节设置。要单独编辑一季的形状，请先复制相应网格。'
 world=scene.world=bpy.data.worlds.new(title+' · 天空')
 world.use_nodes=True
 nt=world.node_tree
 skytex=nt.nodes.new('ShaderNodeTexEnvironment');skytex.image=sky;skytex.location=(-822,185)
 mix=nt.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
 mix.inputs[2].default_value=[(.98,.984,1,1),(.81,.963,1,1),(1,.911,.76,1),(.83,.901,1,1)][i]
 mix.location=(-504,120)
 nt.links.new(skytex.outputs[0],mix.inputs[1])
 bg=nt.nodes.get('Background')
 nt.links.new(mix.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.868
def setupCameras(scene,loc,i,key):
 for j,(name,eye,look,lens) in enumerate(cams):
  title=key+str(j+1).zfill(2)+'  '+name
  ob=bpy.data.objects.new(title,bpy.data.cameras.new(title))
  loc.objects.link(ob);ob.location=xyz(eye)
  ob.rotation_euler=(xyz(look)-ob.location).to_track_quat('-Z','Y').to_euler()
  ob.data.lens=lens;ob.data.clip_start=.095;ob.data.clip_end=8400;ob.data.display_size=1.2
  if j==0:scene.camera=ob
 sun=bpy.data.objects.new(key+'朝阳',bpy.data.lights.new(key+'日光','SUN'))
 sun.data.energy=[2.05,2.24,2.05,1.8][i]
 sun.data.color=[(1,.907,.817),(1,.951,.926),(1,.79,.58),(1,.93,.85)][i];sun.data.angle=.079
 sun.rotation_euler=Vector((.704,.305,-[.8,1.18,.68,.59][i])).to_track_quat('-Z','Y').to_euler()
 sun.location=(-256,-271,445)
 loc.objects.link(sun)
scenes=[]
for i,title in enumerate(seasons):
 scene=bpy.data.scenes.new(title);scene.use_fake_user=True;scenes.append(scene)
 sceneWorld(scene,i,title)
 key='春夏秋冬'[i]+' · '
 layers={};groups={};total=0
 for zone,items in sorted(zones.items()):
  h,c=heading(zone)
  if h not in layers:layers[h]=layer(scene,scene.collection,key+h,c)
  main=zone.split('｜')[0]
  if main.startswith(('15 ','09 地表','16 ')):
   main={'15':'15 林地','09':'09 地形网格','16':'16 外围建筑'}[zone[:2]]
  if main not in groups:groups[main]=layer(scene,layers[h],key+main,c)
  bin=groups[main]
  if zone!=main:bin=layer(scene,bin,key+zone,c)
  obset=[ob for ob in items if ob['surface'] in variants[i]]
  if not obset:continue
  parent=bpy.data.objects.new(key+zone,None);bin.objects.link(parent)
  parent.location=origin[zone];parent.empty_display_type='PLAIN_AXES';parent.empty_display_size=.82
  index={'02':'GS','04':'BM','06':'BD'}.get(zone[:2],zone.split()[1] if zone.startswith(('07 ','08 '))else None)
  parent['图层']=zone
  if zone.startswith('05 近悦湖｜') and any(k in zone for k in ['近悦廊','木平台','临水台阶']):
   parent['依据等级']='C'
   parent['依据']='根据校区导览图、影像和原址冬景照片推建。开间、屋架、台阶级数、花池、护栏与构件尺寸均为估算。'
  if index in ('B06','B07','B08','B09') or '东侧教学楼庭院' in zone:
   parent['复原说明']='参考校方导览资料、卫星图与原址实拍。幕墙、檐口、外机、台阶和绿化细节为推定。北侧屋面浅色构件的用途未核实。'
  if index in ('B04','B05') or '内庭绿化' in zone:
   parent['复原说明']='两楼的门廊参考原址教学楼照片。台阶、栏杆、内庭种植与连廊窗格为推定，未确认内庭通行入口。'
  if index in buildings:
   b=buildings[index]
   for k,v in [('模型图号',index),('楼名',b['name']),('参考层数',b['n']),('参考主体高 m',b['h']),('依据等级',b['q']),('依据',b['m'] or '按影像重建立面及高度')]:parent[k]=v
  for ob in obset:
   k=ob['surface'];clone=ob.copy()
   clone.name=key+zone+' · '+k
   clone.parent=parent;clone.matrix_parent_inverse=Matrix.Identity(4);clone.matrix_basis=Matrix.Identity(4)
   bin.objects.link(clone)
   clone['分类']=k;clone['原分区']=zone
   slot=clone.material_slots[0];slot.link='OBJECT';slot.material=variants[i][k]
   total+=1
 setupCameras(scene,layer(scene,scene.collection,key+'07 镜头与光线',1),i,key)
 scene.view_layers[0].objects.active=None
 print('SCENE',title,total,len(groups),'groups')
for ob in list(temp.objects):bpy.data.objects.remove(ob,do_unlink=True)
bpy.context.window.scene=scenes[0]
bpy.data.scenes.remove(temp)
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type!='VIEW_3D':continue
  view=area.spaces.active;view.clip_start=.12;view.clip_end=16000
  rv=view.region_3d;rv.view_perspective='PERSP'
  rv.view_location=(489,167,-8)
  rv.view_rotation=Vector((-.225,.68,-.962)).to_track_quat('-Z','Y')
  rv.view_distance=2620
  view.overlay.show_floor=False;view.overlay.show_axis_x=False;view.overlay.show_axis_y=False;view.overlay.show_extras=False
  view.shading.type='SOLID';view.shading.color_type='VERTEX';view.shading.light='STUDIO'
  view.shading.show_shadows=True;view.shading.show_cavity=True;view.shading.cavity_type='WORLD'
  view.shading.studio_light='paint.sl'
text=bpy.data.texts.new('云上贵民｜打开后读我')
text.write("""云上贵民 · 贵州民族大学
从右上角的场景菜单切换春、夏、秋、冬。按数字小键盘 0 看风雨桥，F12 渲染。
为保证大场景打开流畅，初始采用实体视图。按 Z 选择材质预览以显示纹理、树冠和玻璃。
每季的“07 镜头与光线”含二十八支相机。第 12 至 14 号镜头分别看近悦廊、木平台和临水台阶。第 15 至 18 号分别看弘道楼门廊、弘语楼正门和两楼内庭。第 19 至 24 号为东侧教学楼门廊、百川东路街角、庭院和步道。第 25 至 28 号分别从校外看贵山三号门、二号门和百川北门、东门。校门细部据影像推定，校名及门号牌为漫游导视设计。选中相机，按 Ctrl + 数字小键盘 0 切换。
校区分组中的空物体是各部分的移动中心。四季实例共享网格，形状编辑会联动。
当地投影的原点经纬度为 106.61827454735°E、26.37760390524°N。
场景坐标以米为单位，X 向东，Y 向北，Z 向上。参考高程为 1180 米。
建筑与路面据卫星影像、学校示意图及实拍推建。尺寸、沿街立面、建筑用途和校园平台有估算。
B 有照片或示意图辅助，C 主要依靠影像，D 为变化或边界存疑区域。均未经过现场测绘。
交互、学生、创作版阅览室、反射和天气效果随配套网页运行。
""")
bpy.context.preferences.filepaths.save_version=0
assert all(img.packed_file for img in images.values())
for img in images.values():
 img.filepath_raw='//textures/'+img.name+{'JPEG':'.jpg','WEBP':'.webp'}.get(img.file_format,'.png')
 for pf in img.packed_files:pf.filepath=img.filepath
dst.parent.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.save_as_mainfile(filepath=str(dst),compress=True)
print('SAVED',str(dst),dst.stat().st_size)
