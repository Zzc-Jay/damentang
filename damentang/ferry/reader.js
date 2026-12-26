// Dates are the events described by a source, not the order in which it was found.
const dates={
  before:'洪水前',sun:'1998年7月16日',night:'1998年7月17日',dawn:'1998年7月18日',
  bell:'1998年7月29日',spring:'2018年4月',now:'2018年7月17日',other:'未注明日期'
}
const people={禾:'阿禾',爷:'爷爷',姑:'姑姑',满:'阿满',孩:'另一个孩子'}
const subjects={
  '饭桌上的纸船':['禾爷姑','spring','爷爷失踪前，我们一起吃的最后一顿饭'],
  '爷爷的信':['爷禾','now','爷爷约我去大门塘收票'],
  '两个指印':['孩','night','一张童票，两枚指印'],
  '透光的童票':['禾满','night','两个孩子约好的敲船声'],
  '旧照背面':['禾爷姑满','before','姑姑说，船舷下还藏着一只手'],
  '渡船名册':['爷','night','从压痕里拓出的值班记录'],
  '四张票根':['爷','night','四趟船的票钳缺口'],
  '磁带标签':['爷','night','录音从哪一面开始听'],
  '值班录音':['满爷禾','night','21:40 离岸，21:52 点名'],
  '我的回答':['禾','now','登船时我做的选择'],
  '上岸之前':['禾','now','我从哪扇门进的祠堂'],
  '带来的旧照':['爷禾满姑','before','藏在船舷下的孩子'],
  '童票里的秘密':['满禾','night','我们在船上的暗号'],
  '是谁在替我答到？':['姑禾','night','姑姑听见了几声回答'],
  '那半只凉鞋是谁的？':['满禾姑','night','一双鞋，两个人穿'],
  '座次单':['爷','other','三房各有自己的纹样'],
  '红椅里的字':['满禾','other','中席上留的口信'],
  '戏单 · 还乡':['','night','开场、影子和鼓板的记号'],
  '幕后的唱本':['','night','幕布上亮起的四个字'],
  '戏箱里的欠条':['爷','dawn','爷爷要捞灶台下的东西'],
  '井壁剖图':['','other','铜筒、铁钉和井沿的位置'],
  '九八年水痕':['满禾','night','子夜，两个孩子进了祠堂'],
  '水下铜筒':['','other','封泥上缺的半枚印'],
  '避水簿 · 七月十八':['满禾','dawn bell','一个名字，领了两份饭'],
  '鞋垫下的领饭联':['满禾','bell','晚钟第一声，阿满在哪儿？'],
  '两页之间':['满禾爷','night dawn bell','入祠、借名和领名的三条记录'],
  '姑母的证词':['姑满','bell','谁在老屋按的手印？'],
  '老屋钥匙':['姑爷禾','now','姑姑交代的事'],
  '从祠堂带来的':['禾姑','now','我把原页放在了哪里'],
  '裁衣纸样':['姑满禾','before','两条裙子的收边不同'],
  '裙脚藏的东西':['禾满','now','白线下的铜销'],
  '牡丹铁盒':['满禾','sun','姐妹俩借镜子的保证书'],
  '镜里没下雨':['禾','sun','洪水前的老街'],
  '水尺背面的口诀':['','sun','怎样分配六枚闸齿'],
  '窗下':['满禾','sun','从街面到窗根有几级'],
  '桥下':['禾','sun','石拱桥的样子'],
  '灶上':['爷','sun','铁锅的提耳和灶膛里的线'],
  '值守簿 · 七月十八':['爷满禾','night dawn','孩子上岸的经过和借名的期限'],
  '没有寄走的信':['满禾爷','sun','姐姐练了十遍的声音'],
  '合照背面':['满禾爷','before','快门响时，姐姐会捏我的手'],
  '灶下的蓝花罐':['爷','bell spring','磁带上有两层标签'],
  '录音 · 晚钟与续录':['姑爷满禾','bell spring','姑姑按印的那晚，爷爷失踪前的留言'],
  '窗边的爷爷':['爷满禾姑','dawn','为什么姐妹俩要共用一个名字'],
  '第三个月的最后一晚':['爷满禾姑','bell spring now','爷爷去了哪里，谁送来了信'],
  '姐姐的答复':['满禾','now','拼合两半指印后出现的字'],
  '在门前许下的约定':['满禾','now','在桥下我怎么回答她'],
  '从桥下带来的约定':['满禾','now','我跟姐姐的约定和随身证物'],
  '红头绳':['满','now','结里编进了一缕白发'],
  '油纸原页':['爷满','bell','老屋的指印上有一道白缝'],
  '两张童票':['满禾','night','各自的票上都留下了什么'],
  '杯底的字':['满禾','now','姐姐想跟我一起敲门'],
  '香炉下的塘底约':['爷','other','守门、代答和补册的规矩'],
  '她想去哪里':['满禾','now','姐姐想自己按一次下车铃'],
  '饭碗里的领饭联':['满','bell','晚钟响时，谁在祠堂领饭'],
  '姑母的手':['姑满','bell','她手上那道伤是怎么来的'],
  '两双鞋底':['满禾','night','燕房在子夜见到的孩子'],
  '鼓腔里的底联':['满禾','night','鲤房打票的时间和次数'],
  '两半指印':['满禾','now','姐姐想自己回答'],
  '问过三房':['满','now','三房各自看见了什么'],
  '缺的一横':['爷满禾','night','上船和上岸的人数不一样'],
  '没蘸墨的那一笔':['爷','night','爷爷说出了迟迟没改册的原因'],
  '第三双筷子':['爷满禾','spring now','爷爷还记得我用哪双筷子'],
  '落印':['满禾','now','还要等各人亲口应名']
}

