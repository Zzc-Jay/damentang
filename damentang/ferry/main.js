import {createReader} from './reader.js?v=2.6.0'
import {createDawn} from './dawn.js?v=2.6.0'
import {createSilt} from './silt.js?v=2.6.0'
import {createHall} from './hall.js?v=2.6.0'
import {Soundscape} from './soundscape.js?v=2.6.0'
import {opening,objects,tickets,order,code,rubbings,whisper,testimony,photo,endText,scenes,steps} from './story.js?v=2.6.0'

const $=id=>document.getElementById(id)
const node=(tag,text,cls)=>{
  const el=document.createElement(tag)
  if(cls) el.className=cls
  if(text) el.textContent=text
  return el
}
function button(label,action,cls='',id=''){
  const b=node('button',label,cls)
  if(id)b.id=id
  b.onclick=action
  return b
}
const sound=new Soundscape()
const key='dmt_ferry_story_1', prefKey='dmt_ferry_prefs'
const defaults=()=>({
  chapter:1, place:'pier', intro:0, preface:0, pole:false,hook:false,bound:false,boat:false,unfolded:false,door:false,
  pencil:false,tickets:false,rub:0,lock:'0000',cash:false,inserted:false,side:'A',minute:0,
  light:false,photo:false,heard:false,reply:''
})
function read(name){
  try{return JSON.parse(localStorage.getItem(name))}catch{return null}
}
function load(){
  const old=read(key), fresh=defaults()
  if(!old||old.chapter!==1||!['pier','booth'].includes(old.place))return null
  for(const k of Object.keys(fresh)) if(typeof old[k]===typeof fresh[k])fresh[k]=old[k]
  if(!/^\d{4}$/.test(fresh.lock))fresh.lock='0000'
  if(!['','name','knock'].includes(fresh.reply))fresh.reply=''
  if(!['A','B'].includes(fresh.side))fresh.side='A'
  for(const [k,max] of [['intro',3],['preface',2],['rub',7],['minute',5]]){
    if(!Number.isInteger(fresh[k])||fresh[k]<0||fresh[k]>max)fresh[k]=0
  }
  if(!Object.hasOwn(old,'preface')&&fresh.intro===3)delete fresh.preface
  return fresh
}
let s=load()
let held='',zoom=false,timer,referencePage
const settings=read(prefKey)
function volumeOr(key,fallback){
  const value=settings?.[key]
  return Number.isFinite(value)?Math.max(0,Math.min(1,value)):fallback
}
const opts={volume:volumeOr('volume',.55),ambience:volumeOr('ambience',.72),foley:volumeOr('foley',.78),marked:settings?.marked===true}
const panel=$('panel'), copy=$('copy'), actions=$('choices')
function write(name,value){
  try{localStorage.setItem(name,JSON.stringify(value));return true}
  catch{$('unsaved').hidden=false;return false}
}
function save(){return write(key,s)}
function prefs(){
  sound.configure(opts)
  document.querySelector('[data-sound] use').setAttribute('href',opts.volume&&(opts.ambience||opts.foley)?'#audio':'#silent')
}
function toast(text){
  clearTimeout(timer)
  $('toast').textContent=text
  timer=setTimeout(()=>$('toast').textContent='',2500)
}
function sprite(id){
  const index=objects[id][0],image=node('span','','object')
  image.style.backgroundPosition=(index%3*50)+'% '+(Math.floor(index/3)*50)+'%'
  if(id==='stub')image.classList.add('child-ticket')
  image.setAttribute('aria-hidden','true')
  return image
}
function modal(title,tag='大门塘　/　借名',type='',required=false){
  referencePage=null
  $('toast').textContent=''
  $('heading').textContent=title
  $('tag').textContent=tag
  $('dismiss').hidden=required
  panel.oncancel=e=>{if(required)e.preventDefault()}
  copy.replaceChildren()
  actions.replaceChildren()
  $('feedback').textContent=''
  $('peek').hidden=required||$('game').hidden||['preferences','notebook','pause','advice'].includes(type)
  panel.className=type
  if(!panel.open)panel.showModal()
  $('heading').focus({preventScroll:true})
  panel.scrollTop=0
}
function close(){if(panel.open)panel.close()}
function plate(id,parent=copy){
  // The text below each illustration also describes the evidence.
  const art=node('div','','plate '+id)
  art.setAttribute('aria-hidden','true')
  parent.append(art)
}
const reader=createReader({$,node,button,modal,copy,para,act,plate,close,toast,priorNotes},opts,settings,
  ()=>write(prefKey,opts),()=>{if(!$('game').hidden)goal()})
