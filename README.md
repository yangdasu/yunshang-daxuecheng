# 云上贵民

[开始漫游](https://yangdasu.github.io/yunshang-guimin/) · [从校门进入](https://yangdasu.github.io/yunshang-guimin/#gates) · [下载离线网页与三维模型](https://github.com/yangdasu/yunshang-guimin/releases/latest)

贵州民族大学贵山、百川双校区的非官方 3D 四季漫游。可以从风雨桥出发，也可以在首页选择贵山二号门、三号门或百川北门、东门。沿着步道找齐六件校园旧物，骑车去图书馆，或用无人机俯瞰两座校园。

[![贵山三号门、二号门和百川北门、东门的春季实机画面](preview.jpg)](https://yangdasu.github.io/yunshang-guimin/#gates)

## 开始体验

使用支持 WebGL 2 的浏览器打开网页。页面大小约 38 MiB，已内嵌贴图与运行代码。离线版只需下载并打开 HTML 文件。存档保存在本机浏览器，换设备或从离线转到在线时，可在设置中导出、导入存档。

| 操作 | 电脑 |
| --- | --- |
| 移动、奔跑、跳跃 | W A S D、Shift、空格 |
| 环视 | 移动鼠标，单击画面释放或恢复，步行时按 Esc 打开设置 |
| 切换第一、第三人称 | C |
| 校园地图、搜索与步行指引 | M，点击「校门」可定位四处入口 |
| 地点介绍、互动、回忆与盖章 | I、E、J、K |
| 校园骑行、建筑巡游、全校地形 | V、R、G |
| 无人机、专业相机、快拍 | B、O、P |
| 四季、天气和时间 | T |

手机用左侧摇杆移动，滑动画面环视，双指缩放。点小地图可以搜索建筑、选择落点或测距。

步行指引会综合路线长度、路面类型和坡度，优先选择较缓的铺装路面。校园保留台阶、桥面和下穿路，自动路线仍可能经过台阶。

## 建筑与道路细节

本轮用四幅 Esri World Imagery 卫星底图、原址航拍和地面照片对照贵山、百川两个校区。74 个建筑条目都更新了檐下和窗间的环境光遮蔽，其中 27 个条目调整了几何结构，另有 3 个条目修正了屋瓦配色。检查范围覆盖 227 条道路记录。29 处校内人行横道按车道方向和坡度重排，沿 120 条道路和步道补充 467 株乔木。

- 贵山可查看第一食堂附近的大小采光顶、南门内侧楼栋的长条屋脊、北教学组团的成排屋面构件。
- 百川可查看校史馆四角坡顶与中央天窗、宿舍红砖竖墙与白色阳台、体育馆长条采光带和运动场南侧的弧形场棚。
- [影像依据与还原范围](IMAGERY.md)列出了底图分区、参考相册、影像年代限制和检查方法。网页与静态模型不包含本次检索的原始影像。

宿舍、实验楼、体育馆和食堂采用不同的窗格、遮阳和门廊构件。校门、图书馆、校史馆与讲堂保留各自的造型。沿道路与草坪、广场的实际模型边界铺设收边石，坡道上的排水口和井盖跟随地形。

27 条门前短步道连接部分宿舍、食堂与教学楼，全长约 329 米。窗型、护栏、灯具、门前步道和道路设施含推建细节。门厅为外观模型，现实中的出入口位置与通行权限请以学校信息为准。

## 模型下载

[版本下载页](https://github.com/yangdasu/yunshang-guimin/releases/latest)提供单文件网页、四季 Blender 工程和独立春季 GLB。Blender 工程每季有 28 个相机，第 25 至 28 号分别从校外看贵山三号门、二号门、百川北门和东门。人物交互与实时天气在网页中体验。

## 本地构建

使用 Node.js 24 和 npm。首次安装依赖需要联网。

```sh
npm ci
npm run build
```

产物为 `build/云上贵民.html`。执行 `npm run pages` 也会更新 GitHub Pages 使用的根目录 `index.html`。执行 `npm test` 检查道路坡度并运行浏览器回归测试。macOS 默认使用 Google Chrome，其他系统可设置 `BROWSER_PATH` 指向 Chrome 可执行文件。

场景和交互代码在 `src/`，浏览器使用的空间数据、贴图在 `spatial/` 和 `tex/`。重建网页无需重新处理地形。部分素材生成脚本依赖本地字体和未随仓库分发的原始影像。

### 检查地面路线

- `node tests/grades.cjs` 沿道路中心线与两侧各按一米弧长取样，计算相邻可行走点的高差。独立桥面、台阶和门廊另由 `node tests/entries.cjs` 检查。
- `node tests/walk.cjs` 验证六个地点之间的 36 种自动步行组合，记录行走距离、草地距离和相邻模拟帧的最大高度变化。
- `node tests/detail.cjs` 检查建筑与道路记录，沿门前步道中央和两侧双向试走并核对导航网格。
- `node tests/imagery.cjs` 检查建筑受光数据、路侧树位置和碰撞，并对 29 处横道做 174 次双向模拟试走。
- 修改地形、外墙、碰撞体或通行成本后，依次运行 `node tools/approaches.cjs`、`node tools/bake-paths.cjs` 和 `node tools/ground-spots.cjs` 更新步道与导航数据，再构建网页。
- 建筑几何修改后运行 `node tools/skylight.cjs`，路侧绿化或地表修改后运行 `node tools/verge-shade.cjs`。这两步在构建网页前执行。
- 新增的窗格、路缘石、花岗岩及沥青纹理由 `tools/detail-surfaces.py` 生成，所需 Python 库为 Pillow、NumPy 和 SciPy。仓库中已包含生成好的纹理。

## 复原说明与致谢

场景参考[学校导览资料](https://www.gzmu.edu.cn/xxgk/tzgg/content_84530)、[原址相册](https://www.gmc.edu.cn/info/1027/28165.htm)与 Esri World Imagery 影像。建筑、道路、地形和校门细节含估算，门牌用于漫游导视。阅览室内部与旧物故事为创作设定。模型仅供漫游，实际通行请以校方公告为准。

界面与部分功能沿用[云上贵财](https://github.com/yangdasu/yunshang-guicai)。网页使用 [Three.js](licenses/three.txt) 和 [fflate](licenses/fflate.txt)。