const prompts={
  '爷爷说的老地方在哪儿？':'以前，他总爱把东西放在船肚子里。信上的那一只又在哪里？',
  '船里的东西能带我去哪儿？':'把声音和实物对一对。船肚子里掉出来的东西，原先是用来做什么的？',
  '该怎么回答船上的人？':'回想信里的叮嘱。除了开口，两个孩子还会怎么打招呼？',
  '那晚的船次还能查到吗？':'撕掉一页纸，力气用得大的那几笔，有时还会留在下一页。',
  '各趟船留下了什么记号？':'先后顺序和每趟的记号，分开记在了两个地方。',
  '爷爷想让我听哪段录音？':'先在值班记录里找一个准确的时刻。',
  '谁该坐在中间？':'要紧挨着坐的两位，不能分别在桌子的两头。',
  '戏台上藏着什么？':'戏开场前，先弄清哪条规矩管位置，哪条管声音。',
  '爷爷藏起的原页在哪儿？':'井里有东西能勾住。留意线上的结，量的时候从哪儿算起？',
  '原页上到底写了什么？':'分散在三处的花纹有不同的来历。两页拼在一起，还有一道印。',
  '晚钟响时，谁在老屋？':'如果有人在另一个地方见过她呢？',
  '哪条裙子是我的？':'同一匹布，姑姑为什么偏偏给其中一条多留了点布？',
  '能再看一眼涨水前的老街吗？':'有人把晴天藏了起来。想想从前的孩子们借过什么。',
  '怎样才能让淹街退水？':'水尺上的字要在能看见街面的时候读。记下实物的数量。',
  '爷爷想从灶下捞出什么？':'沿着水退后露出的红线找。',
  '那晚到底发生了什么？':'爷爷留下过两段声音。想想怎样让断口对上。',
  '姐姐在等我说什么？':'回忆姐妹俩是怎么在水边认出彼此的。',
  '爷爷为什么一直没回家？':'听完录音，还有一句话要当面问他。',
  '门里的人要怎么和我碰头？':'先找姐姐留的口信。你们的暗号，这回有两个人一起敲。',
  '为什么总得有人留下？':'守门有规矩。谁会把它写下来，供在什么地方？',
  '当年的上岸册错在哪儿？':'一边是打过的票，一边是点过的人。两边对得上吗？',
  '现在点名，谁会留下？':'每一房都见过姐姐。要让账上多一个人，先得有人肯作证。',
  '点名时，该谁来答？':'回想最后一声门环。你当时做了什么？'
}