$('reading').onclick=()=>reader.preferences()
const shared={
  reader,recap:back=>intro(0,back),
  $,node,button,modal,close,copy,para,act,error,toast,sound,read,write,explore,render,cover,plate,
  first:()=>s,selectFirst:()=>{dawn.deactivate();silt.deactivate();cover();start()},restartFirst:restart,
  forgetHeld:()=>{held=''},hold:id=>{held=id;goal()},held:()=>held
}
const dawn=createDawn({...shared,prior:()=>silt.completedState()})
const silt=createSilt({...shared,fourth:dawn,prior:()=>hall.completedState()})
const hall=createHall({...shared,third:silt,fourth:dawn})
const current=()=>dawn.active()?dawn:silt.active()?silt:hall.active()?hall:null
// Only include completed chapters on the same route. Independent starts have their own notes.
function priorNotes(){
  const part=current(),rows=[]
  if(!part)return rows
  const add=(chapter,entries)=>rows.push(...entries.map(entry=>[entry[0],entry[1],entry[2],chapter]))
  if(part===dawn){
    if(!dawn.linked())return rows
    add('第三章',silt.sources())
  }
  if(part!==hall){
    if(!silt.linked())return rows
    add('第二章',hall.sources())
  }
  if(hall.linked())add('第一章',sources())
  return rows
}
const itemName=id=>current()?.item(id)??objects[id][1]
const locationName=()=>current()?.label()??scenes[s.place].name
function para(t,cls=''){copy.append(node('p',t,cls))}
function act(label,fn=close,id='',cls='primary'){
  actions.append(button(label,fn,cls,id))
}
const detailArt={
  pole:'bamboo',hook:'iron',tool:'bound',boat:'fold',key:'brass',
  pencil:'graphite',tape:'cassette',stub:'print'
}
function info(title,text,id,tag,detail=detailArt[id]){
  modal(title,tag)
  if(detail)plate(detail)
  else if(id)copy.append(sprite(id))
  para(text)
  act('收好',close,'ok')
}
function error(text){$('feedback').textContent=text}
$('dismiss').onclick=close
panel.addEventListener('click',e=>{
  if(e.target===panel&&!$('dismiss').hidden){
    const r=panel.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
  }
})
// Keep 3 as the completed sentinel for saves made before the family scenes.
function intro(page=s.intro?s.intro+2:s.preface,back=null){
  function turn(n){
    if(back)return n===opening.length?back():intro(n,back)
    s.preface=Math.min(n,2)
    s.intro=Math.max(0,n-2)
    save()
    if(n===opening.length)explore()
    else intro()
  }
  const [title,art,body,next]=opening[page]
  if(!back)sound.play(page===3?'paper':'page',{gain:.78,track:'letter'})
  modal(title,(page<2?'三个月前':'七月十七')+'　/　'+(page+1)+' · '+opening.length,'letter prelude',true)
  plate(art)
  for(const line of body.split('\n\n'))para(line)
  if(page)act('上页',()=>turn(page-1),'prev','')
  act(back&&page===opening.length-1?'回到选章':next,()=>turn(page+1),'next')
  if(back&&page<opening.length-1)act('退出回看',back,'exit-recap','')
  if(!back)act('跳过序章',()=>turn(opening.length),'skip','')
}
function cover(){
  held=''
  close()
  sound.stop()
  $('game').hidden=true
  $('cover').hidden=false
  const part=current()
  $('cover').classList.toggle('second',!!part)
  $('cover').classList.toggle('third',part===silt)
  $('cover').classList.toggle('fourth',part===dawn)
  $('painting').src=part?.art||'art/reed/key.webp'
  $('episode').textContent=part?.chapter||'第一章　末班渡'
  $('question').textContent=part?.question||'两张船票，怎么只上来一个人？'
  $('play').querySelector('span').textContent=part?(part.complete()?(part===dawn?'回看结局':'重温章末'):'继续游戏'):!s?'开始游戏':s.reply?'进入第二章':'继续游戏'
  $('restart').hidden=!!part||!s
  const suffix=$('unsaved').hidden?' · 已自动保存':''
  $('where').textContent=part?part.title()+suffix:s?(s.reply?'第一章已完 · '+endText[s.reply][0]:s.intro<3?'序章 · '+opening[s.intro?s.intro+2:s.preface][0]:scenes[s.place].name+suffix):''
}
function start(){
  sound.init()
  if(!s){s=defaults();save()}
  if(s.reply)return ending()
  if(s.intro<3){sound.room('shore');intro()}
  else explore()
}
function restart(){
  modal('要从这一夜重新开始吗？','第一章　/　末班渡')
  para('此操作只替换第一章进度。其他章节与旧版存档都会保留。')
  act('取消',close,'cancel','')
  act('重新开始',()=>{dawn.deactivate();silt.deactivate();hall.deactivate();held='';s=defaults();save();cover();start()},'confirm')
}
$('play').onclick=()=>current()?current().resume():s?.reply?hall.next():start()
$('chapters').onclick=hall.chapters
$('restart').onclick=restart
$('help').onclick=()=>{
  modal('玩法说明','大门塘　/　借名')
  para('点画里的东西拾取或调查。点下方物件拿起它，再点场景使用，或点另一件物品尝试组合。再点手中物件可细看。')
  para('「标记」显示位置，「环顾四周」列出可调查的事物。机关里点「查手记」可以对照原文，返回后接着解。键盘可用 Tab、回车和 Esc。')
  para('在「阅读设置」里可调字号、对比度和标记。喜欢自己推理可以打开「少提示」。点「提示」先看问题，再选要不要看方向和解法。')
  para('从第二章起，用「换景」前往其他地点。第三章点亮照水镜后，可从「换景」查看晴天旧景。终章可回到点名前，已看结局可从「选章」回看。各章可独立体验或重玩。进度分章自动保存在此浏览器，旧版保留原存档。')
  act('知道了')
}
function volume(back=false){
  sound.init()
  modal('声音设置','大门塘　/　声响','pause')
  for(const [field,caption] of [['volume','总音量'],['ambience','环境声'],['foley','操作音']]){
    const line=node('label','','level'),v=node('input'),value=node('span')
    v.type='range';v.id='level-'+field;v.min=0;v.max=100;v.value=Math.round(opts[field]*100)
    v.setAttribute('aria-label',caption)
    value.textContent=v.value+'%'
    v.oninput=()=>{
      opts[field]=Number(v.value)/100
      value.textContent=v.value+'%'
      prefs();write(prefKey,opts)
    }
    line.append(caption,v,value);copy.append(line)
  }
  if(!back){
    sound.room(current()&& !['lane','theatre','gate','quay'].includes(current().place())?'shelter':'shore')
    panel.addEventListener('close',()=>{if(!$('cover').hidden)return;sound.stop()},{once:true})
  }
  act('试听操作音',()=>{
    sound.init()
    if(!opts.volume||!opts.foley)return error('总音量或操作音已静音。')
    error('')
    sound.play('page')
    sound.play('short',{delay:.7})
  },'sample','')
  act('完成',back?menu:close,'done')
}
document.querySelector('[data-sound]').onclick=()=>volume()
function menu(){
  modal('暂停片刻',current()?.chapter||'第一章　/　末班渡','pause')
  para((current()?current().save():save())?'进度已保存在当前浏览器。':'本次无法写入存档。')
  act('继续探索',close)
  act('阅读设置',()=>reader.preferences(menu),'tune','')
  act('声音设置',()=>volume(true),'volume','')
  act('回到标题',cover,'home','')
}
$('options').onclick=menu

