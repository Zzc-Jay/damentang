import {photo,whisper} from './story.js?v=2.6.0'
import {rooms,things,names,directions,levels,speech,clues,hints} from './hall-story.js?v=2.6.0'

const slot='dmt_ferry_hall_2'
const chapter='第二章　/　祠堂里的空椅'
const newState=(via,photo=false,light=false)=>({
  active:true,via,photo,light,place:'hall',arrival:0,asked:false,altar:false,thread:false,seat:false,
  order:'102',bill:false,mounted:false,heights:'111',shadow:false,beats:'',drum:false,chest:false,line:false,
  map:false,staff:false,rig:false,column:1,depth:0,well:false,seals:'222',box:false,
  spread:false,reflected:false,row:0,joined:false,books:false,shoe:false,proof:false,
  witness:false,evidence:'',confronted:false,decision:''
})
function restore(data){
  if(!data||!['name','knock'].includes(data.via))return null
  const h=newState(data.via)
  for(const key of Object.keys(h))if(typeof data[key]===typeof h[key])h[key]=data[key]
  if(typeof data.inherited==='boolean')h.inherited=data.inherited
  if(!Object.hasOwn(rooms,h.place))h.place='hall'
  for(const [key,max] of Object.entries({arrival:2,depth:9,column:2,row:4})){
    if(!Number.isInteger(h[key])||h[key]<0||h[key]>max)h[key]=0
  }
  if(!/^[012]{3}$/.test(h.order)||new Set(h.order).size!==3)h.order='120'
  if(!/^[012]{3}$/.test(h.heights))h.heights='111'
  if(!/^[012]{3}$/.test(h.seals))h.seals='222'
  if(!/^[鼓板歇]{0,5}$/.test(h.beats))h.beats=''
  if(!/^[0-3]{0,2}$/.test(h.evidence)||new Set(h.evidence).size!==h.evidence.length)h.evidence=''
  if(!['paper','memory'].includes(h.decision))h.decision=''
  return h
}
const endingTitles={paper:'我把名字带走了',memory:'我把位子留给她'}
const stage=['左','中','右']
export function createHall(ui){
  const {$,node,button,modal,close,copy,para,act,error,toast,sound,read,write,explore,render,cover,first,selectFirst,forgetHeld,hold,held,plate}=ui
  let h=restore(read(slot))
  const active=()=>!!h?.active
  const save=()=>write(slot,h)
  function change(){
    forgetHeld()
    save()
    render()
  }
  function set(flag){
    h[flag]=true
    change()
  }
  function show(title,text,id,tag=chapter,detail){
    modal(title,tag)
    if(detail)plate(detail)
    else if(id)copy.append(icon(id))
    para(text)
    act('收好',close,'ok')
  }
  function clue(flag,id){
    if(!h[flag])set(flag)
    const [title,text]=clues[flag]
    sound.play('page')
    show(title,text,id,'手记　/　'+rooms[h.place].name,clueArt[flag])
  }
  const clueArt={proof:'shoe',books:'register',joined:'signature',shadow:'puppet'}
  function icon(id){
    const el=node('span','','object relic')
    const i=things[id][0]
    el.style.backgroundPosition=(i%3*50)+'% '+(Math.floor(i/3)*50)+'%'
    el.setAttribute('aria-hidden','true')
    return el
  }
  function inventory(){
    const bag=[]
    if(h.thread&&!h.line)bag.push('thread')
    if(h.seat&&!h.mounted)bag.push('handle')
    if(h.chest&&!h.line)bag.push('claw')
    if(h.line&&!h.rig)bag.push('line')
    if(h.well&&!h.spread)bag.push('sheet')
    if(h.box&&!h.reflected)bag.push('mirror')
    if(h.shoe&&!h.proof)bag.push('shoe')
    return bag
  }
  function inspect(id){
    modal(things[id][1],'第二章　/　随身物件')
    copy.append(icon(id));para(things[id][2])
    act('拿在手中',()=>{hold(id);close()},'hold')
    act('收好',close,'keep','')
  }
  function select(id){
    if([held(),id].sort().join() === 'claw,thread'){
      set('line');sound.play('cord')
      return inspect('line')
    }
    if(held()===id)return inspect(id)
    sound.play('slip',{gain:.6})
    hold(id)
  }
  function available(){
    return rooms[h.place].zones.filter(([id])=>id!=='thread'||!h.thread)
      .map(z=>z[0]==='visitor'&&h.joined?['visitor','门边的姑母',...z.slice(2)]:
        z[0]==='prints'&&h.proof?['prints','脚印消失的地方',...z.slice(2)]:z)
  }
  function scene(){
    const room=rooms[h.place]
    const overlays=$('changes')
    overlays.replaceChildren()
    $('world').classList.toggle('readable',h.joined)
    for(const [flag,clipPath] of Object.entries(room.patches)){
      if(!h[flag]&&flag!=='photos')continue
      const patch=node('div')
      patch.style.clipPath=clipPath
      patch.style.backgroundImage='url("art/mineral/'+room.art+'.webp")'
      overlays.append(patch)
    }
    if(h.place==='hall'){
      const positions=[33.44,50.02,67.47]
      positions.forEach((x,i)=>{
        const plate=node('span','','inlay')
        plate.style.left=x+'%'
        plate.append(figure(h.order[i]))
        overlays.append(plate)
      })
    }
    $('memory').textContent=({
      hall:h.proof?'那一双脚印，干了。':h.seat?'中间的椅子，还是热的。':'三把椅子，两碗饭。',
      theatre:h.shadow?'明明没人，台下却有人叫好。':'布幕背后，连个人影也没有。',
      archive:h.joined?'有个人，领走了姐姐的名字。':'整本族谱，只有这一页是湿的。'
    })[h.place]
    return 'art/mineral/'+h.place+'.webp'
  }
  const target=()=>Object.keys(hints).find(id=>!h[id])||'end'
  function question(){
    if(!h.seat)return '谁该坐在中间？'
    if(!h.chest)return '戏台上藏着什么？'
    if(!h.well)return '爷爷藏起的原页在哪儿？'
    if(!h.joined)return '原页上到底写了什么？'
    return '晚钟响时，谁在老屋？'
  }
  const goal=()=>ui.reader.quiet()?question():hints[target()][0]
  function hint(){
    ui.reader.hint(question(),hints[target()])
  }
  function travel(){
    modal('穿过天井','第二章　/　换景')
    const list=node('div','','passages')
    for(const [id,room] of Object.entries(rooms)){
      const b=button('',()=>explore(id),'passage','to-'+id)
      b.style.backgroundImage='linear-gradient(90deg,#090a0bf7,transparent 95%),url(art/mineral/'+id+'.webp)'
      b.append(node('span',room.name),node('small',h.place===id?'在此':'前往 →'))
      if(h.place===id)b.disabled=true
      list.append(b)
    }
    copy.append(list)
    para(goal(),'muted')
  }
  function chapters(){
    modal('选章','大门塘　/　借名')
    const s=first()
    const list=node('div','','passages')
    function entry(id,src,title,caption,fn){
      const b=button('',fn,'passage',id)
      b.style.backgroundImage='linear-gradient(90deg,#080b10f5,transparent),url('+src+')'
      b.append(node('span',title),node('small',caption))
      list.append(b)
    }
    entry('chapter-one','art/reed/key.webp','壹　末班渡',s?.reply?'重温章末':s?'继续':'从头开始',()=>{
      if(h){h.active=false;save()}
      selectFirst()
    })
    entry('chapter-two','art/mineral/vacant.webp','贰　祠堂里的空椅',h?.decision?'重温章末':h?'继续':s?.reply?'接续':'独立试玩',()=>{
      if(h)resume()
      else next()
    })
    ui.third.entry(entry)
    ui.fourth.entry(entry)
    copy.append(list)
    para('各章独立存档。可直接试玩，也可接续上一章的决定。','muted')
    act('回看序章',()=>ui.recap(chapters),'recap','')
    if(ui.fourth.hasCollection())act('结局册',()=>ui.fourth.gallery(chapters),'gallery')
    if(ui.fourth.started())act('重玩第四章',ui.fourth.replace,'reset-four','')
    if(ui.third.started())act('重玩第三章',ui.third.replace,'reset-three','')
    if(h)act('重玩第二章',()=>replacement(),'reset-two','')
    if(s)act('重玩第一章',ui.restartFirst,'reset-one','')
  }
  function replacement(){
    modal('重新走进祠堂？',chapter)
    para('确认进入后会替换第二章的进度。其他章节和旧版的存档都会保留。')
    act('取消',close,'cancel','')
    chooseRoute()
  }
  function chooseRoute(){
    if(first()?.reply)act('接续第一章',()=>begin(first().reply,true),'inherit')
    act('报上姓名',()=>begin('name'),'via-name','')
    act('轻敲船舷',()=>begin('knock'),'via-knock','')
  }
  function next(){
    if(h){
      modal('祠堂里已有一份进度',chapter)
      para('之前的入场方式是「'+(h.via==='name'?'报上姓名':'轻敲船舷')+'」。也可以按这次的登船决定重玩。')
      act('继续原进度',resume,'resume-two')
      act('重新选择',replacement,'reset-two','')
    }else if(first()?.reply)begin(first().reply,true)
    else{
      modal('从第二章开始','前情　/　末班渡')
      para('二十年前，阿禾和姐姐阿满一起登上末班渡船。上岸的名册上，却只剩「曾禾」一个名字。\n\n今晚我循着爷爷的信回到渡口。船头有人喊我的名字。小时候，我们姐妹还有一个暗号，两短一长。')
      para('选择当晚的回答。第一章进度会保留。','muted')
      chooseRoute()
    }
  }
  function begin(via,inherit=false){
    h=newState(via,inherit&&first().photo,via==='knock'||(inherit&&first().light))
    h.inherited=inherit
    resume()
  }
  function resume(){
    ui.fourth.deactivate()
    ui.third.deactivate()
    h.active=true
    save()
    sound.init()
    explore(h.place)
    if(h.decision)return finale(false)
    if(h.arrival<2)arrival()
  }
  function arrival(){
    const t=speech[h.via]
    modal(h.arrival?'门里门外':t.title,'第二章　/　'+(h.via==='name'?'正门':'侧门'),'crossing '+(h.via==='name'?'aunt':'empty'),true)
    if(!h.arrival){
      para(t.text)
      para('我要拿到老屋钥匙，去找爷爷。先弄清这三把椅子该怎么摆。','muted')
      act(t.ask,()=>{h.arrival=1;h.asked=true;save();arrival()},'ask-entry')
      act('先进祠堂',inside,'enter-hall','')
    }else{
      para(t.answer)
      if(h.photo)para('我想起票房那张旧照。躲在船舷底下的那只手，究竟在拉谁？','muted')
      act('进祠堂',inside,'enter-hall')
    }
    function inside(){h.arrival=2;save();close();$('location').focus({preventScroll:true})}
  }
  function ask(){
    if(h.joined)return witness()
    const t=speech[h.via]
    if(h.asked)return show(t.ask,t.answer)
    h.asked=true;save()
    show(t.ask,t.answer)
  }
  function wrong(){toast('这里用不上'+things[held()][1]+'，可先放下')}
  function visit(id){
    const item=held()
    if(item){
      if(item==='handle'&&['screen','crank'].includes(id)){
        set('mounted');sound.play('insert')
        return shadows()
      }
      if(item==='line'&&id==='well'){
        set('rig');sound.play('cord')
        return sounding()
      }
      if(item==='shoe'&&id==='prints'){
        sound.play('water',{gain:.4})
        return clue('proof','shoe')
      }
      if(item==='sheet'&&id==='book'){
        set('spread');sound.play('unfold')
        return show('油纸上的字','纸角刚好补齐了缺口。两页上的字挤在了一起，各有一半朝向相反。\n\n得找面镜子来。','sheet')
      }
      if(item==='mirror'&&id==='book'){
        if(!h.spread)return toast('纸页上缺了一半。先覆上从井里捞的油纸。')
        set('reflected');sound.play('metal')
        return align()
      }
      if(['thread','claw'].includes(item)&&id==='well')return toast('先把三爪铜钩跟红线轴系在一起。')
      return wrong()
    }
    switch(id){
      case 'altar':case 'bill':case 'map':case 'staff':return clue(id)
      case 'chairs':return seats()
      case 'thread':set('thread');sound.play('cord');return inspect('thread')
      case 'visitor':return ask()
      case 'bowls':
        if(h.proof)return clue('proof','shoe')
        if(!h.books)return show('只有一双筷子','一碗饭冒着热气，另一只空碗下压着张纸条。\n\n「凭避水簿领饭。丢鞋的孩子，到案下自己找。」',null,'祠堂正厅　/　供饭','bowls')
        if(h.shoe)return inspect('shoe')
        set('shoe');return show('碗下的包袱','我顺着桌脚摸到一只布包。领饭簿上写的两双鞋，只剩这一只。鞋跟还在滴水，和地上那双脚印一样。','shoe','祠堂正厅　/　梅花布鞋','shoe')
      case 'prints':return h.proof?clue('proof'):show('一高一低','红椅前的脚印，一只深，一只浅。脚跟上还留着几道红线的印子。\n\n要是有只鞋，倒可以量一量。')
      case 'lantern':return show('长明灯','灯笼里绑着一张小小的饭票。灯芯烧短一寸，纸上的名字就少一笔。')
      case 'screen':case 'crank':return shadows()
      case 'drum':return drum()
      case 'chest':
        if(!h.drum)return show('戏箱不上锁','锁扣里拴着一根细绳，一头穿过台板，接在那面鼓底下。')
        if(h.chest)return clue('drum')
        set('chest');sound.play('latch')
        inspect('claw')
        para('铜钩底下压着一张欠条。\n'+clues.drum[1],'muted')
        return
      case 'crown':return show('两道松紧带','一顶戏帽，里头缝着两道松紧带。记起来了，小时候我们轮流演同一个角。\n\n轮到哭那场，总是阿满上。')
      case 'lake':return show('渡船','我一靠近栏杆，船篷里就传来两声清脆的敲击。第三声等了好久也没来。')
      case 'books':return clue('books','register')
      case 'well':return sounding()
      case 'box':return seals()
      case 'book':
        if(h.joined)return clue('joined')
        if(h.reflected)return align()
        return show('七月的缺页',h.spread?'油纸上的字都是反的。也许印匣里收着能看清它的东西。':'两个女儿的名下被糨糊封住了。纸角缺了一块。\n\n「水能吃字，也能存字。原页藏在井里。」','register')
      case 'ink':return show('指头大小的坑','印泥里两个小坑，一左一右。\n\n'+(h.light?'和我在船票夹层里看见的一样。':'我把那张童票拿出来比了比，两个指印正好挨在一起。'))
      case 'candle':return show('一根红烛','蜡油里埋着一小粒米。爷爷补书，总爱拿饭粒做糨糊。蜡还是软的。')
    }
  }
  function row(cls='tape-controls'){
    const div=node('div','',cls)
    copy.append(div)
    return div
  }
  function figure(value){
    const el=node('i','','emblem mark-'+value)
    el.setAttribute('aria-hidden','true')
    return el
  }
  function reset(label,fn){
    act(label,()=>{error('');fn();save()},'clear','')
  }
  function seats(){
    if(!h.altar)return show('三把椅子','三个椅背上各嵌着一块能卸下的木牌。供桌的香炉下露出半张座次单。')
    if(h.seat)return clue('seat')
    modal('谁坐中席？','正厅　/　排座')
    if(!ui.reader.quiet())para('面朝供桌，鲤不居中，梅与鲤挨着，燕在梅的左边。')
    const table=row('seat-row')
    let picked=-1
    const btns=stage.map((label,i)=>{
      const b=button('',()=>{
        if(picked===-1)picked=i
        else{
          const a=h.order.split('')
          const old=a[i]
          a[i]=a[picked];a[picked]=old
          h.order=a.join('');picked=-1;save();render()
          sound.play('short',{rate:.87})
        }
        error('');draw()
      },'plaque','seat-'+i)
      table.append(b)
      return b
    })
    function draw(){
      btns.forEach((b,i)=>{
        b.replaceChildren(node('small',stage[i]+'席'),figure(h.order[i]),node('span',names[h.order[i]]))
        b.setAttribute('aria-pressed',picked===i)
      })
    }
    draw()
    para('先选一块木牌，再点另一块互换。','muted')
    act('落座',()=>{
      if(h.order!=='021')return error(ui.reader.quiet()?'三把椅子没有排好。':h.order[1]==='1'?'水里的那位不肯坐中席。':h.order.indexOf('0')>h.order.indexOf('2')?'燕该在梅的左边。':'梅得紧挨着鲤。')
      set('seat');sound.play('bolt')
      show('红椅下的暗屉',clues.seat[1]+'\n\n一枚方孔摇柄掉在脚边，木把上刻着「开戏」。','handle')
    },'sit')
  }
  function shadows(){
    if(h.shadow)return clue('shadow')
    if(!h.mounted)return show('转不动的影杆','三个小把手都锈死了。台板下有个方榫，空着一只总摇柄。\n\n「排过席，才开戏。」')
    if(!h.bill)return show('空戏台','摇柄接上了。布幕上的影子都挤在窗前。\n\n先读读柱上的戏单，找出亮相的位置。')
    modal('牵一发，动双影','临水戏台　/　三联轴')
    if(!ui.reader.quiet())para('燕归高檐，鲤沉水底，梅影停窗。')
    const scr=row('silk-screen')
    const ticks=node('div','','ticks')
    for(const level of [...levels].reverse())ticks.append(node('span',level))
    scr.append(ticks)
    const rods=names.map((name,i)=>{
      const rod=node('div','','rod')
      rod.append(figure(i));scr.append(rod)
      return rod
    })
    const bar=row('tape-controls hall-controls')
    const pos=node('p','','route')
    pos.setAttribute('aria-live','polite');copy.append(pos)
    function draw(){
      rods.forEach((rod,i)=>{rod.style.top=(2-h.heights[i])*33.333+'%'})
      pos.textContent=names.map((n,i)=>n+'在'+levels[h.heights[i]]).join('　·　')
    }
    for(const [i,pair] of ['燕鲤','鲤梅','梅燕'].entries()){
      bar.append(button(stage[i]+'轴 · '+pair,()=>{
        const a=[...h.heights].map(Number)
        for(const k of [i,(i+1)%3])a[k]=(a[k]+1)%3
        h.heights=a.join('');draw();save();error('');sound.play('wheel',{rate:.67})
      },'','rod-'+i))
    }
    draw()
    para('每转一轴，两道影子各升一层。到了檐，再转就回到水面。','muted')
    reset('复位',()=>{h.heights='111';draw()})
    act('挑亮灯芯',()=>{
      if(h.heights!=='201')return error(ui.reader.quiet()?'影子没有对上。':'影子没有对上。'+['燕还没归檐。','鲤还没潜入水里。','梅还没回窗前。'][[...h.heights].findIndex((x,i)=>x!=='201'[i])])
      set('shadow');sound.play('bamboo')
      show('幕后的唱本',clues.shadow[1]+'\n\n幕布上映出两只小手。一只握着鼓槌，一只替她捂着耳朵。',null,'临水戏台　/　影窗','puppet')
    },'light-stage')
  }
  function drum(){
    if(h.drum)return h.chest?clue('drum'):show('鼓声停了','右边的戏箱刚松了扣。')
    if(!h.shadow)return show('没人报幕','鼓沿写着一行极小的字。「看影子，等唱本。」',null,'临水戏台　/　鼓板','drum')
    modal('还乡 · 过门','临水戏台　/　鼓板')
    const score=row('score')
    for(const id of [1,0,2,0]){
      const cell=node('span',names[id])
      cell.prepend(figure(id));score.append(cell)
    }
    if(!ui.reader.quiet())para('鲤跃两声鼓，燕过一声板，梅落空一拍。')
    const beats=row('beat-row')
    beats.setAttribute('aria-live','polite')
    function draw(){
      beats.replaceChildren()
      for(let i=0;i<5;i++)beats.append(node('span',h.beats[i]||'·',h.beats[i]?'struck':''))
    }
    draw()
    const bar=row()
    const play=(ch,delay=0,i=0)=>{
      if(ch==='鼓')sound.play('long',{rate:.68,delay,track:'skin'+i})
      if(ch==='板')sound.play('short',{rate:1.32,delay,track:'wood'+i})
    }
    for(const ch of ['鼓','板','歇'])bar.append(button(ch,()=>{
      if(h.beats.length===5)return error('五拍已满，按「落拍」核对，或退回一拍。')
      play(ch,0,h.beats.length)
      h.beats+=ch;save();error('');draw()
    },'','beat-'+ch))
    para('按顺序点五拍就好，间隔长短不计。','muted')
    reset('重来',()=>{h.beats='';draw()})
    act('退一拍',()=>{h.beats=h.beats.slice(0,-1);save();error('');draw()},'undo','')
    act('落拍',()=>{
      if(h.beats.length!==5)return error('还差'+(5-h.beats.length)+'拍。')
      if(h.beats!=='鼓鼓板歇板')return error(ui.reader.quiet()?'鼓板没有合上。':'第'+(1+[...h.beats].findIndex((ch,i)=>ch!=='鼓鼓板歇板'[i]))+'拍没合上。再看看戏单。')
      ;[...h.beats].forEach((ch,i)=>play(ch,i*.39,i+6))
      set('drum');sound.play('latch',{delay:1.93})
      show('有人接了下半场','我收了鼓槌，台下却接着打完了这五拍。\n\n右手边传来一声轻响。扣在戏箱上的铜环，自己松开了。',null,'临水戏台　/　鼓板','drum')
    },'cadence')
  }
  function sounding(){
    if(h.well)return clue('well','sheet')
    if(!h.rig)return show('井沿有两道槽','底下闪了一下，像是铜环。井沿磨得光滑，一道槽担线轴，一道槽放钩。')
    if(!h.map||!h.staff)return show('井深不见底','井沿下有西、中、东三道竖槽。先查旧水道图和柱上水尺，免得铜爪卡住。')
    modal('暗井取筒','族谱房　/　一结一尺')
    para(ui.reader.quiet()?'对照图和水尺，选槽，放线，再收钩。':'井沿高十尺，旧洪痕高八尺。筒环在洪痕下三尺，铁钉在中槽，筒在钉东一槽。')
    const cut=row('shaft')
    const rope=node('div','','drop')
    rope.append(icon('line'));cut.append(rope)
    cut.append(node('span','井沿　十尺','rim-mark'),node('span','洪痕　八尺','flood-mark'))
    const readout=node('p','','route')
    readout.setAttribute('aria-live','polite')
    copy.append(readout)
    const side=row()
    const cols=directions.map((label,i)=>{
      const b=button(label+'槽',()=>{h.column=i;draw();sound.play('wheel')},'','col-'+i)
      side.append(b)
      return b
    })
    function draw(){
      readout.textContent=directions[h.column]+'槽　·　已放 '+h.depth+' 尺　·　钩尖高 '+(10-h.depth)+' 尺'
      rope.style.left=20+30*h.column+'%'
      rope.style.height=9+8.6*h.depth+'%'
      cols.forEach((b,i)=>b.setAttribute('aria-pressed',h.column===i))
      save();error('')
    }
    draw()
    const bar=row()
    for(const [step,label] of [[1,'放一尺'],[-1,'提一尺']])bar.append(button(label,()=>{
      if(h.depth+step<0||h.depth+step>9)return error(step===1?'铜爪已触底。':'已经提到井沿了。')
      h.depth+=step;draw();sound.play('cord',{rate:1.36,gain:.55})
    },'',step===1?'lower':'raise'))
    act('收钩',()=>{
      if(h.column!==2)return error(h.column===1?'钩尖碰到了铁钉。':'这边只有一层青苔。')
      if(h.depth!==5)return error(h.depth<5?'钩尖还够不着铜环。':'钩尖已经越过铜环。')
      set('well');sound.play('water');sound.play('metal',{delay:.65})
      show('井底藏的谱页',clues.well[1]+'\n\n纸上有一层倒过来的字。','sheet')
    },'lift')
  }
  function seals(){
    if(h.box)return show('空印匣','盖子里的小字是爷爷写的。「把纸放回去，借镜一照。」')
    if(!h.well)return show('三房印匣','匣上刻着三个问题。中席坐谁，谁先开场，谁在水痕处留印？\n\n第三个轮子少了个榫头，凹槽呈半只燕尾的形状。得先捞出井里的铜筒。')
    modal('三房认印','族谱房　/　印匣')
    para('把铜筒上的半枚燕印嵌进转轴。依次按中席、开场、水痕认出三房。')
    const bar=row('seat-row wheels2')
    const captions=['中席','开场','水痕']
    for(let i=0;i<3;i++){
      const b=button('',()=>{
        const a=[...h.seals];a[i]=String((Number(a[i])+1)%3)
        h.seals=a.join('');draw();save();sound.play('wheel');error('')
      },'plaque','seal-'+i)
      function draw(){b.replaceChildren(node('small',captions[i]),figure(h.seals[i]),node('span',names[h.seals[i]]+'　↻'))}
      draw();bar.append(b)
    }
    const recap=node('details')
    recap.append(node('summary','比对三份笔记'))
    for(const k of ['seat','bill','well'])recap.append(node('p',clues[k][1].split('\n')[0]))
    if(!ui.reader.quiet())copy.append(recap)
    act('开匣',()=>{
      if(h.seals!=='210')return error(ui.reader.quiet()?'印匣没有打开。':'「'+captions[[...h.seals].findIndex((n,i)=>n!=='210'[i])]+'」的花纹还没对上。')
      set('box');sound.play('latch');inspect('mirror')
    },'unseal')
  }
  function align(){
    modal('照见缺页','族谱房　/　合印','letter')
    para('两半印记原来盖在一处。隔着镜子移动油纸，让印记重新合圆。')
    const table=row('registry')
    const strip=node('div','','strip')
    table.append(node('div','七月十七　同入祠','fixed-line'),strip)
    const result=node('p','','route')
    result.setAttribute('aria-live','polite')
    copy.append(result)
    function draw(){
      strip.style.top=(h.row-2)*20+'%'
      strip.textContent='曾满　曾禾'
      result.textContent='第 '+(h.row+1)+' 行　·　'+(h.row===2?'两半正好合圆':h.row<2?'右印偏上':'右印偏下')
      save();error('')
    }
    draw()
    const bar=row()
    for(const [n,label] of [[-1,'向上移'],[1,'向下移']])bar.append(button(label,()=>{
      h.row=Math.max(0,Math.min(4,h.row+n));draw();sound.play('rub1',{rate:1.45,gain:.4,track:'shift'})
    },'',n>0?'slide-down':'slide-up'))
    act('压住纸角',()=>{
      if(h.row!==2)return error('印还缺了一半。')
      set('joined');sound.play('paper')
      modal('名字领走了','族谱房　/　镜中合页','letter')
      plate('signature')
      para(clues.joined[1])
      para('我盯着纸上的两个名字。原来那晚背我下船的，是我姐姐曾满。后来，她得借我的名字才能领到饭。')
      para('门口传来收伞的声音。姑姑说，“再看看最后一行。你姐是哪天把名字领回去的？”')
      act('去找姑母',()=>{explore('hall');witness()},'find-aunt')
      act('再查一查',close,'investigate','')
    },'press-sheet')
  }
  function compare(){
    modal('钟声只响过一次','可选旁证　/　对证')
    para(ui.reader.quiet()?'姑姑的说法里有个漏洞。哪两份记录能证明？':'祠堂和老屋隔了半里水路。哪两张纸把阿满记在了同一时刻的两个地方？')
    const records=[
      ['避水簿','十八 · 清早　曾禾领双份粥'],
      ['油纸原页','廿九 · 晚钟头响　曾满在老屋按印'],
      ['戏箱欠条','十八 · 借钩一把　曾守义'],
      ['鞋垫领饭联','廿九 · 晚钟头响　阿满在祠堂领饭']
    ]
    const list=row('statements')
    const options=records.map(([title,body],i)=>{
      const id=String(i)
      const b=button('',()=>{
        if(h.evidence.includes(id))h.evidence=h.evidence.replace(id,'')
        else h.evidence=(h.evidence+id).slice(-2)
        sound.play('slip');error('');draw();save()
      },'','record-'+id)
      b.append(node('span',title))
      if(!ui.reader.quiet())b.append(node('small',body))
      list.append(b)
      return b
    })
    function draw(){options.forEach((b,i)=>b.setAttribute('aria-pressed',h.evidence.includes(i)))}
    draw()
    act('再听一遍',witness,'listen-back','')
    act('请姑母解释',()=>{
      if(h.evidence.length<2)return error('请选两份记录。')
      if(!['13','31'].includes(h.evidence))return error(ui.reader.quiet()?'这两份记录能同时成立。':'还差一份也记下了晚钟的凭据。')
      h.confronted=true;sound.play('unfold');witness()
    },'challenge')
  }
  function testimony(){
    return h.confronted?'我把领饭联压在谱页上。\n\n“姑，晚钟头一声，阿满在祠堂。那在老屋按手印的是谁？”\n\n姑母把手缩到袖子里。\n\n“是我。那晚水漫过桥了，她过不来。你爷爷说只能借十二天。我怕误了时辰，就替她按了。”':
      '“七月廿九，阿满自己回老屋领的名字。”\n\n姑母拿起那只空碗，用指头沿着碗口抹了一圈。\n\n“那我姐后来去哪儿了？”\n\n“后来……我每天只煮一份饭。”'
  }
  function witness(){
    set('witness')
    modal(h.confronted?'领饭的人，领名的人':'第十二天','第二章　/　姑母的证词','crossing aunt')
    para(testimony())
    if(!ui.reader.quiet()&&!h.proof)para('族谱房的蓝皮簿子记着每天发出去的饭。也许还能再核一次。','muted')
    if(h.proof&&!h.confronted)act('拿出证据',compare,'compare')
    act('问爷爷的下落',promise,'ask-key')
    act('再查一查',close,'investigate','')
  }
  function promise(){
    modal('一把还没生锈的钥匙','第二章　/　过水','crossing empty')
    para('“咱们仨吃饭那天，你爷爷一放下筷子就去了老屋。这把钥匙是他留下的。他说，让我等一个人。”\n\n“等谁？”\n\n'+(h.via==='name'?'“等你呀。他说你迟早会来问，那多出来的一声是谁答的。”':'“等那个还记得怎么敲船的孩子。”'))
    para('姑母把钥匙交给我。“原页只有一张。你是要带去给他认，还是留在这里，给那孩子占个位子？”')
    para('决定会记入存档。离岸后，本轮不能回头。','muted')
    act('带走原页',()=>decide('paper'),'take-page')
    act('把原页留在红椅上',()=>decide('memory'),'leave-page','')
    act('先留下',close,'stay','')
  }
  function decide(which){
    h.decision=which;save();finale()
  }
  function finale(play=true){
    if(play){
      sound.room('shore')
      sound.play('boat',{gain:.73})
    }
    modal(endingTitles[h.decision],'第二章　/　祠堂里的空椅 · 完','crossing flooded',true)
    para(h.decision==='paper'?'我把谱页贴在胸口。船一动，纸里面也有颗心，紧跟着我跳了一下。':'我把纸压在椅上。走到门口，身后有人欠了欠身，说了句“坐得下”。')
    para(h.confronted?'隔着水，姑母最后喊了一句，“阿禾，那枚指印，别让你爷爷看见！”':'从船上望回去，姑母把两只碗叠起来，端进了里屋。')
    para('老屋只剩二楼还露在水上。两条小裙子晾在窗前，一条还在滴水。\n\n窗里，爷爷抬起了晒衣竿。\n\n“回来得正好。你帮我看看，哪条是你的？”')
    para('下一章　水下的家','muted')
    act('回看证据',()=>notes(true),'read','')
    act('回到标题',cover,'finish','')
    act('进入第三章',ui.third.next,'next-third')
  }
  function sources(){
    const rows=[['上岸之前',h.via==='name'?'报上姓名。姑母在正门拦住我。':'敲过两短一长。侧门后有个孩子认出了我。']]
    if(h.photo)rows.push(['带来的旧照',photo,'snapshot'])
    if(h.light)rows.push(['童票里的秘密',whisper,'drawing'])
    if(h.asked)rows.push([speech[h.via].ask,speech[h.via].answer])
    for(const [flag,entry] of Object.entries(clues)){
      if(flag==='drum'?h.chest:h[flag])rows.push(entry)
    }
    if(h.witness)rows.push(['姑母的证词',testimony()])
    if(h.decision)rows.push(['老屋钥匙',things.key[2]+'\n'+endingTitles[h.decision]+'。',()=>icon('key')])
    return rows.reverse()
  }
  function notes(finished=false){
    modal('祠堂手记','第二章　/　七月十七','notebook',finished)
    if(!ui.reader.quiet())para('三房印记　'+[h.seat?'中席 · 梅':'中席 · ？',h.bill?'开场 · 鲤':'开场 · ？',h.well?'水痕 · 燕':'水痕 · ？'].join('　'),'muted')
    ui.reader.notebook(copy,sources())
    act(finished?'回到章末':'收起手记',finished?()=>finale(false):close,'fold-notes')
  }
  return {active,save,next,resume,chapters,travel,visit,hint,notes,select,inventory,available,icon,scene,
    art:'art/mineral/vacant.webp',chapter:'第二章　祠堂里的空椅',question:'三把空椅，为什么只摆两碗饭？',
    linked:()=>h?.inherited!==false&&first()?.reply===h?.via&&first()?.photo===h?.photo&&first()?.light===h?.light,
    completedState:()=>h?.decision?h:null,
    deactivate(){if(h){h.active=false;save()}},
    place:()=>h.place,
    move(id){h.place=id},
    label:()=>rooms[h.place].name,
    item:id=>things[id][1],
    sources,goal,
    title:()=>h.decision?endingTitles[h.decision]:rooms[h.place].name,
    complete:()=>!!h.decision}
}
