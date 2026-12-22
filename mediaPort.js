// WS5 188S-R. The published land-use diagram is north up. Local origin here
// is the Yunjin / Huangshi junction. Both sale areas constrain the scale.
// These are approximate plot outlines, not an architectural general plan.
const trace=points=>points.map(([x,y])=>[-1541+(x-69)*.705,842+(y-197)*.705])
const north=trace([[247,190],[436,162],[447,164],[455,171],[460,181],[458,193],[389,285],[381,280],[333,322],[310,314],[272,291],[239,261],[230,205],[249,202]])
const south=trace([[106,298],[151,291],[180,318],[217,347],[251,371],[311,402],[302,414],[288,422],[150,441],[136,438],[124,426]])
export const garden=trace([[106,298],[96,225],[101,215],[112,207],[247,190],[249,202],[230,205],[239,261],[272,291],[310,314],[333,322],[381,280],[389,285],[311,402],[251,371],[217,347],[180,318],[151,291]])
export const mediaLots=[
 {id:'R-1',limit:80,area:11301.33,far:4.9,p:north},
 {id:'R-3',limit:120,area:8561.31,far:5.63,p:south}
]
export const mediaPlace=[1,'商业','字节跳动 · 西岸传媒港',-1403,917,430,'188S-R-1 / R-3 · 限高 80 / 120 米 · 规划']
export const mediaSources=[
 ['徐汇区规资局 · 188S-R 街坊公示','https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqghzrzyj/zdgz/ghgl/ghgsgg/2026/289/8a4c0c069a97abda01a0bd4c8a6b437a.html'],
 ['出让地块图与分宗限高','https://www.focus.cn/a/1118105025_124720'],
 ['澎湃新闻 · 成交与用地指标','https://www.thepaper.cn/newsDetail_forward_34758788']
]
// The old slanting Longshui South Road crosses both sale lots. Only in the
// planned scene, connect it along the south edge, following the diagram.
export const oldLink=3050
export const mediaRoad=[[-1509.3,1037],[-1483,1031],[-1400,1019],[-1365,1018]]
export function mediaBuildings(rect){
 // Local offsets along Huangshi and Yunjin. The footprints, heights of retail
 // wings and setbacks are hypothetical. Model the wings beside the tower cores.
 const c=Math.cos(Math.PI/22.5),s=Math.sin(Math.PI/22.5)
 function box(i,x,z,w,d,wing=0){
  const {id,limit}=mediaLots[i],center=[-1541+x*c+z*s,842-x*s+z*c]
  const name='字节跳动 '+id+(wing?' 商业裙房':' 办公塔楼')
  return {id:id+(wing?'-P'+wing:''),lot:id,name,media:true,wing,future:true,
   c:center,p:rect(...center,w,d,-8),top:wing?12:limit}
 }
 return [
  box(0,187,51,54,48),box(1,54,139,40,40),
  box(0,141,46,38,40,1),box(0,232,36,36,25,2),box(0,174,82,46,14,3),
  box(1,89,150,30,23,1),box(1,47,108,28,22,2),box(1,69,164,70,10,3)
 ]
}