function inventory(){
  const bag=['letter']
  if(!s.bound){
    if(s.pole)bag.push('pole')
    if(s.hook)bag.push('hook')
  }else if(!s.boat)bag.push('tool')
  if(s.boat&&!s.unfolded)bag.push('boat')
  if(s.unfolded){
    bag.push('stub')
    if(!s.door)bag.push('key')
  }
  if(s.pencil&&s.rub!==7)bag.push('pencil')
  if(s.tickets)bag.push('tickets')
  if(s.cash&&!s.inserted)bag.push('tape')
  return bag
}
function step(){
  if(!s.pole||!s.hook)return 'parts'
  if(!s.bound)return 'join'
  if(!s.boat)return 'fish'
  if(!s.unfolded)return 'fold'
  if(!s.door)return 'door'
  if(s.heard)return 'board'
  if(s.place==='pier')return 'enter'
  if(s.rub!==7)return 'book'
  if(!s.tickets)return 'rack'
  if(!s.cash)return 'cash'
  return 'radio'
}
function question(){
  if(!s.unfolded)return '爷爷说的老地方在哪儿？'
  if(!s.door)return '船里的东西能带我去哪儿？'
  if(s.heard)return '该怎么回答船上的人？'
  if(s.rub!==7)return '那晚的船次还能查到吗？'
  return s.cash?'爷爷想让我听哪段录音？':'各趟船留下了什么记号？'
}
function goal(){
  $('goal').textContent=held?'手持 · '+itemName(held)+'　选择使用位置':zoom?'左右滑动查看场景':current()?current().goal():opts.quiet?question():steps[step()][0]
  $('put').hidden=!held
  for(const b of $('bag').children)b.setAttribute('aria-pressed',String(b.dataset.item===held))
}
function changed(){
  held=''
  save()
  render()
}
function inspect(id){
  if(id==='letter'||id==='tickets')sound.play('page',{gain:.8})
  modal(objects[id][1],'随身物件　/　细看')
  if(detailArt[id])plate(detailArt[id])
  else if(id!=='tickets')copy.append(sprite(id))
  para(objects[id][2])
  if(id==='boat'){
    act('展开纸船',()=>{
      s.unfolded=true
      changed();sound.play('unfold')
      sound.play('metal',{delay:.53,gain:.74})
      info('折痕里的钥匙','我拆开纸船。一把钥匙落进掌心，带着一点温度。\n\n折船的是张童票。右下角，两个蘸了印泥的小拇指印压在一起。','key')
    },'unfold')
  }else if(id==='tickets')ticketRow()
  if(id!=='letter'&&id!=='tickets'&&id!=='boat')act('拿在手中',()=>{held=id;goal();close()},'hold')
  act('收好',()=>{held='';goal();close()},'keep','')
}
function select(id){
  if(held&&[held,id].sort().join(',')==='hook,pole'){
    s.bound=true;changed();sound.play('cord',{rate:.82})
    info('长柄船钩','麻绳一绕一扣，手指自己就打好了结。爷爷管它叫「拉不散」。','tool')
  }else if(id===held||['letter','boat','tickets'].includes(id)){
    inspect(id)
  }else{
    if(held)toast('这两件东西接不上，已换到手中')
    held=id;goal()
    sound.play(({pole:'bamboo',tool:'bamboo',hook:'metal',key:'metal',pencil:'bamboo',tape:'eject'})[id]||'page',{gain:.62})
  }
}
function available(){
  if(current())return current().available()
  return scenes[s.place].zones.filter(([id])=>{
    if(id==='paper')return !s.boat
    if(id==='rack')return !s.tickets
    return !(['pole','hook','pencil'].includes(id)&&s[id])
  }).map(zone=>{
    if(zone[0]==='pier'&&s.door)return scenes.moored
    if(zone[0]==='cash'&&s.cash)return scenes.openBox
    return zone
  })
}
function toggleZoom(value){
  zoom=value
  $('stage').classList.toggle('zoom',zoom)
  $('magnify').setAttribute('aria-pressed',String(value))
  $('magnify').lastChild.textContent=value?'还原':'拉近'
  $('stage').scrollLeft=value?($('stage').scrollWidth-$('stage').clientWidth)/2:0
  goal()
}
$('magnify').onclick=()=>toggleZoom(!zoom)
window.addEventListener('resize',()=>{if(zoom&&innerWidth>innerHeight)toggleZoom(false)})
$('put').onclick=()=>{held='';goal()}
function render(){
  const part=current()
  const src=part?part.scene():updatePainting()
  $('world').dataset.room=part?part.place():s.place
  if($('scene').getAttribute('src')!==src)$('scene').src=src
  $('game').style.setProperty('--scene','url(../'+src+')')
  $('scene').alt=locationName()+'。可调查'+available().map(z=>z[1]).join('、')+'。'
  $('zones').replaceChildren()
  for(const [id,label,x,y,w,h] of available()){
    const b=button('',()=>visit(id),'spot')
    b.dataset.spot=id
    b.setAttribute('aria-label',label)
    b.title=label
    Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
    b.append(node('i'))
    $('zones').append(b)
  }
  $('walk').hidden=!part&&!s.door
  $('walk').textContent=part?'换景 →':s.place==='pier'?'进票房 →':'← 回渡口'
  $('bag').replaceChildren()
  for(const id of part?part.inventory():inventory()){
    const b=button('',()=>part?part.select(id):select(id),'item')
    b.dataset.item=id
    b.setAttribute('aria-label',itemName(id))
    b.append(part?part.icon(id):sprite(id),node('span',itemName(id),'item-name'))
    $('bag').append(b)
  }
  goal();reader.marks()
}
// Each cutout shows the exact same region of the corresponding empty scene.
const cutouts={
  pier:{
    pole:'polygon(5.8% 89%,90.8% 77.6%,90.8% 81.6%,5.8% 94%)',
    hook:'inset(42% 58.7% 37.6% 34%)',
    boat:'inset(57% 84% 33.7% 9.9%)'
  },
  booth:{
    pencil:'polygon(75% 73%,78% 72%,90% 88%,89% 92%,86% 92%,75% 77%)',
    tickets:'inset(7% 6% 55% 88%)',
    cash:'inset(47% 72% 11% 6.5%)',
    inserted:'inset(52.5% 22.4% 41.8% 70.3%)'
  }
}
function updatePainting(){
  const overlays=$('changes')
  overlays.replaceChildren()
  // Opening the booth brings the ferry seen through its window to the jetty.
  const frame=s.place==='pier'&&s.door?'moored':s.place
  for(const [flag,clipPath] of Object.entries(cutouts[frame]||{})){
    if(!s[flag])continue
    const patch=node('div')
    patch.style.clipPath=clipPath
    patch.style.backgroundImage='url("art/reed/'+frame+'after.webp")'
    overlays.append(patch)
  }
  $('memory').textContent=s.heard?'篷里的人，知道我的名字。':s.place==='pier'?
    (s.door?'船靠在栈桥边，缆绳打了死结。':s.boat?'纸船离了水，涟漪却没有散。':'最后一班渡船，停了二十年。'):
    (s.rub===7?'上船两个孩子，下船怎么只有一个？':'窗外那条船，什么时候靠的岸？')
  return 'art/reed/'+frame+'.webp'
}
function explore(place=s.place){
  close()
  const part=current()
  if(part)part.move(place)
  else s.place=place
  held=''
  $('cover').hidden=true
  $('game').hidden=false
  $('game').classList.toggle('second',!!part)
  $('game').classList.toggle('third',part===silt)
  $('game').classList.toggle('fourth',part===dawn)
  $('location').textContent=locationName()
  $('scene').onerror=()=>toast('图片未加载，可用环顾四周继续')
  $('scene').fetchPriority='auto'
  $('world').classList.remove('arrival')
  void $('world').offsetWidth
  $('world').classList.add('arrival')
  toggleZoom(false)
  if(part){part.save();render()}else changed()
  $('location').focus({preventScroll:true})
  sound.room(['pier','theatre','lane','gate','quay'].includes(place)?'shore':'shelter')
}
$('walk').onclick=()=>current()?current().travel():explore(s.place==='pier'?'booth':'pier')
$('around').onclick=()=>{
  modal('环顾四周',held?'手持　/　'+itemName(held):locationName())
  const list=node('div','','grid')
  for(const [id,label] of available()){
    const b=button(label,()=>{close();visit(id)})
    b.dataset.target=id
    list.append(b)
  }
  copy.append(list)
  if(!$('walk').hidden)act($('walk').textContent,$('walk').onclick,'transfer')
}

