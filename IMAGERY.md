# 云上贵民 v0.1.5 影像对照记录

[建筑校核表](reports/建筑校核.csv)收录 74 个条目和 216 个楼翼。[道路校核表](reports/道路校核.csv)收录 227 条记录，包括 159 条步道、3 座桥及校内外道路。表内长度和宽度来自模型，部分连接线及桥上桥下的投影重叠，不用于统计现实中的道路总长。

## v0.1.5 校方照片与卫星图

- [贵州民族大学官网](https://www.gzmu.edu.cn/)的[贵山中轴航拍](https://www.gzmu.edu.cn/upload/main/generalnotice/5178f49220a2486f9316877fd40cd872.jpg)、[百川航拍](https://www.gzmu.edu.cn/upload/main/generalnotice/a023b5a914a04246804a45ffa8e49364.jpg)、[栋青图书馆正面](https://www.gzmu.edu.cn/upload/main/generalnotice/9b62238593804b03aa5d3d4e4c62b42c.jpg)用于核对中轴绿带、红色路侧铺装、高层楼顶、宿舍和图书馆立面。参照[校史馆](https://www.gzmu.edu.cn/upload/main/generalnotice/dc80804c6333458098e1e64f06e5521d.jpg)和[大门](https://www.gzmu.edu.cn/upload/main/generalnotice/c8b9e56d52f244a88e81ff4f300b65e0.jpg)核对既有模型。
- 校新闻网的[贵山校区](https://news.gzmu.edu.cn/tsgm/content_84896)、[百川校区](https://news.gzmu.edu.cn/tsgm/content_84895)、[思雅图书馆](https://news.gzmu.edu.cn/tsgm/content_85009)及[栋青图书馆](https://news.gzmu.edu.cn/tsgm/content_85010)用于比对外墙、屋顶与庭院。[贵山足球场](https://news.gzmu.edu.cn/tsgm/content_87391)、[军训总结](https://news.gzmu.edu.cn/tsgm/content_87991)和[毕业典礼](https://news.gzmu.edu.cn/tsgm/content_87983)用于区分两座看台的顶棚和支撑。临时舞台与人群未加入模型。

### 核对结果

- 74 个条目全部使用更新后的石材、砖墙或瓦面。21 个条目有结构改动，包括贵山五组宿舍、百川十一组宿舍及附翼、两栋高层、稷香苑和两座图书馆。两座运动场看台单独统计。东缘高层的用途、楼层和校界仍待核实，沿用原有层数。屋面浅色条带的用途无法从卫星图判断，按格栅外观处理。背立面、构件尺寸和植物均含推建。
- 建筑表末列为在相同几何上启用邻栋遮蔽后受光值发生变化的顶点数。以 1 米网格近似各楼翼高度，从 20 个方向估算相邻建筑遮挡，并保留原有局部檐下遮蔽。64 个建筑条目受到邻栋影响，另 10 个没有可辨的数值变化。地表按同一高度网格单独计算。
- 道路按约 0.5 米间距取样，共 96,863 个中心线位置。按垂线向两侧各取路宽的 30%，最远 2.5 米。以绿色通道超过红色的 1.035 倍且超过蓝色的 1.15 倍作粗筛。该值受树冠和阴影影响，不能用来判定通行、植被覆盖率或实际路宽。
- 贵山中轴南、北路两边在模型现有人行道内铺红色砖带，避让支路和过街位置。合计约 1,762 米，含道路两侧。路面法线按相邻三角面平滑，维持原有行走高度。独立桥隧与高架保留原结构，不据平面影像重建高程。

### 分区图索引

本轮使用 Esri World Imagery 的 13 幅局部导出图和 1 幅全域图，均为 2560 × 2560。下表宽度为 Web Mercator 投影米。楼翼按中心点选择分区，外围七条道路部分路段使用全域图。各图拍摄时间和分辨率可能不同，服务更新会影响复核。原图仅作对照，不随网页或模型发布。

| 图幅 | 图幅宽度 | 覆盖区域 |
| --- | ---: | --- |
| [gwest](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11867862.5240,3045868.6769,11868642.5240,3046648.6769&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 780 | 贵山西北 |
| [gaxis](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11868428.5459,3045464.5385,11869303.5459,3046339.5385&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 875 | 贵山中轴 |
| [gsouth](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11867939.4736,3045270.1759,11868873.4736,3046204.1759&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 934 | 贵山西南 |
| [bwest](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11868969.6917,3046121.6233,11869759.6917,3046911.6233&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 790 | 百川西区 |
| [bclass](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11869758.3975,3045970.4052,11870626.3975,3046838.4052&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 868 | 百川教学区 |
| [blake](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11869712.0754,3045489.8813,11870590.0754,3046367.8813&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 878 | 百川湖区 |
| [bsouth](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11869733.7661,3045134.7236,11870543.7661,3045944.7236&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 810 | 百川南缘 |
| [dorm](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11869177.1914,3045565.6603,11870074.1914,3046462.6603&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 897 | 两校区之间及体育馆 |
| [hill](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11868725.7097,3045100.3744,11869550.7097,3045925.3744&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 825 | 贵山东南 |
| [link](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11869352.5841,3046115.1279,11870137.5841,3046900.1279&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 785 | 群学讲堂一带 |
| [northgate](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11868704.7858,3046492.3592,11869504.7858,3047292.3592&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 800 | 西区北侧 |
| [corner](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11867543.0111,3045481.3191,11868353.0111,3046291.3191&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 810 | 贵山西侧边缘 |
| [bridge](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11868288.1078,3045937.7052,11869078.1078,3046727.7052&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 790 | 风雨桥周边 |
| [region](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11866674.5123,3043396.7009,11871974.5123,3048696.7009&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 5300 | 外围及城市道路 |

若保有上述图幅，以图幅编号命名 JPEG 文件，例如 `gaxis.jpg`。安装 NumPy、Pillow、SciPy、Shapely 2.1 和 pyproj 后运行 `python3 survey/field.py 图幅目录` 可复核两张表中的分区、道路采样数和绿色像素占比。

## 早期影像来源

- [未来网贵州民大校园风光](https://college.k618.cn/gxzt/gzmzdx/xyfg/)中的[党武校区教学楼](https://college.k618.cn/gxzt/gzmzdx/xyfg/202012/t20201203_18109261.html)、[中轴](https://college.k618.cn/gxzt/gzmzdx/xyfg/202012/t20201203_18109266.html)、[图书馆](https://college.k618.cn/gxzt/gzmzdx/xyfg/202012/t20201203_18109270.html)，与[贵州日报校庆报道](https://finance.sina.com.cn/jjxw/2026-05-17/doc-inhycymx3930045.shtml)对照。仅采用与贵山校区布局能对应的部分。
- [贵州医科大学原花溪校区相册](https://www.gmc.edu.cn/info/1027/28165.htm)中的航拍、宿舍、展馆、教学楼和冬季道路用于辨认百川校区的体块、墙面与树列。校名和用途参考[贵州民族大学导览资料](https://www.gzmu.edu.cn/xxgk/tzgg/content_84530)。旧照片中的牌匾与校徽不作为现状依据。
- [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) 的四幅分区底图采用 Web Mercator 坐标。导出范围按投影米计，地物误差还受源图、拍摄角度和树冠影响。底图服务可能更新，下载时间不能代表拍摄日期。

| 底图编号 | 覆盖片区 | 导出图幅宽度 | 用途 |
| --- | --- | --- | --- |
| [west](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11867757.1886,3045520.2616,11868857.1886,3046620.2616&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 贵山西部 | 1100 投影米 | 宿舍、食堂与生活区道路 |
| [east](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11868476.4768,3045348.2044,11869476.4768,3046348.2044&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 贵山东部 | 1000 投影米 | 图书馆、教学组团与中轴 |
| [middle](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11869008.4637,3046072.0161,11869803.4637,3046867.0161&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 百川西部 | 795 投影米 | 西区宿舍、横道和教学楼 |
| [north](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=11869686.7931,3045645.3307,11870686.7931,3046645.3307&bboxSR=3857&imageSR=3857&size=2560,2560&dpi=96&format=jpg&f=image) | 百川东部 | 1000 投影米 | 校史馆、体育馆、宿舍及广场 |
| base | 图幅边缘 | 原工程拼接底图 | 外围连接路段补充参照 |

## v0.1.4 街道视角复核

继续使用上列底图及原址相册。卫星影像用于检查轮廓、位置和朝向，立面细节依据照片推建。对比 v0.1.3 与 v0.1.4 的分组几何，74 个条目中有 23 个发生调整，另 51 个沿用上版。逐项结果见表末两列。

- 百川校史馆、博物馆的转角玻璃与中央石框参考原展馆侧前方照片。另一侧按对称关系推建。侧窗下部保留封闭玻璃，不增加入口。旧相册牌匾不作现状依据。
- 百川 11 个红砖宿舍及附翼条目参考信邦路附近照片。长墙按相邻阳台、白色栏板、短护栏与窄窗组合，顶层改用浅色。独立短墙保留原有窗位。部分楼栋借用同组建筑样式。
- 百川六个教学组团门廊参考原址柱廊近照，补充柱身凹槽、柱头收边与侧檐。贵山五个教学组团在已有立面内补窗洞侧壁和上楣。柱径、槽数及窗框深度为估算。
- 道路表的 v0.1.4 虚线列只计校内黄色中心虚线。13 条道路共 952 段，路口按同层道路模型宽度留空，横道附近留出停止线空间。分段贴坡后的 45,696 次采样覆盖虚线两侧端点与中点，含相邻分段的共用端点。与其他同层车道边界的最小净距约 1.63 米。边带避让支路和横道。标线与净距用于漫游，未对照现场逐段测量，也未以航拍图反推路面纵坡。

## v0.1.3 影像校核

按楼翼中心、朝向和建筑轮廓切取局部图，逐组比较屋顶轮廓。贵山两组食堂附近的浅色方块按采光顶表现。百川体育馆四条深色带、校史馆中央方块和四角屋面均可从俯视图辨认。玻璃类型、结构高度、分格、设备用途与阳台尺寸均为推建。27 个条目修改几何，稷香苑和百川西侧两组生活楼更新屋瓦色调与受光。其余条目以已有结构为基础，计算檐下、转角和内庭的天空遮蔽。遮蔽按每个建筑分组计算，不替代动态日照。

沿道路线每隔约 0.5 米抽样，查看铺装走向及两侧树冠。新增乔木根据绿量和地面空位分布，排除已有树木、道路、入口步道与落点附近位置。单株位置、树种和树高为推定。29 处校内横道中，20 处沿原过街位置校正，9 处参考影像中可辨的横向条纹补绘。取消两处落在草坡或广场上的旧标线，另保留三处校门及外围道路标线。横道宽度、停止线和车位布局按模型车道与停车面调整。

原址相册和卫星图可能对应不同年代。阴影、树冠、施工区与建筑遮挡下的轮廓未据此强制平移。桥、下穿段及高架的高度另按已有模型处理。现有坡度检查用于角色行走，未据平面照片反推精确高程。弘道楼、弘语楼内庭与外部的通道仍待核实，保留俯瞰入口。实际通行以校方公告和现场标识为准。