export function createReader(ui,opts,settings,save,refresh){
  const {$,node,button,modal,copy,para,act,plate,close,toast}=ui
  const root=document.documentElement
  opts.size=[18,20,22].includes(settings?.size)?settings.size:18
  opts.contrast=settings?.contrast===true
  opts.quiet=settings?.quiet===true
  opts.markers=['always','auto','off'].includes(settings?.markers)?settings.markers:opts.marked?'always':'auto'

  let idle
  function show(on){
    $('see').setAttribute('aria-pressed',String(on))
    $('zones').classList.toggle('marked',on)
  }
  function marks(){
    clearTimeout(idle)
    show(opts.markers==='always')
    if(opts.markers==='auto'&&!$('game').hidden&&!$('panel').open){
      idle=setTimeout(()=>{
        if(!$('game').hidden&&!$('panel').open)show(true)
      },10000)
    }
  }
  // A revealed target stays clickable until the action has actually fired.
  for(const event of ['click','keydown'])document.addEventListener(event,e=>{
    if(opts.markers==='auto'&&!e.target.closest('#see')&&!$('game').hidden)marks()
  })
  $('panel').addEventListener('close',marks)
  function apply(){
    root.style.setProperty('--reading',opts.size+'px')
    root.dataset.contrast=opts.contrast?'high':'regular'
    root.dataset.size=String(opts.size)
    opts.marked=opts.markers==='always'
    marks()
  }
  apply()
  $('see').onclick=()=>{
    opts.markers=$('zones').classList.contains('marked')?'off':'always'
    apply();save()
    toast(opts.marked?'调查标记已常显':'调查标记已关闭，可在阅读设置恢复自动显示')
  }
  function preferences(back=close){
    modal('阅读设置','大门塘　/　阅读与探索','preferences')
    const preview=node('p','阿禾，饭快凉了。先来吃饭。','sample-line')
    copy.append(preview)
    function group(title,key,options){
      const box=node('div','','pref-group')
      box.setAttribute('role','group')
      box.setAttribute('aria-label',title)
      const choices=node('div','','pills')
      const draw=()=>[...choices.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(opts[key]===options[i][1])))
      for(const [label,value] of options){
        const b=button(label,()=>{
          opts[key]=value
          apply();draw();save();refresh()
        })
        b.dataset.pref=key+'-'+value
        choices.append(b)
      }
      draw()
      box.append(node('span',title),choices)
      copy.append(box)
    }
    group('正文字号','size',[['标准',18],['大',20],['特大',22]])
    group('对比度','contrast',[['原色',false],['高对比',true]])
    group('调查标记','markers',[['关闭','off'],['自动','auto'],['常显','always']])
    para('自动模式下，停留 10 秒会标出可调查的位置。场景里的「标记」可以随时开关。','muted')
    group('推理引导','quiet',[['标准',false],['少提示',true]])
    para('少提示只显示要查清的问题，隐藏部分机关旁的答案。随时可点「提示」逐步查看解法。','muted')
    act('完成',back,'prefs-ok')
  }
  function hint(question,[task,tip,answer],extra=''){
    function level(n){
      modal(n===1?'想一想':n===2?'调查方向':'具体解法','提示　/　'+n+' · 3','advice')
      para(question,'clue')
      if(n===1)para(prompts[question]||'回想刚才的事，看看手记里还有哪处说不通。')
      if(n>1){
        para(task+'。'+tip)
        if(extra)para(extra,'muted')
      }
      if(n===3)para(answer,'clue')
      if(n===1)act('再给一点提示',()=>level(2),'more')
      act(n===3?'明白了':'自己想想',close,'thinking',n===1?'':'primary')
      if(n===2)act('查看解法',()=>level(3),'solution','')
    }
    level(1)
  }
  function notebook(parent,rows){
    const index=node('div','','note-index')
    const tabs=node('div','','pills'),tags=node('div','','pills subjects')
    const search=node('input'),list=node('div','','sources'),count=node('p','','muted')
    search.type='search'
    search.placeholder='搜索标题、人物或原文'
    search.setAttribute('aria-label','搜索已收录的手记')
    count.setAttribute('role','status')
    const known=new Set(rows.map(([,body])=>body))
    for(const row of ui.priorNotes()){
      if(known.has(row[1]))continue
      known.add(row[1])
      rows.push(row)
    }
    const records=rows.map(([name,body,art,origin])=>{
      const [who,when,caption]=subjects[name]||['','other','']
      const entry=node('details')
      const date=when.split(' ')
      const aliases=Array.from(who,id=>people[id]).join(' ')+(who.includes('姑')?' 姑母':'')+(who.includes('满')?' 姐姐 曾满':'')+(who.includes('禾')?' 曾禾':'')
      const summary=node('summary',name)
      const info=node('span',caption,'note-abstract')
      if(origin)info.prepend(node('span',origin,'note-origin'))
      summary.setAttribute('aria-description',info.textContent)
      entry.append(summary)
      if(typeof art==='function')entry.append(art())
      else if(art)plate(art,entry)
      entry.append(node('p',body))
      const source=node('div','','source')
      source.append(entry,info)
      return {source,who,date,content:[name,body,aliases,caption,origin,...date.map(key=>dates[key])].join(' ')}
    })
    let by='全部',subject=''
    function filter(){
      const query=search.value.trim().replace(/\s+/g,'')
      const matches=records.filter(r=>(!subject||(by==='人物'?r.who.includes(subject):r.date.includes(subject)))&&r.content.replace(/\s+/g,'').includes(query))
      list.replaceChildren(...matches.map(r=>r.source))
      count.textContent=matches.length?'共 '+matches.length+' 条 · 点标题可展开多条原文':'没有匹配的记录。换个词或点「全部」。'
    }
    function select(key){
      subject=key
      for(const b of tags.children)b.setAttribute('aria-pressed',String(b.dataset.key===key))
      filter()
    }
    function setBy(mode){
      by=mode
      for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.textContent===mode))
      tags.replaceChildren()
      if(by==='全部')search.value=''
      else for(const [key,label] of Object.entries(by==='人物'?people:dates)){
        if(!records.some(r=>by==='人物'?r.who.includes(key):r.date.includes(key)))continue
        const b=button(label,()=>select(key))
        b.dataset.key=key
        tags.append(b)
      }
      select(tags.firstChild?.dataset.key||'')
    }
    for(const mode of ['全部','人物','日期'])tabs.append(button(mode,()=>setBy(mode)))
    search.oninput=filter
    index.append(tabs,tags,search,count,list)
    parent.append(index)
    setBy('全部')
  }
  return {preferences,marks,notebook,hint,quiet:()=>opts.quiet}
}
