import {mediaPlace,mediaSources,mediaLots,garden,oldLink,mediaRoad} from './mediaPort.js'
import {aerialTransit} from './aerial.js?v=20261220a'
import {transportPanel,findStop,nearest,anchor as transitPoint,present as transitVisible} from './transit.js?v=20261220a'
import {mapLabels} from './mapLabels.js?v=20261222a'
import {gSources,eastLot} from './gBlock.js'
import {areas,places,streetBlocks,kinds,zoneIndex,blockAt,bounds,prepare,temporary,evidence,districtRefs,heightNote,outline} from './explore.js?v=20261222a'
import {southPins,sources as southSources,lanes,trails,reserves} from './sanlin.js'
import {gestures,panDelta} from './gestures.js?v=20261217f'
import {parcels,streets} from './west.js?v=20261217f'
import {media,future,west,DEG,vec,projects,districtData,position,towardWater,clamp,bearing,lots,blocks,lookup,slot,unit,eye,names,phases,marks,towers,refs,world,scan,stats,hits} from './model.js?v=20261222a'
import {Scene} from './scene.js?v=20261222a'
const $=s=>document.getElementById(s),$$=s=>Array.from(document.querySelectorAll(s)),icon=id=>'<svg><use href="#'+id+'"/></svg>',mobile=()=>innerWidth<=760
const link=(url,s)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+s+'</a>'
const get=file=>fetch('./'+file+'.json?v=20261217f').then(r=>r.json())
let sales={},registry={doors:[],retired:[]}
let southPart='all'
let northToSouth=[],zones=[]
let overview=true,chosenZone='全部',nextMode='air'
let q={key:'',k:0,f:18,eye:1.6,shift:0,win:0,layout:'',flip:false}
let showHeights=false,filter='',region='全部',band='全部',currentSite,selectedYear='全部'
let map,urls,scene,frame=0,mode='air',plan=true,scale=1,rays=[],lastKey='',lastLook
let airTraffic=false,flatMap=false,mapYaw=0,travel=null
function transitInfo(selected=null){
 const t=lookup(q.key),center=overview?[ax,az]:t.c
 transportPanel({dialog,move:gotoTraffic,center,from:overview?'地图中心':esc(t.project?.name||names[t.ph])+' '+esc(keyName(t)),selected})
}
function gotoTraffic(o,flat){
 $('dialog').close()
 if(mode!=='air')setMode('air')
 $('showTraffic').checked=true
 if(o.lines)$('showLines').checked=true
 if(!flat&&o.kind!=='桥梁')airTraffic=true
 if(o.work||o.works?.length)plan=true
 travel=o;showHeights=false;mapYaw=0;flatMap=flat
 const large=o.shape==='arch'||o.shape==='stay',tube=o.kind==='隧道'
 ;[ax,az]=transitPoint(o);ay=large?55:12;pitch=large?-23:-39
 yaw=o.id==='lupu'?287:o.id==='xupu'?345:o.id==='nanpu'?25:o.id==='jiming'?295:342
 distance=flat?(tube?1870:large?1130:o.id==='jiming'?635:515):(large?1200:tube?1750:680)
 if(mobile())distance*=flat?(tube?1.55:1.07):1.38
 compact(mobile());syncMode();refresh()
}
function clearTraffic(){travel=null;show('travelCard',false)}

