import {sites,poses} from './sites.js'
import {icon,itemIcons} from './icons.js'

export const details=[
 {kind:'风景',tags:'桥头 红桥 校名石 贵山 拍照 思雅路',snip:'穿过三组重檐，看看桥下的思雅路。',text:'从西边的球场一路向东南走，风雨桥横跨思雅路。走到中间，从红柱间望下去，可以看到林带分开的两幅车道。'},
 {kind:'场馆',tags:'思雅图书馆 借阅 自习 阅览室 柱廊 思雅馆',snip:'沿贵山的广场中轴，走到织纹屏风下。',text:'两侧是深色的坡屋顶，中央是绛红色的织纹屏风。站在西面柱廊前回望，能看见层层铺开的广场。走近正门可以进入创作版阅览室。'},
 {kind:'运动',tags:'体育场 操场 跑道 田径 运动 足球',snip:'沿着红色跑道，绕到弧形看台的对面。',text:'看台在西边，绿色和黄色座椅朝向草坪。沿着直道向南，抬头能看到另一排宿舍。'},
 {kind:'场馆',tags:'展馆 历史 博物馆 合照 玻璃 校史 百川',snip:'沿百川教学区东侧走，去看金色墙面的展馆。',text:'红色门廊与两侧蓝色玻璃把金色石墙分成几段。校史馆和博物馆同在校方北区图的 12 号位置。'},
 {kind:'风景',tags:'近悦湖 湖边 湖面 木桥 银杏 南岸',snip:'到湖边木桥中段，回望坡上的图书馆。',text:'木桥斜跨湖的西北角。沿水边走，能看见弧形铺地和东边的一汪小水面，南岸后面是几排红瓦宿舍。'},
 {kind:'场馆',tags:'我爱民大 我♥民大 毕业照 栋青馆 栋青图书馆 台阶',snip:'站到中轴广场上，拍一张毕业照。',text:'从北侧广场望向图书馆，红台阶上写着“我 ♥ 民大”。沿图书馆的一侧绕到后面，就能望见湖边的木桥。'}
].map((m,i)=>{
 const [e,t,h,pitch]=poses[i],o=sites[i].frame
 return {...m,height:[13,28,4,19,2,45][i]+o.y,eye:o.v(...e),aim:o.v(...t),air:[o.x,o.z,h],pitch}
})
export const roleNames=['小云','青禾','阿蓝']
export const pad=n=>String(n).padStart(2,'0')
export const $=id=>document.getElementById(id)
export const dist=(p,x,z)=>Math.hypot(p.x-x,p.z-z)
export function stampAt(p){
 return sites.findIndex((o,i)=>dist(p,...o.token)<8.25||dist(p,...o.pose)<5.7||dist(p,o.x,o.z)<8)
}
export function seal(i){
 return '<span class="seal" style="color:'+sites[i].accent+'">'+icon(itemIcons[i])+'</span>'
}
export function listLabel(i){
 return i===4?'近悦湖畔':sites[i].name
}
// A printable 3:2 card with all six stamps. No web fonts or remote images.
export const scenePhoto=(id,season)=>ASSETS['card'+id+'_'+season]
export async function stampCard(season){
 const c=document.createElement('canvas');c.width=1800;c.height=1200
 const g=c.getContext('2d'),serif='"Songti SC","STSong","Noto Serif CJK SC",serif',sans='"PingFang SC","Microsoft YaHei",sans-serif'
 const img=new Image();img.src=scenePhoto(0,season);await img.decode()
 g.fillStyle='#f7f5e9';g.fillRect(0,0,1800,1200)
 const scale=Math.max(1660/img.width,564/img.height)
 g.save();g.beginPath();g.roundRect(70,68,1660,564,24);g.clip()
 g.drawImage(img,(1800-img.width*scale)/2,350-img.height*scale*.436,img.width*scale,img.height*scale)
 let fade=g.createLinearGradient(0,0,800,0);fade.addColorStop(0,'#0a242ada');fade.addColorStop(1,'#0a242a00')
 g.fillStyle=fade;g.fillRect(70,68,1660,564);g.restore()
 const label=(s,x,y,size,col,f=sans,w=600)=>{g.font=w+' '+size+'px '+f;g.fillStyle=col;g.fillText(s,x,y)}
 label('云上贵民',135,235,100,'#fffef5',serif,800)
 label('贵州民族大学   /   '+['春日花开','盛夏浓荫','金秋叶落','冬日白雪'][season],142,305,36,'#e2f5b7')
 label('GZMU    /    CAMPUS POSTCARD',142,561,22,'#fffef5','Arial')
 label('我的校园足迹',93,752,52,'#1b3f41',serif,800)
 g.textAlign='right';label('贵山   ·   百川      /      六站集章',1705,744,27,'#627970')
 g.strokeStyle='#bdc7b9';g.lineWidth=2;g.beginPath();g.moveTo(96,790);g.lineTo(1705,790);g.stroke()
 g.textAlign='center'
 for(let i=0;i<6;i++){
  let x=227+i*269,o=sites[i]
  g.save();g.translate(x,938);g.rotate((i%2?.072:-.124))
  g.strokeStyle=o.accent;g.lineWidth=4;g.beginPath();g.arc(0,0,92,0,Math.PI*2);g.stroke()
  g.lineWidth=1.9;g.setLineDash([4,5]);g.beginPath();g.arc(0,0,81,0,Math.PI*2);g.stroke()
  g.setLineDash([]);g.scale(4.65,4.65);g.translate(-12,-12);g.lineWidth=1.46;g.lineJoin='round';g.lineCap='round'
  g.stroke(new Path2D(icon(itemIcons[i]).match(/ d="([^"]+)"/)[1]));g.restore()
  label(listLabel(i),x,1100,33,'#1b3f41')
 }
 return c.toDataURL('image/png')
}

