import {districtData,world,towers,hits,annex,future} from '../model.js'
import fs from 'node:fs'
const read=f=>JSON.parse(fs.readFileSync('./'+f+'.json'))
const [d,h,a]=['city','heights','projects'].map(read)
districtData(a,d,h)
const map=world(d,h)
const sim=towers
const inside=(v,p)=>hits(v,[1,0],p).length%2
function crosses(p,b,loop=true){return p.some(([x,y],i)=>{if(!loop&&!i)return false;let [u,v]=p[(i+p.length-1)%p.length];return hits([x,y],[u-x,v-y],b).some(d=>d<1)})}
let errors=[]
for(const o of [...sim,...annex.filter(b=>/悦澜|21-0|5号楼西侧/.test(b.name))]){
 const poly=o.project?.polygon
 if((o.project?.trial||[27,31].includes(o.project?.index))&&poly&&o.p.some(v=>!inside(v,poly)))errors.push(['outside',o.name,o.c])
 for(const b of [...map.near,...future]){
 if(o===b||Math.hypot(o.c[0]-b.c[0],o.c[1]-b.c[1])>o.r+b.r)continue
 if(crosses(o.p,b.p)||inside(o.p[0],b.p)||inside(b.p[0],o.p))errors.push(['overlap',o.name,b.name||b.id])
 }
 for(let [w,p] of d.roads)if(w>=4&&crosses(p,o.p,false))errors.push(['road',o.name,w])
}
console.log(sim.length,errors);if(errors.length)process.exitCode=1

