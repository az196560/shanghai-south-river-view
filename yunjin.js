// 188N-I-21. The marketing plan is rotated to the street grid. Only the design
// graphic is used for approximate physical storeys, not for sale numbers.
export function addYunjin(rows,rect){
 if(rows.some(p=>p.yunjin))return
 const files=[
  ['工程楼号与层数示意','https://n.sinaimg.cn/spider20260422/61/w1080h1381/20260422/d6e1-0c408aed701d0876ee1706803343937d.png'],
  ['销售楼号与户型分布','https://n.sinaimg.cn/spider20260617/393/w1080h913/20260617/fcea-27f23db4cbeecd58c4604839f68d52a9.jpg'],
  ['洋房约 300 ㎡ · 西侧样图','https://n.sinaimg.cn/spider20260617/213/w1080h733/20260617/c00c-1ccc556d0bbdd25971095ebe77588803.jpg'],
  ['洋房约 350 ㎡ · 东侧样图','https://n.sinaimg.cn/spider20260617/213/w1080h733/20260617/fb47-fa9159a1e2de19d5b236d81f4e96f7fe.jpg']
 ]
 const angle=-7.7,rad=angle*Math.PI/180
 const xy=(u,v)=>[-1761+.226*((u-677)*Math.cos(rad)-(v-793)*Math.sin(rad)),-163+.226*((u-677)*Math.sin(rad)+(v-793)*Math.cos(rad))]
 const [x,z]=xy(380,450)
 const a={name:'中海·云锦华庭',alias:'中海云锦路地块 · 云锦华庭 · WS5 单元 188N-I-21',yunjin:true,
  zone:'徐汇滨江南段',address:'徐汇区龙兰路268弄 · 云锦路站西北',year:2026,grade:'户型参考',area:'洋房、联排与叠拼',floors:'洋房 8–9 层 · 低层住宅 4 层',floorMax:9,x,z,lon:121.4717+x/95336,lat:31.16697-z/110878,radius:110,
  details:'西侧 4 幢洋房，东侧 8 排联排和 1 幢叠拼。销售图中，洋房 1、2、3、5 号对应工程 3、2、1、5 号。联排 6–11、19–32 号逐户排布。叠拼西侧 15 / 16 号、东侧 18 / 17 号，按上下两层一组估位。',
  method:'项目名、地块与许可据徐汇区公示。楼位按公开转载工程示意与销售分布图配准，销售编号未逐户绑定网签室号。洋房仅展示标准层面积参考，底复、顶复另标。层高、坐标、立面、镜像及观察点均为估算。南侧配套体量估算。',
  links:[['徐汇区地名批复','https://www.xuhui.gov.cn/xxgk/portal/article/detail?id=8a4c0c069a97abda019daf5fca041e8e&menuCode=xhxxgk_gtj_xmgl_xzxkjg'],['徐汇区地上规划许可证','https://www.xuhui.gov.cn/xxgk/portal/article/detail?id=8a4c0c069a97abda019db44705041eb1'],['工程图转载','https://finance.sina.com.cn/stock/estate/integration/2026-04-22/doc-inhvkiya9359607.shtml'],['户型与分布图转载','https://finance.sina.com.cn/stock/estate/zc/2026-06-17/doc-inicthnp7014706.shtml']],
  planFiles:files.slice(0,2),photos:files.map(([title,url],i)=>({title,url,src:'yj'+i})),pics:{'300':'yj2','350':'yj3'},planAreas:{300:300,350:350,400:400,470:470,530:530,290:290},
  polygon:[[55,126],[114,109],[350,109],[350,138],[677,138],[677,793],[198,793],[159,533],[175,516]].map(p=>xy(...p)),
  replaceIds:[798047437,798047438,798047439],models:[],
  annex:[{name:'云锦华庭 · 南侧配套',h:6.5,p:rect(...xy(359,755),69,11,angle)}]}
 function place(id,eng,u,v,w,d,f,types,more={}){
  const c=xy(u,v)
  a.models.push({id,eng,c,p:rect(...c,w,d,angle),angle,h:+(f*(f>4?3.65:3.85)).toFixed(2),f,types:types.map(String),source:'estimate',layoutNote:'工程 '+eng+' 号 · 按销售图估位，面积约数，层高与窗位估算',...more})
 }
 for(const [no,eng,u,v,w,f,area] of [[1,3,281,640,32,8,300],[2,2,260,438,35,9,350],[3,1,193,228,32,9,300],[5,5,407,240,35,9,350]])
  place(no+'号洋房',eng,u,v,w,18,f,[300,area],{flat:true})
 for(const [eng,n,v] of [[6,6,371],[7,8,483],[8,10,597],[9,31,192],[10,28,303],[11,25,414],[12,22,524],[13,19,635]]){
  const left=eng<9,nums=eng===9?[530,530]:left?[470,470]:[470,400,470]
  const width=left?54:eng===9?67:50
  nums.forEach((area,k)=>place((n+k)+'号联排',eng,(left?391:eng===9?533:520)+(k+.5)*width,v,width*.226-.24,13,4,[area],{villa:true,flatRoof:true}))
 }
 for(const [lo,hi,u] of [[15,16,568],[18,17,636]])place(lo+'/'+hi+'号叠拼',14,u,754,15,12,4,[290],{villa:true,flatRoof:true,pair:[lo,hi]})
 rows.push(a)
}