function visit(id){
  if(current())return current().visit(id)
  if(held){
    if(held==='tool'&&id==='paper'){
      s.boat=true;changed();sound.play('water')
      return inspect('boat')
    }
    if(held==='key'&&id==='door'){
      s.door=true;changed();sound.play('bolt')
      modal('门闩落了下来','旧渡口　/　票房')
      para('我还没推门，里面先传来一声清脆的响动。\n\n售票钳，咬下去了一次。')
      return act('推门进去',()=>explore('booth'),'inside')
    }
    if(held==='pencil'&&id==='book'){held='';goal();return ledger()}
    if(held==='stub'&&id==='lamp'){
      s.light=true;changed();sound.play('slip')
      return info('夹层里的悄悄话',whisper,null,'渡口票房　/　灯下的童票','drawing')
    }
    if(held==='tape'&&id==='radio'){
      s.inserted=true;changed();sound.play('insert')
      return recorder()
    }
    if([held,id].sort().join(',')==='hook,pole'){
      s[id]=true
      return select(id)
    }
    if((held==='hook'||held==='pole')&&id==='paper'){
      held='';goal()
      return info('还差一点',opts.quiet?'纸船又漂开了。':'一尺长的绳子够不着纸船，光秃秃的竹竿又会把它推远。把两件都收起来，绑在一起试试。')
    }
    if(held!==id){
      toast('这里用不上'+itemName(held)+'，可先放下')
      return
    }
  }
  if(['pole','hook','pencil'].includes(id)){
    s[id]=true;changed()
    sound.play(id==='hook'?'metal':'bamboo',{rate:id==='pole' ? .78 : 1})
    return inspect(id)
  }
  switch(id){
    case 'paper':return info('水上的纸船','船朝岸边逆着水漂来。离我还有一竿远时，它停下了。\n\n船头有一枚红手印。',null,'旧渡口　/　水面','fold')
    case 'door':return s.door?explore('booth'):info('票房木门','门上挂着一把铜锁。爷爷从不带钥匙回家，总说丢在老地方最保险。')
    case 'far':return info('对岸','新桥在下游，过桥只要十分钟。可爷爷信里说，要我坐船。')
    case 'lantern':return info('檐下的红灯笼','小时候我问，为什么最后一班船开走了还不熄灯？\n\n爷爷说，等那边的人都应了名才熄。',null,'旧渡口　/　檐下',s.door?null:'eaves')
    case 'window':
    case 'pier':return s.heard?board():info('没解开的缆绳',s.door?'船头拴了道死结。票房里有东西在一圈一圈地转。':'两岸都没人在。先替爷爷去票房收票吧。')
    case 'photo':s.photo=true;save();sound.play('slip');return info('照片背面',photo,null,'渡口票房　/　旧照','snapshot')
    case 'lamp':return info('煤油灯',s.light?whisper:'灯芯新剪过。火光透进灯罩的夹缝，把两层玻璃间的飞虫照得纤毫毕现。',null,'渡口票房　/　灯下',s.light?'drawing':null)
    case 'book':return s.rub?ledger():info('撕去一页的名册','撕口下卡着几粒干硬的米饭。侧过脸去，能看见下一页上浅浅的压痕。\n\n得找支铅笔。')
    case 'rack':s.tickets=true;changed();return inspect('tickets')
    case 'cash':return s.cash?info('空票箱','只剩一张纸条。\n\n'+objects.tape[2]):lock()
    case 'radio':return s.inserted?recorder():info('收录机','我按下退带键。空的。\n\n机器底下用胶布贴了张纸。「值班录音，随票款锁进铁箱。」')
  }
}

