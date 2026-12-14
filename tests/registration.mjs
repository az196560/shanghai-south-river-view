import fs from 'node:fs'
import assert from 'node:assert/strict'
// Local observations in two north-up map frames. Never treat a provider's POI as a building centroid.
const db=JSON.parse(fs.readFileSync('./projects.json'))
function fit(rows){
 const mean=rows.reduce((a,r)=>a.map((v,i)=>v+r[i]/rows.length),[0,0,0,0])
 let a=0,b=0,d=0
 for(const r of rows){
  const [x,y,X,Y]=r.map((v,i)=>v-mean[i])
  a+=x*X+y*Y;b+=x*Y-y*X;d+=x*x+y*y
 }
 const f=([u,v])=>{let x=u-mean[0],y=v-mean[1];return [mean[2]+(a*x-b*y)/d,mean[3]+(b*x+a*y)/d].map(round)}
 const residual=rows.map(r=>Math.hypot(...f(r).map((v,i)=>v-r[i+2])))
 console.log('junction residuals (m)',residual.map(round))
 assert(Math.max(...residual)<16)
 return f
}
function round(n){return Math.round(n*10)/10}
const north=fit([[158,224,-1064,-2977],[386,580,-877,-2681],[751,332,-562,-2912],[108,783,-1115,-2519],[558,842,-720,-2463],[296,1055,-946,-2282]])
const west=fit([[608,387,-1413,-2384],[820,677,-1246,-2144],[959,229,-1115,-2519]])
const detail=([x,y])=>north([258+x/2,206.5+y/2])
const h=db[27],c=db[32],y=db[31],j=db[25],g=db[28]
function model(t,id,center,angle,p,note){
 let [x,z]=center,r=angle*Math.PI/180
 let project=(i)=>p.map(([a,b])=>(a-x)*Math.cos(r+i)+(b-z)*Math.sin(r+i))
 const size=i=>round(Math.max(...project(i))-Math.min(...project(i)))
 Object.assign(t,{id,c:center,x,z,angle,p,w:size(0),d:size(Math.PI/2),layoutNote:note})
}
function put(t,id,o,angle,w,d,note){
 let r=angle*Math.PI/180
 model(t,id,o,angle,[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,k])=>[round(o[0]+(w*i*Math.cos(r)-d*k*Math.sin(r))/2),round(o[1]+(w*i*Math.sin(r)+d*k*Math.cos(r))/2)]),note)
}
function center(a,radius){
 const [x,z]=[0,1].map(i=>round(a.models.reduce((s,b)=>s+b.c[i],0)/a.models.length))
 Object.assign(a,{x,z,radius,lon:+(121.4717+x/95336).toFixed(6),lat:+(31.16697-z/110878).toFixed(6),checked:true})
}
const outlines=[
 [2,[197,124],-31,[[165,160],[240,114],[229,97],[216,104],[207,87],[158,118],[168,134],[154,142]]],
 [1,[403,96],-36,[[374,134],[448,81],[436,65],[422,74],[409,57],[364,91],[376,108],[362,118]]],
 [3,[231,240],-36,[[205,278],[278,225],[266,208],[254,217],[243,202],[195,236],[206,251],[192,262]]],
 [4,[365,249],-37,[[337,287],[406,233],[393,217],[383,225],[372,209],[326,245],[337,259],[324,270]]],
 [5,[202,354],-35,[[173,391],[242,343],[231,327],[220,334],[210,319],[160,353],[172,369],[161,375]]]
]
for(let [i,[num,pt,ang,p]] of outlines.entries())model(h.models[i],num+'号楼',detail([pt[0]-(num===1?10:0),pt[1]]),ang,p.map(([x,y])=>detail([x-(num===1?10:0),y])),'百度楼座与南侧公示图对照 · '+(num===3?'中央楼按25层':'暂按26层')+'，实际窗位待核')
h.polygon=[[303,278],[374,236],[393,259],[467,212],[507,322],[329,444],[275,367],[331,329]].map(north)
h.annex=[{name:'5号楼西侧相连体量（高度暂估）',p:[[129,422],[172,392],[159,373],[151,379],[144,367],[109,392]].map(detail),h:76}]
h.details='兆丰路以西、大木桥路以东，潮鸣东方北侧。西北为 2 号楼、东北为 1 号楼，3 号楼居中，4 号楼在东侧，5 号楼在西南。'
h.method='按百度地图楼座折线，结合卫星图和南侧公示总图调整，1 号楼沿地块东界向内微调。1、2、4、5 采用地图楼号，3 按中央楼位置判断。西侧相连体量独立计入遮挡，具体用途和高度待核。门牌与工程编号可能不同，层高和窗位为估算。'
if(!h.links.some(l=>l[0]==='中央楼及楼层'))h.links.push(['中央楼及楼层','https://finance.sina.com.cn/jjxw/2024-11-22/doc-incwxaaq3966761.shtml'],['交付及配套','https://sh.focus.cn/zixun/b860f1d514bd158d.html'])
center(h,126)
for(let [i,[x,y0,w]] of [[426,420,42],[399,493,42],[505,423,42]].entries())put(c.models[i],(i+1)+'#',north([x,y0]),-36,w,17,'公示总图工程楼号 · 百度影像辅助定位，楼号与地图标注可能不同')
c.method='以公示总图工程楼号为准，结合卫星图工地轮廓定位。北排西侧为工程 1#、西南为 2#、东侧为 3#。百度地图的 1、2 栋标注与工程编号顺序不同。按图示 21+1 层、80 米建模。'
center(c,100)
for(const [i,[num,x,z,w,ang]] of [[3,541,236,52,4],[2,598,287,45,-70],[1,578,341,38,-58]].entries())put(j.models[i],num===2?'中段':num+'号楼',north([x,z]),ang,w,15,'百度轮廓和卫星图估位 · 楼号对应关系待核')
j.method='沿兆丰路东侧按百度地图与卫星图重定位。北、南两栋采用地图标注，中段楼号待核。参考徐汇发布封顶信息按 26 层建模，高度约 80 米。'
center(j,119)
for(let [i,p] of [[406,303],[454,254]].entries())put(y.models[i],(i+2)+'号楼',west(p),-18,57,16,'卫星图施工轮廓估位，2、3 号楼东西关系未确认')
y.method='以枫林路及龙华中路附近路口配准，参照百度卫星图北侧两处在建体量与控规边界，东楼按边界向西南收进。暂设西侧为 2 号楼、东侧为 3 号楼。每栋 26 层，每层六段观察，门牌和窗位待核。'
center(y,132)
// Vector building centers in the G block, translated to north frame by common junctions.
for(let [i,p] of [[493,599],[651,490]].entries())put(g.models[i],i?'东楼':'西楼',north(p),-34,40,20,'龙华中路南侧楼座估位，门牌待核')
g.method='按龙华中路南侧两组地图轮廓和卫星图估位。东西为相对位置，地块线仅覆盖西侧一期。瑞宁路一侧楼栋与启元门牌的对应关系待核。层高暂按 3.7 米。'
center(g,153)
if(process.argv.includes('--write'))fs.writeFileSync('./projects.json',JSON.stringify(db))
else assert.deepEqual(db,JSON.parse(fs.readFileSync('./projects.json')))
