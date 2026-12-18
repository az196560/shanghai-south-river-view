// G03 plan, 1065 × 752 px. The 50 m bar is ~133 px. The shared north-south
// passage and the south edge of both parcels tie the plan to the local grid.
const rad=-34.4*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad)
const tenth=v=>Math.round(v*10)/10
export function projectG(x,y){
 const u=(x-456)*.375,v=(y-324)*.375
 return [tenth(-684+u*cos-v*sin),tenth(-2687+u*sin+v*cos)]
}
const ring=p=>p.map(([x,y])=>projectG(x,y))
export const eastLot=[[-730.9,-2765.8],[-690.7,-2794.9],[-658.9,-2817.8],[-642.7,-2828.7],[-594.2,-2748.4],[-679.8,-2689.9]]
const plan='https://n.sinaimg.cn/sinakd20240401s/217/w1065h752/20240401/24cf-4c533f76cf8f323115ea1d6c3dfea4f8.png'
const drawing='https://mydesignplus.cn/UploadFile/20252/956/2025021112169038903825.jpg'
export const gSources=[['G 街坊总平面图',drawing],['G03 设计公示图转载及楼号标注',plan],['瑞宁路20弄用地轮廓','https://www.openstreetmap.org/way/1569105262']]
export function registerQiyuan(a){
 const shapes=[
  [[138,182],[148,182],[148,178],[161,178],[161,168],[231,168],[231,178],[244,178],[244,182],[255,182],[255,210],[231,210],[230,215],[162,215],[161,210],[138,210]],
  [[300,181],[313,181],[313,176],[330,176],[330,168],[397,168],[397,174],[423,174],[423,181],[435,181],[435,210],[404,210],[403,215],[335,215],[334,210],[300,210]]
 ]
 a.models=shapes.map((shape,i)=>{
  const [x,z]=projectG(i?367.5:196.5,191.5)
  return {id:(2-i)+'号楼',x,z,c:[x,z],p:ring(shape),w:tenth((i?135:117)*.375),d:17.6,angle:-34.4,h:78,f:21,samples:2,source:'estimate',g03:true,layoutNote:'G03 · 设计总图估位，楼号参考公示图转载标注，楼高和窗位估算'}
 })
 a.x=tenth((a.models[0].x+a.models[1].x)/2);a.z=tenth((a.models[0].z+a.models[1].z)/2)
 a.lon=+(121.4717+a.x/95336).toFixed(6);a.lat=+(31.16697-a.z/110878).toFixed(6)
 a.radius=105;a.grade='楼栋轮廓';a.checked=true
 a.details='两栋 21 层住宅均在 G03 地块。2 号楼靠大木桥路，1 号楼在其东北侧。东侧隔通道为瑞宁路20弄，单独计入遮挡。'
 a.method='按总平面图比例尺、通道和街坊边界配准。楼号参照公开转载标注，未绑定网签室号。G03 图示地块建筑高度为 80 米，塔楼沿用约 78 米估值。瑞宁路20弄两栋按相邻楼体和影像估高约 75 米，楼号推定。坐标、朝向、窗位和实际高度待实测。'
 a.planFiles=gSources.slice(0,2)
 a.links=a.links.filter(v=>!['启元楼位与相邻建筑','瑞宁路20弄用地轮廓'].includes(v[0]))
 a.links.push(['启元楼位与相邻建筑','https://finance.sina.com.cn/stock/estate/integration/2024-04-01/doc-inaqirfq5974091.shtml'],gSources[2])
 a.annex=[{name:'启元 · 入口门厅',p:ring([[140,243],[197,243],[197,314],[140,314]]),h:8}]
}
export function eastHomes(){
 // Only the relative order is inferred from the map label. No sale records.
 return [[493,604,548],[635,741,688]].map(([a,b,x],i)=>{
  const p=ring([[a,178],[x-23,178],[x-23,165],[x-17,165],[x-17,161],[x+17,161],[x+17,165],[x+23,165],[x+23,178],[b,178],[b,206],[b-20,206],[b-20,211],[b-35,211],[b-35,206],[a+35,206],[a+35,211],[a+19,211],[a+19,206],[a,206]])
  return {name:'瑞宁路20弄 · '+(i+1)+'号楼（推定）',p,top:75,c:projectG(x,186),ruining:i+1,group:'G',source:4}
 })
}
export function gContext(context){
 context.push(...eastHomes())
 // G09's L-shaped map feature combines a higher wing and a lower podium.
 const o=context.find(o=>o.id===1569105249)
 if(!o)return
 const [a,b,c,d,e,f]=o.p
 const joint=[tenth(c[0]+e[0]-d[0]),tenth(c[1]+e[1]-d[1])]
 o.p=[joint,c,d,e,f];o.top=49.95;o.name='西岸中环汇 · G09 高区'
 context.push({name:'西岸中环汇 · G09 裙房',group:'G',p:[a,b,joint,f],top:22.45,source:4})
}