// The three bands can be rubbed in any order. A click is equivalent to a stroke.
function ledger(){
  modal('七月十七日 · 渡船名册','值班桌　/　铅笔拓印','letter')
  para(s.rub===7?'这一页写了两次小孩的人数。第二次，少了一个。':'点按或划过纸上三行压痕，用铅芯擦出笔迹。')
  const rows=node('div','','rubbings')
  const count=()=>[1,2,4].filter(bit=>s.rub&bit).length
  function reveal(i,b){
    if(s.rub&(1<<i))return
    s.rub|=1<<i
    b.textContent=rubbings[i]
    b.classList.add('revealed')
    b.disabled=true
    sound.play('rub'+(i+1),{track:'writing'})
    changed()
    if(s.rub===7){
      error('上岸时，少了一个孩子。班次和时间已抄进手记。')
      actions.replaceChildren()
      act('合上名册',close,'ok')
    }else error('已拓出 '+count()+' / 3 行')
  }
  rubbings.forEach((text,i)=>{
    const done=!!(s.rub&(1<<i))
    const b=button(done?text:'擦出第'+(i+1)+'行',()=>reveal(i,b),done?'revealed':'')
    b.disabled=done
    b.onpointermove=e=>{if(e.buttons===1)reveal(i,b)}
    rows.append(b)
  })
  copy.append(rows)
  act(s.rub===7?'合上名册':'稍后继续',close,'ok')
}
function ticketRow(){
  const row=node('div','','tickets')
  for(const [name,n] of tickets){
    const ticket=node('div','','ticket')
    const cuts=node('span')
    cuts.setAttribute('role','img')
    cuts.setAttribute('aria-label',n+' 个缺口')
    for(let i=0;i<n;i++)cuts.append(node('i'))
    ticket.append(node('small','渡船存根'),node('strong',name),cuts)
    row.append(ticket)
  }
  copy.append(row)
}
function lock(){
  modal('铁皮票箱','票房　/　四位铜锁')
  para('「按发船先后，数各趟票根的钳口。」')
  if(!s.tickets||s.rub!==7){
    para(!s.tickets?'还没有四趟船的票根。':'名册上的班次还没读全。')
    act('回到桌前')
    return
  }
  if(!opts.quiet)para(order.join('　→　'),'route')
  ticketRow()
  const wheels=node('div','','wheels')
  for(let i=0;i<4;i++){
    const col=node('div'),number=node('output',s.lock[i])
    const change=delta=>{
      const digit=(Number(s.lock[i])+10+delta)%10
      s.lock=s.lock.slice(0,i)+digit+s.lock.slice(i+1)
      number.textContent=String(digit)
      error('');save();sound.play('wheel',{gain:.78,rate:.9+i*.05,track:'dial'})
    }
    const up=button('＋',()=>change(1)),down=button('−',()=>change(-1))
    up.setAttribute('aria-label','第'+(i+1)+'位加一')
    down.setAttribute('aria-label','第'+(i+1)+'位减一')
    col.append(up,number,down);wheels.append(col)
  }
  copy.append(wheels)
  act('扳动锁扣',()=>{
    if(s.lock!==code){
      sound.play('metal',{rate:.7});error(opts.quiet?'锁扣没有弹开。':'锁扣没有弹开。再核对班次，别照票根的摆法数。')
      return
    }
    s.cash=true;changed();sound.play('latch',{rate:.81})
    info('钱早就取走了','一盘磁带躺在一把晒干的米粒里。\n\n'+objects.tape[2],'tape')
  },'unlock')
}
const time=()=> '21:'+String(s.minute*10).padStart(2,'0')
function recorder(){
  modal('值班录音','票房　/　双面磁带')
  const tape=node('div','','deck')
  const screen=node('output'),side=node('span')
  tape.append(sprite('tape'),side,screen)
  const controls=node('div','','tape-controls')
  function dial(){
    screen.textContent=time()
    side.textContent=s.side+' 面'
    save()
  }
  function wind(delta){
    if(delta===0)s.side=s.side==='A'?'B':'A'
    else s.minute=(s.minute+delta+6)%6
    dial();sound.play(delta?'wind':'eject',{rate:delta>0?1.2:.92,track:'transport'});error('')
  }
  controls.append(button('倒带',()=>wind(-1),'','rewind'),button('翻面',()=>wind(0),'','flip'),button('快进',()=>wind(1),'','forward'))
  copy.append(tape,controls)
  para('标签　「翻到背面，从末班船离岸那一分钟听。」'+(opts.quiet?'':'\n名册　「末班 · 新桥　离岸 21:40」'))
  dial()
  act('播放录音',()=>{
    if(s.side!=='B'){
      sound.play('play',{track:'transport'});return error('只有男人在报白天的水位。录音还在正面。')
    }
    if(s.minute!==4){
      sound.play('play',{track:'transport'});return error(s.minute<4?'雨声很轻。船还没开。':'码头已经空了。往回倒一点。')
    }
    s.heard=true;changed();sound.play('play',{track:'transport'})
    sound.play('tear',{delay:.7,gain:.7,rate:.84})
    sound.play('tear',{delay:1.34,gain:.55,rate:.92,track:'punch'})
    modal('点名','磁带 B 面　/　21:40 · 录音转写','letter')
    para(testimony)
    para('录音里，爷爷叫她阿满。她背着的妹妹，难道是我？我得问问当晚点名的人。','muted')
    act('停止播放',()=>{close();toast('窗外，船轻轻碰了一下岸。')},'listen')
  },'listen-now')
}
function board(){
  sound.play('eddy',{gain:.72})
  modal('有人在等我','第一章　/　渡船靠岸')
  plate('cabin')
  para('“到祠堂去的，还有一位。”\n\n船篷下垂着一张湿帘子。有人用爷爷的声音，喊了一声我的名字。')
  if(!opts.quiet&&!s.light)para('口袋里的童票被打湿了，夹层里隐约透出几笔字。也许还能借票房的灯看一眼。','muted')
  para('渡船离岸后，这个回答会被记住。','muted')
  const reply=choice=>{s.reply=choice;save();ending()}
  act('报上姓名',()=>reply('name'),'name')
  if(s.light)act('轻敲船舷',()=>knock(()=>reply('knock')),'knock')
  act('再看一眼',close,'wait','')
}
function knock(finish){
  modal('替我敲三下','童票上的暗号　/　渡船靠岸')
  plate('cabin')
  para('我的指节抵住湿漉漉的船舷。小时候，我们是怎么叫对方的？')
  const line=node('div','','signals'),controls=node('div','','tape-controls')
  line.setAttribute('aria-live','polite')
  const beats=[]
  function draw(){
    line.replaceChildren()
    for(let i=0;i<3;i++)line.append(node('span',beats[i]||'·'))
  }
  function tap(beat){
    if(beats.length===3)beats.length=0
    error('')
    beats.push(beat);draw()
    if(beat==='短')sound.play('short',{rate:1.15})
    else sound.play('long',{rate:.74})
    if(beats.length===3&&beats.join('')!=='短短长')error('水声盖住了回应。再敲一轮试试。')
  }
  draw()
  controls.append(button('短敲',()=>tap('短'),'','short'),button('长敲',()=>tap('长'),'','long'))
  copy.append(line,controls)
  if(!opts.quiet)act('看童票',()=>error('两个指印之间写着「两短，一长」。'),'recall','')
  act('等候回应',()=>{
    if(beats.length<3)return error('还要敲满三下。')
    if(beats.join('')==='短短长')finish()
    else error('对岸没有回音。再看看童票。')
  },'answer')
  act('回到船头',board,'again','')
}
function ending(replay=true){
  if(replay){
    sound.room('shore')
    if(s.reply==='knock')sound.reply()
    sound.play('boat',{delay:s.reply==='knock' ? 1.85 : .2,gain:.84})
  }
  const [title,text]=endText[s.reply]
  modal(title,'第一章　/　末班渡 · 完',s.reply==='knock'?'crossing voyage knocked':'crossing voyage',true)
  for(const line of text.split('\n\n'))para(line)
  para(($('unsaved').hidden?'你的回答和证据已保留。':'')+'\n第二章　祠堂里的空椅','muted')
  act('查看手记',()=>notes(true),'read','')
  act('回到标题',cover,'finish','')
  act('进入第二章',hall.next,'next-chapter')
}
function sources(){
  const entries=[['爷爷的信',objects.letter[2]],['饭桌上的纸船',opening[0][2]+'\n\n'+opening[1][2],'meal']]
  if(s.unfolded)entries.push(['两个指印',objects.stub[2],'print'])
  if(s.light)entries.push(['透光的童票',whisper,'drawing'])
  if(s.photo)entries.push(['旧照背面',photo,'snapshot'])
  if(s.rub)entries.push(['渡船名册',rubbings.filter((_,i)=>s.rub&(1<<i)).join('\n')])
  if(s.tickets)entries.push(['四张票根',tickets.map(([name,n])=>name+'　'+n+' 个缺口').join('\n')])
  if(s.cash)entries.push(['磁带标签',objects.tape[2],'cassette'])
  if(s.heard)entries.push(['值班录音',testimony])
  if(s.reply)entries.push(['我的回答',s.reply==='name'?'我报了曾禾的名字。':'我在船舷上敲了两短一长。'])
  return entries
}
function notes(finished=false){
  modal('随身手记','杨梅坑　/　七月十七','notebook',finished)
  reader.notebook(copy,sources())
  act(finished?'回到章末':'收起手记',finished?()=>ending(false):close,'fold-notes')
}
$('notes').onclick=()=>{sound.play('paper',{gain:.8});current()?current().notes():notes()}
$('tips').onclick=()=>current()?current().hint():reader.hint(question(),steps[step()])
// Native nested dialog keeps the puzzle, scroll position and unfinished input intact.
$('peek').onclick=()=>{
  const list=$('ref-list'),rows=current()?.sources()??sources()
  const source=JSON.stringify(rows)
  if(referencePage?.source!==source){
    list.replaceChildren()
    reader.notebook(list,rows)
    referencePage={source,index:list.firstChild,top:0}
  }else list.replaceChildren(referencePage.index)
  $('reference').showModal()
  $('ref-heading').focus({preventScroll:true})
  $('reference').scrollTop=referencePage.top
}
$('reference').onscroll=()=>{
  if(referencePage&&$('reference').open)referencePage.top=$('reference').scrollTop
}
$('back-to-puzzle').onclick=()=>$('reference').close()
$('reference').addEventListener('close',()=>{
  if(!$('reference').open)$('ref-list').replaceChildren()
})
document.addEventListener('keydown',e=>{
  if(panel.open||$('game').hidden||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
  if(e.key==='Escape'){
    if(held){held='';goal()}
    else menu()
  }
  if(e.key.toLowerCase()==='h')$('see').click()
})
prefs()
cover()
const painting=$('painting')
const reveal=()=>painting.classList.add('ready')
if(painting.decode)painting.decode().then(reveal,reveal)
else reveal()
if('serviceWorker' in navigator){
  const register=()=>navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{})
  if(document.readyState==='complete')register()
  else window.addEventListener('load',register,{once:true})
}