let zoom=1,yaw=0,pitch=0,distance=0,ax=0,az=0,ay=0
const inside=(p,s)=>s.some(([x,y,w,h])=>Math.abs(p[0]-x)<w&&Math.abs(p[1]-y)<h)
const set=(id,s)=>$(id).textContent=s
const val=(id,s)=>$(id).value=s
const show=(id,b)=>$(id).hidden=!b
function bar(el){el.style.setProperty('--pct',100*(+el.value-el.min)/Math.max(1,el.max-el.min)+'%')}
function note(t){if(t.external)return title(t);return names[t.ph]+' · '+t.id+'# '+slot(t,q.k).replace(' · ',' ')+' · '+q.f+'F'}
function dirName(v){return ['北','东北','东','东南','南','西南','西','西北'][Math.round(bearing(v)/45)%8]}
function title(t){if(t.model?.pair)return t.project.name+' · '+unit(q).type+' · '+q.f+'F';if(t.model?.points){
 const prefix=t.id.includes(' · ')?t.id.split(' · ')[0]+' · ':''
 return t.project.name+' · '+prefix+slot(t,q.k).replace(/号(0[12])$/, '号 $1 户')+' · '+q.f+'F'
}if(t.external)return t.project.name+(t.anchor?'':' · '+t.id+(t.model.samples===6?' '+slot(t,q.k):''))+' · '+q.f+'F';return names[t.ph]+' '+t.id+'# · '+(t.doors[q.k]?t.doors[q.k]+' 号'+(t.doors.filter(x=>x===t.doors[q.k]).length>1?slot(t,q.k).split(' · ').pop():''):slot(t,q.k))+' · '+q.f+'F'}
function compact(b){$('panel').classList.toggle('compact',b);$('summary').setAttribute('aria-expanded',!b);$('summary').querySelector('use').setAttribute('href',b?'#plus':'#min');$('panel').scrollTop=0;draw()}
function opt(v,n){return '<option value="'+v+'">'+n+'</option>'}
function polygon(p,fill,stroke='none',sw=1){return '<path d="M'+p.join('L')+'Z" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'}
function label(x,y,s,size,color='#41605d',weight=550){return '<text x="'+x+'" y="'+y+'" dominant-baseline="central" text-anchor="middle" fill="'+color+'" font-size="'+size+'" font-weight="'+weight+'">'+s+'</text>'}
function footprint(t,mini){
 const on=t.key===q.key,w=mini?17:11
 let a=t.c[0],b=t.c[1],fill=on?'#0b655c':mini?'#ccdcd6':'#bbcac5'
 let caption=mini&&showHeights?t.h+'':t.id
 if(showHeights&&mini&&!on)fill=t.h===80?'#70bfb0':t.h>80?'#a4b9c3':'#d6e1d9'
 return '<g class="block" data-key="'+t.key+'"><title>'+names[t.ph]+' '+t.id+(t.external?' · ':'# · ')+t.f+' 层 · '+t.h+' 米</title>'+polygon(t.p,fill,on?'#0d514b':'#a5bdb2',1.1)+'<rect x="'+(a-19)+'" y="'+(b-15)+'" width="38" height="30" fill="transparent"/>'+label(a,b,caption,w-(caption.length>2?2:0),on?'white':'#365b58',650)+'</g>'
}
function mini(){
 let {t}=unit(q),a=t.ph===1,ph=t.ph
 $('heightMode').setAttribute('aria-pressed',showHeights)
 set('heightMode',showHeights?'显示楼号':'显示楼高')
 if(t.external){localMap(t);return}
 let box=a?'-192 -221 370 247':'-160 -21 390 241'
 let r=a?[-146,-17]:[-119,21]
 $('mini').innerHTML='<svg viewBox="'+box+'"><g transform="rotate(-12.5)">'+label(r[0],r[1], '耀龙路',12)+'</g>'+polygon(lots[ph],'#fdfbf4','#c4d3ca',2)+towers.filter(x=>x.ph===ph).map(x=>footprint(x,true)).join('')+'<g transform="translate('+(a?137:197)+' '+(a?-173:30)+')">'+label(0,-22,'N',15)+'<path fill="#567973" d="M0-12L7 8 0 4 -7 8Z"/></g>'+label(a?117:-93,a?6:188,showHeights?'设计高 / 米':'工程楼号',13,'#74908b')+'</svg>'
}
function refresh(floorOnly=false){
 const {t,k,area,type,src,side,topDuplex,g}=unit(q),e=eye(q)
 set('chosen',(t.external?'':'澐启滨江 · ')+title(t))
 currentSite=t.project||projects.find(a=>a.ph===t.ph)
 show('prices',!t.origin)
 priceLabel(currentSite)
 const ext=t.external,geo=ext&&!currentSite.poly&&!currentSite.zt&&(!currentSite.stacks||t.sampling)
 set('sub',t.external&&t.project.refOnly?'仅供试算 · 实际楼层上限待核':ext?(t.anchor?'项目观察点 · ':(t.model.match||t.project.grade)+' · ')+t.f+' 层 · '+(t.model.approved?'图示高 ':'估高 ')+fmt(t.h)+' m':'德州路 '+(t.ph===1?777:778)+' 弄 · '+t.f+' 层 · 设计高 '+t.h+' m')
 if(!floorOnly){
  show('phases',!ext)
  show('heightMode',!t.anchor);show('peer',currentSite.grade==='推演楼位'||!!currentSite.checked)
  set('details',currentSite.checked||currentSite.grade==='推演楼位'?'楼位依据':ext?'项目资料与户型图':'楼高与总图')
  $$('#phases button').forEach(el=>el.classList.toggle('on',+el.dataset.ph===t.ph))
  let list=t.origin?[t]:towers.filter(b=>b.ph===t.ph).sort((a,b)=>a.id.localeCompare(b.id,'zh-CN',{numeric:true}))
  if(t.origin)set('details','建筑来源与估算方法')
  set('towerLabel',ext?(t.anchor?'定位':t.model.match?'楼栋 / 门牌':'楼栋 / 图斑'):'工程楼号')
  set('doorLabel',ext?(t.model.points?(t.sampling?'门牌侧视点':'图示户位'):t.sampling?'模拟位置':'户位参考'):'门牌与户位')
  set('floorTitle',ext&&!t.model.approved?'参考层':'自然层')
  $('tower').innerHTML=list.map(b=>opt(b.key,ext?(b.model?.plot==='07-02'?'07-02·':'')+b.id:b.id+'#')).join('');val('tower',t.key)
  $('door').innerHTML=t.doors.map((d,i)=>opt(i,slot(t,i))).join('');val('door',q.k)
  $('door').disabled=t.anchor;$('tower').disabled=t.anchor
  document.querySelector('.fields').hidden=!!t.anchor
  mini()
 }
 drawSlots(t)
 const floor=$('floor');floor.min=t.min;floor.max=t.f;floor.value=q.f;bar(floor)
 $('up').disabled=q.f===t.f;$('down').disabled=q.f===t.min
 set('floorN',q.f+' / '+t.f+' F');set('height','视点高约 '+e.y.toFixed(1)+' m')
 let inferred=t.ph===2&&type==='D',ref=t.ph===2&&type==='F'&&['8','9'].includes(t.id)
 set('layout',ext?(type?type+(area&&type!=area?' · '+area+' ㎡':area?' ㎡':''):t.anchor?'可移动观察点':'立面观察点'):(inferred?'推定 ':'')+(src||inferred||type==='E'?type+' · ':'')+(area?'约 '+area+' ㎡':t.f===4?'叠拼 · 户位示意':'户型待核'))
 set('btnName',geo?'位置与高度':'户型与窗位')
 const wins=geo?(Math.abs(t.model.angle||0)>45?['朝江','正立面','背立面']:['朝江','向南侧','向北侧']):ext?['客厅','卧室','朝江']:side?['客厅','卧室',side<0?'西侧窗':'东侧窗']:['客厅','卧室']
 $('windows').innerHTML=wins.map((n,i)=>'<button data-win="'+i+'" class="'+(i===q.win?'on':'')+'">'+n+'</button>').join('')
 let unsure=ext?(t.anchor?'点小地图可移动视点 · 缺楼栋轮廓，未计本盘自遮挡':t.model.layoutNote||'按建筑轮廓估算，立面取样位置不对应真实房号'):inferred?'12# 中间套 · D 型待核，按中间户立面估算':ref?'借用 F 型过程稿 · 门牌均面积约 195–196 ㎡':!t.doors[k]?'门牌待核 · 按相对户位模拟':topDuplex?'顶部楼层可能为复式，采用标准层窗位':!src?'暂无匹配户型图 · 按立面估算窗位':t.ph===2&&['3','5','7','8','12西','12东','13'].includes(t.id)?'门牌或左右户对应待核 · 估算窗位':(g?'客厅取侧向窗位 · ':'')+'按标准层估算窗位'
 if(t.project?.yunjin&&t.model.flat&&type.endsWith('复'))unsure=type+'楼层仅按分布图估计，未按标准层匹配户型'
 set('uncertain',t.key==='1-5'?'19、20 号按户型匹配，东西位置待核':unsure)
 $('enter').innerHTML=mode==='air'?icon('eye')+'进入窗景':mobile()?icon('eye')+'查看窗景':flatMap?icon('orth')+'返回俯视':icon('cube')+'返回鸟瞰'
 $('plan').setAttribute('aria-pressed',plan);$('plan').disabled=mode==='split';show('planBox',mode!=='split');show('layerMenu',false)
 show('splitter',mode==='split');show('hint',mode==='air');show('look',mode!=='air')
 set('notes',currentSite.trial?'住宅与灰蓝配套均为推演 · 两组都计入':(plan||mode==='split'?'砂金色为规划推演':'周边基底')+' · 窗景估算')
 $('openMap').title=overview?'查看项目分布':'查看控规地图'
 $('openMap').querySelector('span').textContent=overview?'两岸地图':'控规地图'
 if(overview)set('notes',plan?'砂金色为规划推演 · 窗景估算':'周边基底 · 窗景估算')
 scene.setFocus(q);draw()
}
function choose(key,k=0){
 const wasTravel=!!travel;clearTraffic()
 const wasHome=overview
 if(wasHome&&lookup(key)){
  outline(scene)
  overview=false;document.body.classList.remove('overview')
  set('hint',mapHint())
 }
 let t=lookup(key)
 if(!t)return
 let other=t.ph!==lookup(q.key).ph
 q={...q,key,k,manual:null,win:!other&&t.external&&t.sampling&&lookup(q.key).sampling?q.win:0,shift:0,layout:'',flip:false,f:clamp(q.f,t.min,t.f)}
 if(wasTravel||wasHome||mode!=='air'||other||t.external&&Math.hypot(ax-t.c[0],az-t.c[1])>470||!t.external&&Math.hypot(ax,az)>510)reset()
 refresh()
}
function floor(f){let t=lookup(q.key);q.f=clamp(+f,t.min,t.f);refresh(true)}
function visit(id){
 let scenes=[[-30,0,37,293,-30,mobile()?655:545],[352,1250,61,142,-23,1080],[-270,-690,63,333,-24,1100],[-1190,240,69,260,-21,1200],[-1523,-2421,98,242,-29,560],[-1550,-2250,115,336,-28,820],
 [-1190,-2350,60,333,-48,mobile()?2150:1410],[-1320,-2000,15,334,-57,640],
 [-1185,-2325,70,334,-46,670],[-928,-2498,30,326,-47,640],[-712,-2640,35,326,-47,610],[-1550,-2462,70,240,-45,485],[-40,-343,45,345,-46,670],[-240,-680,60,345,-45,1050]]
 if(id>=12){compact(true);set('notes','租赁住宅按 25–32 层范围推演 · 办公塔楼位置和高度为估算')}
 if(id===11)choose(projects.find(a=>a.name==='能建·西岸誉府').keys[0],0)
 if(id>=4&&id<=11){plan=true;showHeights=false;refresh();compact(true)}
 ;[ax,az,ay,yaw,pitch,distance]=scenes[id];draw()
}
function reset(){
 clearTraffic()
 if(overview&&zoneIndex(chosenZone)>=0){if(focusBlock)inspectBlock(focusBlock);else if(focusPlace)locate(focusPlace);else areaView(zoneIndex(chosenZone),category);return}
 if(overview&&chosenZone==='前滩南'){southView(southPart);return}
 if(overview){[ax,az,ay,yaw,pitch,distance]=[-600,180,30,340,-42,mobile()?2400:2070];draw();return}
 zoom=1;ax=-30;az=0;ay=37
 if(mode==='air'){
  let t=lookup(q.key)
  yaw=293;pitch=-30;distance=mobile()?655:545
  if(t.external){let a=t.project;ax=a.x;az=a.z;ay=Math.min(60,t.h*.36);yaw=t.waterYaw;pitch=-34;distance=(mobile()?1.4:1)*Math.max(450,(a.radius||130)*2.55)
   if(a.south||a.yunjin){yaw=a.yunjin?353:343;pitch=-48;distance=Math.max(410,(a.radius||150)*(mobile()?4.5:2.25))}
  }
 }
 else {yaw=eye(q).yaw;pitch=-6}
 draw()
}
function syncMode(){
 const selected=mode==='air'&&flatMap?'map':mode
 show('airTraffic',selected==='air')
 $('airTraffic').setAttribute('aria-pressed',airTraffic)
 $$('#mode button').forEach(el=>{
  const on=selected===el.dataset.mode
  el.classList.toggle('on',on);el.setAttribute('aria-pressed',on)
 })
 set('hint',mapHint())
}
function setProjection(flat){
 flatMap=flat;mapYaw=0
 if(!flat)distance=Math.max(115,distance)
 if(flat&&mobile()&&!overview)compact(true)
 if(mode!=='air'){setMode('air');return}
 syncMode();draw()
}
function setMode(m){
 mode=m;document.body.dataset.mode=m
 syncMode()
 compact(mobile()||mode==='split');reset();refresh()
}
function draw(){if(scene&&!frame)frame=requestAnimationFrame(render)}
function makeView(w,h){
 const air=mode==='air',e=eye(q),[sx,sz]=vec(yaw)
 let pos=air?[ax-sx*distance*Math.cos(DEG*pitch),ay-distance*Math.sin(DEG*pitch),az-sz*distance*Math.cos(DEG*pitch)]:[e.p[0],e.y,e.p[1]]
 let vf=air?clamp(2*Math.atan(1.00*h/w*.69)/DEG,37,66):clamp(2*Math.atan(Math.tan((mobile()?72:86)*DEG/2)*h/w/zoom)/DEG,18,98)
 if(air&&flatMap)return {pos:[ax,1000,az],yaw:mapYaw,pitch:-90,vf,distance,aerial:true,overview,ortho:true,mpp:2*distance*Math.tan(vf*DEG/2)/h}
 return {pos,yaw,pitch,vf,distance,aerial:air,overview,hf:2*Math.atan(Math.tan(vf*DEG/2)*w/h)/DEG}
}
function pin(x,y,text,style=''){let el=document.createElement('div');el.className='pin '+style;el.style.left=x+'px';el.style.top=y+'px';let b=document.createElement('b');b.textContent=text;el.append(b);$('markers').append(el);return el}
function points(view,i){
 if(view.ortho)return mapLabels($('markers'),scene,view,q,{mobile:mobile(),plan,scale,labels:$('labels').checked,heights:showHeights,focusBlock,focusPlace,traffic:$('showTraffic').checked,lines:$('showLines').checked,travel})
 let t=lookup(q.key),used=[],{x,y,w,h}=scene.viewport
 const small=mobile(),hud=view.aerial&&!document.body.classList.contains('clean')
 const underControls=(a,b)=>hud&&a>w-(small?204:410)&&b<(small?156:131)
 let ok=([a,b,vis])=>vis&&!underControls(a,b)&&a>x+(!mobile()&&!document.body.classList.contains('clean')?$('panel').offsetWidth+81:52)&&a<x+w-44&&b>y+50&&b<y+h-28
 if(view.aerial&&!overview){
  let center=t.anchor?(q.manual||t.c):t.c
  let pos=scene.project(center[0],t.anchor?eye(q).y+3:t.top+2,center[1])
  if(ok(pos)){pin(pos[0],pos[1],(t.external?(t.anchor?'观察点':t.id):t.doors[q.k]?t.doors[q.k]+' 号':t.id+'#')+' · '+(showHeights&&!t.anchor?fmt(t.h)+' m':q.f+'F'),'sel');used.push([...pos.slice(0,2),124,49])}
 }
 if(view.aerial&&travel?.kind==='桥梁'&&transitVisible(travel,plan)){
  const [tx,tz]=transitPoint(travel,plan)
  const [px,py,vis]=scene.project(tx,(travel.h||0)+6,tz)
  if(vis){pin(px,py,travel.name,'sel');used.push([px,py,129,42])}
 }
 if(view.aerial&&airTraffic){
  aerialTransit($('markers'),scene,view,plan,travel,used,mobile())
  // Keep ordinary place names clear of the compass and zoom controls.
  used.push([w-28,h-scene.shift[1]-145,94,151])
 }
 if(plan&&$('labels').checked&&!showHeights){
  for(const o of media){
   if(o.wing)continue
   const [tx,tz]=o.c,pos=scene.project(tx,o.top*scale+2,tz)
   if(!ok(pos)||inside(pos,used))continue
   if(view.aerial){
    if(Math.hypot(tx-ax,tz-az)>distance*.82||distance>1850||pos[0]<scene.shift[0]+65||pos[1]>h-scene.shift[1]-30)continue
   }else{
    const e=eye(q),a=Math.floor(bearing(Math.atan2(tx-e.p[0],e.p[1]-tz)/DEG))
    if(Math.hypot(tx-e.p[0],tz-e.p[1])>2400||rays[0][a].blocker!==o&&rays[0][a].first!==o)continue
   }
   const title='字节 '+o.lot+' · '+(scale===1?'限高':'推演')+fmt(o.top*scale)+' m'
   pin(pos[0],pos[1],title,'shops mediaTower')
   used.push([...pos.slice(0,2),mobile()?114:139,50])
  }
 }
 bankLabels(view,used,ok,t)
 if(view.aerial&&$('labels').checked&&Math.abs(ax)<2300&&az>1750&&!showHeights){
  const local=overview&&chosenZone==='前滩南',fav=local&&['parks','shops'].includes(southPart)
  const sites=projects.filter(a=>a.south&&(!local||southPart!=='east'&&southPart!=='west'||a.south===(southPart==='west'?'西区':'东区'))&&(overview||a!==t.project)).map(a=>[a.name,a.x,a.z,Math.max(...a.models.map(m=>m.h)), 'place'])
  const labels=southPins.map(([n,u,v,h])=>[n,u,v,h||3,/谷|港/.test(n)?'green':/商业|商住|商办/.test(n)?'shops':''])
  if(fav)labels.sort((a,b)=>Number(b[4]===(southPart==='parks'?'green':'shops'))-Number(a[4]===(southPart==='parks'?'green':'shops')))
  const priority=fav?[...labels,...sites]:[...sites,...labels]
  for(const [n,u,v,h,kind] of priority){
   const pos=scene.project(u,h+3,v)
   if(!ok(pos)||inside(pos,used)||pos[1]<y+110||pos[1]>y+scene.viewport.h-(mobile()&&!document.body.classList.contains('clean')?(overview?$('directory'):$('panel')).offsetHeight:0)-22||pos[0]>x+w-178&&pos[1]<y+185||Math.hypot(ax-u,az-v)>distance*.95)continue
   pin(pos[0],pos[1],n,kind)
   used.push([...pos.slice(0,2),mobile()?109:128,46])
   if(used.length>=(mobile()?6:13))break
  }
 }
 if(view.aerial&&$('labels').checked&&distance<1550)for(const b of map.context)if(b.tag){
  let p=scene.project(b.c[0],b.top+1,b.c[1])
  if(ok(p)&&!inside(p,used)){pin(p[0],p[1],b.name+' · 约'+b.top+'m','lev');used.push([...p.slice(0,2),156,41])}
 }
 if(view.aerial&&showHeights){
  for(let b of towers.filter(b=>b.ph===t.ph&&b!==t&&!b.anchor)){
   let p=scene.project(b.c[0],b.top+1,b.c[1])
   if(!ok(p)||inside(p,used)||p[0]>x+w-150&&p[1]<y+110)continue
   pin(p[0],p[1],b.id+(b.external?' ':'# ')+(b.external&&!b.model.approved?'约':'')+fmt(b.h)+' m',b.h===80?'lev80':'lev')
   used.push([...p.slice(0,2),mobile()?83:99,32])
  }
  return
 }
 if(!$('labels').checked||mode==='split')return
 let e=eye(q)
 for(let j of [13,14,15,8,0,3,4,12,10,5,2,1,6,7,9,11]){
  if(j>=13&&!plan)continue; if(j===12&&(!plan||view.aerial&&distance<820))continue;let [name,px,py,pz]=marks[j],pos=scene.project(px,j>=13?py*scale:py,pz);if(j>=13)name+=" · 约"+Math.round(py*scale)+" m"
  if(Math.hypot(px-view.pos[0],pz-view.pos[2])>3000||!ok(pos)||inside(pos,used)||pos[0]>x+w-170&&pos[1]<y+(view.aerial?210:118)||pos[1]<y+(mobile()?108:45))continue
  if(!view.aerial){
   let a=Math.floor(bearing(Math.atan2(px-e.p[0],e.p[1]-pz)/DEG)),r=rays[0][a]
   if(j===8&&!r.visible||j!==8&&r.firstD<Math.hypot(px-e.p[0],pz-e.p[1])*.85)continue
   if(pos[1]>y+h*.78)continue
  }
  if(view.aerial&&distance<780&&[6,7,9,11].includes(j))continue
  if(j===8||j===11){pin(pos[0],pos[1],name,'river')}else pin(pos[0],pos[1],name)
  used.push([...pos.slice(0,2),mobile()?104:130,44]);if(used.length>=(mobile()?4:7))break
 }
}
function render(){
 frame=0
 let W=$('stage').clientWidth,H=$('stage').clientHeight
 if(W!==scene.w||H!==scene.h)scene.resize(W,H)
 let clean=document.body.classList.contains('clean'),small=mobile(),split=mode==='split'
 let left=!small&&!clean&&!$('panel').classList.contains('compact')?$('panel').offsetWidth+22:0
 if(overview)left=!small&&!clean?$('directory').offsetWidth+22:0
 let bottom=overview?small&&!clean?$('directory').offsetHeight:0:small&&!clean?Math.min($('panel').offsetHeight,H*.60):0
 if(split)left=0
 let w=W-left,h=H-bottom
 let want=JSON.stringify([q,scale,plan,split])
 if(mode!=='air'&&lastKey!==want){
  rays=split?[scan(map,q,false),scan(map,q,true,scale)]:[scan(map,q,plan,scale)];lastKey=want
 }
 $('markers').replaceChildren()
 let view
 if(split){
  let vert=small&&h>w*.94
  $('splitter').classList.toggle('vertical',vert)
  $('splitter').style.bottom=bottom+'px'
  for(let i=0;i<2;i++){
   let ww=vert?w:w/2,hh=vert?h/2:h
   view=makeView(ww,hh);scene.render(vert?0:i*ww,vert?i*hh:0,ww,hh,view,q,!!i,scale)
  }
 }else{
  scene.panHeight=h;view=makeView(w,h)
  // Off-axis framing keeps the selected location centered beside the inspector.
  scene.render(0,0,W,H,{...view,shift:[left,bottom]},q,plan,scale)
  points(view,0)
 }
 const card=travel&&view.aerial&&transitVisible(travel,plan)&&(view.ortho?$('showTraffic').checked:airTraffic||travel.kind==='桥梁')
 show('travelCard',!!card)
 if(card)set('travelDetail',travel.name+(plan&&(travel.work||travel.works?.length)?travel.lines?.length?' · 换乘在建':' · 在建':'')+'  ›')
 lastLook=view
 $('needle').style.transform='rotate('+(-view.yaw)+'deg)'
 $('compass').title='朝向 '+dirName(view.yaw)+' '+Math.round(bearing(view.yaw))+'° · 点按朝北'
 show('ruler',!!view.ortho)
 if(view.ortho){
  const max=view.mpp*(small?85:128),base=10**Math.floor(Math.log10(max))
  const meters=base*(max>=5*base?5:max>=2*base?2:1)
  set('ruler',meters>=1000?meters/1000+' 千米':meters+' 米')
  $('ruler').style.width=meters/view.mpp+'px'
 }
 if(!view.aerial){
  const statsAll=rays.map(s=>stats(s,yaw,view.hf))
  $('look').querySelector('span').textContent='可见江面角宽 · 视角 '+Math.round(view.hf)+'°'
  set('degrees',statsAll.map(s=>s.seen+'°').join(' / '))
  let msg=statsAll.at(-1),angle=dirName(yaw)+' '+Math.round(bearing(yaw))+'°'
  set('occlude',angle+' · '+(split?'基底 / 规划，青色为可见江面':msg.main?'主要挡江物为'+msg.main:!msg.seen?'该方向未见黄浦江面':'青色为可见江面方向'))
  $('rays').innerHTML=Array.from({length:Math.round(view.hf)},(_,i)=>{let r=rays.at(-1)[Math.floor(bearing(yaw-view.hf/2+i))];return '<i style="background:'+(r.visible?'#168f98':r.end?'#d2ab73':'#dce3e1')+'"></i>'}).join('')
 }
 show('loading',false)
}

