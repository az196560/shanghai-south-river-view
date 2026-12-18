# 上海滨江南段-视野模拟

交互式三维地图，探索黄浦江两岸的住宅窗景。首页按由北向南的顺序展示前滩、前滩南、后滩、世博和徐汇滨江南北两段的 41 个项目及分区。可选择楼栋、自然层与户位，比较现有建筑和规划情景下的视野。

[打开网站](https://az196560.github.io/shanghai-south-river-view/) · [沿江新盘](https://az196560.github.io/shanghai-south-river-view/#atlas) · [中海·云锦华庭](https://az196560.github.io/shanghai-south-river-view/#site=41)

## 楼栋与门牌

[云锦东方三期](https://az196560.github.io/shanghai-south-river-view/#site=24&mode=map&proof) · [浦江海德](https://az196560.github.io/shanghai-south-river-view/#tower=s4-3&mode=map) · [百汇园三期](https://az196560.github.io/shanghai-south-river-view/#site=25&mode=map&proof)

在项目资料中按楼栋、门牌或「图斑 23」这样的原编号查找。11 个项目的 95 个原轮廓保留了原来的链接，其中 70 个按地图标注、18 个按分布图、3 个按位置推定，4 个仍待核。另将 4 个已有底图轮廓补为可选楼栋。

地图标注可能只覆盖整栋的一部分入口。销售楼号、工程幢号和交付门牌可能不同。户型面积、参考层和视点取自示意图或估算，不能作为房号与价格的关联依据。

## 俯视注记

[启元与瑞宁路20弄](https://az196560.github.io/shanghai-south-river-view/#site=29&mode=map) · [前滩南](https://az196560.github.io/shanghai-south-river-view/#south&mode=map) · [徐汇滨江北段](https://az196560.github.io/shanghai-south-river-view/#bank=north&mode=map)

俯视下沿道路方向显示路名，深绿色标注项目。放大后显示楼号和楼高，文字过密时自动避让或隐藏，再放大可查看更多。点楼栋或对应标签选择。图层设置可以关闭地图注记，保留当前选择。「约」为估高，「推」为推定楼号，图斑、示意和模拟编号供定位使用。未核实楼号的周边建筑可能只显示高度。已知的方案标高也可能和竣工实测有差异。

启元 2 号楼在 G03 西侧，1 号楼位于同地块东北侧。两栋均按 21 层、约 78 米模拟。公示图地块高度指标 80 米，未作为实测屋面高度。东邻瑞宁路20弄另建两栋，楼号推定，约 75 米作为遮挡试算值。南侧 G09 分开处理高区与裙房。楼位依据 [设计总图](https://mydesignplus.cn/work_detail.asp?ID=3047)、[公示图转载及楼号标注](https://finance.sina.com.cn/stock/estate/integration/2024-04-01/doc-inaqirfq5974091.shtml)、[西侧地块](https://www.openstreetmap.org/way/1569105264)和[东侧地块](https://www.openstreetmap.org/way/1569105262)配准。详见 [gBlock.js](gBlock.js)。

## 两岸街坊与地标

[徐汇滨江北段](https://az196560.github.io/shanghai-south-river-view/#bank=north) · [徐汇滨江南段](https://az196560.github.io/shanghai-south-river-view/#bank=westbank) · [前滩](https://az196560.github.io/shanghai-south-river-view/#bank=qiantan) · [后滩](https://az196560.github.io/shanghai-south-river-view/#bank=houtan) · [浦东世博](https://az196560.github.io/shanghai-south-river-view/#bank=expo)

在片区目录中切换住宅、商业、公园、文体和街坊。可按名称定位 61 处场所，也可从街坊列表进入周围建筑，选择立面参考点和高度，比较江面遮挡。周边建筑按约 3.8 米折算参考层，不能据此判断室号、可售户数或真实楼层。双子山按两座山峰分层模拟，山体参与遮挡。场馆屋面、绿化与步道为示意，视线计算采用简化建筑体块。

[街坊索引](streetBlocks.js) 从地图道路切分，按五个浏览范围取舍并简化，以米储存本地平面坐标。徐汇北段 46 个、南段 112 个、前滩 49 个、后滩 36 个、世博 68 个。索引只供浏览，无法替代法定地块边界或完整的控规清单。规划对比只计算已录入的推演体块。设计方案、遥感和地图采集时间不同，图上基底可能与现场有差异。片区资料见 [banks.js](banks.js)。

[中海·云锦华庭](https://az196560.github.io/shanghai-south-river-view/#site=41) 对应 WS5 单元 188N-I-21 地块。按公开工程图和销售分布图，将 13 幢拆为 4 幢洋房、20 个联排单元和 2 组叠拼。叠拼切换楼层时显示对应的上叠或下叠编号。洋房的标准面积参考与底复、顶复分开处理。地块、项目名称和许可见徐汇区公示，图纸为公开转载，坐标、层高、窗位及镜像均为估算，销售编号暂未逐户对应网上房地产记录。资料见 [yunjin.js](yunjin.js)。

## 前滩南

[全区](https://az196560.github.io/shanghai-south-river-view/#south) · [西区](https://az196560.github.io/shanghai-south-river-view/#south=west) · [东区](https://az196560.github.io/shanghai-south-river-view/#south=east) · [公园](https://az196560.github.io/shanghai-south-river-view/#south=parks) · [商业](https://az196560.github.io/shanghai-south-river-view/#south=shops)

前滩南共 8 个项目及分区。311 个可选楼段包含同一建筑的各翼、退台及院墅屋顶分段，不能当作楼栋数或户数。可从项目资料打开公示总图。图示高度按方案判读，个别模糊读数参照同排标准段。窗位、院墅分界、坐标与朝向均为估算。设计方案不等同竣工现状。

商办、配套和住宅参与遮挡计算。05-08、07-11、06-07、08-02 仅在叠加规划时模拟假设体量。公园、林木、步道和内河为示意，江面角宽只统计黄浦江，未计算树木遮挡。

数据载入时，`model.js` 调用 `sanlin.js` 在 `projects.json` 的基础上替换旧楼位并追加项目，保留原始项目索引供价表使用。引用的方案链接和图纸见 `sanlin.js` 与项目资料。

## 使用说明

- [正上方俯视](https://az196560.github.io/shanghai-south-river-view/#mode=map) 使用正交投影，默认北向上。点击「鸟瞰」可切回斜视。两种视角共用地图中心和缩放距离，均关闭远景雾效。窗景和规划对比保留远景层次。
- 俯视下可用滚轮或双指缩放，单指或鼠标拖动平移，双指旋转或按住右键横拖改变朝向，点指南针恢复北向上。比例尺按模型的本地米制坐标换算。在地块或项目链接的末尾加 `&mode=map` 可直接打开俯视，例如 [云锦华庭](https://az196560.github.io/shanghai-south-river-view/#site=41&mode=map)。手机上点底部摘要展开楼层与户位选择。

- 鸟瞰时按住鼠标左键或单指拖动地图。按右键或 Shift 拖动可旋转，在触屏上可用双指旋转、缩放。窗景模式保留拖动转向。
- [上中隐翠首开价表](https://az196560.github.io/shanghai-south-river-view/#site=38&prices) 收录 62 套。10 栋住宅按 12 个门牌分开模拟。平面位置和高度参考公示方案，左右观察点仍为估算。
- 官网坐落和房号优先。门牌核对还要求同组套数、面积、单价两端和室号相符。分户单价可来自公开转载的原表，详情见各项目来源。

- 目录支持按板块、楼盘名、备案名和地址搜索。距离是地图定位到岸线的近似直线距离。
- 进入项目后可从窗景、规划对比、逐层对比和分户价表查看数据。房号与价格页将逐户价表、仅有官方室号的住宅和待核旧表分开列示。官网批次含 84 个门牌和 31 个开盘编号。价格取自部分历史公开资料，不能用于判断当前在售或网签状态。
- 项目资料列出总平面图、户型图和公开资料来源。请注意“户型参考”“楼栋轮廓”“推演楼位”的区别。图示高度、估算高度和模拟窗位的精度不同。可见江面角宽为简化场景计算结果，实际交付视野可能不同。

## 本地运行

静态网站无需构建。使用 Python 3 在仓库根目录运行以下命令，在浏览器访问 http://localhost:8000/ 。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

在 Node.js 24 下运行数据一致性和视点检查。

```sh
for test in tests/*.mjs; do node "$test" || exit 1; done
```

## 数据与许可

- 道路、水系、绿地与建筑轮廓基于 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，适用 ODbL。处理后的数据见 [city.json](city.json) 和 [streetBlocks.js](streetBlocks.js)。
- [mapData.js](mapData.js) 为 © OpenStreetMap contributors，适用 ODbL，来自 [OpenStreetMap France 上海提取数据](https://download.openstreetmap.fr/extracts/asia/china/shanghai-latest.osm.pbf)。将道路名称与 city.json 中的折线沿线采样匹配，保留 518 个路名、3,455 段道路索引以及小区参考点与部分建筑标注。覆盖范围包含项目周边道路，未取得可靠匹配的路段留空。
- 部分建筑高度来自 Zhu 等的 [GlobalBuildingAtlas](https://github.com/zhu-xlab/GlobalBuildingAtlas)，通过 [Taylor Geospatial](https://source.coop/tge-labs/globalbuildingatlas-lod1) 分发。按地图建筑编号匹配并取整至 0.1 米。见 [heights.json](heights.json)，适用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)，仅供非商业研究。
- [outlines.js](outlines.js) 补入 929 个来自上述 GlobalBuildingAtlas LoD1 的遥感轮廓与估高，同样适用 CC BY-NC 4.0。源分片为 e120_n35_e125_n30，经过范围裁剪、重叠筛选与简化，记录顺序为高度、平面坐标序列和片区索引，长度单位为分米。
- [Three.js 使用 MIT 许可](three-license.txt)。其余第三方图纸与资料的权利归各自权利人所有，来源收录于 [项目资料](projects.json)、[户型来源](plans.json) 和 [分户资料](prices.json)。

户型与总图通过外部来源展示，原始文件未收录到本仓库。若图片无法加载，请点击资料页的来源链接。
