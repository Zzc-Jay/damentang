const $ = id => document.getElementById(id);
const make = (tag, text, css) => {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (css) element.className = css;
  return element;
};

const SCENE_LINES = {
  village_entrance: '灯笼还亮着。塘面上，没有一个人影。',
  ancestral_hall: '檀香里，混着一丝塘水的腥甜。',
  study: '书页翻到一半，像是有人刚刚离席。',
  bedroom: '窗外的树影落在一张空床上。',
  dark_passage: '石壁深处，水滴一声声落下。',
  seal_chamber: '脚下的石阵，像心脏一样跳动。'
};
const OBJECT_NAMES = {
  village_gate:'石牌坊', lantern:'纸灯笼', letter_in_boat:'船里的油纸包', hook_on_dock:'柳树旁的竹竿',
  dark_water:'漆黑的塘水', hall_door:'祠堂大门', driftwood:'岸边的浮木',
  three_brothers_plaque:'木匾', plaque_hidden_engraving:'牌位刻字', candle_on_altar:'灯台', incense_burner:'香炉',
  hidden_inscription:'墙上刻字', hidden_dagger:'暗格里的铜器', photo_frame:'供台下的相框', small_bell:'铜铃', stove_switch:'木柜',
  bookshelf:'书架',desk:'书桌',sealed_box:'木盒',desk_map:'桌上图纸',study_drawer:'抽屉',
  three_house_puzzle:'三房木牌',bedroom_door_study:'走廊门',bed:'木床',genealogy_page:'床板夹层',
  pillow_letter:'枕头',wardrobe:'衣柜',mirror:'梳妆镜',clock:'座钟',old_well_decor:'窗外的井',
  basement_door_bedroom:'暗门',rug:'地毯',darkness:'石壁暗处',mirror_puzzle:'铜镜阵',wall_carving:'石壁刻字',
  amulet_on_wall:'石壁上的护符',seal_door:'石门',water_drip:'水滴',central_seal:'中央封印',
  four_pillars:'石柱',ritual_altar:'石台上的册子',npc_keepers:'守门人残影'
};

class GameEngine {
  constructor() {
    this.audio = new AudioManager();
    this.state = {
      phase:'opening', currentSceneId:'village_entrance', inventory:[], collectedElements:{},
      flags:{}, selectedItem:null, openingDone:false, endingSeen:null, inventoryPage:0,
      settings:{masterVolume:.7, sfxVolume:.7, marked:false}
    };
    this.dialog = $('sheet');
    this.loadSettings();
    this.bindEvents();
    for (let i=0;i<24;i++) {
      const mote = make('i');
      mote.style.cssText = 'left:'+(i*47%99)+'%;top:'+(43+i*31%55)+'%;animation-delay:-'+(i*3.71%13)+'s';
      document.querySelector('.motes').append(mote);
    }
    this.startOpening();
  }

