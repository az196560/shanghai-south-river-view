// Local metres. Existing outlines are retained unless replaced by a registered mass.
// Residential heights are scenarios within the published range, not surveyed elevations.
export function refine(context,rect){
 const byId=new Map(context.map(b=>[b.id,b]))
 function mass(id,name,top,p,tag=false){
  let b=byId.get(id)
  if(!b){b={source:4};context.push(b)}
  Object.assign(b,{name,top,houtan:true,tag})
  if(p)b.p=p
 }
 for(const [j,f] of [26,25,25,32,30,28].entries())
  mass(1269024699+j,'璟滨社区 '+[4,5,6,1,2,3][j]+'号',Math.round(f*3.05),null,j===4)
 for(const [j,f] of [[5,29],[6,29],[8,25],[9,26],[10,27],[11,32],[12,32]])
  mass(1269024700+j,'璟耀社区',Math.round(f*3.05),null,j===11)
 mass(1315336996,'璟耀社区',88,rect(123,-374,39,15,0))
 for(const id of [1315336994,1315336997,1315336998,1315336999,1269024713])
  mass(id,'社区配套',id===1269024713?15:10)
 mass(862247016,'环通商业广场 · 东塔',120,rect(-210,-811,65,26,18),true)
 mass(862247015,'环通商业广场 · 西塔',87,rect(-320,-796,55,26,18))
 mass(865188845,'环通商业广场 · 南塔',99,rect(-272,-737,60,26,-7))
 mass(null,'环通商业广场 · 裙房',16,rect(-265,-778,136,85,6))
 for(let [i,[x,z,w,d,a,h]] of [[-270,-390,38,53,-20,60],[-316,-448,52,35,-20,56],[-390,-409,32,49,-19,39],[-357,-353,48,24,-19,29]].entries())
  mass(null,'世博耀华商务中心 '+'ABCD'[i],h,rect(x,z,w,d,a),i===0)
}
