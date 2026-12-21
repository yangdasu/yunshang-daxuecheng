# 云上贵民 v0.1.3 影像对照记录

[建筑校核表](reports/建筑校核.csv)收录 74 个条目和 216 个楼翼。[道路校核表](reports/道路校核.csv)收录 227 条记录，包括 159 条步道、3 座桥及校内外道路。表内长度和宽度来自模型，部分连接线及桥上桥下的投影重叠，不用于统计现实中的道路总长。

## 影像来源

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

## 如何使用影像

按楼翼中心、朝向和建筑轮廓切取局部图，逐组比较屋顶轮廓。贵山两组食堂附近的浅色方块按采光顶表现。百川体育馆四条深色带、校史馆中央方块和四角屋面均可从俯视图辨认。玻璃类型、结构高度、分格、设备用途与阳台尺寸均为推建。27 个条目修改几何，稷香苑和百川西侧两组生活楼更新屋瓦色调与受光。其余条目以已有结构为基础，计算檐下、转角和内庭的天空遮蔽。遮蔽按每个建筑分组计算，不替代动态日照。

沿道路线每隔约 0.5 米抽样，查看铺装走向及两侧树冠。新增乔木根据绿量和地面空位分布，排除已有树木、道路、入口步道与落点附近位置。单株位置、树种和树高为推定。29 处校内横道中，20 处沿原过街位置校正，9 处参考影像中可辨的横向条纹补绘。取消两处落在草坡或广场上的旧标线，另保留三处校门及外围道路标线。横道宽度、停止线和车位布局按模型车道与停车面调整。

原址相册和卫星图可能对应不同年代。阴影、树冠、施工区与建筑遮挡下的轮廓未据此强制平移。桥、下穿段及高架的高度另按已有模型处理。现有坡度检查用于角色行走，未据平面照片反推精确高程。弘道楼、弘语楼内庭与外部的通道仍待核实，保留俯瞰入口。实际通行以校方公告和现场标识为准。