function zoomBy(r,x,y){
 if(mode==='air'){
  const prev=distance
  distance=clamp(distance/r,flatMap?40:115,3650)
  // Anchor a vertical zoom to the world location under the pointer or pinch.
  if(flatMap&&lastLook?.ortho&&x!=null){
   const box=scene.el.getBoundingClientRect(),[l,b]=scene.shift
   const dx=x-box.left-(box.width+l)/2,dy=y-box.top-(box.height-b)/2
   const [u,v]=panDelta(dx,dy,mapYaw,-90,distance-prev,lastLook.vf,scene.panHeight)
   ax+=u;az+=v
  }
 }else zoom=clamp(zoom*r,.63,3.1)
 draw()
}
function pick(x,y){
 if(mode!=='air'||!lastLook)return
 const {pos}=lastLook,cam=scene.camera,screen=scene.el.getBoundingClientRect()
 const point=cam.position.clone().set(2*(x-screen.left)/screen.width-1,1-2*(y-screen.top)/screen.height,.5).unproject(cam)
 let near=Infinity,chosen=null
 const all=overview||lastLook.ortho?[...towers,...map.context]:[...towers]
 if(plan)all.push(...media)
 for(const el of $$('#markers .mediaTower')){
  const r=el.getBoundingClientRect()
  if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){mediaInfo();return}
 }
 for(const el of $$('#markers .transport')){
  const r=el.getBoundingClientRect()
  if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){transitInfo(el.building);return}
 }
 // Parallel rays start at the clicked map position, not at the camera centre.
 if(lastLook.ortho){
  // Tags may be moved slightly off the roof to avoid overlaps. They share
  // canvas gestures, so a drag that starts on a tag still pans the map.
  for(const el of $$('#markers .building')){
   const r=el.getBoundingClientRect()
   if(el.building&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){chosen=el.building;break}
  }
  if(!chosen)for(const t of all){
   if(t.anchor||plan&&t.displaced||t.form==='hill'||t.top<=(chosen?.top??0))continue
   if(Math.abs(t.c[0]-point.x)>t.r||Math.abs(t.c[1]-point.z)>t.r)continue
   if(hits([point.x,point.z],[1,0],t.p).length%2)chosen=t
  }
  if(!chosen&&overview&&category==='街坊'){
   const b=blockAt(point.x,point.z)
   if(b)inspectBlock(b)
  }
 }else{
  const p=point.sub(cam.position).normalize(),r=Math.hypot(p.x,p.z)
  for(let t of all){
   if(t.anchor||plan&&t.displaced||t.form==='hill')continue
   if(Math.abs((t.c[0]-pos[0])*p.z-(t.c[1]-pos[2])*p.x)>r*t.r)continue
   const roof=t.media?t.top*scale:t.top
   let d=hits([pos[0],pos[2]],[p.x/r,p.z/r],t.p),top=(roof-pos[1])/p.y*r
   if(!d.length)continue
   let start=d[0],alt=pos[1]+start*p.y/r
   if(alt>roof&&d.at(-1)>=top&&top>start)start=top
   else if(alt>roof||alt<0)continue
   if(start<near){near=start;chosen=t}
  }
  if(!chosen&&overview&&p.y<0&&category==='街坊'){
   const b=blockAt(pos[0]-p.x*pos[1]/p.y,pos[2]-p.z*pos[1]/p.y)
   if(b)inspectBlock(b)
  }
 }
 if(chosen){
  if(chosen.media){mediaInfo();return}
  if(!chosen.key){pickContext(chosen);return}
  choose(chosen.key);if(mobile())compact(flatMap)
 }
}
function events(){
 $('content').addEventListener('error',event=>{
  const img=event.target
  if(img.tagName!=='IMG'||!img.isConnected)return
  const fallback=document.createElement('span')
  fallback.className='unavailable'
  fallback.textContent=img.closest('.gallery')?'查看来源':img.id==='floorpic'?'原图未加载，可用窗位示意图切换厅卧':'原图未加载，请查看来源'
  if(img.id==='floorpic')img.closest('#floorwrap').querySelectorAll('button').forEach(b=>b.hidden=true)
  img.replaceWith(fallback)
 },true)
 window.addEventListener('resize',draw)
 $('mode').onclick=e=>{let b=e.target.closest('[data-mode]');if(!b)return
  if(b.dataset.mode==='map'||b.dataset.mode==='air'){setProjection(b.dataset.mode==='map');return}
  if(overview){nextMode=b.dataset.mode;atlas();return}
  setMode(b.dataset.mode)}
 $('summary').onclick=()=>compact(!$('panel').classList.contains('compact'))
 $('phases').onclick=e=>{let b=e.target.closest('[data-ph]');if(b)choose(b.dataset.ph==='1'?'1-5':'2-6')}
 $('tower').onchange=e=>choose(e.target.value,Math.min(q.k,lookup(e.target.value).types.length-1))
 $('door').onchange=e=>choose(q.key,+e.target.value)
 $('mini').onclick=e=>{let b=e.target.closest('[data-key]');if(b)choose(b.dataset.key);else if(lookup(q.key).anchor)setManual(e)}
 $('slots').onclick=e=>{let b=e.target.closest('[data-slot]');if(b)choose(b.dataset.key,+b.dataset.slot)}
 $('browse').onclick=$('showAtlas').onclick=()=>{nextMode='air';atlas()}
 $('home').onclick=$('backToMap').onclick=()=>{if(location.hash)history.replaceState(null,'',location.pathname+location.search);home()}
 $('lookup').oninput=directory
 $('districts').onclick=e=>{
  const b=e.target.closest('[data-zone]');if(!b)return
  chosenZone=b.dataset.zone;southPart='all';category='住宅';focusPlace=focusBlock=null;outline(scene)
  const i=zoneIndex(chosenZone)
  if(i>=0){areaView(i);return}
  if(chosenZone==='前滩南'){southView('all');return}
  $('lookup').value='';directory();reset()
 }
 $('southNav').onclick=e=>{
  const b=e.target.closest('[data-part]');if(b)southView(b.dataset.part)
  const k=e.target.closest('[data-kind]');if(k)areaView(zoneIndex(chosenZone),k.dataset.kind)
 }
 $('results').onclick=e=>{
 const target=e.target.closest('button')?.dataset
 if(!target)return
 if('mediaInfo' in target){mediaInfo();return}
 if('mediaSite' in target||target.poi!=null&&places[+target.poi]===mediaPlace){visitMedia();return}
 if(target.poi!=null){locate(places[+target.poi]);return}
 if(target.block!=null){inspectBlock(bounds[+target.block]);return}
 if(target.object!=null){pickContext(focusBlock.objects[+target.object]);return}
 if('backblocks' in target){areaView(zoneIndex(chosenZone),'街坊');return}
 if('bankinfo' in target){infoBank(zoneIndex(chosenZone));return}
 const place=e.target.closest('[data-place]');if(place){const v=southPlaces.find(v=>v[0]===place.dataset.place);[ax,az]=v.slice(1,3);distance=(mobile()?1.6:1)*v[3];ay=14;yaw=342;pitch=-51;draw();return}
 if(e.target.closest('[data-sources]')){southInfo();return}
 const item=e.target.closest('[data-project]');if(item)jumpTo(projects[+item.dataset.project])}

 $('dialog').addEventListener('close',()=>{nextMode='air'})
 $('heightMode').onclick=()=>{showHeights=!showHeights;mini();draw()}
 $('details').onclick=projectSheet;$('peer').onclick=peers
 $('floor').oninput=e=>floor(e.target.value)
 $('up').onclick=()=>floor(q.f+1);$('down').onclick=()=>floor(q.f-1)
 $('windows').onclick=e=>{if(e.target.dataset.win!=null){q.win=+e.target.dataset.win;q.shift=0;if(mode!=='air')reset();refresh()}}
 $('enter').onclick=()=>{if(mode!=='air'&&mobile())compact(true);else setMode(mode==='air'?'win':'air')}
 $('clear').onclick=()=>{document.body.classList.toggle('clean');draw()}
 $('reset').onclick=()=>{mapYaw=0;reset()}
 $('zoomin').onclick=()=>zoomBy(1.25);$('zoomout').onclick=()=>zoomBy(.8)
 $('compass').onclick=()=>{if(mode==='air'&&flatMap)mapYaw=0;else yaw=0;draw()}
 $('airTraffic').onclick=()=>{airTraffic=!airTraffic;syncMode();draw()}
 $('plan').onclick=()=>{plan=!plan;refresh()}
 $('layersBtn').onclick=()=>show('layerMenu',$('layerMenu').hidden)
 $('labels').onchange=draw
 $('transport').onclick=()=>transitInfo()
 $('travelDetail').onclick=()=>transitInfo(travel)
 $('travelClose').onclick=()=>{clearTraffic();reset();draw()}
 $('showTraffic').onchange=()=>{if(!$('showTraffic').checked)$('showLines').checked=false;draw()}
 $('showLines').onchange=()=>{if($('showLines').checked)$('showTraffic').checked=true;draw()}
 $('westInfo').onclick=westGuide
 $('scale').oninput=e=>{scale=+e.target.value/100;bar(e.target);set('percent',e.target.value+'%');set('scenario','字节跳动 R-1 / R-3 按 '+fmt(scale*80)+' / '+fmt(scale*120)+' m 推演。总部约 '+Math.round(195*scale)+' m，金融城 D 主塔约 '+Math.round(290*scale)+' m。上钢沿江约 '+Math.round(24*scale)+' m，后排约 '+Math.round(48*scale)+' m。东侧最高约 '+Math.round(96*scale)+' m，北侧约 '+Math.round(168*scale)+' m。')}
 $('scale').onchange=()=>{if(!plan){plan=true;$('plan').setAttribute('aria-pressed',true);set('notes','砂金色为规划推演 · 窗景估算')}draw()}
 $('scale').oninput({target:$('scale')})
 $('byFloor').onclick=byFloor;$('openMap').onclick=()=>overview?atlas():openMap();$('about').onclick=about;$('layoutBtn').onclick=layout
 $('dismiss').onclick=()=>$('dialog').close()
 $('dialog').onclick=e=>{if(e.target===$('dialog')&&e.target.getBoundingClientRect().left>e.clientX)$('dialog').close()}
 const el=$('scene')
 gestures(el,{
  air:()=>mode==='air',start:()=>show('layerMenu',false),scale:zoomBy,tap:pick,
  pan(dx,dy){
   const [x,z]=panDelta(dx,dy,flatMap?mapYaw:yaw,flatMap?-90:pitch,distance,lastLook?.vf||50,scene.panHeight||el.clientHeight)
   ax+=x;az+=z;draw()
  },
  turn(dx,dy){
   if(mode==='air'&&flatMap){mapYaw=bearing(mapYaw-dx*.27);draw();return}
   yaw=bearing(yaw-dx*(mode==='air'?.27:.2/zoom));pitch=clamp(pitch+dy*(mode==='air'?.17:.16/zoom),mode==='air'?-89:-76,mode==='air'?-5:70)
   draw()
  }
 })
 el.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(-clamp(e.deltaY,-250,250)*.0015),e.clientX,e.clientY)},{passive:false})
 el.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){let d=e.key==='ArrowLeft'?-5:5;if(mode==='air'&&flatMap)mapYaw+=d;else yaw+=d}else if(e.key==='ArrowUp')floor(q.f+1);else if(e.key==='ArrowDown')floor(q.f-1);else return;e.preventDefault();draw()}
}
async function start(){
 let [d,h,p,a,records,official]=await Promise.all(['city','heights','plans','projects','prices','registry'].map(get))
 sales=records;registry=official
 $('prices').onclick=()=>priceSheet(currentSite)
 districtData(a,d,h);for(const row of a)row.distance=towardWater([row.x,row.z],d.river).dist;set('nSites',projects.length)
 map=world(d,h);prepare(map);urls=p;scene=new Scene($('scene'),map)
 // Keep source indices intact for shared URLs, tower lookup and price records.
 // Positive z points south. Assign numbers once, before applying any filters.
 northToSouth=[...projects].sort((a,b)=>a.z-b.z||a.x-b.x)
 northToSouth.forEach((a,i)=>a.mapNo=String(i+1).padStart(2,'0'))
 zones=['全部',...new Set(northToSouth.map(a=>a.zone))]
 q.key=northToSouth[0].keys[0];events()
 function readHash(){
  const params=new URLSearchParams(location.hash.slice(1)),id=params.get('tower')
  if(params.has('airTraffic')){airTraffic=true;flatMap=false}
  let t=lookup(id)
  if(!t&&params.has('site')){let a=projects[Number(params.get('site'))-1];if(a)t=lookup(a.keys.find(k=>lookup(k).id==='31-02·3西')||a.keys[a.defaultTower??0])}
  if(params.get('mode')==='map'){flatMap=true;mapYaw=0}
  else if(params.get('mode')==='air')flatMap=false
  if(!t&&(!params.has('mode')||params.get('mode')==='map'||params.has('transport')||params.has('bytedance')))home()
  else if(!t)choose(northToSouth[0].keys[0])
  if(t){
   choose(t.key,clamp(parseInt(params.get('slot'))-1||0,0,t.types.length-1))
   q.f=clamp(parseInt(params.get('floor'))||18,t.min,t.f)
   q.win=clamp(parseInt(params.get('win'))||0,0,t.external||unit(q).side?2:1)
  }
  setMode(['air','split','win'].includes(params.get('mode'))?params.get('mode'):'air')
  if(t&&params.has('bytedance')&&mode!=='air'){
   const {p}=eye(q)
   yaw=bearing(Math.atan2(mediaPlace[3]-p[0],p[1]-mediaPlace[4])/DEG)
   pitch=-2
   draw()
  }
  if(mode==='air'&&/^(?:[4-9]|1[0-3])$/.test(params.get('area')))visit(+params.get('area'))
  else if(!t&&params.has('bytedance'))visitMedia()
  else if(!t&&params.has('bank')){
   const i=areas.findIndex(a=>a[1]===params.get('bank'))
   if(i>=0){
    const p=places.find(v=>v[0]===i&&v[2]===params.get('place'))
    areaView(i,p?.[1]||params.get('kind'))
    if(p)locate(p)
   }
  }
  else if(params.has('transport')){
   const o=findStop(params.get('transport'))
   if(o)gotoTraffic(o,params.get('mode')!=='air')
   else transitInfo()
  }
  else if(!t&&params.has('south'))southView(params.get('south'))
  else if(params.has('west'))westGuide()
  else if(params.has('new'))atlas(true)
  else if(params.has('prices'))priceSheet(currentSite)
  else if(t&&params.has('proof'))projectSheet()
  else if(t&&params.has('peers')&&(t.project?.checked||t.project?.grade==='推演楼位'))peers()
  else if(params.has('atlas'))atlas()
  else if(t&&mode==='air')compact(flatMap&&mobile())
 }
 window.addEventListener('hashchange',readHash);readHash()
}
function error(err){show('loading',true);set('loading','地图暂时无法渲染 · '+err.message);console.error(err)}
window.addEventListener('error',e=>error(e.error||e))
start().catch(error)

