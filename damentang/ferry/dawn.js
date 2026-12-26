import {photo,whisper} from './story.js?v=2.6.0'
import {evidence} from './silt-story.js?v=2.6.0'
import {rooms,objects,clues,notes as hints,endings,letters} from './dawn-story.js?v=2.6.0'

const slot='dmt_ferry_dawn_4',chapter='第四章　归名'
const img=name=>'art/dawn/'+name+'.webp'
const keys=Object.keys(endings)
const fresh=()=>({
  active:true,via:'name',decision:'paper',promise:'call',photo:false,light:false,letter:false,portrait:false,
  proof:false,confronted:false,vow:false,place:'gate',entered:false,cup:false,cord:false,tied:false,rhythm:'',
  met:false,sister:false,pact:false,page:false,footprints:false,beat:false,fares:false,warrant:false,
  order:'',placed:false,marks:'000',count:false,why:false,reason:false,stamped:false,ending:'',panel:0,seen:[]
})
function restore(data){
  if(!data||!['call','listen'].includes(data.promise))return null
  const d=fresh()
  for(const k in d)if(typeof d[k]===typeof data[k])d[k]=data[k]
  if(typeof data.inherited==='boolean')d.inherited=data.inherited
  if(!Object.hasOwn(rooms,d.place))d.place='gate'
  if(!keys.includes(d.ending))d.ending=''
  if(!Number.isInteger(d.panel)||d.panel<0||d.panel>2)d.panel=0
  d.seen=keys.filter(k=>Array.isArray(data.seen)&&data.seen.includes(k)||k===d.ending)
  if(!/^[012]{0,3}$/.test(d.order)||new Set(d.order).size!==d.order.length)d.order=''
  if(!/^[sl]{0,3}$/.test(d.rhythm))d.rhythm=''
  if(!/^[0-3][01][01]$/.test(d.marks))d.marks='000'
  return d
}
export function createDawn(ui){
  const {$,node,button,modal,close,copy,para,act,error,toast,sound,read,write,explore,render,cover,plate,prior,held,hold,forgetHeld}=ui
  let d=restore(read(slot))
  const save=()=>write(slot,d)
  const complete=()=>!!d?.ending
  const label=()=>rooms[d.place].name
  const title=()=>complete()?'终章已完 · '+endings[d.ending].name:label()
  function change(...flags){
    for(const flag of flags)d[flag]=true
    forgetHeld()
    save()
    render()
  }
  function entry(add){
    add('chapter-four',img('sister'),'肆　归名',complete()?'已完 · '+d.seen.length+' / 3':d?'继续':prior()?'接续':'独立试玩',()=>d?resume():next())
  }
  function choose(){
    if(prior())act('接续第三章',()=>begin(prior()),'inherit-four')
    act('我叫她的名字',()=>begin({promise:'call',decision:'paper',via:'name'}),'solo-call','')
    act('等她先开口',()=>begin({promise:'listen',decision:'memory',via:'knock',light:true}),'solo-listen','')
  }
  function replace(){
    modal('再赴塘底之约？',chapter)
    para('重玩会替换第四章的探索进度。已收录的结局、前三章和旧版存档都会保留。')
    para('独立试玩时，叫名沿用带走原页的往事。倾听沿用留下原页的往事。','muted')
    act('取消',close,'cancel','')
    choose()
  }
  function next(){
    if(d){
      modal('门边有人等你',chapter)
      para('第四章已有进度。继续这一趟，或带着刚刚许下的约定重来。')
      act('继续原进度',resume,'resume-four')
      act('重新选择',replace,'reset-four','')
    }else if(prior())begin(prior())
    else{
      modal('从终章开始','前情　/　水下的家')
      para('九八年的洪水夜，姐姐背着我下了船。我们都答了“曾禾”，上岸册便少了一个人。姐姐借我的名字领了十二天饭。最后一晚，姑母替她按了印。')
      para('名字回来了，姐姐却被留在门后。二十年后，爷爷下去换她守门。今晚，我走到这道门前。')
      para('独立试玩可选叫名并带走原页，或等她开口并留下原页。前章证据可在本章补查。','muted')
      choose()
    }
  }
  function begin(source){
    const seen=d?.seen||[]
    d=fresh()
    d.inherited=source===prior()
    d.seen=seen
    for(const k of ['promise','via','decision','photo','light','proof','confronted','letter','portrait','vow'])d[k]=source[k]??d[k]
    d.page=d.decision==='paper'
    if(d.confronted)d.proof=true
    resume()
  }
  function resume(){
    d.active=true
    sound.init()
    explore(d.place)
    if(complete())return epilogue(d.ending,d.panel)
    if(d.met&&!d.sister)return meet()
    if(d.count&&!d.why)return confession()
    if(d.entered)return
    modal('门里的第三声',chapter+'　/　七月十七','crossing voyage depth',true)
    para(d.promise==='call'?'“你这回，数的是几个？”\n\n“两个。”\n\n“那就腾一只手出来。你攥着拳头，我怎么牵？”':'“阿禾，把鞋穿上。这回我自己走。”\n\n我把鞋穿好。她在门后也跺了跺脚，像小时候出门前要把鞋里的沙子磕干净。')
    para(d.via==='knock'?'我把指节抵在门环上。船底那只手，离我只隔着一块板。':'我把耳朵贴在门上。船里答我名字的那个人，呼吸比我快一点。')
    para('得先和姐姐一起打开这扇门。天亮前，我们还要把爷爷接上岸。','muted')
    act('走下末一级',()=>{d.entered=true;save();close();$('location').focus()},'enter-gate')
  }
  function inventory(){
    const bag=[]
    if(d.cord&&!d.tied)bag.push('cord')
    if(d.page&&!d.warrant)bag.push('page')
    if(d.fares&&!d.placed)bag.push('fares')
    if(d.warrant&&!d.stamped)bag.push('stamp')
    return bag
  }
  function icon(id){
    const el=node('span','','object memento')
    const i=objects[id][0]
    el.style.backgroundPosition=i%2*100+'% '+(i>1?100:0)+'%'
    el.setAttribute('aria-hidden','true')
    return el
  }
  function inspect(id){
    const [,name,body,detail]=objects[id]
    modal(name,chapter+'　/　随身物件')
    plate(detail)
    para(body)
    act('拿在手中',()=>{hold(id);close()},'hold')
    act('收好',close,'keep','')
  }
  function select(id){
    if(held()===id)return inspect(id)
    sound.play('slip',{gain:.65})
    hold(id)
  }
  function view(id){
    if(id==='gate'&&d.met)return 'ajar'
    if(id==='quay'&&d.stamped)return 'signed'
    return id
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
    if(d.place==='gate'&&d.cord&&!d.met)patch('ajar','inset(76% 13% 13% 79%)')
    if(d.place==='echo'){
      if(d.page)patch('taken','inset(59% 48.8% 35% 45%)')
      if(d.proof)patch('taken','inset(66% 13% 25% 81%)')
      if(d.warrant)patch('taken','inset(66% 87% 13% 0)')
    }
    if(d.place==='quay'&&d.placed&&!d.stamped)patch('signed','inset(74% 36% 16% 54%)')
    $('memory').textContent={
      gate:d.met?'门开了。姐姐站在我身旁。':'门环底下，木头磨得发白。',
      echo:d.warrant?'水底三把椅子，都空了。':'有人把祠堂留在了水里。',
      quay:d.stamped?'上岸册上，印泥还没干。':'第一班车，快过桥了。'
    }[d.place]
    return img(view(d.place))
  }
  function available(){
    return rooms[d.place].spots.flatMap(z=>{
      const [id]=z
      if(d.met&&id==='bar')return [['inside','门后的祠堂',38,40,25,33]]
      if(d.met&&id==='ring')return []
      const label={seat:d.page&&'中席的红椅',bowl:d.proof&&'两只饭碗',box:d.warrant&&'打开的印匣'}[id]
      return [label?[id,label,...z.slice(2)]:z]
    })
  }
  function target(){
    if(!d.met){
      if(!d.cup)return 'cup'
      if(!d.cord)return 'cord'
      if(!d.tied)return 'tied'
      return 'met'
    }
    for(const k of ['pact','page','fares','count','proof','confronted','footprints','vow','warrant','stamped'])if(!d[k])return k
    return 'ready'
  }
  function question(){
    if(!d.met)return '门里的人要怎么和我碰头？'
    if(!d.pact)return '为什么总得有人留下？'
    if(!d.count)return '当年的上岸册错在哪儿？'
    return d.stamped?'点名时，该谁来答？':'现在点名，谁会留下？'
  }
  function goal(){
    if(ui.reader.quiet())return question()
    return d.count&&!d.stamped?'可点名，或'+hints[target()][0]:hints[target()][0]
  }
  function hint(){
    ui.reader.hint(question(),hints[target()],d.count&&!d.stamped?'现在也能拉铃点名。若要补写上岸册，还得查齐三房的证据。':'')
  }
  const unlocked=id=>id==='gate'||(d.met&&(id==='echo'||d.pact))
  function travel(){
    modal('沿水往回走',chapter+'　/　换景')
    const list=node('div','','passages')
    for(const [id,room] of Object.entries(rooms)){
      const b=button('',()=>explore(id),'passage','to-'+id)
      b.style.backgroundImage='linear-gradient(90deg,#090a0bf7,transparent 95%),url('+img(view(id))+')'
      const lock=id==='echo'?'等门打开':'先读塘底约'
      b.append(node('span',room.name),node('small',!unlocked(id)?lock:id===d.place?'在此':'前往 →'))
      b.disabled=!unlocked(id)||d.place===id
      list.append(b)
    }
    copy.append(list)
    para(goal(),'muted')
  }
  function show(title,text,detail,tag=label()){
    modal(title,chapter+'　/　'+tag)
    if(detail)plate(detail)
    para(text)
    act('记下了',close,'ok')
  }
  function learn(key){
    change(key)
    sound.play('paper',{gain:.68})
    show(...clues[key])
  }
  function visit(id){
    const tool=held()
    if(tool){
      if(id==='bar'&&tool==='cord'){
        change('tied');sound.play('cord')
        return show('把绳头送进去','我把头绳扣住门闩上散开的两股绳头，从门缝里塞进去。\n\n有只手试了试松紧，又往回拽了一下。\n\n“等我一下，阿禾。我先扎个头发。”','bar-detail')
      }
      if(tool==='page'&&['bowl','seat'].includes(id))return compare()
      if(tool==='fares'&&id==='book'){
        change('placed');sound.play('page')
        return ledger()
      }
      if(tool==='stamp'&&id==='book'){
        if(!d.count)return toast('先放下合印，核对两张童票。')
        change('stamped');sound.play('bolt',{rate:1.15})
        return show('押在空格旁的印','三瓣印合成一枚方印。爷爷迟疑了二十年的那一笔，终于有了落款。\n\n船头有人把点名铃的红绳放低了一截。','stamp-detail')
      }
      return toast('这里用不上'+objects[tool][1]+'，可以先放下')
    }
    switch(id){
      case 'cup':return learn('cup')
      case 'cord':
        if(d.cord)return show('一双旧布鞋','鞋垫底下缝着张车票。终点是我搬家前的地址。爷爷坐过那么远的车，后来怎么没上楼呢？')
        change('cord');sound.play('cord')
        return inspect('cord')
      case 'fire':return show('玻璃上的烟','我认得爷爷擦灯的手法。他有一根手指弯不过来，玻璃上总有一小块没擦到。')
      case 'water':return show('倒过来的门','我试着喊了声“爷爷”。水面动了动，浮出一排湿漉漉的船桨。\n\n“把人送上岸再喊我。”')
      case 'bar':
      case 'ring':
        if(!d.tied)return show('两根散线','横木卡在铁箍里。两股绳头得接成一个套，门里的人才够得着。\n\n'+(d.cord?'口袋里那圈头绳正好合适。':'灯把爷爷鞋面上一圈红映得发亮。'),'bar-detail')
        if(!d.cup)return show('别急着敲','有人隔着门，把一只杯子轻轻磕在石头上。')
        return knock()
      case 'inside':return explore('echo')
      case 'altar':return learn('pact')
      case 'left':return learn('footprints')
      case 'seat':
        if(d.page)return show('椅背上的一道凹槽',d.decision==='paper'?'我当时带走了谱页。姐姐坐了一会儿，把手伸进空空的椅缝。“我那时候以为，纸拿走了，坐在这儿的人也能跟着走。”':'“这么些年，每次回来，我都站在门口。只有这一回，有人给我留了个座。”')
        change('page');sound.play('unfold')
        return inspect('page')
      case 'bowl':
        if(d.proof)return compare()
        return learn('proof')
      case 'sash':
        if(d.vow)return learn('vow')
        change('vow')
        sound.reply()
        modal('红绸下的信','祠堂倒影　/　失物')
        plate('mail-close')
        para(d.letter?'我取出枕下那封信。绸子里只剩一张照片。':d.portrait?'我取出闸房的合照。红绸里裹着一封信。':'红绸底下包着一封没寄出的信和一张合照。两张纸角上，各有半个指印。')
        para(clues.vow[1])
        return act('把它们收好',close,'ok')
      case 'drum':
        if(d.fares)return learn('beat')
        change('fares','beat');sound.play('bamboo')
        modal('第二声咔嚓','祠堂倒影　/　鲤房')
        plate('fare-detail');para(clues.beat[1])
        para('我把折过的童票跟鼓里掉出的另一张拼到一起。它们原来就印在同一张纸上。')
        return act('收好两张童票',close,'keep')
      case 'box':return witness()
      case 'exit':return d.pact?explore('quay'):show('没开过的侧门','门槛上有三个字。塘底约。\n\n香炉下压着一角旧纸。')
      case 'boat':return learn('reason')
      case 'post':return show('留在缆上的位置','两根缆绳，一根绕了两道，一根只绕了一道。我才看出，当年那把钩子是从哪儿解下来的。')
      case 'punch':return show('票钳下的纸屑','两片月牙似的纸屑落在铁槽里。第一片齐整，第二片只啃破半边。\n\n姐姐把拇指按在压柄上，正好对上那圈旧磨痕。','fare-detail')
      case 'bank':return show('桥那头','有一排灯贴着山腰往镇上走。姐姐扯扯我的衣袖，“就是那班车吧？”')
      case 'lamp':return show('一根灯芯','一根灯芯从中间分开，烧成两朵花。等人到齐，爷爷就会把它吹灭。')
      case 'ink':return show('砚台里的水','爷爷的毛笔只剩下半截长。他削过笔杆，好让我和姐姐都能握住。\n\n砚底刻着「原字不涂，错处添笔。三房押印，本人应名。」','ink-detail')
      case 'book':
        if(d.count&&!d.why)return confession()
        if(d.count)return show(...clues.count)
        if(d.placed)return ledger()
        return show('要拿票来认','册子给水泡透了，字迹洇成一团。\n\n“上船的时候，票都从这儿撕下来。把两张小的放回去试试。”','ink-detail')
      case 'bell':
        if(!d.count)return show('还没到点名的时候','檐下垂着一根红绳。绳上夹着半截纸条。\n\n「先核末班船的上岸册。」')
        return d.why?roll():confession()
    }
  }
  function knock(){
    modal('留给她的一拍','塘底门　/　隔门相认')
    plate('bar-detail')
    para(d.light?'我还记得童票上的暗号，两短一长。杯底的纸条多写了一句。':'杯底说，两短一长。')
    if(!ui.reader.quiet())para('「左环轻，右环沉。末了一下要空出来。你等我敲。」','muted')
    const signal=node('div','','knock-line')
    signal.setAttribute('aria-live','polite')
    copy.append(signal)
    function draw(){
      signal.textContent=Array.from({length:3},(_,i)=>({s:'短',l:'长'})[d.rhythm[i]]||'○').join('　·　')
    }
    draw()
    function tap(k){
      if(d.rhythm.length===3)return error('三下都敲完了。再来一次，给姐姐留个位置。')
      sound.play(k==='s'?'short':'long');d.rhythm+=k;save();draw()
      error(d.rhythm.length===3?'有人在门后抬着手，没来得及敲下去。':'')
    }
    act('左环 · 短',()=>tap('s'),'tap-left','')
    act('右环 · 长',()=>tap('l'),'tap-right','')
    act('重来',()=>{d.rhythm='';save();draw();error('')},'clear-taps','')
    act('等她敲',()=>{
      if(d.rhythm!=='ss')return error('门里轻轻敲了两下，像在提醒我哪儿不对。')
      sound.play('long');sound.play('bolt',{delay:.72})
      modal(d.promise==='call'?'还差一声到':'退开一步','塘底门　/　约定','crossing voyage depth',true)
      para(d.promise==='call'?'我喊过她的名字。门里的人还欠我一个回答。\n\n我松开门环。隔了好久，里头响起一声低低的“到”。':'门那头的人已经亲口说过，她叫曾满。\n\n我照她说的退开一步。红绳慢慢绷紧，门闩从铁箍里一寸寸滑了出来。')
      act(d.promise==='call'?'和她一起抬门闩':'让她自己开门',meet,'open-gate')
    },'listen-tap')
  }
  function meet(){
    change('met')
    modal('你怎么也长大了','塘底门　/　曾满','crossing voyage face',true)
    para('她跟我差不多高了。辫子还是自己扎的，左边松，右边紧。')
    para(d.photo?'我还没开口，她先捏住了我的衣角。渡船旧照里只露了这么一小截的手，现在生着茧。':'我问她这些年都干什么。她掰着指头数，煮饭、补网、给半夜里喊妈妈的孩子指路。')
    para('“水里也过年呀，阿禾。我年年拿根线比在窗前，猜猜妹妹今年该长到哪儿了。”')
    act('问她想去哪儿',()=>{
      change('sister')
      modal('过了桥呢','塘底门　/　曾满','crossing voyage face',true)
      para(clues.sister[1])
      para('她牵起我的手。推开门，脚底下的水里，一座祠堂倒了过来。')
      act('一起进祠堂',()=>explore('echo'),'to-echo')
    },'ask-sister')
  }
  function compare(){
    const comparing=held()==='page'
    if(!d.proof){change('proof');sound.play('paper')}
    if(d.confronted)return learn('confronted')
    if(!d.page||!comparing){
      modal('差了半里水路','祠堂倒影　/　梅房')
      plate('bowls');para(clues.proof[1])
      if(!ui.reader.quiet())para(d.page?'取出油纸原页，对一对碗边那道指印。':'要找出是谁替她按印，还得有红椅上的原页。','muted')
      return act('记下了',close,'ok')
    }
    change('confronted')
    modal('一只手能去几个地方','祠堂倒影　/　姑母','crossing aunt')
    para(clues.confronted[1])
    para('“姑，我那天在桥边等你。碗里的粥都凝住了。我以为你嫌我吃得多，不肯来接我了。”')
    act('放下饭碗',close,'ok')
  }
  function witness(){
    if(d.warrant)return show(...clues.warrant)
    modal('谁替谁作证','祠堂倒影　/　三房合印')
    const list=[
      ['beat','鲤房','新桥两声票响','右席小鼓'],
      ['footprints','燕房','阶上两双脚印','左席布鞋'],
      ['proof','梅房','晚钟头一声领饭','碗里的领饭联'],
      ['page','原页','廿九归名','中间红椅'],
      ['confronted','经手人','姑母代按','拿原页对饭碗'],
      ['vow','本人','阿满同意','水中的红绸']
    ]
    if(!list.every(([id])=>d[id])){
      para('匣底有六个名字。有的已经洇出墨来，有的还浅得只看见笔痕。')
      const table=node('ul','','depositions')
      for(const [id,name,yes,no] of list){
        const row=node('li')
        row.append(node('span',name),node('span',d[id]?'已证 · '+yes:ui.reader.quiet()?'待查':'待查 · '+no))
        table.append(row)
      }
      copy.append(table)
      return act('再去看看',close,'ok')
    }
    para('按事情发生的先后，让三房依次留下证词。再点一次可取回。')
    const board=node('div','','evidence-order')
    const rows=[list[2],list[0],list[1]]
    const buttons=rows.map(([,name,line],i)=>{
      const k=String(i)
      const b=button('',()=>{
        d.order=d.order.includes(k)?d.order.replace(k,''):d.order+k
        sound.play('bamboo');error('');save();draw()
      },'','depose-'+i)
      b.append(node('b'),node('span',name))
      if(!ui.reader.quiet())b.append(node('small',line))
      board.append(b)
      return b
    })
    function draw(){
      buttons.forEach((b,i)=>{
        const pos=d.order.indexOf(i)
        b.firstChild.textContent=pos<0?'○':'壹贰叁'[pos]
        b.setAttribute('aria-pressed',pos>=0)
      })
    }
    copy.append(board)
    draw()
    para('船票、接岸和领饭的日期都在手记里。','muted')
    act('请三房作证',()=>{
      if(d.order!=='120')return error(d.order.length<3?'三房还没到齐。':ui.reader.quiet()?'三份证词顺序不对。':'廿九的晚钟，比十七那趟船晚了十二天。')
      modal('轮到我了','祠堂倒影　/　曾满','crossing voyage face')
      para('姑母把印泥递给我。姐姐没有接。她把凳子拉近，坐得端端正正。\n\n“姑，这回问我。”')
      para('“曾满，你愿不愿意，把当年那一笔补上？”\n\n“愿意。给我支笔。我还想写一遍我的名字。”')
      act('把笔递给她',()=>{
        change('warrant');sound.play('latch')
        modal('合印','祠堂倒影　/　本人应允')
        plate('stamp-detail');para(clues.warrant[1])
        act('收下合印',close,'keep')
      },'consent')
    },'attest')
  }
  function ledger(){
    modal('找出少记的那一格','新桥末班　/　核票')
    para(ui.reader.quiet()?'点下面三格换字，找出漏记的位置。':'两张童票各有两个缺口。对照票钳下的班次表，点下面三格换字，找出漏记的位置。')
    const strip=node('div','','slips')
    const groups=[['杨梅坑','石埠','柳湾','新桥'],['上船','上岸'],['大人','小孩']]
    const captions=['班次','登记处','乘客']
    const tiles=groups.map((values,i)=>{
      const b=button('',()=>{
        const n=d.marks.split('')
        n[i]=String((Number(n[i])+1)%values.length)
        d.marks=n.join('')
        sound.play('slip');draw();error('');save()
      },'','column-'+i)
      b.append(node('small',captions[i]),node('strong'))
      strip.append(b)
      return b
    })
    function draw(){
      tiles.forEach((b,i)=>{b.lastChild.textContent=groups[i][d.marks[i]]})
    }
    const card=node('div','','roll-sheet')
    card.append(node('span','杨梅坑 三　石埠 一　柳湾 四　新桥 二'),node('strong','上船　大人六　小孩二'),node('strong','上岸　大人六　小孩一'))
    copy.append(card,strip)
    draw()
    act('对上齿口',()=>{
      if(d.marks!=='311')return error(ui.reader.quiet()?'还有一处对不上。':d.marks[0]!=='3'?'看两个缺口对应哪趟船。':d.marks[1]==='0'?'出发的时候，两张票都打过了。':'六个大人的数对得上。')
      change('count')
      sound.play('rub2')
      modal('少的那一横','天亮前的渡口　/　上岸册','',true)
      plate('ink-detail');para(clues.count[1])
      para('有人从篷底伸出手，把我刚翻过去的那页，又翻了回来。','muted')
      act('问他为什么没补',confession,'ok')
    },'match')
  }
  function confession(){
    modal('爷爷，那天你看见她了吗','渡口　/　曾守义','crossing voyage ferryman',true)
    para(clues.why[1])
    act('听姐姐怎么说',()=>{
      modal('我那时没睡着','渡口　/　曾满','crossing voyage face',true)
      para('“我听见你在床边磨了好久的墨。爷爷，你要是那时候问一句，我就答你了。”')
      para('老人的指头在那一横上来回蹭。\n\n“满满，是我怕丢人。让你等了这么久。”')
      para('姐姐没有说没事。她把砚台往他跟前推了推。\n\n“这次，你当着大家的面念。”')
      act('回到渡口',()=>{change('why');close()},'end-talk')
    },'her-side')
  }
  function roll(){
    modal('再点一次名','渡口　/　天快亮了')
    para('铃绳还在晃。老人翻到末班船的那一行。“我再念一次。谁听见自己的名字，谁就答。”')
    if(!ui.reader.quiet())para(d.stamped?'三房的印已经盖好。两个人都答了到，就能补上那一笔。':'姐妹可以各自领回名字。若想让守门人也上岸，先去取三房合印，盖在上岸册上。','muted')
    para('看完结局可回到点名前，保留已找到的全部证据。','muted')
    act('再查一查',close,'not-yet','')
    act('拉铃点名',()=>{
      sound.play('metal',{gain:.6,rate:.78})
      modal('曾禾','新桥末班　/　点名','crossing voyage call-sheet')
      para('“到。”\n\n我答得清清楚楚，只有一声。\n\n等了二十年的那一页，终于往下翻了一行。')
      act('听下一个名字',secondName,'second-name')
    },'begin-roll')
  }
  function secondName(){
    modal('曾满','新桥末班　/　点名','crossing voyage face')
    para(d.promise==='call'?'刚才我叫过她一次。隔着门，隔了很久，她才答。':'我听见她自己报过姓名。那时候，我们中间还隔着一道门。')
    para('姐姐没出声。她望着岸上那双鞋，嘴唇动了一下。\n\n爷爷伸手去合那本册子。')
    if(d.vow&&!ui.reader.quiet())para('信上的铅笔字还凹在纸里。“等我自己说到。”','muted')
    act('替她答到',()=>{
      modal('把她推上岸','新桥末班　/　再想一想')
      para('姐姐靠过来。她辫梢上的头绳蹭着我的腕子。\n\n我认得这个结。只要我替她应一声，她就能出去。门后也会留下另一个人。')
      act('松开手',secondName,'withdraw','')
      act('我替她守',()=>finish('watch'),'choose-watch')
    },'answer-for','')
    act('按住册子，等她',ownVoice,'wait-for')
  }
  function ownVoice(){
    modal('她自己的声音','新桥末班　/　点名','crossing voyage face')
    para('“等一下。我得站稳了答。”\n\n姐姐两只脚都踩上岸，站得笔直。\n\n“到。”')
    para('这回一点也不像我。她的声音有点哑，尾音却是往上扬的。')
    act('看上岸册',settle,'read-roll')
  }
  function settle(){
    modal('册上还有一笔','上岸　/　六大一小')
    plate('ink-detail')
    para('我们都有了自己的名字。可纸上少记的那个人，撑船的还得在门边等。')
    para(d.stamped?'印泥未干，姐姐把笔递给了我。':'这里缺一枚三房合印。现在还能回去找齐证据。','muted')
    act('回去查证',close,'back-to-quay','')
    act('合上原册',()=>finish('pair'),'choose-pair','')
    if(d.stamped)act('添上那一横',correct,'amend')
  }
  function correct(){
    modal('把我们都数进去','上岸册　/　三房同证')
    para('姐姐把纸压平。笔尖只有一点墨。选一格，把少的那一横添在旧字上面。')
    const card=node('div','','roll-sheet amend-sheet')
    const fields=[['上船 · 小孩','二'],['上岸 · 大人','六'],['上岸 · 小孩','一']]
    fields.forEach(([label,n],i)=>{
      const b=button('',()=>{
        if(i!==2)return error('这一格同船票对得上。别涂掉原字。')
        error('');sound.play('rub3')
        b.lastChild.textContent='二'
        b.classList.add('corrected')
        for(const child of card.children)child.disabled=true
        para('一短，一长。两横之间留了一点空，够一只小小的手穿过去，牵住另一只。')
        act('把册子交还爷爷',()=>finish('home'),'choose-home')
        $('choose-home').focus()
      },'','stroke-'+i)
      b.append(node('span',label),node('strong',n))
      card.append(b)
    })
    copy.append(card)
    act('暂且搁笔',settle,'pause-ink','')
  }
  function finish(key){
    d.ending=key
    if(!d.seen.includes(key))d.seen.push(key)
    sound.room('shore')
    sound.play(key==='watch'?'eddy':key==='pair'?'boat':'water',{gain:.7})
    epilogue(key,0)
  }
  function epilogue(key,n,back){
    const end=endings[key]
    const turn=page=>{sound.play('page',{gain:.44});epilogue(key,page,back)}
    if(!back){d.panel=n;save()}
    if(n===0){
      modal(end.name,end.place,'crossing voyage end-art end-'+key,true)
      para(end.arrival)
      act(end.next,()=>turn(1),'next-end')
    }else if(n===1){
      modal(key==='home'?'还有一个':key==='pair'?'新衣裳':'寄往水底的信','归名　/　'+end.name,'afterword',true)
      plate(end.plate);para(end.after)
      act('上一页',()=>turn(0),'prev-end','')
      act(key==='home'?'听他应声':'后来呢',()=>turn(2),'next-end')
    }else{
      modal(end.name,'大门塘　/　借名 · 终','end-leaf',true)
      para(end.last,'last-lines')
      if(back){
        act('上一页',()=>turn(1),'prev-end','')
        act('回到结局册',back,'back-gallery')
        return
      }
      para(($('unsaved').hidden?'已收录 ':'本次未保存 · ')+d.seen.length+' / 3　·　各章可独立重玩','muted')
      act('上一页',()=>turn(1),'prev-end','')
      act('结局册',()=>gallery(()=>epilogue(key,2)),'collection','')
      act('回看手记',()=>journal(true),'read','')
      act('回到点名前',rewind,'rewind','')
      act('回到标题',cover,'finish')
      return
    }
    if(back)act('回到结局册',back,'back-gallery','')
  }
  function rewind(){
    d.ending=''
    d.panel=0
    explore('quay')
    toast('已回到点名前。手记和收录的结局都保留了。')
  }
  function gallery(back=close){
    modal('结局册','大门塘　/　借名 · '+d.seen.length+' / 3','gallery',true)
    const list=node('div','','passages')
    for(const [i,id] of keys.entries()){
      const found=d.seen.includes(id)
      const b=button('',()=>epilogue(id,0,()=>gallery(back)),'passage','view-'+id)
      if(found)b.style.backgroundImage='linear-gradient(90deg,#090b10f7,transparent 92%),url('+img(id)+')'
      b.append(node('span','壹贰叁'[i]+'　'+(found?endings[id].name:'未收录')),node('small',found?'再看一次 →':'等待另一种选择'))
      b.disabled=!found
      list.append(b)
    }
    copy.append(list)
    for(const key of d.seen){
      const el=node('details')
      el.append(node('summary',endings[key].name+' · 后来收到的信'),node('p',letters[key]))
      copy.append(el)
    }
    if(d.seen.length===3){
      const el=node('details')
      el.append(node('summary','三封信以后 · 合照'))
      plate('snapshot',el)
      el.append(node('p','我把渡口那张旧照送去重洗。师傅问我，船舷底下只露一只手，要不要裁掉？\n\n“别裁。”我说，“那是我姐姐。”'))
      copy.append(el)
    }
    act('合上结局册',back,'close-gallery')
  }
  function sources(){
    const rows=[['从桥下带来的约定',[
      d.promise==='call'?'我叫了她的名字。':'我等姐姐自己说出名字。',
      d.decision==='paper'?'原页跟着我。':'我把原页留在了椅上。',
      d.via==='knock'?'我敲过船舷。':'我向摆渡人报过姓名。',
      d.photo?'旧照里，姐姐的手捏着我的衣角。':'',
      d.light?'童票暗号是两短一长。':''
    ].filter(Boolean).join('\n')]]
    if(d.photo)rows.push(['带来的旧照',photo,'snapshot'])
    if(d.light)rows.push(['童票里的秘密',whisper,'drawing'])
    if(d.letter)rows.push(evidence.letter)
    if(d.portrait)rows.push(evidence.portrait)
    for(const id of ['cord','page','fares'])if(d[id])rows.push(objects[id].slice(1))
    for(const [id,row] of Object.entries(clues))if(d[id])rows.push(row)
    if(d.stamped)rows.push(['落印','三房都在册上留了印。等各人亲口应名，才可以补写。'])
    return rows.reverse()
  }
  function journal(done=false){
    modal('过水手记',chapter+'　/　证词','notebook',done)
    if(!done)para(goal(),'muted')
    ui.reader.notebook(copy,sources())
    act(done?'回到结局':'收起手记',done?()=>epilogue(d.ending,2):close,'fold-notes')
  }
  return {entry,next,replace,resume,save,complete,chapter,title,label,travel,visit,select,scene,available,inventory,icon,hint,notes:journal,sources,goal,
    get art(){return img(complete()?d.ending:'sister')},
    question:'这一回，到齐了吗？',
    active:()=>!!d?.active,started:()=>!!d,deactivate(){if(d?.active){d.active=false;save()}},
    linked:()=>d?.inherited!==false&&!!prior()&&['via','decision','promise','light','photo','letter','portrait'].every(k=>prior()[k]===d[k]),
    hasCollection:()=>!!d?.seen.length,gallery,
    item:id=>objects[id][1],place:()=>d.place,move(place){d.place=place}
  }
}
