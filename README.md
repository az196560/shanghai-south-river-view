# 上海滨江南段-视野模拟

交互式三维地图，探索黄浦江两岸的住宅窗景。首页按由北向南的顺序展示前滩、前滩南、后滩、世博和徐汇滨江南北两段的 38 个项目及分区。可选择楼栋、自然层与户位，比较现有建筑和规划情景下的视野。

[打开网站](https://az196560.github.io/shanghai-south-river-view/) · [沿江新盘](https://az196560.github.io/shanghai-south-river-view/#atlas) · [西岸分区图](https://az196560.github.io/shanghai-south-river-view/#west)

## 使用说明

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

- 道路、水系、绿地与建筑轮廓基于 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，适用 ODbL。处理后的数据见 [city.json](city.json)。
- 部分建筑高度来自 Zhu 等的 [GlobalBuildingAtlas](https://github.com/zhu-xlab/GlobalBuildingAtlas)，通过 [Taylor Geospatial](https://source.coop/tge-labs/globalbuildingatlas-lod1) 分发。按地图建筑编号匹配并取整至 0.1 米。见 [heights.json](heights.json)，适用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)，仅供非商业研究。
- [Three.js 使用 MIT 许可](three-license.txt)。其余第三方图纸与资料的权利归各自权利人所有，来源收录于 [项目资料](projects.json)、[户型来源](plans.json) 和 [分户资料](prices.json)。

户型与总图通过外部来源展示，原始文件未收录到本仓库。若图片无法加载，请点击资料页的来源链接。