const portal='https://shanghai.tianditu.gov.cn/xg/map.html',pdf='https://www.pudong.gov.cn/zwgk/14523.gkml_ywl_pzgh_pzgh/2022/311/267315/1b45412536a240d7bfcbc635679523bc.pdf',plan1='https://ghzyj.sh.gov.cn/nw2268/20250801/ae295667b2164e3297b8ce2f0c6f6e61.html',plan2='https://ghzyj.sh.gov.cn/nw2268/20260119/9fecf7a926f1402c901bae6ad052aa60.html',catalog=ph=>'https://sh.newhouse.fang.com/loupan/'+(ph===1?'1210209492':'1210223124')+'/photo/list_900.htm'
function dialog(title,body){$('dialog').classList.toggle('atlas',title==='沿江新盘');set('dialogTitle',title);$('content').innerHTML=body;if(!$('dialog').open)$('dialog').showModal();$('dialog').scrollTop=0}
const spots={hx10:[22,33,36,67],hx11:[70,62,44,62],hx12:[22,33,36,67],hx15:[51,62,28,64],hx16:[50,62,72,64],hx17:[29,58,73,64],hx18:[46,64,77,65],hx19:[52,41,48,70],hx110:[73,60,26,65],hx20:[27,54,65,62],hx21:[54,61,24,65],hx22:[59,63,27,65],hx23:[47,60,24,63],hx24:[56,61,26,63],hx25:[67,60,41,63]}
function planImage(src,flip){
 let coords=spots[src].map((v,i)=>flip&&i%2===0?100-v:v)
 return '<div id="floorwrap"><img id="floorpic" class="'+(flip?'refFlipped':'')+'" alt="参考户型图"  src="'+esc(urls[src])+'">'+[0,1].map(i=>'<button class="hot '+(i===q.win?'active':'')+'" data-spot="'+i+'" style="left:'+coords[i*2]+'%;top:'+coords[2*i+1]+'%">'+['厅','卧'][i]+'</button>').join('')+'</div><small>户型示意 · '+(flip?'按户位镜像，文字见原图':'采用原图方向')+' · 点选厅卧</small>'
}
function layout(){
 if(lookup(q.key).external){externalLayout();return}
 const {t,k,type,area,src,flip,g,side,living,bed}=unit(q),e=eye(q),u=src?urls[src]:''
 let presets=Object.entries(refs[t.ph]).filter(([id,x])=>x[1]&&['G1','G2'].includes(type)&&['G1','G2'].includes(id)),optlist=opt('','按楼栋与楼层推算')+presets.map(([id,r])=>opt(id,id+' · '+r[0]+' ㎡')).join('')
 let diagram='<svg viewBox="0 0 210 154"><rect x="15" y="14" width="180" height="117" rx="5" fill="#e7ece7" stroke="#87a19d" stroke-width="2"/>'
 for(let i=0;i<3;i++){
  if(i===2&&!side)break
  let on=q.win===i,p=(i===0&&g||i===2)?[side===1?195:15,i===2?(type==='A'?102:82):(type==='A'?61:40)]:[15+180*(i===0?living:bed),131]
  let [x,y]=p
  diagram+='<circle cx="'+x+'" cy="'+y+'" r="6" fill="'+(on?'#0c635d':'#a4ada6')+'" stroke="white" stroke-width="2"/>'+label(i===2||i===0&&g?(side===1?166:44):clamp(x,33,177),i===2||i===0&&g?y:112,['客厅','卧室','边窗'][i],12,on?'#0c635d':'#697975')
 }
 diagram+=label(105,36,'窗位示意',13)+label(105,147,'主立面',11)+'</svg>'
 dialog('户型与窗位','<strong>'+note(t)+'</strong><p>'+(src?type+' 户型 · 约 '+area+' ㎡'+(flip?' · 参考图镜像':''):'暂无对应户型图，按立面分段估算')+'</p><div class="flexplan"><div>'+(u?planImage(src,flip)+link(u,'房天下原图'):'<p>当前户位未能匹配到可靠的公开图纸。</p>')+link(catalog(t.ph),'户型图库')+'</div><div class="planInfo">'+diagram+'<small>当前窗外朝向约 '+dirName(e.yaw)+' '+Math.round(e.yaw)+'°。图中圆点表示可选视点，忽略室内隔墙。</small></div></div><div class="seg" id="viewPick">'+$('windows').innerHTML+'</div>'+(presets.length>1?'<label>叠层参考户型<select id="variant">'+optlist+'</select></label>':'')+'<div class="line"><label for="shift">沿窗微调</label><b id="shiftN"></b></div><input type="range" id="shift" min="-35" max="35" value="'+q.shift+'"><div class="line"><label for="eyelevel">眼睛离地</label><b id="eyeN"></b></div><input id="eyelevel" type="range" min="1" max="1.9" step=".05" value="'+q.eye+'">'+(src&&!g?'<div class="line"><label><input type="checkbox" id="reverse" '+(q.flip?'checked':'')+'>切换左右镜像</label></div>':'')+'<p>窗位按户型图估读。左右户、标准层和复式的对应可能有差异，边窗仅模拟该侧外墙的观察点。调整对当前户位即时生效。</p><button class="primary" id="apply">进入此窗景</button>')
 if($('floorwrap'))$('floorwrap').onclick=e=>{if(e.target.dataset.spot!=null){q.win=+e.target.dataset.spot;q.shift=0;if(mode!=='air')reset();refresh();layout()}}
 $('viewPick').onclick=e=>{if(e.target.dataset.win!=null){q.win=+e.target.dataset.win;q.shift=0;if(mode!=='air')reset();refresh();layout()}}
 if($('variant')){val('variant',q.layout);$('variant').onchange=e=>{q.layout=e.target.value;refresh();layout()}}
 if($('reverse'))$('reverse').onchange=()=>{q.flip=!q.flip;refresh();layout()}
 function change(){
  q.shift=+$('shift').value;q.eye=+$('eyelevel').value;bar($('shift'));bar($('eyelevel'))
  set('shiftN',q.shift+'% · 相对本户面宽或进深');set('eyeN',q.eye.toFixed(2)+' m');refresh(true)
 }
 $('shift').oninput=$('eyelevel').oninput=change;change()
 $('apply').onclick=()=>{$('dialog').close();setMode('win')}
}
function openMap(){
 if(lookup(q.key).external){districtPlan();return}
 let t=lookup(q.key),e=eye(q),[x,z]=e.p,angle=mode==='air'?e.yaw:yaw,lon=121.47170+x/95300,lat=31.16697-z/110870
 let vv='<svg id="zmap" viewBox="-570 -501 982 855">'
 for(let p of map.parks)vv+=polygon(p,'#c6dfb4')
 for(let p of [map.river,...map.water])vv+=polygon(p,'#83b6c1')
 for(let [w,p] of map.roads)if(w>=6&&p.some(([x,z])=>x>-600&&x<450&&Math.abs(z)<370))vv+='<path d="M'+p.join('L')+'" stroke="white" stroke-width="'+w+'" fill="none"/>'
 for(let [id,p]of blocks){
  let cx=p.reduce((a,x)=>a+x[0],0)/p.length,cz=p.reduce((a,x)=>a+x[1],0)/p.length
  vv+=polygon(p,['05-4','08-2'].includes(id)?'#f5e3b6':'#efd0ba','#fff',3)+label(cx,cz-9,id,22)+label(cx,cz+16,['05-4','08-2'].includes(id)?'住宅':['06-1','09-2'].includes(id)?'商住混合':'商办等',18)
 }
 for(let i of [1,2])vv+=polygon(lots[i],'#f6e9bf','#fff',2)
 vv+=towers.filter(t=>!t.external).map(t=>footprint(t,false)).join('')
 let p=[[x,z],...Array.from({length:31},(_,i)=>vec(angle-45+3*i).map((v,j)=>v*460+e.p[j]))]
 vv+=polygon(p,'#008c811e','#1b877c',1.7)+'<circle cx="'+x+'" cy="'+z+'" r="8" fill="#0b655c" stroke="white" stroke-width="3"/>'
 vv+=label(-500,82,'黄浦江',20,'white')+label(-34,-209,'07-1 · 一期',19)+label(75,205,'04-1 · 二期',19)+label(5,-2,'德州路',16)+label(-152,316,'川杨河',18,'white')+label(353,-293,'N ↑',21)+'<path d="M224 299h100m-100-6v12m100-12v12" stroke="#285452" stroke-width="3"/>'+label(274,275,'100 m',17)+'</svg>'
 dialog('控规地图',vv+'<p><b>'+note(t)+'</b> · 扇面表示以当前朝向为中心的 90° 水平范围，不扣除遮挡。点住宅可切换楼栋。</p><p>按上海详细规划「一张图」公众版耀龙路与德州路交叉口图面重绘，黄为住宅，橙为商办或混合用地，绿为公园绿地。灰色区域未逐块核对。估算视点 WGS84 约 '+lat.toFixed(5)+'° N，'+lon.toFixed(5)+'° E。</p>'+link(portal,'官方控规系统')+link(pdf,'街坊控规 PDF')+link('https://www.google.com/maps/@'+lat.toFixed(6)+','+lon.toFixed(6)+',17z/data=!3m1!1e3','卫星影像对照')+link('https://www.openstreetmap.org/#map=17/'+lat.toFixed(6)+'/'+lon.toFixed(6),'现有路网')+'<h3>待建地块怎么模拟</h3><p>03、06、09 街坊按滨江首排整体不超过 24 米、后排低于 50 米的要求，示例取 24 米和 48 米。05-4、08-2 和 13-1 图则高度分别为 80、100 和 180 米，示例最高取 80、96 和 168 米。砂金色体块仅用于测试高度和遮挡，落位、间距和体量均为假设。</p>')
 $('zmap').onclick=ev=>{let a=ev.target.closest('[data-key]');if(a){choose(a.dataset.key);openMap()}}
}
function about(){
 dialog('资料与精度','<p><b>模型以米为单位。可比较楼栋和楼层之间的视线差异，不能据此认定某一套房的交付江景。</b></p><h3>01　楼位和建筑高度</h3><p>新增项目以项目资料页列明的出处为准。地图楼栋、销售示意图、项目观察点的精度不同。示意层高优先采用项目资料，缺失时按约 3.15 米估算。推演楼位采用地块内的假设排布。楼位依据中可查看参考边界和数据来源。两种场景均含模拟住宅及本盘配套，规划开关只控制另列的周边推演。西岸新增塔楼位置为估算。</p><p>澐启滨江根据上海市规划和自然资源局两期项目总平面图，按比例尺和道路交叉口配准，人工提取楼栋轮廓、朝向、设计高度和层数。12# 的东西两翼分开选择。未取得竣工测绘、逐层 CAD 或窗框坐标，平面位置可能有数米以上偏差。立面、屋顶、绿化和配套为示意。</p>'+link(plan1,'07-1 总图 · 2025.08')+link(plan2,'04-1 总图 · 2026.01')+'<h3>02　用地与周边规划</h3><p>用地边界参考上海详细规划一张图公众版和浦东官方控规图则。两期住宅均按建成体量显示。周边基底以公开地图为准，不代表当日施工进度。规划开关增减中能建上海总部、西岸金融城 C、D、E 街坊体块、03、06、09、05、08、13 街坊的示意建筑及西岸星穹，隐藏与推演重叠的旧体块，未纳入所有未来项目。西岸星穹按市政府披露的半径 30 米在梦中心以南示意定位，未纳入江面角宽计算。</p>'+link(portal,'详细规划一张图')+link(pdf,'浦东新区控规文件')+link('https://www.pudong.gov.cn/zwgk/14523.gkml_ywl_gsxx_ghcags/2025/206/342751.html','05 / 08 街坊深化草案')+link('https://www.shanghai.gov.cn/nw9820/20260826/387370d2132e426bab8fd1d36ed3f157.html','西岸星穹 · 市府发布会')+westText()+'<h3>03　户位和层高</h3><p>工程楼号与门牌参照销售分布图和网上房地产预售清单。室号存在跳号，按自然层选择。户型按面积与户位匹配参考版本，部分二期门牌和左右户推定。叠拼按面宽分段。个别底层、复式、顶层可能没有独立房源。</p><p>一期、二期起算高度分别取路面以上 1.15 和 3.35 米。有架空层时按 4.5 米估算，其余楼层均分。视点位于外墙外约一米，以避开模型自身，默认眼高 1.6 米。厅卧位置按图估读，无图时按立面比例推定。</p>'+link(catalog(1),'一期户型图')+link(catalog(2),'湾屿户型图')+link('https://sh.newhouse.fang.com/loupan/1210209492/photo/','一期楼栋图')+link('https://sh.newhouse.fang.com/loupan/1210223124/photo/','二期楼栋图')+'<h3>04　江面角宽</h3><p>每隔 1° 从视点向黄浦江投射一条方位线，计算 2.6 公里内远端江面与视点的连线能否越过途中建筑。只统计当前水平视角内可见一部分江面的方位数，忽略俯仰、栏杆、窗框、树木和室内遮挡。青色表示可见，砂色表示被挡，灰色表示该方向未采到江面。视线可越过窗框转动，回正请点定位图标。</p><h3>05　城市数据及许可</h3><p>原始道路、水系、绿地及 8,243 个建筑轮廓来自 OpenStreetMap，已裁剪、投影与简化。其中 75 个带地图高度，202 个按层数折算，6,884 个采用 GlobalBuildingAtlas 楼高估计，其余 1,082 个按类型或示意高度处理。单独建模的楼盘已替换部分原始轮廓，前滩中心另加塔楼简模。水位、地面高差和远景均有简化。</p>'+link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors · ODbL')+link('./city.json','地理数据')+'<p>Zhu 等，GlobalBuildingAtlas，经 Taylor Geospatial 分发。按 OSM 编号匹配并取整至 0.1 米，仅供非商业研究。</p>'+link('https://github.com/zhu-xlab/GlobalBuildingAtlas','GlobalBuildingAtlas')+link('https://source.coop/tge-labs/globalbuildingatlas-lod1','数据源')+link('https://creativecommons.org/licenses/by-nc/4.0/','CC BY-NC 4.0')+link('./heights.json','高度数据')+link('./three-license.txt','Three.js · MIT'))
}

function byFloor(){
 let {t,k}=unit(q),a=mode==='air'?eye(q).yaw:bearing(yaw)
 let modeText=$('windows').children[q.win].textContent
 dialog('逐层对比','<strong>'+esc(names[t.ph])+' '+t.id+(t.external?' · ':'# · ')+slot(t,k)+' · '+modeText+'</strong><p>固定朝向 '+dirName(a)+' '+Math.round(a)+'°，水平视角 86°。每行表示自然层，点击可从该层查看窗景。</p><small>按当前窗位与眼高测算。规划计入上钢周边、中能建总部与金融城 C、D、E 街坊示意，F、G 地图建筑计入基底。规划高度比例为 '+Math.round(scale*100)+'%，青色为叠加规划后能看见江面的角宽，米黄色为减少的角宽。结果按 1° 取样，受楼位和高度估算影响。</small><div id="floorList"><div class="axis"><span>楼层</span><span>可见江面角宽</span><span>基底</span><span>规划</span></div><div id="floorItems">正在逐层计算…</div></div><small>楼层按物理高度排序，不对应可售套数。主场景随屏幕宽度和缩放调整视角，与本表固定 86° 的读数可能不同。</small>')
 let list=$('floorItems'),f=t.f,html=''
 function step(){
  if(!list.isConnected||!$('dialog').open)return
  for(let rep=0;rep<6&&f>=t.min;rep++,f--){
   const p={...q,f},vals=[false,true].map(on=>stats(scan(map,p,on,scale),a,86).seen)
   html+='<button data-to="'+f+'" class="floorRow '+(f===q.f?'current':'')+'"><b>'+f+' F</b><i style="background:linear-gradient(to right,#168e88 0 '+(vals[1]*100/86)+'%,#e2b677 '+(vals[1]*100/86)+'% '+(vals[0]*100/86)+'%,#e7eeeb '+(vals[0]*100/86)+'%)"></i><span>'+vals[0]+'°</span><strong>'+vals[1]+'°</strong></button>'
  }
  list.innerHTML=html
  if(f>=t.min)requestAnimationFrame(step)
 }
 list.onclick=e=>{
  let row=e.target.closest('[data-to]');if(!row)return
  $('dialog').close();floor(+row.dataset.to);setMode('win');yaw=a;draw()
 }
 requestAnimationFrame(step)
}

// The project index, the small site plan and the view cone share one metric coordinate system.
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt=n=>Number(n.toFixed(2))
const keyName=t=>t.id+(t.external?'':'#')
const dot=(x,y,r,color,edge='white',sw=1.6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'" stroke="'+edge+'" stroke-width="'+sw+'"/>'
const linePath=(p,w,c)=>'<path d="M'+p.join('L')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const levels={'推演楼位':'#ab672c','项目定位':'#a06538','楼栋轮廓':'#4a7193','户型参考':'#076861'}
const codeLabel=u=>u.type==='X'?'待核':u.type==='S'?'叠拼':u.type==='D'&&u.t.ph===2?'D ?':u.type
function drawSlots(t){
 const wings=t.ph===2&&t.id.startsWith('12')?[lookup('2-12西'),lookup('2-12东')]:[t]
 const slots=wings.flatMap(a=>a.types.map((v,k)=>({a,k,u:unit({...q,key:a.key,k,layout:a===t&&k===q.k?q.layout:'',f:Math.min(q.f,a.f)})})))
 show('slots',!t.anchor)
 $('slots').style.gridTemplateColumns=slots.map(({a,k})=>'minmax(0,'+(Math.max(.17,a.cuts[k+1]-a.cuts[k]))+'fr)').join(' ')
 $('slots').innerHTML=slots.map(({a,k,u})=>{
  let role=position(a,k),caption=codeLabel(u),on=a===t&&q.k===k
  if(slots.length>4)role=role.replace('中间套 ','中').replace('边套','边')
  return '<button data-slot="'+k+'" data-key="'+a.key+'" aria-pressed="'+on+'" title="'+keyName(a)+' · '+slot(a,k)+'"><b>'+esc(caption||role)+'</b>'+(caption?'<small>'+esc(role)+'</small>':'')+'</button>'
 }).join('')
}
function mapGround(cx,cz,width,height,overview=false){
 const near=p=>p.some(([x,z])=>Math.abs(x-cx)<width*.58&&Math.abs(z-cz)<height*.6)
 let html='<rect x="'+(cx-width/2)+'" y="'+(cz-height/2)+'" width="'+width+'" height="'+height+'" fill="#edf1eb"/>'
 for(const [,p] of streetBlocks)if(near(p))html+=polygon(p,'#e8e8df','#fcfcf9',1)
 for(let p of map.parks)if(near(p))html+=polygon(p,'#cedfc4')
 for(let p of map.water)if(near(p))html+=polygon(p,'#99c4ce')
 html+=polygon(map.river,'#80b4c0','#c3ddd6',overview?30:5)
 for(let [w,p] of map.roads)if(w>=(overview?10:5)&&near(p))html+=linePath(plan&&p===map.roads[oldLink][1]?mediaRoad:p,overview?Math.max(w,16):w,'#fff')
 if(plan&&near(garden)){
  html+=polygon(garden,'#c9e1bb')
  for(const o of media)html+=polygon(o.p,o.wing?'#e4c292':'#c28544')
 }
 if(!overview&&cz+height/2>2000){
  for(const p of trails)if(near(p))html+=linePath(p,3,'#fff8da')
  for(const p of lanes)if(near(p))html+=linePath(p,6,'white')
  for(const [,p] of reserves)if(near(p))html+=polygon(p,'#e8dec6')
  if(plan)for(const o of future)if(o.sanlin&&near(o.p))html+=polygon(o.p,'#edbc78','#ac804b',1)
 }
 if(!overview)for(let o of map.context)if(!(plan&&o.displaced)&&near(o.p))html+=polygon(o.p,o.sanlin?'#c2945e':'#d5dfdc','#c2d2ce',.5)
 return html
}
function localMap(t,large=false){
 const a=t.project,cs=a.keys.map(lookup)
 const e=eye(q),[x,z]=e.p
 let cx=a.x,cz=a.z
 const radius=a.numbered?Math.max(a.radius,...cs.flatMap(b=>b.p.map(([x,z])=>Math.max(Math.abs(x-cx)/1.88,Math.abs(z-cz))*1.1))):a.radius||110
 let h=large?clamp(a.distance*2+410,930,3650):Math.max(175,radius*2.02),w=large?h*1.22:h*1.88
 if(large){cx=x;cz=z}
 let r=h/44
 let svg='<svg class="local" viewBox="'+[cx-w/2,cz-h/2,w,h].join(' ')+'">'+mapGround(cx,cz,w,h)
 if(large||a.zone.startsWith('徐汇滨江')){
  for(let [id,p]of parcels)svg+=polygon(p,'#bcdcc52b','#488675',r*.11)
  for(let p of streets)svg+=linePath(p,r*.16,'#77a597')
 }
 if(a.trial)for(const b of projects.filter(z=>z.trial&&z!==a&&Math.hypot(z.x-cx,z.z-cz)<w)){
  svg+=polygon(b.polygon,'#f2f0d533','#92aa9c',r*.15)
  if(!large)for(const k of b.keys)svg+=polygon(lookup(k).p,'#c5d3cd')
 }
 if(a.index===28||t.origin?.ruining)svg+=polygon(eastLot,'#d7e6ef40','#829da6',r*.19)+label(-644,-2741,'瑞宁路20弄',r*2.1)
 if(a.polygon?.length)svg+=polygon(a.polygon,'#fffdf5b3','#a6baaa',r*.23)
 for(const b of projects)for(const o of b.annex||[])if(Math.hypot(o.p[0][0]-cx,o.p[0][1]-cz)<w)svg+=polygon(o.p,'#9ca8b6','#708491',r*.16)
 if(!large&&(a.checked||a.south||a.yunjin||a.sampled))for(let o of towers)if(o.ph!==t.ph&&Math.hypot(o.c[0]-cx,o.c[1]-cz)<w)svg+=polygon(o.p,'#c3d1cb')
 if(large){
  for(let o of towers)if(!o.anchor&&o.ph!==t.ph&&Math.hypot(o.c[0]-cx,o.c[1]-cz)<w)svg+=polygon(o.p,'#bbc9c3')
  for(let [id,p] of blocks)svg+=polygon(p,'#f2d29e9e','#f6edda',1.3)
 }
 if(large||plan)for(const o of west){
  svg+=polygon(o.p,'#f3bc76','#aa6925',1.6)
  if(large&&west.indexOf(o)<2&&Math.abs(o.c[0]-cx)<w*.48&&Math.abs(o.c[1]-cz)<h*.48)svg+=label(...o.c,Math.round(o.top*scale)+'m',r*.95,'#693a0c')
 }
 for(let b of cs){
  if(b.anchor)continue
  const active=b===t,caption=showHeights?Number(b.h.toFixed(1))+'':b.model?.short||b.id.replace('模拟 ','').replace('图斑 ','').split(' · ')[0].split('·').at(-1)
  svg+='<g class="block" data-key="'+b.key+'"><title>'+esc(b.id)+' · '+fmt(b.h)+' m</title>'+polygon(b.p,active?'#086960':b.model?.villa?'#c69665':'#9abdb4',active?'#073f3c':'#739d96',1.1)+(!large&&(active||cs.length<24||a.trial)?label(...b.c,caption,Math.min(18,r*3.3),active?'white':'#1d3f3b'):'')+'</g>'
 }
 let d=large?h*.47:h*.19,angle=mode==='air'?e.yaw:yaw
 const cone=[[x,z],...Array.from({length:31},(_,i)=>vec(angle-45+i*3).map((v,j)=>e.p[j]+v*d))]
 svg+=polygon(cone,'#15665825','#196c6477',r*.2)+dot(x,z,r*1.22,'#ce7338','white',r*.32)
 svg+=label(cx+w*.437,cz-h*.407,'N ↑',r*3.5)+label(cx-w*.36,cz+h*.413,large?'90° 视域':t.anchor?'点图移位':showHeights?'楼高 / 米':'楼栋位置',r*2.92)
 svg+='</svg>'
 if(large)return svg
 $('mini').innerHTML=svg
}
function setManual(ev){
 const el=$('mini').querySelector('svg')
 const p=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(el.getScreenCTM().inverse())
 const box=el.viewBox.baseVal
 if(p.x<box.x||p.x>box.x+box.width||p.y<box.y||p.y>box.y+box.height)return
 q.manual=[Math.round(p.x),Math.round(p.y)]
 if(mode!=='air')reset()
 refresh()
}
function districtPlan(){
 let t=lookup(q.key),e=eye(q),lon=121.47170+e.p[0]/95336,lat=31.16697-e.p[1]/110878
 dialog('区位与控规',localMap(t,true)+'<p><b>'+esc(t.project.name)+'</b>　'+dirName(mode==='air'?e.yaw:yaw)+'向 · 视点约 '+e.y.toFixed(1)+' 米</p><p>以观察点为中心的 90° 水平扇面，未扣除遮挡。'+(t.project.south?'浅棕为商办与公园配套。浅黄色为待核用地，叠加规划时会显示砂金色的假设遮挡。':'浅金色为上钢街坊，绿色线为西岸控规参考边界，橙色为西岸推演建筑。F、G 现有图斑计入基底。')+'</p>'+(t.osm?link('https://www.openstreetmap.org/way/'+t.osm,'所选楼栋轮廓'):'')+link(portal,'上海详细规划一张图')+link('https://www.openstreetmap.org/#map=17/'+lat.toFixed(6)+'/'+lon.toFixed(6),'现有路网')+link('https://www.google.com/maps/@'+lat.toFixed(6)+','+lon.toFixed(6)+',17z/data=!3m1!1e3','卫星影像')+'<p>观察点约 '+lon.toFixed(5)+'° E，'+lat.toFixed(5)+'° N，按 WGS84 换算。</p><button class="primary" id="toSheet">查看项目依据</button>')
 $('toSheet').onclick=projectSheet
}
function sources(a){return a.links.filter(l=>/^https?:/.test(l[1])).map(([name,url])=>link(esc(url),esc(name))).join(' ')}
function galleries(a){
 if(!a.photos.length)return ''
 return '<h3>参考户型图 · '+a.photos.length+'</h3><div class="gallery">'+a.photos.map((p,i)=>'<div><button data-pic="'+i+'"><img src="'+esc(p.url)+'" loading="lazy" alt="'+esc(p.title)+'"><span>'+esc(p.title)+'</span></button></div>').join('')+'</div>'
}
function bindPhotos(a,back){
 for(let btn of $$('#content [data-pic]'))btn.onclick=()=>{
  let p=a.photos[+btn.dataset.pic],pos=$('dialog').scrollTop
  dialog(p.title,'<div class="photoNav"><button id="returnPics">‹ 返回资料</button>'+link(p.url,'打开原图')+'</div><img class="largePhoto" alt="'+esc(p.title)+'" src="'+esc(p.url)+'"><small>'+esc(a.name)+' · 原图展示方向，具体户位请核对分布小图。</small>')
  $('returnPics').onclick=()=>{back();$('dialog').scrollTop=pos}
 }
}
function projectSheet(target){
 const a=target?.keys&&Array.isArray(target.keys)?target:currentSite
 if(a.sampled){
  const t=lookup(a.keys[0]),o=t.origin,b=blockAt(...o.c),ref=evidence[o.ref]
  dialog('建筑来源与估算方法','<h3>'+esc(a.name)+'</h3>'+localMap(t,true)+'<p>'+esc(a.grade)+' · '+fmt(t.h)+' m · '+(b?b.code+'（路网估界）':'周边底图')+'</p><p>按外轮廓和高度估计立面。垂直方向均分为 '+t.f+' 个参考层，可切换高低和朝向。这里没有实际楼层或住宅室号对应关系。</p>'+(o.ruining?'<p>按 G 街坊总平面图和相邻用地边界估位。楼号是地图推定，约 75 米为相邻塔楼和影像对照估值。参考层仅用于视线试算。</p>'+gSources.map(([n,url])=>link(url,n)).join(' '):'')+(o.id?link('https://www.openstreetmap.org/way/'+o.id,'地图轮廓'):'')+(ref?link(ref[1],ref[0]):'')+(o.remote?link('https://github.com/zhu-xlab/GlobalBuildingAtlas','GlobalBuildingAtlas · 遥感估算'):''))
  return
 }
 let ts=a.keys.map(lookup),yq=a.yq
 if(a.numbered)ts.sort((x,y)=>Number(x.model.match==='待核')-Number(y.model.match==='待核')||x.id.localeCompare(y.id,'zh-CN',{numeric:true}))
 const search=a.numbered?'<div class="roofFind"><input id="roofQuery" type="search" aria-label="查找楼号、门牌或原图斑" placeholder="查楼号、门牌或原图斑，如 图斑 3"><small id="roofCount" aria-live="polite"></small></div>':''
 let cells=ts.filter(b=>!b.anchor).map(b=>{
  let meta=!b.external?'总图':b.model.approved?'图示':b.model.match?'估高':b.osm?'地图估高':'估算'
  const origin=b.model?.match?'<small>'+b.model.match+' · '+(b.model.oldPlot?'原图斑 '+b.model.oldPlot:'新补录')+'</small>':''
  return '<button data-building="'+b.key+'" class="'+(q.key===b.key?'active':'')+'"><span>'+esc(keyName(b))+'</span>'+origin+'<b>'+fmt(b.h)+' m</b><small>'+b.f+' 层 · '+meta+'</small></button>'
 }).join('')
 const nearStation=nearest(a.x,a.z,v=>!v.work).find(r=>r.o.lines)
 const nearWork=nearest(a.x,a.z,v=>!!v.work).find(r=>r.o.lines)
 const railLink='<button id="railNear">项目附近 · 直线距离　'+[nearStation,nearWork].map((r,j)=>r.o.name+' '+Math.round(r.d)+' m'+(j?'（在建）':'')).join('　')+' ›</button>'
 let proof=yq?'<p>图示高度 H 从建筑 ±0.00 起算。相对道路的模型基准加 '+(yq===1?'1.15':'3.35')+' 米，视点另按楼层和眼高计算。主楼、屋顶及遮挡计算采用同一高度上限。</p>'+link(a.links[0][1],'查看市规划资源局公示总图'):'<p>'+esc(a.method)+'</p>'+(a.planFiles||[]).map(([l,f])=>link(f,l)).join(' ')
 dialog(a.name, '<div class="strap">'+esc(a.zone)+'　'+a.year+(a.schemeOnly?' 年公示方案　':' 年推售记录　')+esc(a.grade)+'</div><h3>'+esc(a.alias||a.name)+'</h3><p>'+esc(a.address)+'<br>'+esc(a.floors)+'　'+esc(a.area)+'</p><p>'+esc(a.details)+'</p>'+railLink+proof+lotDiagram(a)+(cells?'<h3>选择楼栋</h3>'+search+'<div class="buildingGrid">'+cells+'</div>':'<button id="toPoint" class="primary">进入项目观察点</button>')+galleries(a)+'<h3>公开资料</h3><div class="refs">'+sources(a)+'</div>')
 $('railNear').onclick=()=>transportPanel({dialog,move:gotoTraffic,center:[a.x,a.z],from:esc(a.name)})
 if(search){
  const field=$('roofQuery'),cells=$$('.buildingGrid [data-building]')
  field.oninput=()=>{
   const term=cleanKey(field.value),old=term.match(/^图斑(\d+)$/)
   let count=0
   for(const el of cells){
    const b=lookup(el.dataset.building).model
    const range=b.id.replace(/(\d+)–(\d+)号/g,(_,l,h)=>Array.from({length:h-l+1},(_,k)=>(+l+k)+'号').join('、'))
    const tokens=[b.id,range.replace(/(\d+)(?=\/)/g,'$1号'),b.match,...(b.points||[])]
    const found=old?b.oldPlot===Number(old[1]):tokens.some(s=>{
     const key=cleanKey(s)
     if(!/^\d/.test(term))return key.includes(term)
     // Ignore the trailing digit of a different number (1 号 vs 11 号).
     return [...key.matchAll(/\d+/g)].some(m=>m[0]===term.match(/^\d+/)[0]&&key.startsWith(term,m.index))
    })
    el.hidden=!found
    if(found)count++
   }
   set('roofCount',count?count+' / '+cells.length:'无匹配')
  }
  field.oninput()
 }
 for(let btn of $$('#content [data-building]'))btn.onclick=()=>jumpTo(a,btn.dataset.building)
 if($('toPoint'))$('toPoint').onclick=()=>jumpTo(a)
 bindPhotos(a,()=>projectSheet(a))
}
function externalLayout(){
 let {t,src,type,flip,k}=unit(q),a=t.project,e=eye(q)
 let heading=t.anchor?'项目观察点':t.id+' · '+position(t,k)
 const source=a.photos.find(p=>p.src===src)?.url
 let photo=source?'<a target="_blank" rel="noopener" href="'+esc(source)+'"><img class="refPic" src="'+esc(source)+'" alt="参考户型 '+esc(type)+'"></a>':''
 dialog('观察位置与高度','<strong>'+esc(a.name)+'</strong><p>'+esc(heading)+(type?' · '+esc(type):'')+'　'+q.f+' 层 · '+e.y.toFixed(1)+' 米</p>'+photo+'<p>'+esc(t.model.layoutNote||a.method||a.details)+(a.sample?.[type]?'<br>原图样本为 '+esc(a.sample[type])+'。其他户位采用标准层推演。':'')+'</p><small>'+(src?'原图保留文字方向。'+(flip?'视点按镜像推定。':''):'')+(t.anchor?'点选面板小地图可移动观察点。':'窗位为立面估读。')+'朝江方向按最近岸线计算，不保证存在对应开窗。</small><div class="seg" id="viewPick">'+$('windows').innerHTML+'</div>'+(t.anchor?'<button id="recenter">恢复项目定位</button>':'<div class="line">沿立面微调<b id="shiftN"></b></div><input type="range" id="shift" min="-35" max="35" value="'+q.shift+'">')+'<div class="line">眼睛离地<b id="eyeN"></b></div><input id="eyelevel" type="range" min="1" max="1.9" step=".05" value="'+q.eye+'"><button id="toSheet">项目户型与资料 ↗</button><button class="primary" id="apply">进入此视角</button>')
 $('viewPick').onclick=ev=>{if(ev.target.dataset.win!=null){q.win=+ev.target.dataset.win;q.shift=0;if(mode!=='air')reset();refresh();externalLayout()}}
 if($('recenter'))$('recenter').onclick=()=>{q.manual=null;if(mode!=='air')reset();refresh();externalLayout()}
 const change=()=>{
  if($('shift')){q.shift=+$('shift').value;bar($('shift'));set('shiftN',q.shift+'%')}
  q.eye=+$('eyelevel').value;bar($('eyelevel'));set('eyeN',q.eye.toFixed(2)+' m');refresh(true)
 }
 if($('shift'))$('shift').oninput=change
 $('eyelevel').oninput=change;change()
 $('toSheet').onclick=projectSheet
 $('apply').onclick=()=>{$('dialog').close();setMode('win')}
}
function mapHint(){if(flatMap)return mobile()?'放大查看楼号和高度 · “约”表示估高':'滚轮缩放 · 放大查看楼号和高度 · “约”表示估高';if(overview)return mobile()?'单指平移 · 点楼看视野':'拖动平移 · 右键旋转 · 滚轮缩放 · 点击建筑看视野';return mobile()?'单指平移 · 双指缩放或旋转':'拖动平移 · 右键旋转 · 滚轮缩放'}
function home(){
 category='住宅';focusBlock=focusPlace=null;outline(scene)
 overview=true;nextMode='air';showHeights=false
 document.body.classList.remove('clean');document.body.classList.add('overview')
 chosenZone='全部';$('lookup').value='';q.key=northToSouth[0].keys[0];q.k=0;q.f=Math.min(18,lookup(q.key).f);q.manual=null;q.win=0;q.layout='';q.flip=false;q.shift=0
 setMode('air');set('hint',mapHint())
 set('inventory',new Set(projects.map(a=>a.zone)).size+' 个板块 · '+projects.length+' 个项目及分区 · '+projects.reduce((s,a)=>s+recordsFor(a).length,0)+' 条分户记录')
 directory()
}
const parts={all:['全区',-90,2820,2290],west:['西区',-655,2840,1100],east:['东区',901,2850,830],parks:['公园',-132,2770,1780],shops:['商业',-865,2870,810]}
const sourceButton='<button data-sources>地块图与公示依据 ↗</button>'
const southPlaces=[
 ['动之谷',-616,2400,820,'parks','北部运动绿地 · 球场与环道'],['水之谷',271,2380,580,'parks','小黄浦沿岸 · 亲水花园'],['风之谷',312,2910,690,'parks','东西区之间 · 中央绿廊'],['森之谷',252,3424,740,'parks','南部林地与湿地'],['土之谷',-274,3404,665,'parks','西南绿地 · 景观推演'],
 ['滨江商业办公',-1061,2855,586,'shops','21-09、10、11 · 鳗鲤嘴路'],['皓明路商办',-740,2870,540,'shops','21-13、14 · 酒店与办公相邻'],['润璟商业',-420,2946,358,'shops','28-02 · 地块西南角'],['元境商办与酒店',-590,3080,465,'shops','21-16、21-17、24-01'],['东区社区商业',980,2833,410,'shops','07-08 · 公示高 14.65 米'],['凌兆新村站周边',1171,2717,650,'shops','06-07、08-02 · 假设遮挡']
]
function southView(part){
 southPart=Object.hasOwn(parts,part)?part:'all'
 chosenZone='前滩南';$('lookup').value='';directory()
 const [,x,z,d]=parts[southPart]
 ax=x;az=z;ay=20;pitch=-54;yaw=0;distance=mobile()?d*1.42:d
 draw()
}
function southInfo(){
 let svg='<svg class="lotCheck" viewBox="-1600 1990 3050 1760">'+mapGround(-75,2870,3050,1760)
 for(const t of towers)if(t.project?.south)svg+=polygon(t.p,t.model.villa?'#744d39':'#1e7168')
 for(const [text,x,z] of southPins)svg+=label(x,z,text,33,'#264f45',650)
 dialog('前滩南 · 地块与精度',svg+'</svg><p>深绿为住宅，深棕为院墅段，浅棕为商业和公园配套。公示方案中的建筑纳入基底，不代表已经竣工。同一幢的高低翼和转角可能分列多个楼段。</p><p>开启叠加规划后，05-08、07-11、06-07 和 08-02 的砂金色体块只是假设的遮挡，数量和高度待核。河道、绿地界线、树木与步道均为示意。江面角宽只计算黄浦江，树木不参与角宽计算。</p><h3>规划与设计公示</h3><div class="refs">'+Object.values(southSources).map(([n,u])=>link(u,n)).join(' ')+link('https://www.gzw.sh.gov.cn/shgzw_zxzx_gqdt/20230222/d001a4f3cf994bc194d9458d690e8b38.html','动之谷')+link('https://finance.sina.com.cn/roll/2026-05-24/doc-inhyzeaf5720292.shtml','东区分布参考')+'</div>')
}
let category='住宅',focusBlock=null,focusPlace=null
function focusOn(x,z,d,alt=20,heading=349){
 ax=x;az=z;ay=alt;pitch=-53;yaw=heading;distance=Math.min(3650,d*(mobile()?1.51:1));draw()
}
function areaView(i,section='住宅',filterText=''){
 const [zone,,x,z,d]=areas[i]
 chosenZone=zone;category=kinds.includes(section)?section:'住宅';$('lookup').value=filterText
 focusBlock=focusPlace=null;outline(scene)
 directory()
 const entry=places.find(v=>v[0]===i&&v[1]===category)
 if(entry)locate(entry)
 else focusOn(x,z,d,26,0)
}
function visitMedia(){
 clearTraffic()
 plan=true
 chosenZone=areas[1][0];category='商业';$('lookup').value='字节'
 locate(mediaPlace);directory();refresh()
}
function mediaInfo(){
 const svg='<svg class="lotCheck" viewBox="-1564 782 373 277" aria-label="传媒港南端地块示意，北向上">'+
  polygon(garden,'#c9e1bb')+mediaLots.map(l=>polygon(l.p,'#f4e4cb','#c99456',1.1)).join('')+
  media.map(o=>polygon(o.p,o.wing?'#d6ad77':'#126862')).join('')+
  media.filter(o=>!o.wing).map(o=>label(o.c[0],o.c[1]-6,o.lot,10,'white')+label(o.c[0],o.c[1]+6,o.top+' m',9,'white')).join('')+
  label(-1467,877,'R-2 绿地',11)+label(-1400,811,'黄石路',11)+label(-1430,1038,'龙水南路',11)+
  '<g transform="rotate(82 -1535 930)">'+label(-1535,930,'云锦路',11)+'</g><g transform="rotate(-54 -1282 912)">'+label(-1282,912,'龙腾大道',11)+'</g></svg>'
 dialog(mediaPlace[2],svg+'<small>北向上 · 深绿为办公塔楼，棕色为商业裙房。图中高度为出让限高。</small>'+
  '<p><b>成交与限高</b>　2026 年 12 月 21 日，字节跳动旗下汇智观云（上海）科技有限公司以 23.32 亿元竞得两宗商办用地。</p>'+
  mediaLots.map(l=>'<div class="line"><b>188S-'+l.id+'</b><span>'+l.area.toLocaleString('zh-CN')+' ㎡ · 容积率 '+l.far+' · 限高 '+l.limit+' m</span></div>').join('')+
  '<p><b>视野模拟</b>　地块按公开图示和道路估位。塔楼位置、轮廓、12 米裙房和道路改线均为推演。当前高度比例 '+Math.round(scale*100)+'%，两塔按 '+mediaLots.map(l=>fmt(l.limit*scale)+' 米').join('、')+' 计算，实际设计待核。</p>'+
  '<p><a href="#tower=s21-0&floor=16&mode=split&bytedance" id="comparePort">从融创徐汇滨江壹号 4 栋 16 层看规划对比 ↗</a></p>'+
  '<div class="refs">'+mediaSources.map(([n,url])=>link(url,n)).join(' ')+'</div>')
 $('comparePort').onclick=()=>$('dialog').close()
}
function locate(v){
 focusPlace=v;focusBlock=null;outline(scene)
 if(v===mediaPlace){
  focusOn(v[3],v[4],mobile()?285:430,38,316)
  pitch=-36
 }else focusOn(v[3],v[4],v[5],v[1]==='商业'?42:12)
 $$('#results [data-poi]').forEach(el=>el.classList.toggle('current',places[+el.dataset.poi]===v))
}
function inspectBlock(b){
 focusPlace=null;focusBlock=b;outline(scene,b.p)
 chosenZone=areas[b.region][0];category='街坊';$('lookup').value=''
 directory()
 focusOn(b.x,b.z,Math.max(370,b.span*1.7),26,0)
}
function pickContext(o){
 if(o.key)return jumpTo(o.project||projects.find(a=>a.ph===o.ph),o.key)
 if(o.seq==null||o.form==='hill')return
 const t=temporary(o,map)
 choose(t.key,1);q.f=t.f;q.win=0;setMode('air');compact(flatMap&&mobile())
}
function infoBank(i){
 const total=bounds.filter(b=>b.region===i)
 const group=areas[i][0]
 const chips=districtRefs(i).map(k=>link(evidence[k][1],evidence[k][0])).join(' ')
 dialog(group+' · 资料与精度','<p>按现有道路与水岸划分 '+total.length+' 个浏览街坊。编号仅用于本地图定位，范围和编号均与法定地块有差异。</p><p>点选楼盘可按楼栋切换窗景。点其他建筑可试算不同高度的视野。缺少实测层数时，按约 3.8 米分层。空白处表示资料不足或未建模。</p><p>城市模型融合地图轮廓与遥感估高。公开设计资料优先，方案不代表已建成。地标屋面、园林、学校配套、步道与山体为简化几何。遮挡按外轮廓和高度上限计算，林木、连廊等景观细节不计入。</p><h3>片区参考资料</h3><div class="refs">'+chips+'</div><h3>地图与遥感</h3><div class="refs">'+link('https://www.openstreetmap.org/copyright','OpenStreetMap · ODbL')+link('https://github.com/zhu-xlab/GlobalBuildingAtlas','Zhu 等 · GlobalBuildingAtlas · CC BY-NC 4.0')+'</div>')
}
function bankDirectory(i){
 const key=cleanKey($('lookup').value.trim()),isBlocks=category==='街坊'
 const rows=isBlocks?bounds.filter(b=>b.region===i&&cleanKey(b.code+b.name+b.objects.map(o=>o.name||'').join(' ')).includes(key)).sort((a,b)=>a.z-b.z):places.filter(v=>v[0]===i&&v[1]===category&&cleanKey(v[2]+v[6]).includes(key))
 const button=(data,name,desc,end,color)=>'<button '+data+'><i style="background:'+color+'"></i><div><b>'+esc(name)+'</b><small>'+esc(desc)+'</small></div><span>'+end+'</span></button>'
 let html=''
 if(isBlocks&&focusBlock&&!key){
  const b=focusBlock
  set('totalSites',b.code+' · '+b.objects.length+' 个体块')
  $('order').querySelector('small').textContent='街坊估界'
  html='<button data-backblocks>‹ 返回街坊列表</button>'
  for(const [j,o] of b.objects.entries()){
   const src=o.key?(o.external&&!o.model.approved?'住宅估高':'住宅楼段'):o.seq==null?'配套体量':heightNote(o)
   html+=button('data-object="'+j+'" '+(o.seq==null&&!o.key?'disabled':''),o.name||'地图建筑 '+(o.id||j+1),src,fmt(o.top)+' m',o.key?'#097e71':'#8196ab')
  }
  if(!b.objects.length)html+='<p>这里没有可选建筑，可能是开放空间或缺少轮廓数据。</p>'
 }else{
  set('totalSites',rows.length+(isBlocks?' 个街坊 · 路网估界':' 处 · '+category))
  $('order').querySelector('small').textContent=isBlocks?'地图索引':'点击定位'
  for(const b of rows)html+=isBlocks?button('data-block="'+b.i+'"',b.code,b.name,b.objects.length+' 体块','#718a9c'):button('data-poi="'+places.indexOf(b)+'"'+(focusPlace===b?' class="current"':''),b[2],b[6],'定位 ↗',category==='公园'?'#649749':category==='商业'?'#b6834d':'#677f9d')
  if(rows.includes(mediaPlace)&&focusPlace===mediaPlace)html+='<button data-media-info>地块示意、限高与成交依据 ↗</button>'
  if(!rows.length)html='<p>没有匹配项，试试其他名称。</p>'
 }
 $('results').innerHTML=html+bankLink;$('results').scrollTop=0
}
const bankLink='<button data-bankinfo>街坊范围与资料来源 ↗</button>'
function bankLabels(view,used,ok,t){
 if(!view.aerial||!$('labels').checked||showHeights)return
 const region=zoneIndex(chosenZone)
 if(overview&&region<0&&chosenZone!=='全部')return
 const items=places.filter(v=>v!==mediaPlace&&(!overview||region<0||region===v[0])&&Math.hypot(v[3]-ax,v[4]-az)<distance*.93)
 const priority=v=>v===focusPlace?-1e4:(v[1]===category?-800:0)+Math.hypot(v[3]-ax,v[4]-az)
 items.sort((a,b)=>priority(a)-priority(b))
 const labels=items.map(v=>[v[2],v[3],v[4],v[1]==='公园'?5:v[1]==='商业'?70:41,v[1]==='公园'?'green':v[1]==='商业'?'shops':''])
 const sites=overview&&region>=0?northToSouth.filter(a=>a.zone===chosenZone).map(a=>[a.name,a.x,a.z,Math.max(...a.keys.map(k=>lookup(k).top)),'place']):[]
 const list=category==='住宅'?[...sites,...labels]:labels
 if(focusBlock&&overview)list.unshift([focusBlock.code,focusBlock.x,focusBlock.z,(focusBlock.objects[0]?.top||5)+5,'sel'])
 for(const [name,x,z,h,style] of list){
  if(!plan&&name==='西岸星穹')continue
  const p=scene.project(x,h,z)
  if(!ok(p)||inside(p,used)||p[1]<116||p[1]>scene.h-(mobile()&&!document.body.classList.contains('clean')?(overview?$('directory'):$('panel')).offsetHeight:0)-30||p[0]>scene.w-180&&p[1]<200||p[0]<(!mobile()&&overview&&!document.body.classList.contains('clean')?$('directory').offsetWidth+86:55)||p[0]>scene.w-68)continue
  pin(p[0],p[1],name,style);used.push([...p.slice(0,2),mobile()?125:153,49])
  if(used.length>=(mobile()?5:11))break
 }
}

function directory(){
 const south=chosenZone==='前滩南'
 $('order').querySelector('small').textContent=south&&['shops','parks'].includes(southPart)?'点击定位':'由北向南 · 估算岸距'
 const region=zoneIndex(chosenZone)
 show('southNav',south||region>=0)
 $('southNav').setAttribute('aria-label',chosenZone+' 分类')
 $('lookup').placeholder=region>=0&&category!=='住宅'?'搜索'+category+'名称或街坊索引':'搜索楼盘、备案名或地址'
 if(region>=0)$('southNav').innerHTML=kinds.map(k=>'<button data-kind="'+k+'" aria-pressed="'+(category===k)+'">'+k+'</button>').join('')
 if(south)$('southNav').innerHTML=Object.entries(parts).map(([v,[n]])=>'<button data-part="'+v+'" aria-pressed="'+(southPart===v)+'">'+n+'</button>').join('')
 $('districts').innerHTML=zones.map(z=>'<button data-zone="'+z+'" aria-pressed="'+(z===chosenZone)+'">'+z+'</button>').join('')
 if(region>=0&&category!=='住宅'){bankDirectory(region);return}
 if(south&&['shops','parks'].includes(southPart)){
  const entries=southPlaces.filter(a=>a[4]===southPart&&a.join(' ').includes($('lookup').value.trim()))
  set('totalSites',entries.length+' 处 · 范围估算')
  $('results').innerHTML=entries.map(([name,x,z,d,g,desc])=>'<button data-place="'+name+'"><i style="background:'+(g==='parks'?'#609041':'#bd803a')+'"></i><div><b>'+name+'</b><small>'+desc+'</small></div><span>定位 ↗</span></button>').join('')+sourceButton
  $('results').scrollTop=0;return
 }
 const list=northToSouth.filter(a=>(!south||!['east','west'].includes(southPart)||a.south===parts[southPart][0])&&(chosenZone==='全部'||a.zone===chosenZone)&&cleanKey([a.name,a.alias,a.address,a.zone,a.south||'',a.south?a.models.map(m=>m.id).join(' '):''].join(' ')).includes(cleanKey($('lookup').value)))
 set('totalSites',list.length+' 个项目及分区'+(south?' · '+list.reduce((n,a)=>n+a.keys.length,0)+' 楼段':''))
 $('results').innerHTML=list.map(a=>'<button data-project="'+a.index+'"><i style="background:'+levels[a.grade]+'">'+a.mapNo+'</i><div><b>'+esc(a.name)+'</b><small>'+esc(a.south?'前滩南'+a.south+' · '+a.keys.length+' 楼段':a.zone)+' · '+a.grade+'</small></div><span title="距地图岸线约">'+Math.round(a.distance/10)*10+' m</span></button>').join('')||'<p>没有匹配项目，请换个关键词或板块。</p>'
 const query=cleanKey($('lookup').value.trim())
 if(query&&(chosenZone==='全部'||region===1)&&cleanKey(mediaPlace[2]+' 188S-R-1 188S-R-3 汇智观云 bytedance').includes(query)){
  if(!list.length)$('results').replaceChildren()
  set('totalSites',list.length+' 个住宅项目及分区 · 1 处商办')
  $('results').insertAdjacentHTML('afterbegin','<button data-media-site><i style="background:#b6834d"></i><div><b>'+mediaPlace[2]+'</b><small>'+mediaPlace[6]+'</small></div><span>定位 ↗</span></button>')
 }
 if(region>=0)$('results').insertAdjacentHTML('beforeend',bankLink)
 if(south)$('results').insertAdjacentHTML('beforeend',sourceButton)
 $('results').scrollTop=0
}
function jumpTo(a,key){
 $('dialog').close()
 const chosen=key||a.keys.find(k=>lookup(k).id==='31-02·3西')||a.keys.find(k=>k===(a.yq===1?'1-6':'2-6'))||a.keys[a.defaultTower??0]
 const t=lookup(chosen)
 choose(chosen,t.sampling&&!t.anchor?Math.floor((t.types.length-1)/2):0)
 setMode(nextMode);if(mode==='air')compact(flatMap&&mobile());nextMode='air'
}

let atlasBase='',highlight=0
const cleanKey=s=>s.toLowerCase().replace(/[·\s\-・]/g,'').replaceAll('云启滨江','澐启滨江')
function atlas(latest=false){
 latest=latest===true
 if(!projects.some(a=>a===currentSite&&!filter&&(region==='全部'||region===a.zone)&&(band==='全部'||band===a.grade)&&(selectedYear==='全部'||+selectedYear===a.year))){filter='';region=band=selectedYear='全部'}
 if(latest){region=band=selectedYear='全部';filter='本次更新'}
 highlight=overview?northToSouth[0].index:currentSite.index
 const lists=[['region','板块',zones],['band','精度',['全部','户型参考','楼栋轮廓','推演楼位']],['year','推售',['全部',2026,2025,2024,2023,2022,2021,2020]]]
 dialog('沿江新盘',(nextMode==='air'?'':'<p>选择项目进入'+(nextMode==='win'?'窗景':'规划对比')+'</p>')+'<div class="searchForm"><input type="search" id="findSite" placeholder="搜索楼盘、备案名、地址" aria-label="搜索沿江新盘">'+lists.map(([id,name,opts])=>'<select id="'+id+'" aria-label="'+name+'">'+opts.map(a=>opt(a,a==='全部'?'全部'+name:a)).join('')+'</select>').join('')+'</div><div id="atlasLine"><b id="count"></b><button id="lastNine">本次更新 · 9</button><button id="allSites">重置</button></div><div id="atlasBody"><div class="picture"><div id="atlasMap"></div><div id="spotlight"></div></div><div id="atlasList"></div></div><small class="boundary">含前滩南、世博拓展和徐汇滨江腹地参照。年份取可查的新房推售记录，非竣工年。距离取项目定位至地图岸线的直线距离。图号按项目中心从北到南排列，筛选后保留原号。</small>')
 val('findSite',filter);val('region',region);val('band',band);val('year',selectedYear)
 $('findSite').oninput=$('region').onchange=$('band').onchange=$('year').onchange=()=>{filter=$('findSite').value;region=$('region').value;band=$('band').value;selectedYear=$('year').value;paintAtlas()}
 $('lastNine').onclick=()=>atlas(true)
 $('allSites').onclick=()=>{region=band=selectedYear='全部';filter='';atlas()}
 $('atlasBody').onclick=ev=>{
  const el=ev.target.closest('[data-jump],[data-focus],[data-info]')
  if(!el)return
  if(el.dataset.jump!=null)jumpTo(projects[+el.dataset.jump])
  else if(el.dataset.info!=null)projectSheet(projects[+el.dataset.info])
  else {highlight=+el.dataset.focus;highlightSite();$('entry'+highlight).scrollIntoView({block:'nearest'})}
 }
 paintAtlas()
}
function highlightSite(){
 let a=projects[highlight]
 for(let el of $$('#atlasBody [data-index]'))el.classList.toggle('active',+el.dataset.index===highlight)
 $('spotlight').innerHTML=!a?'<small>试试更换关键词或重置筛选</small>':'<div><b>'+esc(a.name)+'</b><small>'+esc(a.zone)+' · '+esc(a.area)+'</small></div><button data-info="'+a.index+'">资料</button><button class="go" data-jump="'+a.index+'">进入 ↗</button>'
}
function paintAtlas(){
 let list=northToSouth.filter(a=>(region==='全部'||region===a.zone)&&(band==='全部'||band===a.grade)&&(selectedYear==='全部'||+selectedYear===a.year)&&cleanKey([a.name,a.alias,a.address,a.zone,a.trial?'本次更新':''].join(' ')).includes(cleanKey(filter)))
 if(!list.some(a=>a.index===highlight))highlight=list[0]?.index??-1
 set('count',list.length+' / '+projects.length+' · 北 → 南')
 $('atlasList').innerHTML=list.map(a=>'<div class="entry" id="entry'+a.index+'" data-index="'+a.index+'"><button data-focus="'+a.index+'"><i style="background:'+levels[a.grade]+'">'+a.mapNo+'</i><div><b>'+esc(a.name)+'</b><small>'+a.year+' · '+esc(a.zone)+' · '+a.grade+' · 约 '+Math.round(a.distance/10)*10+' m</small></div></button><button data-jump="'+a.index+'" aria-label="进入'+esc(a.name)+'">进入 ›</button></div>').join('')||'<p>没有匹配的项目。</p>'
 if(!atlasBase)atlasBase=mapGround(-330,-260,8720,8680,true)+label(-2940,-2450,'徐汇滨江北段',185,'#69847c')+label(2100,-3010,'世博',250,'#69847c')+label(-2880,1080,'徐汇滨江南段',185,'#69847c')+label(2030,-1000,'后滩',280,'#69847c')+label(1720,1900,'前滩',280,'#69847c')+label(1810,3560,'前滩南',258,'#69847c')+label(3260,-4070,'N ↑',284)+label(-3550,3930,'1 km',220)+linePath([[-4050,3690],[-3050,3690]],28,'#526f6c')
 let spots=[],lines='',pins=''
 for(let a of list){
  let x=a.x,z=a.z
  for(let i=0;i<450;i++){
   let rad=125*Math.sqrt(i),angle=i*2.4
   x=a.x+rad*Math.cos(angle);z=a.z+rad*Math.sin(angle)
   if(Math.abs(x+330)<4090&&Math.abs(z+260)<4060&&!spots.some(([u,v])=>Math.hypot(x-u,z-v)<502))break
  }
  spots.push([x,z])
  if(Math.hypot(x-a.x,z-a.z)>200)lines+=linePath([[a.x,a.z],[x,z]],18,'#567c7c')+dot(a.x,a.z,46,'#25474b')
  pins+='<g data-focus="'+a.index+'" data-index="'+a.index+'"><title>'+esc(a.name)+'</title>'+dot(x,z,215,levels[a.grade],'white',26)+label(x,z,a.mapNo,218,'white',700)+'</g>'
 }
 $('atlasMap').innerHTML='<svg viewBox="-4690 -4600 8720 8680" aria-label="黄浦江两岸楼盘位置">'+atlasBase+lines+pins+'</svg>'
 highlightSite()
 if(highlight>=0)$('entry'+highlight).scrollIntoView({block:'nearest'})
}

function westGuide(){
 show('layerMenu',false)
 const yf=projects.find(a=>a.name==='能建·西岸誉府')
 let svg='<svg class="westAtlas" viewBox="-1850 -2900 1370 1100" aria-label="西岸街坊与楼栋对照图">'+mapGround(-1165,-2350,1370,1100)
 for(let [id,p] of parcels)svg+=polygon(p,'#b2d6be46','#347767',3)
 for(let p of streets)svg+=linePath(p,10,'white')
 for(let o of map.context)if(o.group)svg+='<a href="'+(o.id?'https://www.openstreetmap.org/way/'+o.id:gSources[0][1])+'" target="_blank" rel="noopener"><title>'+o.name+' · 估高 '+o.top+' m · 查看地图轮廓</title>'+polygon(o.p,'#8baab7','#617f8b',1.5)+'</a>'
 for(let o of west)svg+=polygon(o.p,o.top>=100?'#ce873e':'#f2c58c','#b77736',1.5)
 for(let t of towers)if(!t.anchor&&t.c[0]<-450&&t.c[0]>-1930&&t.c[1]<-1730&&t.c[1]>-3000)svg+=polygon(t.p,t.project?.grade==='推演楼位'?'#13766b':'#98b6ae','#46786d',1.7)
 for(let [id,x,y] of [['C',-1320,-2000],['D',-1530,-2172],['E',-1200,-2320],['F',-943,-2470],['G',-700,-2634]])svg+=dot(x,y,33,'#183f40')+label(x,y,id,39,'white')
 svg+=label(-1610,-2550,'西岸誉府',33)+label(-792,-2723,'启元',25)+label(-622,-2810,'瑞宁路20弄',21)+label(-883,-2110,'黄 浦 江',40,'#f6ffff')+label(-1780,-2825,'N ↑',36)+
 '<path d="M-1790 -1890h200" stroke="#305855" stroke-width="6"/>'+label(-1690,-1930,'200 m',30)+'</svg>'
 dialog('西岸分区图',svg+'<div class="westKey"><span>用地边界</span><span>地图建筑</span><span>推演住宅</span><span>推演体块</span></div><div class="westActions">'+[['全区',6],['C',7],['D',5],['E',8],['F',9],['G',10]].map(([label,n])=>'<button data-fly="'+n+'">'+label+'</button>').join('')+'</div><h3>西岸誉府 · 同层看向南侧</h3><p>点击蓝灰色图斑可查看公开地图轮廓。选择楼栋和立面位置，对比当前楼层的基底与规划。2、3 号楼东西次序及窗位为推定，角宽随楼位、朝向而变。</p><div class="westActions">'+yf.keys.map((k,i)=>[0,5].map(j=>'<button data-home="'+k+'" data-unit="'+j+'">'+(i+2)+' 号 · '+(j?'东':'西')+'端</button>').join('')).join('')+'</div>'+westText())
 for(let el of $$('#content [data-fly]'))el.onclick=()=>{$('dialog').close();setMode('air');visit(+el.dataset.fly)}
 for(let el of $$('#content [data-home]'))el.onclick=()=>{$('dialog').close();choose(el.dataset.home,+el.dataset.unit);q.win=1;setMode('split')}
}
function westText(){
 return '<h3>地块与楼位怎么确定</h3><p>对照上海详细规划“一张图”公众版，用龙华中路、瑞宁路等六处路口与 OpenStreetMap 路网配准。绿线为手工读图的街坊范围，白线为主要道路和通道，F、G 内部以地图路网为准。路口拟合差约 2 至 7 米，楼栋本身偏差可能更大。图中为参考范围，不能用于认定用地红线。</p>'+
 link(portal,'上海详细规划一张图')+link('https://www.openstreetmap.org/#map=16/31.1879/121.4590','公开地图 · 西岸')+link('https://ghzyj.sh.gov.cn/nw2268/20220919/8bc6fce150474f008631fcb6970dfa10.html','WS3 地区总图公示')+
 '<h3>总部与西岸誉府</h3><p>xh128A-11a 北侧放置两栋 26 层住宅，南侧模拟 195 米办公楼与 10 层酒店。布局依据地块和公开资料估算，住宅计入两种场景。酒店按 42 米假设。</p>'+
 link('https://www.njcf.ceec.net.cn/art/2024/5/7/art_54675_125.html','中国能建 · 项目高度')+link('https://biz.ghzyj.sh.gov.cn/shtdsc/jy/api/wholeLife/info/0/82985045-f1c2-4e7c-b8ee-9de396aa1b65/0','上海土地市场 · 四至')+
 '<h3>金融城五个街坊</h3><p><b>C　滨江文化</b>　保留西岸漩心等两处图斑，补充文化、配套体块。<br><b>D　核心区</b>　主塔约 290 米，另设 220、180、140 米塔楼及三处裙房。<br><b>E　办公区</b>　按五栋办公楼和商业裙房建模，试算高度为 60 至 170 米。<br><b>F　商办与住宅</b>　使用 12 个地图图斑，含附属建筑。<br><b>G　启元与周边</b>　西侧为启元 2 号楼和 1 号楼，东侧为瑞宁路20弄两栋，南侧分开计算配套高区及裙房。</p><p>图斑可能合并塔楼与裙房。F、G 图斑及启元在两种场景均显示。除总部办公和 D 主塔外，新增体块高度均为估算或假设，按 100% 列出。五个街坊均有覆盖，尚未完成全部单体的竣工图核验。</p>'+
 link('https://ghzyj.sh.gov.cn/nw2268/20240204/1d62083d65d84407ad3ce453a14723bc.html','C 地块公示')+link('https://ghzyj.sh.gov.cn/nw2268/20240131/835a3d5046ba473c966d578336931d01.html','D 街坊调整')+link('https://sghexport.shobserver.com/html/baijiahao/2024/08/17/1404917.html','主塔高度')+link('https://www.sohu.com/a/787314100_120823584','E 地块施工资料')+link('https://ghzyj.sh.gov.cn/nw2268/20240813/8116d98deef749bca175fa811686e89a.html','F 街坊绿地')+link('https://mydesignplus.cn/work_detail.asp?ID=3047','G 街坊设计')
}

function lotDiagram(a){
 const {x,z}=a,extent=a.keys.flatMap(key=>lookup(key).p)
 const h=Math.max((a.radius||125)*2.2,...extent.map(([u,v])=>Math.max(Math.abs(u-x)/1.6,Math.abs(v-z))*2.4)),w=h*1.6,k=h/300
 let svg='<svg class="lotCheck" viewBox="'+[x-w/2,z-h/2,w,h].join(' ')+'" aria-label="项目楼位核对图">'+mapGround(x,z,w,h)
 if(a.index===27||a.index===32||a.index===25){
  svg+=linePath([[-846,-3094],[-765,-2894],[-735,-2790]],10,'white')
  svg+='<g transform="translate(-777 -2926) rotate(68)">'+label(0,0,'兆丰路',10*k)+'</g><g transform="translate(-974 -2830) rotate(56)">'+label(0,0,'大木桥路',10*k)+'</g>'
 }
 if(a.index===28)svg+=polygon(eastLot,'#dbe7ef44','#819ca9',k)+label(-642,-2743,'瑞宁路20弄',10*k)
 if(a.polygon)svg+=polygon(a.polygon,'#fff9ec99','#49857c',k*1.3)
 for(let b of projects)for(let o of b.annex||[])if(Math.hypot(o.p[0][0]-x,o.p[0][1]-z)<w)svg+=polygon(o.p,'#8f9fb1')
 for(let b of towers)if(!b.anchor&&b.ph!==a.ph&&Math.hypot(b.c[0]-x,b.c[1]-z)<w)svg+=polygon(b.p,'#c3d1cb')
 for(let key of a.keys){
  let b=lookup(key),on=key===q.key
  svg+='<g class="block" data-building="'+key+'"><title>'+esc(b.id)+' · '+b.f+' 层</title>'+polygon(b.p,on?'#074e49':b.model?.match==='待核'?'#bed0d7':b.model?.match==='位置推定'?'#e8ca92':'#80b5a6','#2b7166',k)+((a.south||a.yunjin)&&a.keys.length>24&&!on?'':label(...b.c,b.model?.short||b.id.replace('模拟 ','').replace('图斑 ','').replace('号楼','').split('·').at(-1),k*(a.keys.length>15?9:12),on?'white':'#143931'))+'</g>'
 }
 const span=h>350?100:50,u=x-w*.46,v=z+h*.44
 svg+=label(x+w*.43,z-h*.425,'N ↑',14*k)+linePath([[u,v],[u+span,v]],k*3,'#294f51')+label(u+span/2,v-11*k,span+' m',11*k)+'</svg>'
 const search=encodeURIComponent('上海 '+a.name.replace('·',' '))
 const info=a.numbered?'<div class="registration">楼号依据可在下方逐栋查看。标有「推」或「?」的对应关系仍需核对。未确认住宅用途的轮廓只供环境观察。</div>':a.index===28?'<div class="registration">按公示图比例尺和地块间通道配准，西侧两栋属于启元，东侧两栋属于瑞宁路20弄。楼号参考转载图标注。</div>':a.checked?'<div class="registration"><b>百度地图 · 卫星图辅助定位</b><br>按附近道路交点对齐，参考点残差约 '+(a.index===31?'4–6':'1–12')+' 米。该范围只描述路口对齐情况。卫星图未标拍摄日期，楼座和窗位仍有偏差。</div>':''
 const bd='https://map.baidu.com/search/'+search
 const ll=[(31.16697-z/110878).toFixed(5),(121.4717+x/95336).toFixed(5)]
 return '<h3>楼位核对 · '+a.keys.length+(a.numbered?' 个轮廓':a.south||a.yunjin?' 个楼段':' 栋')+'</h3>'+svg+'<small>点绿色楼栋进入鸟瞰。灰蓝为估算配套，灰绿为相邻楼栋。边界和道路仅供定位。</small>'+info+(a.annex||[]).map(o=>'<p class="support">'+esc(o.name)+'　约 '+o.h+' m</p>').join('')+'<div class="refs">'+link(bd,'百度地图')+link('https://uri.amap.com/search?keyword='+search+'&city=上海&callnative=0','高德地图')+link(portal,'上海详细规划一张图')+link('https://www.openstreetmap.org/#map=18/'+ll.join('/'),'街区底图')+'</div>'

}
function peers(){
 const a=currentSite,base={...q},active=lookup(q.key),heading=mode==='air'?eye(q).yaw:yaw
 const rows=a.keys.map(lookup).filter(b=>base.f>=b.min&&base.f<=b.f)
 dialog('同层选楼','<strong>'+esc(a.name)+' · '+base.f+' 层</strong><p>固定 '+Math.round(bearing(heading))+'° 朝向，水平视角 86°。按相同立面位置和眼高比较，点击楼栋查看双屏窗景。</p><small>仅列可达该层的 '+rows.length+' 栋。不同层高会影响视点高度。楼位和窗位有偏差，0° 表示本视角未采到可见江面。</small><div class="peerGrid"><div><b>楼栋</b><b>视点</b><b>基底</b><b>规划</b></div><section id="peerRows"></section></div><small>数值为可见江面角宽，按 1° 采样。两组都计入本盘，叠加规划高度为 '+Math.round(scale*100)+'%。</small>')
 let list=$('peerRows'),i=0
 function step(){
  if(!list.isConnected||!$('dialog').open)return
  for(let n=0;n<3&&i<rows.length;n++,i++){
   let b=rows[i],v={...base,key:b.key},y=eye(v).y
   const values=[false,true].map(on=>stats(scan(map,v,on,scale),heading,86).seen)
   list.insertAdjacentHTML('beforeend','<button data-peer="'+b.key+'" class="'+(b===active?'selected':'')+'"><b>'+esc(b.id)+'</b><span>'+y.toFixed(1)+' m</span><span>'+values[0]+'°</span><b>'+values[1]+'°</b></button>')
  }
  if(i<rows.length)requestAnimationFrame(step)
 }
 list.onclick=e=>{let btn=e.target.closest('[data-peer]');if(!btn)return;$('dialog').close();q={...base,key:btn.dataset.peer};setMode('split');yaw=heading;draw()}
 requestAnimationFrame(step)
}

function recordsFor(a){
 return (sales[a.index]||[]).filter(b=>!b.review).flatMap(b=>b.rows.map(r=>({b,r})))
}
function priceLabel(a){
 const rows=recordsFor(a),hit=rows.find(({b,r})=>b.tower===q.key&&r[7]===q.k&&r[0]===q.f)
 set('prices',hit&&!q.layout?'分户价表 · '+hit.r[3]+'㎡ · 约 '+hit.r[5]+' 万 ›':'分户价表与户型 · '+(rows.length?rows.length+' 条':registry.doors.some(g=>g.i===a.index)?'官网批次':'待补价格')+' ›')
}
function priceSheet(a){
 const groups=registry.doors.filter(g=>g.i===a.index)
 const all=sales[a.index]||[], old=a.index===1?registry.retired:all.filter(b=>b.review)
 const main=all.filter(b=>!b.review),hasRegister=groups.length>0
 const state={model:a.keys.includes(q.key)?q.key:a.keys[0],f:q.f,tab:main.length?'rooms':hasRegister?'official':'model',door:'',op:'',building:'',floor:'',room:'',price:''}
 const money=(n,digits=2)=>n==null?'—':n.toLocaleString('zh-CN',{maximumFractionDigits:digits})
 const img=i=>a.photos[i]?'<button data-pic="'+i+'">参考图</button>':'—'
 const view=(key,k,f)=>key&&lookup(key)&&f<=lookup(key).f&&f>=lookup(key).min?'<button data-look="'+key+'" data-slot="'+(k??0)+'" data-floor="'+f+'">'+(k==null?'同层模拟':'看窗景')+'</button>':'—'
 const source=g=>'https://www.fangdi.com.cn/new_house/new_house_detail.html?project_id='+g.pid
 const byDoor=(b,n)=>groups.find(g=>g.d===n&&(!b.op||b.op===g.op))
 const flatten=list=>list.flatMap(b=>b.rows.map(r=>({b,r,g:byDoor(b,r[1])})))
 const primary=flatten(main)
 const rows=primary.slice()
 for(const g of groups)for(const [f,no] of g.rooms||[]){
  if(rows.some(x=>x.g===g&&x.r[2]===no))continue
  const b={building:g.model,op:g.op,url:source(g),registryOnly:true}
  rows.push({g,b,r:[f,g.d,no,null,null,null,null]})
 }
 const priceCount=primary.filter(x=>x.r[4]).length
 const archived=flatten(old)
 const resetFilters=()=>Object.assign(state,{door:'',op:'',building:'',floor:'',room:'',price:''})
 const unique=xs=>Array.from(new Set(xs))
 const select=(key,title,options)=>'<select data-filter="'+key+'" aria-label="'+title+'">'+opt('',title)+options.map(([v,n])=>opt(esc(v),esc(n))).join('')+'</select>'
 const ops=unique(groups.map(g=>g.op)).map(o=>[o,groups.find(g=>g.op===o).date+' · '+o])
 const mismatch=x=>x.g&&x.r[4]!=null&&(x.r[4]<x.g.l||x.r[4]>x.g.h)
 const table=(headers,items)=>'<div class="scrollSales"><table><thead><tr>'+headers.map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody id="saleRows">'+(items.join('')||'<tr><td colspan="'+headers.length+'">暂无匹配记录，可清空筛选。</td></tr>')+'</tbody></table></div>'
 const tr=(cells,cls='')=>'<tr class="'+cls+'">'+cells.map(x=>'<td>'+x+'</td>').join('')+'</tr>'
 function bind(){
  bindPhotos(a,render)
  for(const btn of $$('#content [data-look]'))btn.onclick=()=>{
   const d=btn.dataset
   $('dialog').close();choose(d.look,+d.slot);floor(+d.floor);setMode('win')
  }
 }
 function render(){
  const tabs=[['rooms','房号与价格'],...(hasRegister?[['official','官网批次']]:[]),['model','逐层户型'],...(archived.length?[['old','待核旧表']]:[])]
  const text=priceCount+' 条有价'+(hasRegister?'　·　已核对 '+ops.length+' 个开盘编号，覆盖 '+groups.reduce((n,g)=>n+g.c,0)+' 套住宅':'')
  dialog('分户价表与户型','<div class="ledger"><select id="saleSite" aria-label="选择楼盘">'+northToSouth.map(p=>opt(p.index,p.mapNo+'  '+p.name+' · '+(recordsFor(p).length||'待补价格'))).join('')+'</select><div class="switches">'+tabs.map(([k,t])=>'<button data-tab="'+k+'" aria-pressed="'+(state.tab===k)+'">'+t+'</button>').join('')+'</div><strong>'+esc(a.alias)+'　'+text+'</strong><div id="saleBody"></div><details><summary>价格来源与核对方法</summary><p>官网批次按预售证、开盘编号、门牌分组。分户单价取自下列公开价表或房天下。门牌核对指套数、总建面、最高最低报价与官网一致，且逐一核对室号。所有报价均为历史参考，不代表成交价。未按均价推算分户价格。户型图、左右和窗位仍可能为模拟。联列单户总价和历史转载总价按单价与建面折算。</p>'+
    unique([...all,...old].map(b=>link(b.url,esc(b.building+' · '+(b.source||'房天下'))))).join('　')+'<p>'+a.links.filter(([n])=>/价表|户型|房源|楼栋/.test(n)).map(([n,u])=>link(u,esc(n))).join('　')+'</p></details></div>'+galleries(a))
  val('saleSite',a.index);$('saleSite').onchange=e=>priceSheet(projects[+e.target.value])
  for(const btn of $$('.ledger [data-tab]'))btn.onclick=()=>{resetFilters();state.tab=btn.dataset.tab;render()}
  let box=$('saleBody')
  if(state.tab==='model'){
   const t=lookup(state.model)
   state.f=clamp(state.f,t.min,t.f)
   box.innerHTML='<div class="filters"><select aria-label="模拟楼栋" id="modelB">'+a.keys.map(key=>opt(key,keyName(lookup(key)))).join('')+'</select><select aria-label="模拟楼层" id="modelF">'+Array.from({length:t.f-t.min+1},(_,j)=>opt(t.f-j,(t.f-j)+' 层')).join('')+'</select></div><p>'+(t.sampling?'仅有立面观察点，房号与左右位置未核实。':'标准层户型仅供参考，未核实的楼层可能有变化。')+'</p>'+t.types.map((_,k)=>{
    let u=unit({...q,key:t.key,k,f:state.f,layout:''}),r=rows.find(x=>x.b.tower===t.key&&x.r[7]===k&&x.r[0]===state.f)?.r
    let pic=r?r[6]:a.photos.findIndex(p=>u.src&&(p.src===u.src||p.src==='plans/'+u.src+'.jpg'))
    return '<div class="stackRow"><b>'+slot(t,k)+'</b><span>'+(r?r[2]+' 室 · '+r[3]+'㎡ · 约 '+money(r[5])+' 万':(u.type||'')+(u.area?' 约 '+u.area+'㎡':''))+'</span>'+img(pic)+view(t.key,k,state.f)+'</div>'
   }).join('')
   val('modelB',t.key);val('modelF',state.f)
   $('modelB').onchange=e=>{state.model=e.target.value;render()}
   $('modelF').onchange=e=>{state.f=+e.target.value;render()}

  }else{
   const official=state.tab==='official',historic=state.tab==='old',items=historic?archived:rows
   const numbers=xs=>unique(xs.filter(Boolean)).sort((a,b)=>a-b)
   const doors=numbers(official?groups.map(g=>g.d):items.map(x=>x.r[1]))
   const field=(key,title,options)=>options.length?select(key,title,options):''
   const hint=historic?'旧表与官网套数、室号或面积不符。已停用这些记录的窗景联动，橙色为报价越界。':official?'按开盘单元列出住宅。点击门牌查看已收录的房号，未取得的分户价格留空。':a.index===37?'首批 62 套 · 预字 0000334 号。建面按地上计，地下另列。楼栋位置按总图估算。':a.index===1?'6 号已核对整门牌。20 号仅收录价表第一页。旧表不再关联房号。':a.index===35?'联列住宅按独立门牌列示。二期复式按起始层记录，地下面积单列。':'单价为历史公开报价。点击楼栋查看原始资料。'
   box.innerHTML='<p>'+hint+'</p><div class="filters">'+field('op','全部批次',ops)+field('door','全部门牌',doors.map(d=>[d,d+' 号']))+(official?'':field('building','全部楼栋',unique(items.map(x=>x.b.building)).map(b=>[b,b]))+field('floor','全部楼层',numbers(items.map(x=>x.r[0])).map(f=>[f,f+' 层']))+select('price','全部记录',[['priced','仅有价格'],['missing','价格待补'],...(historic?[['out','报价越界']]:[])])+'<input data-filter="room" placeholder="输入房号" type="search" aria-label="房号">')+'<button id="clearSale">清空筛选</button></div><div id="resultsSale"></div>'
   function update(){
    if(official){
     let gs=groups.filter(g=>(!state.op||g.op===state.op)&&(!state.door||g.d===+state.door))
     $('resultsSale').innerHTML='<p>'+gs.length+' 个门牌 · '+gs.reduce((n,g)=>n+g.c,0)+' 套 · '+money(gs.reduce((n,g)=>n+g.s,0))+' ㎡</p>'+table(['门牌','楼栋参考','开盘日期 / 编号','预售证简号','已收价 / 官网套数','总建面 ㎡','报价 元/㎡','核对说明'],gs.map(g=>{
      const n=rows.filter(x=>x.g===g),priced=n.filter(x=>x.r[4]).length
      return tr([n.length?'<button data-group="'+g.op+'-'+g.d+'">'+g.d+' 号 ›</button>':g.d+' 号',g.model,g.date+' / '+link(source(g),g.op),g.lic,priced+' / '+g.c,money(g.s),money(g.l)+' – '+money(g.h),g.note||'分户价待核'])
     }))
     for(const btn of $$('#resultsSale [data-group]'))btn.onclick=()=>{resetFilters();[state.op,state.door]=btn.dataset.group.split('-');state.tab='rooms';render()}
     return
    }
    const query=state.room.trim().replace(/室$/,'').trim()
    const exactRoom=/^\d{3,}$/.test(query)
    const filtered=items.filter(x=>{
     const {b,r,g}=x
     return (!state.op||g?.op===state.op)&&(!state.door||r[1]===+state.door)&&(!state.floor||+state.floor===r[0])&&(!state.building||state.building===b.building)&&(exactRoom?String(r[2])===query:String(r[2]).includes(query))&&(!state.price||(state.price==='out'?mismatch(x):state.price==='priced'?!!r[4]:!r[4]))
    }).sort((x,y)=>Number(y.b.tower===q.key)-Number(x.b.tower===q.key)||x.r[1]-y.r[1]||y.r[0]-x.r[0]||String(x.r[2]).localeCompare(y.r[2]))
    const hasBasement=items.some(x=>x.r[8]!=null)
    $('resultsSale').innerHTML='<p>'+filtered.length+' 条 · '+filtered.filter(x=>x.r[4]).length+' 条有价</p>'+table(['楼栋','门牌','房号','自然层','建面 ㎡',...(hasBasement?['地下 ㎡']:[]),'单价 元/㎡','总价 万','来源 / 核对','开盘编号','户型','视野'],filtered.map(x=>{
     let {b,r:[f,n,no,area,price,total,pic,k,base],g}=x
     let status=historic?(mismatch(x)?'<b style="color:#b3471e">报价越界</b>':'旧表待核'):b.single?'官网单套':b.exact?'价表 · 门牌核对':b.sheet?'公示表转载':b.registryOnly?'官网房号 · 待补价':price?'历史参考':'待补价'
     return tr([link(b.url,esc(b.building)),n||'—',esc(no),f,area?.toFixed(2)??'—',...(hasBasement?[money(base)]:[]),money(price),money(total,4),status,g?link(source(g),g.op):'—',img(pic),historic?'—':view(b.tower,k,f)],b.tower===q.key&&k===q.k&&f===q.f?'chosen':'')
    }))
    bind()
   }
   for(let el of $$('#saleBody [data-filter]')){let key=el.dataset.filter;el.value=state[key];el.oninput=()=>{state[key]=el.value;update()}}
   $('clearSale').onclick=()=>{resetFilters();render()}
   update()
  }
  bind()
 }
 render()
}
