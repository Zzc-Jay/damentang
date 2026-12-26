// Every board is owned by its dialog. Closing it discards unfinished moves only.
class Puzzle {
  constructor(container, config, solve, audio) {
    this.config = config;
    this.solve = solve;
    this.audio = audio;
    this.size = config.size || 3;
    this.guide = make('p',null,'guide');
    this.grid = make('div',null,'board');
    this.grid.style.setProperty('--n',this.size);
    this.feedback = make('p',null,'feedback');
    this.feedback.setAttribute('role','status');
    this.tools = make('div',null,'puzzle-tools');
    container.append(this.guide,this.grid,this.feedback,this.tools);
    switch (config.type) {
      case 'sequence': this.ordered(true); break;
      case 'pattern': this.ordered(false); break;
      case 'sliding': this.sliding(); break;
      case 'light': this.light(); break;
    }
  }

  control(label,onclick,css) {
    const button = make('button',label,css);
    button.onclick = onclick;
    this.tools.append(button);
    return button;
  }

  trace(points) {
    this.grid.querySelector('svg')?.remove();
    if (points.length < 2) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 '+this.size+' '+this.size);
    svg.setAttribute('aria-hidden','true');
    const line = document.createElementNS(svg.namespaceURI,'polyline');
    line.setAttribute('points',points.map(([x,y])=>[x+.5,y+.5].join(',')).join(' '));
    line.setAttribute('fill','none');
    line.setAttribute('stroke','#ffe095');
    line.setAttribute('stroke-width','.037');
    svg.append(line);
    this.grid.append(svg);
  }

  ordered(sequence) {
    const answer = sequence ? this.config.answer : this.config.pattern;
    const order = sequence ? this.config.items.map((_,i)=>i) :
      Array.from({length:this.size**2},(_,i)=>i);
    const chosen = [];
    if (sequence) {
      this.grid.className = 'sequence';
      for (let i=order.length-1;i>0;i--) {
        const j = Math.floor(Math.random()*(i+1));
        [order[i],order[j]] = [order[j],order[i]];
      }
    }
    this.guide.textContent = sequence ? '按守护大门塘的先后，依次按下木牌。' : '按符阵图上的顺序，依次点亮五个阵眼。';
    const draw = (wrong=false) => {
      for (const b of this.grid.querySelectorAll('button')) {
        const i = chosen.indexOf(Number(b.dataset.index));
        b.setAttribute('aria-pressed',String(i>=0));
        if (!sequence) {
          b.classList.toggle('etched',i>=0);
          b.textContent = i<0?'':i+1;
        }
      }
      if (!sequence) this.trace(chosen.map(i=>[i%this.size,Math.floor(i/this.size)]));
      this.feedback.textContent = wrong ? '顺序不对，机关已复位。' :
        sequence && chosen.length ? chosen.map(i=>this.config.items[i].label).join(' → ') :
        '已点亮 '+chosen.length+' / '+answer.length;
      this.feedback.classList.toggle('wrong',wrong);
    };
    for (const index of order) {
      const label = sequence ? this.config.items[index].label : '';
      const btn = make('button',label,sequence?'tablet':'node');
      btn.dataset.index = index;
      if (!sequence) {
        btn.dataset.glyph = ['水','·','火','·','一','·','风','·','土'][index];
        btn.setAttribute('aria-label','第'+(Math.floor(index/this.size)+1)+'行第'+(index%this.size+1)+'列 '+btn.dataset.glyph);
      }
      btn.onclick = () => {
        if (chosen.includes(index)) return;
        this.audio.sfxClick();
        chosen.push(index);
        if (chosen.length === answer.length || sequence) {
          if (!chosen.every((v,i)=>v===answer[i])) {
            chosen.length = 0;
            return draw(true);
          }
          if (chosen.length===answer.length) return this.solve();
        }
        draw();
      };
      this.grid.append(btn);
    }
    this.control('重置',()=>{ chosen.length=0; draw(); });
    draw();
  }

