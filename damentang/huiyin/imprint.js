'use strict';
// The print on the fish window is repeated in the brass fittings and on the folio.
// These small original engravings and paper textures are local to the interface.
// No scene, object sprite, album entry or hit target is used as decoration.
const imprint = (() => {
  const root = document.documentElement;
  const art = (name, w, h, paths) => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h +
      '" viewBox="0 0 ' + w + ' ' + h + '" fill="none" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
    root.style.setProperty('--' + name, 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")');
  };
  const brass = '#e4c690';
  // Dorsal and ventral fins, forked tail, the drop of paint, and six rows of scales.
  const scales = Array.from({ length: 6 }, (_, row) => {
    let cuts = '';
    for (let i = 0; i < 7; i++)
      cuts += 'M' + (37 + i * 9 + (row % 2) * 4.5) + ' ' + (10 + row * 7) + 'q8 3.5 0 7';
    return cuts;
  }).join('');
  const bodyPath = 'M5 33Q17 21 36 18Q55 9 77 18C91 23 95 29 106 29L108 34C92 34 79 52 51 48Q20 46 5 36Z';
  const carp = '<defs><clipPath id="belly"><path d="' + bodyPath + '"/></clipPath></defs>' +
    '<g stroke="' + brass + '" stroke-width="1.6" fill="#953d2d">' +
    '<path d="M37 19Q49 7 75 4Q75 10 91 22L80 22M47 47Q53 53 65 56Q58 48 63 44M75 45Q78 50 92 51Q83 47 86 39"/>' +
    '<path d="M101 30C112 28 118 4 150 10Q134 11 128 25Q123 32 116 32C132 34 134 49 153 51Q129 57 111 38Q108 34 100 34"/>' +
    '<path d="' + bodyPath + '"/><path d="M27 22Q44 34 27 42M33 20Q49 33 33 44M5 34L14 35" fill="none"/>' +
    '<path d="' + scales + '" stroke-width="1.2" clip-path="url(#belly)" fill="none"/>' +
    '<path d="M33 39Q46 34 56 41L46 44L40 44Q37 43 33 39ZM28 42Q35 45 39 54Q26 50 25 43"/>' +
    '<path d="M45 16L65 7M55 14L70 7M63 14L74 10M72 16L78 14M112 28Q127 12 141 11M116 29L133 17M111 34Q130 43 143 50M118 35Q135 45 141 46" fill="none" stroke-width="1.15"/>' +
    '<circle cx="20" cy="31" r="4.8" fill="#efddb1"/><circle cx="20" cy="31" r="2.8" fill="#542b21" stroke="none"/>' +
    '<path d="M144 53V60" stroke-width="1.2"/><circle cx="144" cy="61" r="1.6" fill="' + brass + '" stroke="none"/></g>';
  art('red-fish', 158, 64, carp);
  art('fish-ink', 158, 64, carp.replaceAll(brass,'#e6c788').replaceAll('#953d2d','#45372b'));
  const water = '<g stroke="' + brass + '"><path d="M2 18H77 Q81 18 85 14Q91 8 105 10Q114 11 116 6Q119 0 112 1Q107 2 109 5Q110 7 113 5M66 23H82Q93 23 98 17Q101 14 112 14H144M96 22H152M113 27H134M134 9H144M54 23H61M29 13H65"/><path d="M39 18l4 -4 4 4-4 4z" fill="#a1452e"/></g>';
  art('river-rule', 400, 43, '<g transform="translate(0 9)">' + water + '</g><g transform="translate(400 9) scale(-1 1)">' + water + '</g><g transform="translate(150 0) scale(.64)">' + carp + '</g>');
  art('corner', 47, 47, '<g stroke="#d5b276"><path d="M1 46V1H46M5 32V14H14V5H32M9 22V9H22M1 38l3 -3-3 -3M38 1l-3 3-3-3"/><path d="M3 6l3 -3 3 3-3 3z" fill="#dfbc83"/></g>');
  art('edge-mark', 34, 34, '<path stroke="#e7c98f" d="M1 17H9L16 10L23 17L16 24L9 17M15 6L26 17L15 28M22 17H33"/><path fill="#eacd98" d="M13 17l3 -3 3 3-3 3z"/>');
  art('v-corner', 18, 18, '<path stroke="#deb278" d="M1 17V1H17M5 13V5H13M2 9L9 2"/>');
  art('arrow-turn', 31, 14, '<path stroke="#f4d5a6" stroke-width="1.4" d="M1 7H29M22 1L29 7L22 13M10 7l3 -3 3 3-3 3z"/>');
  art('menu-band', 260, 24, '<g stroke="#c9ae7f" stroke-width="1"><path d="M0 12H108L116 4M100 12L106 18H120M152 12L144 4M160 12L154 18H140M152 12H260"/><path d="M130 2l10 10-10 10-10 -10z"/><path d="M130 8l4 4-4 4-4 -4z" fill="#b14935"/></g>');
  art('tick-down', 16, 12, '<path d="M2 3L8 9L14 3" stroke="#594735" stroke-width="1.5"/>');
  // Tile a small matte fibre pattern. One deterministic pass, no animation loop.
  let state = 7171998;
  function rand() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const sample = elem('canvas');
  sample.width = sample.height = 144;
  const brush = sample.getContext('2d');
  if (brush) {
    const pixels = brush.createImageData(144,144);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const light = rand() > .46;
      pixels.data.set(light ? [255,226,177,rand()*8] : [16,10,4,rand()*11],i);
    }
    brush.putImageData(pixels,0,0);
    brush.lineWidth = .6;
    for (let i=0;i<210;i++) {
      const x=rand()*144, y=rand()*144;
      brush.strokeStyle = i%2 ? '#f4e6b50d' : '#2a120b13';
      brush.beginPath();
      brush.moveTo(x,y);
      brush.quadraticCurveTo(x+3,y+rand()*2-1,x+rand()*11,y+rand()*4-2);
      brush.stroke();
    }
    root.style.setProperty('--fibres','url("' + sample.toDataURL() + '")');
  }

  // A restrained woodblock landscape lives in negative space outside the 16:9 plate.
  // Paint it once; redrawing a full screen backdrop on every animation frame is costly.
  function banks() {
    if (document.getElementById('banks')) return;
    const panel = elem('canvas');
    panel.id = 'banks';
    panel.ariaHidden = 'true';
    panel.width = 1600;
    panel.height = 940;
    const ink = panel.getContext('2d');
    if (!ink) return;
    const wash = ink.createLinearGradient(0,0,0,940);
    for (const [y,tone] of [[0,'#0b1617'],[.26,'#192e2f'],[.59,'#2c4341'],[.73,'#1b302f'],[1,'#091212']])
      wash.addColorStop(y,tone);
    ink.fillStyle = wash;
    ink.fillRect(0,0,1600,940);
    function ridge(heights, colour, shade, roughness, trees) {
      const points=[];
      const join=(a,b,h,k,step)=>{
        if(b-a<=1){points.push([a,h]);return;}
        const x=(a+b)>>1, y=(h+k)/2+(rand()-.5)*step;
        join(a,x,h,y,step*.64);
        join(x,b,y,k,step*.64);
      };
      for(let i=1;i<heights.length;i++)
        join((i-1)*100,i*100,heights[i-1],heights[i],roughness);
      const grad=ink.createLinearGradient(0,Math.min(...heights),0,690);
      grad.addColorStop(0,colour);
      grad.addColorStop(1,shade);
      ink.fillStyle=grad;
      ink.beginPath(); ink.moveTo(0,710);
      for(const [x,y] of points) ink.lineTo(x,y);
      ink.lineTo(1600,710); ink.fill();
      ink.strokeStyle=colour;
      for(const [x,y] of points) {
        const h=rand()*trees;
        if(rand()>.57)continue;
        ink.lineWidth=.6+rand();
        ink.beginPath();ink.moveTo(x,y+7);ink.lineTo(x+rand()*3-1.5,y-h);ink.stroke();
        if(h<4)continue;
        for(let j=0;j<4;j++) {
          ink.beginPath();
          ink.ellipse(x+rand()*4-2,y-h*(.9-.13*j),h*(.12+.05*j),h*.11,rand()-.5,0,Math.PI*2);
          ink.fill();
        }
      }
    }
    ridge([344,228,323,304,380,310,413,349,359,456,408,334,315,223,262,343,284],'#122526','#344846',55,5);
    ridge([410,365,432,490,424,470,475,509,475,453,427,497,422,403,416,357,335],'#132625','#263d3b',42,8);
    ridge([430,515,558,536,570,596,493,550,579,511,573,565,578,536,534,469,414],'#0d1e20','#122526',38,13);
    ridge([555,590,631,669,642,610,694,668,631,639,620,649,652,597,639,615,540],'#091515','#0d191a',26,20);
    const stream=ink.createLinearGradient(0,681,0,940);
    stream.addColorStop(0,'#203433');stream.addColorStop(.45,'#11201e');stream.addColorStop(1,'#091211');
    ink.fillStyle=stream;
    ink.fillRect(0,681,1600,260);
    for(let i=0;i<3100;i++){
      const x=rand()*1600,y=rand()**2*239;
      ink.fillStyle=i%5 ? '#060f1026' : '#ceb48916';
      ink.fillRect(x,681+y,(.2+rand())*(6+y/5),rand()+.2);
    }
    // A distant ferry, a light reflected in short broken strokes, and an empty
    // landing occupy the outside margins. Their silhouettes cannot obscure a clue.
    if (typeof Path2D !== 'undefined') {
      const path = (d, fill, line, weight=1) => {
        const shape = new Path2D(d);
        if (fill) { ink.fillStyle=fill; ink.fill(shape); }
        if (line) { ink.strokeStyle=line; ink.lineWidth=weight; ink.stroke(shape); }
      };
      const shadow='#040f10', edge='#977649';
      for (const [x,y,size] of [[0,670,295],[1580,680,345],[708,398,265]]) {
        const light = ink.createRadialGradient(x,y,0,x,y,size);
        light.addColorStop(0,'#7b92864a');light.addColorStop(1,'#66786800');
        ink.fillStyle=light;
        ink.fillRect(x-size,y-size,2*size,2*size);
      }
      // Timber hull and arched canopy, registered to the same waterline.
      path('M26 710Q86 722 145 709L133 724Q101 730 40 724Z',shadow,'#182321');
      path('M26 710Q86 721 145 709M33 716Q87 726 138 714',null,'#84653e');
      path('M57 714Q59 691 70 691L108 691Q118 694 119 714Z','#102020','#90764c');
      path('M57 714Q62 681 77 696Q82 701 82 714Z',shadow,'#785f40');
      path('M80 691Q90 691 92 714M94 691Q102 693 105 714M108 691Q116 695 117 714',null,'#895f39');
      path('M50 714V683L61 684M122 717L159 694M129 715L48 696',null,shadow,1.8);
      ink.beginPath();ink.ellipse(55,690,2.5,4.5,0,0,Math.PI*2);
      ink.fillStyle='#ffcd7f';ink.fill();
      const halo=ink.createRadialGradient(55,690,1,55,690,37);
      halo.addColorStop(0,'#ffd182c7');halo.addColorStop(.25,'#dfa25b53');halo.addColorStop(1,'#c4813600');
      ink.fillStyle=halo;
      ink.fillRect(14,653,82,74);
      path('M1450 704Q1516 695 1600 687V702L1452 713Z M1461 710L1464 739H1470L1471 709 M1544 704L1545 730H1552L1555 700',shadow);
      path('M1450 704L1600 687M1461 706V676M1512 700V668M1571 694V656',null,'#0c1110',4);
      path('M1454 679Q1487 701 1512 671Q1549 691 1571 659Q1592 677 1610 669',null,'#191d17',2);
      path('M1460 675l6 1M1510 668h5M1568 656h5M1451 703L1600 687',null,edge);
      for (let i=0;i<240;i++) {
        const t=rand(), x=rand();
        ink.fillStyle='#050e0e6b';
        ink.fillRect(24+rand()*103,727+t**2*22,x*20,.45+rand());
        ink.fillRect(1440+rand()*145,713+rand()*41,x*35,.9*rand());
        if(i%4)continue;
        ink.fillStyle='rgba(218,159,90,' + (.8-.7*t) + ')';
        ink.fillRect(55+(rand()-.5)*(21*t+6)-4,727+t*57,x*(9+t*9),rand()+.4);
      }
    }
    document.body.insertBefore(panel, main);
  }
  function level(control) {
    const start = +(control.min || 0);
    const end = +(control.max || 100);
    control.style.setProperty('--level', ((+control.value - start) * 100 / (end - start)) + '%');
  }
  return { banks, level };
})();
