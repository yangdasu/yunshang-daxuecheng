# 云上大学城 · 花溪八校漫游

[进入云上大学城](https://yangdasu.github.io/yunshang-daxuecheng/)　·　[云上贵民独立版](https://yangdasu.github.io/yunshang-daxuecheng/guimin/)　·　[民大四处校门](https://yangdasu.github.io/yunshang-daxuecheng/guimin/#gates)

从贵州财经大学西大门出发，沿山坡走进贵州师范大学，在贵州民族大学风雨桥边骑车，或用无人机俯瞰花溪大学城。支持电脑和手机。

[![云上大学城实机画面，角色站在贵州财经大学西大门前](university-town.jpg)](https://yangdasu.github.io/yunshang-daxuecheng/)

05.29 版继续统一八校材质、路肩和地面色调，修正花燕路西段的路线衔接和局部高差。首次选择「单人漫游」从贵州财经大学西大门出发。已有存档会从上次的位置继续。

本版审计覆盖 82 条路线和 70653 个采样点，步行与骑行阻挡均为 0。西侧校区交界最大实测高差约 0.0908 米。

## 校门漫游

按 U 或点「八校」，选择「校门漫游」。从七处实机缩略图进入各校门前，沿小地图上的青绿色路线行走。两侧通道共 14 条，合计约 1.47 公里，部分沿用原路。城职院西门的门洞现已连通校内广场。

[![城职院、信息科技学院与理工学院的校门实机画面](entries65.jpg)](https://yangdasu.github.io/yunshang-daxuecheng/)

点「卫星图」可切换到 2025 年夏季合成图。门楼尺度、坡度和路线细节含推估，仅供游戏漫游。详见[本轮影像记录](IMAGERY_05_15.md)。

## 楼间漫游

按 U 或点「八校」，选择「楼间漫游」。九处实机缩略图分别通向师大东西区、民大百川和贵山，以及中医药、理工、信息科技、人文科技和城职院。橙线标记约 2.63 公里主线和 13 段共约 339 米的门前支路，其中部分沿用原有道路。点「卫星图」可切换到 2026 年 10 月合成图。详见[05.14 影像记录](IMAGERY_05_14.md)。

[![球场南舍、南苑斜街与百川南舍路实机画面](yards64.jpg)](https://yangdasu.github.io/yunshang-daxuecheng/)

## 校园步道

在「大学城漫游」中选「校园步道」，或按 U、点「八校」后进入。玫红线标出七段步道，共约 706 米。点「卫星图」可切换到春季拼图，灰蓝处为两期均缺有效分类的区域。详见[05.13 影像记录](IMAGERY_05_13.md)。

[![红楼花径、杏林北廊与航空广场实机画面](streets63.jpg)](https://yangdasu.github.io/yunshang-daxuecheng/)

## 从校门出发

- 在首页选择「大学城漫游」，或进入游戏后按 U、点「八校」，选择校区和地标。
- 「师大地标」提供十处落点，包括南大门、图书馆、日知湖、香樟广场、西区礼堂和运动场。
- 进入民大贵山或百川校区后，点「进入云上贵民」可继续深度漫游。按 U 可回到大学城。连通版与独立版均基于贵民 v0.1.5。另保留[贵民 v0.1.5 独立版](guimin/)及其[更新说明](GUIMIN.md)。
- 电脑用 WASD 移动、Shift 加速、鼠标环视、C 切换视角、V 骑行、B 使用无人机。手机用摇杆移动，滑动屏幕转向。

## 运行与维护

使用支持 WebGL 2 和 DecompressionStream 的新版 Edge 或 Chrome。首次加载需要下载地图、地形和贴图。手机建议使用无线网络。

根目录为 GitHub Pages 静态网站。本地预览可在仓库根目录执行 `python -m http.server 8000 --bind 127.0.0.1`，打开 <http://127.0.0.1:8000/>。请保留各资源的相对路径。大学城入口为 `index.html`，场景逻辑在 `huaxi.js`，民大连通版在 `minzu/`。原有的 `npm run pages` 只更新 `guimin/index.html` 独立版。

## 来源与使用范围

沿用 Star Yang 制作的[《云上贵财》](https://github.com/yangdasu/yunshang-guicai) v0.1.8（[原作说明](GUICAI.md)）和[《云上贵民》](https://github.com/yangdasu/yunshang-daxuecheng/tree/v0.1.5)（[连通版说明](minzu/README.md)）。引用和分享请保留作者、原项目链接和[第三方许可](licenses/)。师大建筑与坡面来自《花溪双校_山坡地形修订》模型，地形、建筑和道路有简化及估算，仅供虚拟漫游，请勿用作导航或测绘。

基础资料包括 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)（ODbL）、[GlobalBuildingAtlas](https://doi.org/10.5194/essd-17-6647-2025)（Zhu 等，CC BY-NC 4.0）、ESA WorldCover 2021 v200、Copernicus DEM 和 Sentinel 数据。含 GBA 派生资料，仅供非商业研究。
