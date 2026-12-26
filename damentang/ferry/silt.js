import {photo,whisper} from './story.js?v=2.6.0'
import {clues as hallClues} from './hall-story.js?v=2.6.0'
import {rooms,items,evidence,fragments,targets} from './silt-story.js?v=2.6.0'

const slot='dmt_ferry_silt_3', root='art/silt/'
const art=root+'window.webp', chapter='第三章　水下的家'
const img=id=>root+id+'.webp'
const endings={call:'这回，等她自己答',listen:'门里的人先开口'}
const fresh=()=>({
  active:true,via:'name',decision:'paper',photo:false,light:false,proof:false,confronted:false,
  place:'loft',entered:false,day:false,box:false,pin:false,tin:false,mounted:false,
  mirrors:'1100',lit:false,rule:false,steps:false,arch:false,burner:false,log:false,
  letter:false,portrait:false,fitted:false,teeth:'222',drained:false,low:false,
  jar:false,glue:false,kit:false,inserted:false,order:'',heard:false,
  confession:false,answer:false,vow:false,promise:''
})
function restore(data){
  if(!data||!['paper','memory'].includes(data.decision)||!['name','knock'].includes(data.via))return null
  const state=fresh()
  for(const k of Object.keys(state))if(typeof data[k]===typeof state[k])state[k]=data[k]
  if(typeof data.inherited==='boolean')state.inherited=data.inherited
  if(!Object.hasOwn(rooms,state.place))state.place='loft'
  if(!Object.hasOwn(endings,state.promise))state.promise=''
  if(!/^[01]{4}$/.test(state.mirrors))state.mirrors='1100'
  if(!/^[0-3]{3}$/.test(state.teeth)||[...state.teeth].reduce((sum,c)=>sum+Number(c),0)!==6)state.teeth='222'
  if(!/^[012]{0,3}$/.test(state.order)||new Set(state.order).size!==state.order.length)state.order=''
  if(!state.lit)state.day=false
  if(!state.drained)state.low=false
  return state
}