  sliding() {
    this.guide.textContent = '点按空格旁的木块移动，复原木匾背面的图样。';
    const goal = this.config.goal;
    const symbols = ['叶','川','山','水','火','风','土','一'];
    const labels = ['枫叶','流水','山形','水纹','火焰','风纹','土纹','归一'];
    const size = this.size;
    const adjacent = (a,b) => Math.abs(a%size-b%size)+Math.abs(Math.floor(a/size)-Math.floor(b/size))===1;
    const tiles = [...goal];
    const solved = () => tiles.every((tile,i)=>tile===goal[i]);
    const swap = i => {
      const blank = tiles.indexOf(null);
      [tiles[i],tiles[blank]]=[tiles[blank],tiles[i]];
    };
    // Shuffle via valid moves, so every board has a solution.
    let prev = -1;
    for (let move=0; move<24 || solved(); move++) {
      const blank = tiles.indexOf(null);
      const choices = tiles.map((_,i)=>i).filter(i=>i!==prev && adjacent(i,blank));
      swap(choices[Math.floor(Math.random()*choices.length)]);
      prev = blank;
    }
    const initial = [...tiles];
    let moves = 0;
    const draw = () => {
      const blank = tiles.indexOf(null);
      [...this.grid.children].forEach((button,i)=>{
        const index = goal.indexOf(tiles[i]);
        button.className = 'tile'+(i===blank?' empty':tiles[i]===goal[i]?' correct':'');
        button.dataset.tile = index;
        button.textContent = symbols[index] || '';
        button.setAttribute('aria-label',labels[index] || '空格');
        button.title = labels[index] || '空格';
        button.setAttribute('aria-disabled',String(!adjacent(i,blank)));
      });
      this.feedback.textContent = '已移动 '+moves+' 步';
    };
    tiles.forEach((_,i)=>{
      const btn = make('button');
      btn.onclick = () => {
        const blank = tiles.indexOf(null);
        if (!adjacent(i,blank)) {
          this.feedback.textContent = '只能移动与空格相邻的木块。';
          return;
        }
        this.audio.sfxClick();
        swap(i);
        moves++;
        draw();
        if (solved()) this.solve();
        else if (btn.matches(':focus-visible')) this.grid.children[blank].focus({preventScroll:true});
      };
      this.grid.append(btn);
    });
    this.control('重置',()=>{ tiles.splice(0,tiles.length,...initial); moves=0; draw(); });
    const reference = this.control('查看图样',()=>{
      const hint = reference.getAttribute('aria-pressed')!=='true';
      this.guide.textContent = hint ? '上排　叶 川 山\n中排　水 火 风\n下排　土 一 空' : '点按空格旁的木块移动，复原木匾背面的图样。';
      reference.setAttribute('aria-pressed',String(hint));
      reference.textContent = hint?'收起图样':'查看图样';
    });
    draw();
  }

  light() {
    this.guide.textContent = '转动铜镜，让左上方的光照亮右下方的凹槽。';
    const {mirrors,source,target,size} = this.config;
    const key = (x,y)=>y*size+x;
    const slants = new Map(mirrors.map(m=>[key(m.col,m.row),Math.random()<.5]));
    // A diagonal mirror exchanges the two components of the ray's unit vector.
    const ray = () => {
      let x=source.col, y=source.row, dx=1, dy=0;
      const points = [], visited = new Set();
      while (x>=0 && y>=0 && x<size && y<size) {
        const id = key(x,y), step = [id,dx,dy].join(',');
        if (visited.has(step)) break;
        visited.add(step);
        points.push([x,y]);
        if (x===target.col && y===target.row) return {points,hit:true};
        if (slants.has(id)) [dx,dy] = slants.get(id) ? [-dy,-dx] : [dy,dx];
        x+=dx;
        y+=dy;
      }
      points.push([x,y]);
      return {points,hit:false};
    };
    if (ray().hit) slants.set(key(1,0),true);
    const initial = new Map(slants);
    const goal = key(target.col,target.row);
    const draw = () => {
      const {points,hit} = ray();
      this.trace(points);
      for (const [id,reverse] of slants) {
        const button = this.grid.children[id];
        button.firstChild.classList.toggle('reverse',reverse);
        button.setAttribute('aria-label','第'+(Math.floor(id/size)+1)+'行第'+(id%size+1)+'列铜镜，'+(reverse?'左下至右上':'左上至右下'));
      }
      this.grid.children[goal].classList.toggle('lit',hit);
      this.feedback.textContent = hit ? '凹槽亮了。' : '光线尚未照进凹槽。';
      confirm.disabled = !hit;
    };
    for (let id=0;id<size*size;id++) {
      const cell = make(slants.has(id)?'button':'div',null,'cell');
      if (id===goal || id===key(source.col,source.row)) {
        cell.classList.add(id===goal?'goal':'source');
        cell.textContent = id===goal?'◎':'✧';
      }
      if (slants.has(id)) {
        cell.append(make('span',null,'mirror'));
        cell.onclick = () => {
          this.audio.sfxMechanism();
          slants.set(id,!slants.get(id));
          draw();
        };
      }
      this.grid.append(cell);
    }
    this.control('重置',()=>{ initial.forEach((v,k)=>slants.set(k,v)); draw(); });
    const confirm = this.control('确认',this.solve,'major');
    draw();
  }
}