  bindEvents() {
    $('help').onclick = () => this.showHelp();
    $('sound').onclick = () => this.showSettings();
    $('fullscreen').hidden = !document.fullscreenEnabled;
    $('fullscreen').onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch { this.toast('当前无法切换全屏'); }
    };
    document.addEventListener('fullscreenchange', () => {
      this.setIcon('fullscreen', document.fullscreenElement ? 'exit' : 'full',
        document.fullscreenElement ? '退出全屏' : '进入全屏');
    });
    $('dismiss').onclick = () => this.dialog.close();
    this.dialog.addEventListener('click', e => {
      if (e.target !== this.dialog) return;
      const r = this.dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) this.dialog.close();
    });
    $('nav-left').onclick = () => this.goBack();
    $('btn-save').onclick = () => this.save(true);
    $('btn-menu').onclick = () => this.showMenu();
    $('btn-hint').onclick = () => this.message('提示', this.scene.hint);
    $('btn-notes').onclick = () => this.showNotes();
    $('observe').onclick = () => {
      this.state.settings.marked = !this.state.settings.marked;
      this.updateMarkers();
      this.saveSettings();
      this.toast(this.state.settings.marked ? '已标记可探索的位置' : '已隐藏标记');
    };
    $('places').onclick = () => this.showPlaces();
    $('zoom').onclick = () => {
      const zoomed = $('stage').classList.toggle('zoomed');
      $('zoom').textContent = zoomed ? '还原全景' : '拉近查看';
      $('zoom').setAttribute('aria-pressed',String(zoomed));
      $('atmosphere').textContent = zoomed ? '左右滑动查看场景' : SCENE_LINES[this.state.currentSceneId];
      if (zoomed) {
        $('stage').scrollLeft = ($('stage').scrollWidth-$('stage').clientWidth)/2;
      }
    };
    $('scene-elements').onclick = e => {
      if (e.target === $('scene-elements')) this.selectItem(null);
    };
    $('inspect').onclick = () => this.showItemDetail(this.state.selectedItem);
    $('put-down').onclick = () => this.selectItem(null);
    $('inv-prev').onclick = () => { this.state.inventoryPage--; this.renderInventory(); };
    $('inv-next').onclick = () => { this.state.inventoryPage++; this.renderInventory(); };
    document.addEventListener('keydown',e => this.keydown(e));
    window.addEventListener('resize',() => {
      if (this.state.phase !== 'playing') return;
      if (innerWidth > innerHeight && $('stage').classList.contains('zoomed')) $('zoom').click();
      if (this.capacity !== this.slotCount()) this.renderInventory();
    });
  }

  get scene() { return SCENES[this.state.currentSceneId]; }

  keydown(e) {
    if (this.dialog.open || e.ctrlKey || e.altKey || e.metaKey || e.isComposing || e.repeat) return;
    if (this.state.phase !== 'playing') {
      if (!$('story').hidden && e.key === 'ArrowLeft' && !$('prev-line').disabled) $('prev-line').click();
      if (e.target.closest('button,a')) return;
      if (['Enter',' ','ArrowRight'].includes(e.key)) {
        e.preventDefault();
        ($('story').hidden ? $('overlay-btn') : $('next-line')).click();
      }
      return;
    }
    if (/^[0-9]$/.test(e.key)) {
      const index = (Number(e.key) || 10) - 1;
      const item = this.state.inventory[this.capacity*this.state.inventoryPage + index];
      if (index < this.capacity && item) this.selectItem(item);
    } else if (e.key === 'Escape') {
      if (this.state.selectedItem) this.selectItem(null);
      else this.showMenu();
    } else if (['ArrowLeft','ArrowDown'].includes(e.key)) this.goBack();
    else if (e.key.toLowerCase() === 'h') $('observe').click();
  }

  // The cover never starts a new game from an arbitrary key or background tap.
  startOpening() {
    const save = SaveManager.load();
    $('overlay-btn').textContent = save ? '继续游戏' : '开始游戏';
    $('overlay-btn').onclick = () => save ? this.enter(save) : this.intro();
    $('overlay-btn2').hidden = $('save-info').hidden = !save;
    if (save) {
      $('save-info').textContent = SCENES[save.scene].name.replaceAll(' ','')+' · '+save.inventory.length+' 件随身物品';
      $('overlay-btn2').onclick = () => this.confirmRestart();
    }
  }

  intro() {
    this.audio.init();
    this.audio.playAmbient('village_entrance');
    this.story('序章 · 归乡', OPENING);
  }

  story(title, lines, ending='') {
    $('overlay-screen').hidden = false;
    $('overlay-screen').classList.add('reading');
    $('overlay-screen').dataset.ending = ending;
    $('game-container').hidden = $('foot').hidden = $('cover').hidden = true;
    $('story').hidden = false;
    $('story-heading').textContent = title;
    let page = 0;
    const render = () => {
      const last = page === lines.length-1;
      const text = $('overlay-text');
      text.textContent = lines[page];
      text.classList.remove('enter');
      void text.offsetWidth;
      text.classList.add('enter');
      $('pages').textContent = (page+1)+' / '+lines.length;
      $('prev-line').disabled = !page;
      $('next-line').textContent = last ? (ending ? '返回标题画面' : '进入村口') : '继续';
      $('skip').hidden = ending && !last;
      $('skip').textContent = ending ? '选择另一个结局' : '跳过序章';
      $('overlay-screen').scrollTop = 0;
      $('next-line').focus({preventScroll:true});
    };
    $('skip').onclick = () => ending ? this.showEnding(ending==='A'?'B':'A') : this.enter();
    $('prev-line').onclick = () => { if (page>0) { page--; render(); } };
    $('next-line').onclick = () => {
      if (page < lines.length-1) { page++; render(); }
      else if (ending) location.reload();
      else this.enter();
    };
    render();
  }

  enter(save) {
    if (save) Object.assign(this.state, {
      currentSceneId:save.scene, inventory:save.inventory, collectedElements:save.collected,
      flags:save.flags, inventoryPage:save.inventoryPage
    });
    this.state.phase = 'playing';
    this.state.openingDone = true;
    this.audio.init();
    $('overlay-screen').hidden = true;
    $('game-container').hidden = false;
    this.loadScene(this.state.currentSceneId);
    if (save) this.toast('已继续上次的探索');
  }

  showEnding(endingKey) {
    this.state.phase = 'ending';
    const ending = endingKey === 'A' ? ENDING_A : ENDING_B;
    this.state.endingSeen = endingKey;
    this.audio.stopAmbient();
    this.audio.sfxEnding();
    SaveManager.delete();

    // 如果发现了隐藏真相，在结局中插入特殊内容
    const hasTruth = this.state.inventory.includes('hidden_truth');
    const lines = [...ending.lines];
    if (hasTruth && endingKey === 'A') {
      // 加固封印 + 知道真相 → 苦涩的守护
      lines.splice(lines.length - 1, 0,
        '你说服自己：这是最好的选择。\n大门塘的平静，值得一个谎言。\n\n但姑母的声音偶尔会在梦中响起——\n"封印不是守护，是囚禁。"\n\n而你学会了假装听不到。'
      );
    } else if (hasTruth && endingKey === 'B') {
      // 打破封印 + 知道真相 → 正义的解放
      lines.splice(lines.length - 1, 0,
        '姑母没有做到的事，你做到了。\n封印破碎的那一刻，\n你听见了河神的低语——\n那不是愤怒，是感激。\n\n二十年前，姑母带着真相走进了塘底。\n今天，你带着真相走了出来。'
      );
    }


    this.story(endingKey === 'A' ? '守门人' : '破封',lines,endingKey);
  }

  setIcon(id,key,label) {
    $(id).querySelector('use').setAttribute('href','#i-'+key);
    $(id).setAttribute('aria-label',label);
    $(id).title = label;
  }

  toast(msg) {
    clearTimeout(this.toastTimer);
    $('toast').textContent = msg;
    $('toast').hidden = false;
    this.toastTimer = setTimeout(() => { $('toast').hidden = true; },2100);
  }

  save(manual=false) {
    const ok = SaveManager.save(this.state);
    if (!ok && (manual || !this.saveWarned)) {
      this.saveWarned = true;
      this.toast('无法存档，请检查浏览器的存储权限');
    } else if (manual && ok) {
      this.audio.sfxSave();
      this.toast('已保存当前进度');
    }
    return ok;
  }

  sheet(mode,title,actions=[]) {
    const body = $('sheet-body');
    body.replaceChildren();
    $('sheet-title').textContent = title;
    $('sheet-actions').replaceChildren();
    this.dialog.dataset.mode = mode;
    for (const [id,label,callback,css] of actions) {
      const btn = make('button',label,'action '+(css || ''));
      btn.id = id;
      btn.onclick = () => {
        this.dialog.close();
        if (callback) callback();
      };
      $('sheet-actions').append(btn);
    }
    if (!this.dialog.open) this.dialog.showModal();
    this.dialog.scrollTop = 0;
    return body;
  }

  message(title,text) {
    const body = this.sheet('text',title,[['dialog-close','继续',null,'major']]);
    body.append(make('p',text));
    $('dialog-close').focus({preventScroll:true});
  }

  showHelp() {
    const body = this.sheet('help','玩法说明',[['understood','知道了',null,'major']]);
    for (const [title,text] of [
      ['探索','点按场景里的物件进行调查。打开「察看」可标出位置，「提示」则给出当前场景的线索。'],
      ['使用道具','点选背包里的道具，再点场景中的目标。选中后可查看详情，也可以依次选中两件相关的物品进行组合。'],
      ['保存进度','拾取物品、使用道具、解开机关和切换场景时都会自动保存。请用同一设备和浏览器继续游戏。'],
      ['键盘','Tab 切换目标，回车确认。数字键选择道具，H 切换标记，Esc 放下道具或打开菜单。']
    ]) {
      const p = make('p');
      p.append(make('strong',title),text);
      body.append(p);
    }
  }

  showMenu() {
    this.sheet('menu','大门塘',[
      ['resume','继续游戏',null,'major'],['settings','声音设置',()=>this.showSettings()],
      ['instructions','玩法说明',()=>this.showHelp()],['title-page','返回标题',()=>{
        if (this.save(true)) location.reload();
      }],
      ['restart','重新开始',()=>this.confirmRestart(),'danger']
    ]).append(make('p',this.scene.name.replaceAll(' ','')+'　·　已收集线索 '+this.getProgress()));
  }

  confirmRestart() {
    this.sheet('restart','重新开始？',[
      ['cancel','保留进度'],['confirm-restart','重新开始',()=>{
        this.audio.stopAmbient();
        SaveManager.delete();
        if (this.state.phase === 'playing') location.reload();
        else this.intro();
      },'danger']
    ]).append(make('p','当前存档将被清除，声音和察看设置会保留。'));
  }

  loadSettings() {
    const settings = this.state.settings;
    try {
      const raw = JSON.parse(localStorage.getItem('damentang_settings'));
      for (const key of ['masterVolume','sfxVolume']) {
        if (Number.isFinite(raw?.[key])) settings[key] = Math.max(0,Math.min(1,raw[key]));
      }
      settings.marked = raw?.marked === true;
    } catch {}
    this.audio.setMasterVolume(settings.masterVolume);
    this.audio.setSfxVolume(settings.sfxVolume);
    this.setIcon('sound',settings.masterVolume ? 'sound':'mute','声音设置');
  }

  saveSettings() {
    try { localStorage.setItem('damentang_settings',JSON.stringify(this.state.settings)); } catch {}
  }

  showSettings() {
    const body = this.sheet('settings','声音设置',[['settings-close','完成',null,'major']]);
    for (const [key,label,id] of [['masterVolume','总音量','set-master-vol'],['sfxVolume','音效','set-sfx-vol']]) {
      const row = make('label',null,'line');
      const slider = make('input');
      const value = make('output');
      slider.type = 'range';
      slider.id = id;
      slider.value = Math.round(this.state.settings[key]*100);
      slider.setAttribute('aria-label',label);
      value.value = slider.value+'%';
      slider.oninput = () => {
        const volume = Number(slider.value)/100;
        value.value = slider.value+'%';
        this.state.settings[key] = volume;
        if (key==='masterVolume') {
          this.audio.setMasterVolume(volume);
          this.setIcon('sound',volume ? 'sound':'mute','声音设置');
        } else this.audio.setSfxVolume(volume);
        this.saveSettings();
      };
      slider.onchange = () => this.audio.sfxClick();
      row.append(label,slider,value);
      body.append(row);
    }
  }

  getProgress() {
    let total = 0, found = 0;
    Object.values(SCENES).forEach(scene => {
      scene.elements.forEach(el => {
        if (el.type === 'collectible') { total++; if (this.state.collectedElements[el.id]) found++; }
      });
    });
    return found + ' / ' + total;
  }

  loadScene(id) {
    const scene = SCENES[id];
    if ($('stage').classList.contains('zoomed')) $('zoom').click();
    this.state.currentSceneId = id;
    this.state.selectedItem = null;
    const title = scene.name.replaceAll(' ','');
    $('scene-title').textContent = title;
    $('chapter').textContent = '壹贰叁肆伍陆'[Object.keys(SCENES).indexOf(id)];
    $('nav-left').hidden = !scene.connections.left;
    $('atmosphere').textContent = SCENE_LINES[id];
    $('scene-wash').style.backgroundImage = 'url('+scene.bgImage+')';
    $('scene-wrapper').style.background = scene.bgGradient;
    $('scene-background').onerror = () => {
      $('scene-background').hidden = true;
      $('scene-elements').classList.add('marked');
      this.toast('场景图片未能载入，可按标记继续探索');
    };
    $('scene-background').hidden = false;
    $('scene-background').fetchPriority = 'auto';
    $('scene-background').src = scene.bgImage;
    $('scene-wrapper').classList.remove('enter');
    void $('scene-wrapper').offsetWidth;
    $('scene-wrapper').classList.add('enter');
    this.renderScene();
    this.renderInventory();
    this.save();
    this.audio.playAmbient(id);
    $('scene-title').focus({preventScroll:true});
  }

  goBack() {
    const left = this.scene.connections.left;
    if (left) this.loadScene(left.id);
  }

  updateMarkers() {
    const marked = this.state.settings.marked;
    $('observe').setAttribute('aria-pressed',String(marked));
    $('scene-elements').classList.toggle('marked',marked || $('scene-background').hidden);
  }

  label(el) {
    if (el.type === 'return') return '返回'+SCENES[this.scene.connections.left.id].name.replaceAll(' ','');
    return OBJECT_NAMES[el.id];
  }

  visibleElements() {
    return this.scene.elements.filter(el => {
      const cond = el.visibleWhen;
      if (cond?.flag && !this.state.flags[cond.flag]) return false;
      if (cond?.notFlag && this.state.flags[cond.notFlag]) return false;
      return !this.state.collectedElements[el.id];
    });
  }

  renderScene() {
    this.updateMarkers();
    const parent = $('scene-elements');
    const old = new Set([...parent.children].map(node => node.dataset.elementId));
    parent.replaceChildren();
    for (const el of this.visibleElements()) {
      const btn = make('button',null,'scene-element '+el.type);
      btn.dataset.elementId = el.id;
      if (el.itemId) btn.dataset.itemId = el.itemId;
      btn.setAttribute('aria-label',this.label(el));
      btn.title = this.label(el);
      // Hotspots are specified by their top-left corner. Enlarge small targets about their center.
      let {w,h} = el.bgOverlay;
      let {x,y} = el;
      if (el.id === 'npc_keepers') { x = 742; y = 345; w = 482; h = 302; }
      const cx = (x+w/2)/this.scene.bgWidth, cy = (y+h/2)/this.scene.bgHeight;
      const min = el.type === 'collectible' ? 31 : 27;
      btn.style.left = cx*100+'%';
      btn.style.top = cy*100+'%';
      btn.style.width = 'max('+min+'px,'+w/this.scene.bgWidth*100+'%)';
      btn.style.height = 'max('+min+'px,'+h/this.scene.bgHeight*100+'%)';
      if (el.visibleWhen?.flag && el.img) {
        const art = make('img');
        art.src = el.img;
        art.alt = '';
        btn.append(art);
        if (!old.has(el.id)) btn.classList.add('revealed');
      }
      if (el.type === 'door' && this.scene.connections.right && this.state.flags[this.scene.connections.right.unlockFlag]) btn.classList.add('unlocked');
      btn.append(make('span',null,'mark'));
      btn.onclick = () => this.handleElementClick(el);
      parent.append(btn);
    }
  }

  showPlaces() {
    const body = this.sheet('places','环顾四周');
    const grid = make('div',null,'place-grid');
    for (const el of this.visibleElements()) {
      const btn = make('button',this.label(el));
      btn.onclick = () => {
        this.dialog.close();
        this.handleElementClick(el);
      };
      grid.append(btn);
    }
    body.append(grid);
  }

  handleElementClick(el) {
    this.audio.sfxClick();
    if (el.type === 'return') return this.goBack();
    if (this.state.selectedItem) return this.tryUseItem(el);
    if (el.puzzle && !this.state.flags[el.puzzle.reward.setFlag]) return this.openPuzzle(el.puzzle);
    if (el.type === 'collectible') {
      const item = ITEMS[el.itemId];
      this.state.collectedElements[el.id] = true;
      if (el.setFlag) this.state.flags[el.setFlag] = true;
      this.addItem(el.itemId);
      this.afterChange();
      this.audio.sfxCollect();
      this.message(item.name+' · 已收入背包',el.text || item.desc);
      return;
    }
    const right = this.scene.connections.right;
    if (el.type==='door' && right && (!right.locked || this.state.flags[right.unlockFlag])) {
      this.audio.sfxDoor();
      return this.loadScene(right.id);
    }
    const describe = text => this.message(this.label(el),text);
    if (el.id === 'ritual_altar') {
      const hasTruth = this.state.inventory.includes('hidden_truth');
      describe(hasTruth ? el.text :
        '封印正前方有一个石台，上面放着一本已经翻阅过无数遍的册子。\n\n第一页写着：\n"守门人之誓"\n"以血为契，以命为锁。塘底之物，永世不出。"\n\n最后一页列出了两种选择。\n旁边有人用颤抖的笔迹添了一行批注——\n但字迹被水渍模糊了，只看得到最后几个字：\n\n"……是囚禁。"\n\n也许还有别的线索能帮你还原被隐藏的真相。');
    } else if (el.id === 'central_seal' && this.state.flags['seal_pattern_solved']) {
      describe('封印表面的符阵已经解开——暗红色的保护层褪去了。\n\n封印中央露出了匕首形状的凹槽，与你的祭祀匕首完全吻合。\n封印之下传来沉重而缓慢的心跳声。\n\n——是时候使用祭祀匕首，做出最终的选择了。');
    } else {
      describe(el.text);
    }
  }

  addItem(id) {
    if (!id || !ITEMS[id] || this.state.inventory.includes(id)) return;
    this.state.inventory.push(id);
    this.state.inventoryPage = Math.floor((this.state.inventory.length-1)/this.slotCount());
  }

  afterChange() {
    this.state.selectedItem = null;
    this.renderInventory();
    this.renderScene();
    this.save();
  }

  tryUseItem(el) {
    const id = this.state.selectedItem;
    const action = el.useItem?.[id];
    if (!action) return this.message(this.label(el),'「'+ITEMS[id].name+'」在这里派不上用场。');
    if (action.requireFlag && !this.state.flags[action.requireFlag]) {
      this.selectItem(null);
      return this.message(this.label(el),action.requireFlagText);
    }
    if (action.triggerChoice) {
      this.selectItem(null);
      this.audio.sfxReveal();
      this.showChoiceDialog();
      return;
    }
    if (action.setFlag) this.state.flags[action.setFlag] = true;
    if (action.hideElement) this.state.collectedElements[action.hideElement] = true;
    if (action.consumeItem || action.removeItem) this.state.inventory = this.state.inventory.filter(item=>item!==id);
    this.addItem(action.giveItem);
    this.afterChange();
    if (action.revealElements) this.audio.sfxReveal();
    else if (el.type === 'door') this.audio.sfxLock();
    else this.audio.sfxUse();
    if (action.dialog) this.message(action.giveItem ? '获得'+ITEMS[action.giveItem].name : this.label(el),action.dialog);
  }

  showChoiceDialog() {
    const hasTruth = this.state.inventory.includes('hidden_truth');
    const narrative =
      '匕首完美地嵌入了封印的中央。\n\n刃上的四个符文——🜂 火 · 🜄 水 · 🜁 风 · 🜃 土——逐一发出微光。\n\n你想起祖父日记中的话：\n"如果封印是守护，\n为什么需要血来维持？"\n\n你握紧匕首，割破了掌心。\n血沿着刀刃滴落——\n落在封印上时，发出了一声低沉的回响。\n\n塘底的东西醒了。\n它在听。\n\n封印开始剧烈地震动——\n四个圆环全部亮起，整个房间都在颤抖。\n\n一个声音在你脑海中响起：\n\n"守门人的后代，做出你的选择。"' +
      (hasTruth ?
        '\n\n你紧紧握着从照片和信件中发现的真相——\n封印不是守护，是囚禁。\n历代守门人守护的不是家园，\n而是一个谎言。' :
        '\n\n祖父用一生守护这个秘密，\n姑母用一生逃避它。\n而现在，轮到你了。') +
      '\n\n"加固封印——成为新的守门人，\n以你的余生延续这个循环。"\n\n"打破封印——释放塘底之物，\n让大门塘的秘密重见天日。"\n\n——你的选择将永远改变一切。';
    const body = this.sheet('choice','塘底的约定',[
      ['dialog-choice-a','加固封印',()=>this.showEnding('A'),'major'],
      ['dialog-choice-b','打破封印',()=>this.showEnding('B'),'danger']
    ]);
    body.append(make('p',narrative));
  }

  slotCount() {
    if (matchMedia('(max-height:600px) and (orientation:landscape)').matches) return 5;
    if (matchMedia('(orientation:portrait)').matches) return 5;
    return Math.max(5, Math.min(10, Math.floor((innerWidth*.94 - 86)/(Math.min(78,Math.max(48,innerHeight*.074))+12))));
  }

  selectItem(id) {
    const previous = this.state.selectedItem;
    if (id && previous && id!==previous) {
      const combo = COMBINATIONS.find(c=>c.items.includes(id) && c.items.includes(previous));
      if (combo) {
        this.state.inventory = this.state.inventory.filter(item=>!combo.items.includes(item));
        this.addItem(combo.result);
        this.afterChange();
        this.audio.sfxSolve();
        this.message(ITEMS[combo.result].name,combo.dialog);
        return;
      }
    }
    this.state.selectedItem = previous===id ? null : id;
    this.updateSelection();
  }

  updateSelection() {
    const id = this.state.selectedItem;
    for (const slot of $('inventory-slots').querySelectorAll('button')) {
      const selected = slot.dataset.itemId === id;
      slot.classList.toggle('selected',selected);
      slot.setAttribute('aria-pressed',String(selected));
    }
    $('holding-indicator').textContent = id ? ITEMS[id].name :
      this.state.inventory.length ? '选中道具后，点按场景使用' : '尚未拾取物品';
    $('inspect').hidden = $('put-down').hidden = !id;
  }

  renderInventory() {
    const items = this.state.inventory;
    const size = this.capacity = this.slotCount();
    const pages = Math.max(1,Math.ceil(items.length/size));
    const page = this.state.inventoryPage = Math.max(0,Math.min(pages-1,this.state.inventoryPage));
    $('inv-prev').hidden = $('inv-next').hidden = $('inv-page-indicator').hidden = pages<=1;
    $('inv-prev').disabled = !page;
    $('inv-next').disabled = page>=pages-1;
    $('inv-page-indicator').textContent = (page+1)+' / '+pages;
    const slots = $('inventory-slots');
    slots.replaceChildren();
    for (let i=0; i<size; i++) {
      const id = items[page*size+i], item = ITEMS[id];
      const slot = make(item?'button':'div',null,'inventory-slot');
      const key = make('span',String((i+1)%10));
      key.setAttribute('aria-hidden','true');
      slot.append(key);
      if (!item) slot.classList.add('empty');
      else {
        slot.dataset.itemId = id;
        slot.title = item.name;
        slot.setAttribute('aria-label',item.name);
        const img = make('img');
        img.alt = '';
        img.src = item.img;
        img.draggable = false;
        slot.append(img);
        slot.onclick = e => {
          if (e.detail===2) {
            this.state.selectedItem = id;
            this.updateSelection();
            this.showItemDetail(id);
          } else this.selectItem(id);
        };
      }
      slots.append(slot);
    }
    this.updateSelection();
  }

  showItemDetail(id, fromNotes=false) {
    const item = ITEMS[id];
    const actions = fromNotes ? [['back-notes','返回笔记',()=>this.showNotes()]] : [];
    actions.push(['item-detail-close','关闭',null,'major']);
    const body = this.sheet('detail',item.name,actions);
    const image = make('img',null,'item-art');
    image.src = item.img;
    image.alt = '';
    body.append(image,make('p',item.desc));
  }

  showNotes() {
    const body = this.sheet('notes','随身笔记');
    const docs = this.state.inventory.filter(id=>ITEMS[id].isDocument);
    if (!docs.length) body.append(make('p','还没有找到可以收录的文书。'));
    for (const id of docs) {
      const btn = make('button',null,'note-entry');
      btn.dataset.item = id;
      const image = make('img');
      image.src = ITEMS[id].img;
      image.alt = '';
      btn.append(image,ITEMS[id].name);
      btn.onclick = () => this.showItemDetail(id,true);
      body.append(btn);
    }
  }

  openPuzzle(config) {
    const title = config.title.split(' ').at(-1);
    const body = this.sheet('puzzle',title);
    const board = make('div',null,'puzzle');
    body.append(board);
    const solve = () => {
      if (!board.isConnected || !this.dialog.open) return;
      this.audio.sfxSolve();
      const reward = config.reward;
      if (reward.setFlag) this.state.flags[reward.setFlag] = true;
      if (reward.hideElement) this.state.collectedElements[reward.hideElement] = true;
      this.addItem(reward.giveItem);
      this.afterChange();
      this.message('机关已解开',reward.dialog || '机关已经解开。');
    };
    new Puzzle(board,config,solve,this.audio);
  }
}