// Trace the lamp ray between the four 45-degree facets in reading order of the light.
const pivots=[[76,136],[76,44],[244,44],[244,136]]
function beam(bits){
  const path=[[0,136]],hits=new Set()
  let x=0,y=136,dx=1,dy=0
  for(let i=0;i<6;i++){
    const hit=pivots.findIndex(([a,b])=>dx?b===y&&(a-x)*dx>0:a===x&&(b-y)*dy>0)
    if(hit<0){
      const end=[dx?(dx>0?320:0):x,dy?(dy>0?180:0):y]
      path.push(end)
      return {path,hits,ok:end[0]===320&&end[1]===136&&hits.size===4}
    }
    hits.add(hit)
    ;[x,y]=pivots[hit]
    path.push([x,y])
    const sign=bits[hit]==='0'?-1:1
    ;[dx,dy]=[sign*dy,sign*dx]
  }
  return {path,hits,ok:false}
}
export function createSilt(ui){
  const {$,node,button,modal,close,copy,para,act,error,toast,sound,read,write,explore,render,cover,forgetHeld,hold,held,plate,prior}=ui
  let t=restore(read(slot))
  const save=()=>write(slot,t)
  const complete=()=>!!t?.promise
  const title=()=>complete()?endings[t.promise]:label()
  const label=()=>rooms[t.place].name+(t.day?' · 晴影':'')
  function change(flag){
    if(flag)t[flag]=true
    forgetHeld()
    save()
    render()
  }
  function entry(add){
    add('chapter-three',art,'叁　水下的家',complete()?'重温章末':t?'继续':prior()?'接续':'独立试玩',()=>t?resume():next())
  }
  function choose(){
    if(prior())act('接续第二章',()=>begin(prior()),'inherit-three')
    act('带走原页',()=>begin({decision:'paper',via:'name'}),'solo-paper','')
    act('留在椅上',()=>begin({decision:'memory',via:'knock',light:true}),'solo-memory','')
  }
  function replace(){
    modal('重新走进老屋？',chapter)
    para('选择后会替换第三章的进度。其他章节和旧版存档都会保留。')
    para('独立试玩时，带走原页从正门往事开始，留在椅上从船舷暗号开始。','muted')
    act('取消',close,'cancel','')
    choose()
  }
  function next(){
    if(t){
      modal('老屋里还有一份进度',chapter)
      para('上次'+(t.decision==='paper'?'带走了原页。':'把原页留在了祠堂。')+'可以继续，也可以按这次的经历重玩第三章。')
      act('继续原进度',resume,'resume-three')
      act('重新选择',replace,'reset-three','')
    }else if(prior())begin(prior())
    else{
      modal('从第三章开始','前情　/　祠堂里的空椅')
      para('九八年，姐姐阿满和我一起上了船。下船时，两个孩子都答了我的名字。\n\n二十年后我回到祠堂，才知道姐姐曾借我的名字领粮。族谱说，第十二天她就领回了自己的名字。')
      para('姑母给我一把钥匙，问我，要把原页带去给爷爷看，还是留给空椅上的人？')
      para('独立试玩会分别沿用报上姓名或轻敲船舷的往事，不改前两章进度。','muted')
      choose()
    }
  }
  function begin(source){
    t=fresh()
    t.inherited=source===prior()
    for(const k of ['via','decision','photo','light','proof','confronted'])t[k]=source[k]??t[k]
    resume()
  }
  function resume(){
    ui.fourth.deactivate()
    t.active=true
    sound.init()
    explore(t.place)
    if(complete())return finale(false)
    if(t.entered)return
    modal('谁的裙子','第三章　/　水下的家','crossing voyage sill',true)
    para('“回来得正好。你帮我看看，哪条是你的？”')
    para(t.decision==='paper'?'我举起带来的原页。爷爷隔着窗子摇摇头。“纸上那两个字，姑姑认得。你呢？”':'我说，原页留给姐姐了。爷爷往我身后张望。“那她让你捎什么话没有？”')
    para(t.via==='knock'?'我敲了两短一长。长的那声还没完，窗里的人就不见了。':'我正要报名字，爷爷先把食指竖在了唇边。再一眨眼，窗里空了。')
    para('爷爷刚才还在这儿。我得弄清他为什么要我认裙子，才能接他回家。','muted')
    act('翻进老屋',()=>{t.entered=true;save();close();$('location').focus()},'enter-loft')
  }
  function inventory(){
    const bag=[]
    if(!t.box)bag.push('key')
    if(t.pin&&!t.fitted)bag.push('pin')
    if(t.tin&&!t.mounted)bag.push('mirror')
    if(t.jar&&!t.kit)bag.push('broken')
    if(t.glue&&!t.kit)bag.push('glue')
    if(t.kit&&!t.inserted)bag.push('kit')
    return bag
  }
  function icon(id){
    const el=node('span','','object '+(id==='key'?'relic':'salvage'))
    const i=items[id][0]
    el.style.backgroundPosition=id==='key'?'100% 100%':(i%2*100)+'% '+(i>1?100:0)+'%'
    el.setAttribute('aria-hidden','true')
    return el
  }
  function inspect(id){
    const [,name,text,detail]=items[id]
    modal(name,'第三章　/　随身物件')
    if(detail)plate(detail)
    else copy.append(icon(id))
    para(text)
    act('拿在手中',()=>{hold(id);close()},'hold')
    act('收好',close,'keep','')
  }
  function select(id){
    if(t.day)return toast('镜里只能看。点「换景」回到雨夜再用物件。')
    if([held(),id].sort().join()==='broken,glue'){
      change('kit');sound.play('tear')
      return inspect('kit')
    }
    if(id===held())return inspect(id)
    sound.play('slip',{gain:.65})
    hold(id)
  }
  function view(place){
    if(t.day)return place+'day'
    if(place==='lane')return t.low?'ebbed':t.tin?'lost':'lane'
    return place
  }
  function scene(){
    const pane=$('changes')
    pane.replaceChildren()
    function patch(id,clip){
      const layer=node('div')
      layer.style.backgroundImage='url('+img(id)+')'
      layer.style.clipPath=clip
      pane.append(layer)
    }
    if(!t.day){
      if(t.place==='loft'&&t.box)patch('opened','inset(54% 26% 12% 53%)')
      if(t.place==='winch'){
        if(t.mounted)patch('rigged','inset(32% 42% 51% 46%)')
        if(t.fitted)patch('rigged','inset(52% 73% 34% 23%)')
        if(t.glue)patch('rigged','polygon(83% 74%,92% 74%,92% 82%,87% 82%,84% 84%)')
        if(t.heard)patch('rigged','inset(54% 9% 40% 84%)')
      }
    }
    if(t.place==='winch'){
      const log=node('span',t.day?'七月十六':'七月十八','duty-date')
      pane.append(log)
    }
    if(t.place==='loft'){
      const date=node('span',t.day?'七月十六':'七月十七','paper-date')
      pane.append(date)
    }
    $('memory').textContent=t.day?'一九九八年 · 洪水前的早晨':({
      loft:t.heard?'窗纸上有爷爷的影子。':'一条干，一条还在滴水。',
      lane:t.low?'灶膛里有一根红线。':'水已经漫过了窗下的台阶。',
      winch:t.lit?'镜子里，天晴了。':'挂钟停了。摆锤还在走。'
    })[t.place]
    return img(view(t.place))
  }
  function available(){
    if(t.day)return rooms[t.place].day
    return rooms[t.place].night.filter(([id])=>!(id==='splice'&&t.glue||id==='tin'&&t.tin))
      .map(z=>{
        const [id]=z
        if(id==='case'&&t.box)return [id,'匣里的纸样',53,56,20,31]
        if(id==='hearth'&&t.low)return [id,'灶膛里的蓝花罐',65,47,22,28]
        if(id==='dresses'&&t.heard)return [id,'窗边的爷爷',...z.slice(2)]
        if(id==='mount'&&t.mounted)return [id,'照水镜',...z.slice(2)]
        return z
      })
  }
  function target(){
    const next=Object.keys(targets).find(k=>!t[k])
    if(t.day&&!t.rule)return targets.rule
    if(t.day&&!t.drained&&(!t.steps||!t.arch||!t.burner))return ['数石阶、桥洞和锅耳','看看晴影的淹街，记住水尺上的口诀。','分别调查淹街窗下的石阶、桥洞和灶台。三处的数目是三、一、二。']
    if(t.day&&!['rule','end'].includes(next))return ['回雨夜，'+targets[next][0],'镜里的东西碰不到。','点「换景」再选「回到雨夜」。']
    return targets[next]
  }
  function question(){
    if(!t.pin)return '哪条裙子是我的？'
    if(!t.lit)return '能再看一眼涨水前的老街吗？'
    if(!t.drained)return '怎样才能让淹街退水？'
    if(!t.jar)return '爷爷想从灶下捞出什么？'
    if(!t.heard)return '那晚到底发生了什么？'
    return t.answer?'姐姐在等我说什么？':'爷爷为什么一直没回家？'
  }
  const goal=()=>ui.reader.quiet()?question():target()[0]
  function hint(){
    ui.reader.hint(question(),target())
  }
  function shift(){
    forgetHeld()
    t.day=!t.day
    sound.play(t.day?'unfold':'eddy',{gain:.68})
    explore(t.place)
    toast(t.day?'晴影 · 镜里只能看，触不到':'雨夜 · 回到了此刻')
  }
  function travel(){
    modal(t.day?'镜里的晴天':'沿着旧水道','第三章　/　换景')
    const list=node('div','','passages')
    for(const [id,room] of Object.entries(rooms)){
      const b=button('',()=>explore(id),'passage','to-'+id)
      b.style.backgroundImage='linear-gradient(90deg,#090a0bf7,transparent 95%),url('+img(view(id))+')'
      b.append(node('span',room.name),node('small',(t.day?'晴影':id==='lane'&&t.low?'退水':'雨夜')+(t.place===id?' · 在此':' · 前往 →')))
      if(t.place===id)b.disabled=true
      list.append(b)
    }
    copy.append(list)
    para(goal(),'muted')
    if(t.lit)act(t.day?'回到雨夜':'看晴影',shift,'change-light')
  }
  function show(title,text,detail,tag=chapter){
    modal(title,tag)
    if(detail)plate(detail)
    para(text)
    act('收好',close,'ok')
  }
  function learn(flag){
    if(!t[flag])change(flag)
    sound.play('paper',{gain:.65})
    show(...evidence[flag])
  }
  function visit(id){
    if(t.day){
      if(id==='return')return shift()
      if(['rule','steps','arch','burner','portrait','letter'].includes(id))return learn(id)
      const line={
        summer:'两条裙子都是干的。窗下有人喊两声“小满”，她偏等到听见“姐姐”才回头。',
        dayMark:'姐姐踮起脚，把手掌按到我头顶上。“长这么高你就可以穿我的裙子啦。”',
        seam:'针线匣里传出一声轻响，像铜销在滚。隔着镜子，我的手扑了个空。',
        drawing:'窗、桥、灶。爷爷用铅笔把这三个字圈了起来，又画了个小小的水尺。',
        oldWheel:'一只蜻蜓停在闸轮上。手穿过轮辐，它动也没动。要动闸轮，得回到雨夜。',
        lunch:'缸子里两根冰棍，一根已经化成了水。纸上写着「阿满的，不许偷吃」。'
      }[id]
      return show('一九九八年，晴',line)
    }
    const tool=held()
    if(tool){
      if(tool==='key'&&id==='case'){sound.play('latch');return learn('box')}
      if(tool==='pin'&&id==='wheel'){change('fitted');sound.play('bolt');return gates()}
      if(tool==='mirror'&&id==='mount'){change('mounted');sound.play('metal');return optics()}
      if(tool==='kit'&&id==='radio'){change('inserted');sound.play('insert');return repair()}
      if(tool==='broken'&&id==='radio'){forgetHeld();render();return show('断了两处','先把断带和接带胶放到一起，再拿到机子上来。')}
      return toast('这里用不上'+items[tool][1]+'，可以先放下')
    }
    switch(id){
      case 'case':return t.box?learn('box'):show('缺了一瓣','扣眼上雕了一朵梅花。我把手贴上去，铜锁是暖的。')
      case 'dresses':return t.heard?talk():dress()
      case 'post':return show('踮着脚量的','两排身高线到九八年就只剩一排了。\n\n一只手印比最高的线还高了一头。姐姐站在凳子上按的。')
      case 'machine':return show('断在针眼里','一段白棉线，断口上还咬着一截红布边。那个夏天，姑母只在我的裙子上动过剪子。')
      case 'calendar':return show('一张日历','七月十七。背面还有铅笔印。\n\n「照水镜放回牡丹盒，拿绳子拴好，别再漂过桥。」')
      case 'pillow':return show('荞麦枕','两只枕头常轮流晒，姐姐说干的那只归我。枕头下压出一封信的形状，信却不在了。')
      case 'tin':sound.play('water');change('tin');return inspect('mirror')
      case 'staff':return show('泡烂的水尺','木头上刻着半行字。「降水先配六枚闸齿……」\n\n下半截泡在水里，得找找没涨水的那天。')
      case 'lamp':return show('没关的窗','每逢我和姐姐在外头玩晚了，爷爷就在窗台上点盏灯。人到齐才吹。\n\n这盏灯，亮了二十年。')
      case 'hearth':
        if(!t.low)return show('老屋的灶间','墙塌了一半。铁锅下面原来是灶台。\n\n我记得戏箱里那张欠条，爷爷借了一把三爪钩，说要来这儿捞东西。')
        if(t.jar)return learn('jar')
        sound.play('unfold');change('jar');return inspect('broken')
      case 'bridge':return t.answer?threshold():show('桥洞下面','水声里夹着一声极轻的咳嗽。桥对面有人说，“等你爷爷说完。”')
      case 'wheel':return gates()
      case 'plan':return show('手绘闸图','「先装轴销，再配闸齿。照老街水尺上的规矩，六齿齐了才放水。」\n\n图背写着「备用销缝进短裙了，别让阿满拿去打陀螺。」')
      case 'log':return learn('log')
      case 'clock':return show('挂钟','一声，停了好久，又一声。\n\n我才发现挂钟没有走。声音从闸轮下的水里传上来。')
      case 'lantern':return show('引路灯','灯罩上粘着一片小镜子。底座刻了三个转弯和最后一支向右的箭头，尽头画着水波。')
      case 'mount':return !t.mounted?show('两颗空螺丝','镜座左右各一只铜耳。底座贴了半朵剪下来的红牡丹。'):t.lit?shift():optics()
      case 'splice':change('glue');sound.play('slip');return inspect('glue')
      case 'radio':return t.heard?playback():t.inserted?repair():show('闸房的收录机','带仓空着。机身上用小刀刻着「曾守义」。\n\n机子旁边有一团茶褐色的碎带，像是被人故意剪下来的。')
    }
  }
  function dress(){
    if(t.pin)return learn('pin')
    modal('哪条是我的？','老屋二楼　/　晾衣竿')
    plate('hem-close')
    para('从屋里看，左边的裙脚收了两道白线，右边的长一些，还在往下滴水。')
    if(!t.box){
      para('爷爷不让我拆错线。先找找姑母裁衣服的纸样。','muted')
      return act('先不碰',close,'ok')
    }
    if(!ui.reader.quiet())para('纸样上说，姐姐的裙子照净长裁。我的，要留出长高的余地。','muted')
    act('挑开左裙',()=>{
      sound.play('cord');change('pin')
      modal('一枚铜销','老屋二楼　/　裙脚')
      plate('pin-close');para(evidence.pin[1])
      if(t.light)para('两短，一长。我听懂了。','muted')
      act('收起铜销',close,'keep')
    },'seam-left','')
    act('挑开右裙',()=>{sound.play('water');error('这条没留褶。水从针尖一直冷到我肩上。')},'seam-right','')
  }
  function optics(){
    modal('借一线天光','老闸房　/　照水镜')
    para('点镜叶改变斜面。让左边的灯光经四片镜叶，照到右边的水纹。')
    const field=node('div','','reflector')
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('viewBox','0 0 320 180')
    svg.setAttribute('aria-hidden','true')
    const ray=document.createElementNS(svg.namespaceURI,'polyline')
    svg.append(ray)
    field.append(svg,node('span','灯','source'),node('span','水','outlet'))
    const report=node('p','','muted')
    report.setAttribute('aria-live','polite')
    const names=['左下','左上','右上','右下']
    const mirrors=pivots.map(([x,y],i)=>{
      const b=button('',()=>{
        const bits=[...t.mirrors]
        bits[i]=bits[i]==='0'?'1':'0'
        t.mirrors=bits.join('')
        sound.play('wheel',{rate:1.24,gain:.65});error('');draw();save()
      },'facet','facet-'+i)
      b.style.left=x/3.2+'%';b.style.top=y/1.8+'%'
      b.append(node('i'));field.append(b)
      return b
    })
    function draw(){
      const {path,hits,ok}=beam(t.mirrors)
      ray.setAttribute('points',path.map(pair=>pair.join(',')).join(' '))
      mirrors.forEach((b,i)=>{
        b.classList.toggle('struck',hits.has(i))
        b.classList.toggle('down',t.mirrors[i]==='1')
        b.setAttribute('aria-label',names[i]+'镜叶，向右'+(t.mirrors[i]==='0'?'上':'下')+'倾斜')
      })
      const [x,y]=path.at(-1)
      report.textContent=ok?'四片镜叶都亮了，水面上透出一线天光。':'照亮了'+hits.size+'片镜叶，光从'+(x===0?'左':x===320?'右':y===0?'上':'下')+'边漏了出去。'
    }
    copy.append(field,report);draw()
    act('照水',()=>{
      if(!beam(t.mirrors).ok)return error('光还没穿过四片镜叶落在水纹上。')
      change('lit');sound.play('water')
      modal('晴天藏在水里','镜面　/　七月十六')
      plate('mirror-close');para(evidence.lit[1])
      para('以后可从「换景」切换晴影和雨夜。镜中只能看，动手要回到雨夜。','muted')
      act('去看旧街',()=>{t.day=true;explore('lane')},'see-day')
      act('先留在这里',close,'stay','')
    },'shine')
  }
  function gates(){
    if(!t.fitted)return show('空转的闸轮','铁轮在转，链条没动。中间少了一枚轴销。')
    if(!t.rule)return show('闸齿卡住了','轴销扣紧了。图纸上说得照老街水尺上那行字配闸齿。可今晚，水漫过了字。')
    modal('配平六齿','老闸房　/　'+(t.low?'街水已退':'水到窗下'))
    para(t.low?'闸门已打开，闸齿锁住了。关闸后水会涨回来，可再次放水。':'每拨一次，送一齿给右邻，最右送回最左。每处最多三齿。')
    const field=node('div','','balance')
    const names=['窗','桥','灶']
    const gauge=names.map((name,i)=>{
      const b=button('',()=>{
        const v=[...t.teeth].map(Number),j=(i+1)%3
        if(!v[i])return error(name+'栏没齿可拨了。')
        if(v[j]===3)return error(names[j]+'栏满了，先从那里拨走一齿。')
        v[i]--;v[j]++;t.teeth=v.join('')
        sound.play('wheel',{rate:.8});error('');draw();save()
      },'gate','bar-'+i)
      b.append(node('strong',name),node('i'),node('small'))
      b.disabled=t.low
      field.append(b)
      return b
    })
    function draw(){
      gauge.forEach((b,i)=>{
        b.querySelector('i').style.setProperty('--teeth',t.teeth[i])
        b.querySelector('small').textContent=t.teeth[i]+' 齿 →'
        b.setAttribute('aria-description','拨一齿给'+names[(i+1)%3])
      })
    }
    copy.append(field);draw()
    if(!ui.reader.quiet())para('窗照阶数 · 桥照洞数 · 灶照锅耳\n晴影手记　'+['steps','arch','burner'].map((id,i)=>names[i]+' '+(t[id]?'312'[i]:'？')).join('　'),'muted')
    if(!t.low)act('复位',()=>{t.teeth='222';save();error('');draw()},'reset-bars','')
    if(t.low)return act('关闸蓄水',()=>{t.low=false;change();sound.play('water');close();toast('水又漫过窗下的台阶。')},'refill')
    act('转轮放水',()=>{
      if(t.teeth!=='312')return error('链条只动了半寸。再数数晴影里的阶、洞和锅耳。')
      t.low=true;change('drained');sound.play('bolt');sound.play('eddy',{delay:.6})
      modal('水线降了下去','闸房　/　退水')
      para('铁链一节节往下走。街口先露出石阶，再是灶膛。最后，泥里浮出半截红绳。')
      act('去淹街',()=>explore('lane'),'to-stove')
      act('留在闸房',close,'stay','')
    },'drain')
  }
  function repair(){
    modal('把那天夜里接起来','老闸房　/　修复录音')
    plate('cut-close')
    para('从透明带头接到带尾。按顺序选三段，接缝的形状得吻合。再点已选的片段可以取下。')
    const row=node('div','','splices')
    const controls=fragments.map(([label,text,edge],i)=>{
      const id=String(i)
      const b=button('',()=>{
        t.order=t.order.includes(id)?t.order.replace(id,''):t.order+id
        sound.play('slip',{gain:.68});draw();error('');save()
      },'','part-'+i)
      b.append(node('span'),node('strong',edge),node('small',text))
      row.append(b)
      return b
    })
    function draw(){
      controls.forEach((b,i)=>{
        const n=t.order.indexOf(String(i))
        b.setAttribute('aria-pressed',n>=0)
        b.firstChild.textContent=n<0?'·':n+1
        b.setAttribute('aria-description',(n<0?'未接':('第'+(n+1)+'段'))+'，'+fragments[i][0])
      })
    }
    copy.append(row);draw()
    act('全部取下',()=>{t.order='';draw();error('');save()},'undo-splice','')
    act('接好播放',()=>{
      if(t.order.length!==3)return error('还有散带没放进去。')
      if(t.order!=='201')return error(ui.reader.quiet()?'接头翘了起来。':'接头翘了起来。带头在左，燕尾只能接燕尾。')
      change('heard');sound.play('play');sound.play('wind',{delay:.3,gain:.48})
      playback()
    },'join-tape')
  }
  function playback(){
    modal(evidence.heard[0],'老闸房　/　录音转写','letter')
    para(evidence.heard[1])
    para(t.confronted?'姑母当面说过的那句话，二十年前就已录在带子里。':t.proof?'领饭联上，晚钟头响，姐姐果然还在祠堂。':'可姑母在祠堂分明说过，是姐姐自己回老屋按的印。','muted')
    act('回老屋',()=>explore('loft'),'to-grandpa')
    act('停止播放',close,'ok','')
  }
  function talk(){
    if(!t.log){
      change('log')
      modal('那一晚，几个孩子上了岸？','爷爷递来一页值守簿','letter')
      para(evidence.log[1])
      return act('抬头看他',talk,'continue-talk')
    }
    change('confession')
    modal('他把什么留在了灶底','老屋　/　隔窗说话','crossing voyage sill')
    para(t.decision==='paper'?'爷爷把原页翻过来，指印透过薄纸，压在他的问号上。“我认得这道口子。你姑做裙子时，剪子划的。”':'爷爷把掌心摊开，空的。“原页留在椅子上了？好。人要回来，总要有个地方坐。”')
    for(const line of evidence.confession[1].split('\n\n'))para(line)
    act('问他为什么不回家',()=>{
      change('answer')
      modal(evidence.answer[0],'老屋　/　隔窗说话','crossing voyage sill')
      for(const line of evidence.answer[1].split('\n\n'))para(line)
      para('我伸手去拉他，指尖碰到的只有玻璃。窗外的水一晃，爷爷的影子就散了。他还在桥下守门。')
      act('去桥下',()=>{t.day=false;explore('lane');threshold()},'under-bridge')
      act('再看看',close,'wait','')
    },'ask-return')
  }
  function threshold(){
    if(t.letter&&t.portrait&&!t.vow){
      change('vow');sound.reply()
      modal(evidence.vow[0],'桥下　/　两份旧物')
      para(evidence.vow[1])
      if(t.photo)para('渡船旧照里抓着衣角的小手，原来一直在等我回头。','muted')
      return act('走下去',threshold,'read-vow')
    }
    modal('灯照到的最后一级','第三章　/　桥下','crossing voyage depth')
    para('爷爷的鞋整齐地摆在石阶上。门后有个女孩在数。')
    para(t.via==='knock'?'“一、二……”\n第三下迟迟没有落下来。她把那一下留给了我。':'“一个曾禾，两个曾禾……”\n我终于听出了第二声里，那一点没忍住的笑。')
    if(!ui.reader.quiet())para(t.vow?'信和合照都在我手里。我知道她想让我怎么做。':'镜里还有没看过的旧物。可以再看看老屋的枕头和闸房的簿子。','muted')
    para('选好就下到塘底。这个约定会带进终章。','muted')
    act('我来叫她的名字',()=>decide('call'),'promise-call')
    act('我等她先开口',()=>decide('listen'),'promise-listen','')
    act('再看看',close,'wait','')
  }
  function decide(choice){
    t.promise=choice
    save()
    finale()
  }
  function finale(play=true){
    if(play){
      sound.room('shore');sound.play('water',{gain:.58})
      if(t.promise==='listen')sound.reply()
    }
    modal(title(),'第三章　/　水下的家 · 完','crossing voyage depth',true)
    para(t.promise==='call'?'“曾满。”\n\n我第一次把姐姐的名字喊全。水从门缝里往回退。门后传来她的声音，已经和我一样大了。\n\n“阿禾，你这回，数的是几个？”':'我在爷爷的鞋旁坐下，把自己的鞋也脱了。\n\n两短，一长。\n\n“我叫曾满。”门里的人说。“阿禾，把鞋穿上。这回我自己走。”')
    para('水底还有一道门。门闩在我们这一边。')
    para(($('unsaved').hidden?'约定已记下。':'未能保存约定。')+'第四章　归名','muted')
    act('回看手记',()=>notes(true),'read','')
    act('回到标题',cover,'finish','')
    act('进入第四章',ui.fourth.next,'next-fourth')
  }
  function sources(){
    const rows=[['从祠堂带来的',[
      t.via==='name'?'我在船上报了姓名。':'我在船上敲了暗号。',
      t.decision==='paper'?'原页跟着我。':'原页留在红椅子上。',
      t.photo?'旧照里有人拉着我的衣角。':'',
      t.light?'童票上的暗号是两短一长。':'',
      t.proof?'领饭联写着，晚钟头响，阿满人在祠堂。':'',
      t.confronted?'姑母亲口承认，替阿满按了印。':''
    ].filter(Boolean).join('\n')]]
    if(t.proof)rows.push(hallClues.proof)
    if(t.photo)rows.push(['带来的旧照',photo,'snapshot'])
    if(t.light)rows.push(['童票里的秘密',whisper,'drawing'])
    for(const [k,note] of Object.entries(evidence))if(t[k])rows.push(note)
    if(t.promise)rows.push(['在门前许下的约定',endings[t.promise]])
    return rows.reverse()
  }
  function notes(done=false){
    modal('过水手记','第三章　/　水下的家','notebook',done)
    if(!ui.reader.quiet())para(t.lit?'晴影只能看。点「换景」切换晴雨。':'有的东西，得等天晴才看得见。','muted')
    ui.reader.notebook(copy,sources())
    act(done?'回到章末':'合上手记',done?()=>finale(false):close,'fold-notes')
  }
  return {entry,next,replace,resume,save,complete,art,chapter,title,label,travel,visit,select,scene,available,inventory,icon,hint,notes,
    linked:()=>t?.inherited!==false&&!!prior()&&['via','decision','light','photo','confronted','proof'].every(k=>prior()[k]===t[k]),
    completedState:()=>t?.promise?t:null,
    question:'两条裙子，哪条才是我的？',
    active:()=>!!t?.active,started:()=>!!t,deactivate(){if(t?.active){t.active=false;save()}},
    item:id=>items[id][1],place:()=>t.place,move(place){t.place=place},sources,goal}
}
