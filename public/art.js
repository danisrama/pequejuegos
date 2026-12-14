/* Original SVG artwork. Shared by the menu, matching game and navigation. */
(function () {
  'use strict';
  const ink = '#303659';
  const svg = (box, body, cls = '') => '<svg class="' + cls + '" viewBox="' + box +
    '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + body + '</svg>';
  const group = (attrs, body) => '<g ' + attrs + '>' + body + '</g>';
  const move = (x, y, body, rot = 0, scale = 1) => group(
    'transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + scale + ')"', body);
  const path = (d, fill, attrs = '') => '<path d="' + d + '" fill="' + fill + '" ' + attrs + '/>';
  const pen = (d, color, size, attrs = '') => path(d, 'none', 'stroke="' + color +
    '" stroke-width="' + size + '" stroke-linecap="round" stroke-linejoin="round" ' + attrs);
  const oval = (x, y, rx, ry, c) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + c + '"/>';
  const dot = (x, y, r, c) => oval(x, y, r, r, c);
  const rect = (x, y, w, h, r, c) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + c + '"/>';
  const shine = (d, w = 5) => pen(d, 'white', w, 'opacity=".68"');
  const blink = (x, y, r, c = '#fff') => move(x, y, path('M0-12Q2-2 10 0Q2 2 0 12Q-2 2-10 0Q-2-2 0-12', c), 8, r / 12);
  const smile = (x, y, s, wink = false) => move(x, y,
    oval(-16, 5, 5, 3.2, '#ff9589') + oval(16, 5, 5, 3.2, '#ff9589') +
    oval(-11,-1,2.8,4,ink) + (wink ? pen('M8 1q3-6 7-2',ink,2.7) : oval(11,-1,2.8,4,ink)) +
    pen('M-3.8 3Q0 9 3.8 3',ink,2.6), 0, s);

  // The paths form a rounded, hand-lettered wordmark. Draw its outline as one sticker.
  const pigments = {
    ruby:['#ff7770','#ff495c','#dc3461'], mango:['#ffbc45','#ff9028','#ec652a'],
    lemon:['#ffe976','#ffc532','#ee9629'], leaf:['#55e4af','#1bc392','#179f86'],
    sea:['#58d3ff','#3193f4','#346cdd'], plum:['#c595ff','#9760f3','#724bd0'],
    pink:['#ff91cd','#fa5ba4','#db3989'], wood:['#ffe2a2','#ffbc62','#eb8b46']
  };
  const top = name => 'url(#pj-' + name + ')';
  const shade = name => pigments[name][2];
  const defs = Object.keys(pigments).map(name => {
    const pair = pigments[name];
    return '<linearGradient id="pj-' + name + '" x1="0" x2="0.15" y1="0" y2="1">' +
      '<stop stop-color="' + pair[0] + '"/><stop offset="1" stop-color="' + pair[1] + '"/></linearGradient>';
  }).join('');
  const e = 'M-15 0L17-2C17-26-14-26-17-4C-20 16-3 27 14 17';
  const u = 'M-16-18V4C-16 24 11 25 16 6M16-18V19';
  const bowl = 'M16 0C16-24-17-24-17 0S16 24 16 0Z';
  const s = 'M14-15C-13-31-26-5-1 0S13 30-14 16';
  const letters = [
    [42,56,-8,'ruby','M-16 26V-31H4C35-31 34 8 4 8H-16'],
    [99,62,-6,'mango',e], [153,58,-4,'plum',bowl + 'M16-17V37'],
    [207,55,-3,'leaf',u], [261,53,0,'sea',e],
    [302,53,2,'pink','M0-16V20Q0 39-16 39'],
    [343,53,1,'plum',u], [397,55,4,'ruby',e],
    [452,58,4,'mango',bowl + 'M16-17V21Q14 44-12 36'],
    [507,63,7,'leaf','M17 0C17-25-17-25-17 0S17 25 17 0Z'],
    [558,68,9,'sea',s]
  ];
  function wordmark() {
    function layer(dy, width, paint) {
      return letters.map(([x,y,a,t,d]) => move(x,y+dy,pen(d,paint(t), (d === e || d === s) && width<16 ? 12 : width),a)).join('') +
        dot(303,12+dy, (width + 1)/2, paint('lemon'));
    }
    return svg('-4 -8 608 133',
      layer(7,32,()=>'#479acf') + layer(3,32,()=>'white') + layer(0,32,()=>'white') +
      [42,153,452,507].map((x,i)=>dot(x,[45,58,58,63][i],13,'white')).join('') +
      layer(2.6,14,shade) + layer(0,14,top), 'logo');
  }

  const glyphs = {
    home:'M4 13 16 3l12 10v12c0 2-1 3-3 3h-6v-9h-6v9H7c-2 0-3-1-3-3Z',
    back:'M17 6 7 16l10 10M8 16h19',
    sound:'M4 12h5l7-6v20l-7-6H4zM21 11q5 5 0 10M25 6q9 10 0 20',
    mute:'M4 12h5l7-6v20l-7-6H4zM21 12l8 8m0-8-8 8',
    undo:'M11 5l-7 7 7 7M5 12h13c13 0 12 15 1 15h-4',
    reset:'M5 9h22M12 9V5h8v4M8 10l1 15q0 3 3 3h8q3 0 3-3l1-15M14 15v7m4-7v7',
    piece:'M4 6h8C9-2 23-2 20 6h7v8c-8-4-8 10 0 6v8h-8c4-8-10-8-6 0H4v-8c8 4 8-10 0-6Z',
    check:'M5 16l7 7L27 8',
    next:'M15 6l10 10-10 10M5 16h19'
  };
  function icon(name) {
    return svg('0 0 32 32',pen(glyphs[name],'currentColor',name === 'back' ? 4 : 3.1),'symbol ' + name);
  }

  function paintBox() {
    const body = 'M-51 26C-81-18-36-63 13-54C52-47 79-2 51 9C37 15 18-3 13 12C9 24 35 33 16 46C-2 59-36 49-51 26Z';
    const spots = [[-34,18,'plum'],[-37,-12,'sea'],[-17,-32,'leaf'],[11,-34,'lemon'],[34,-18,'ruby']];
    const paint = spots.map(([x,y,t])=>dot(x,y+2,12,'#dc8947')+dot(x,y,11,top(t))+oval(x-3,y-4,4,2.6,'#ffffff95')).join('');
    const brush = rect(-9,-16,18,88,9,shade('sea'))+rect(-9,-21,18,89,9,top('sea'))+
      shine('M-4 9v43',3) + rect(-12,-27,24,30,5,'#b3c6e2')+rect(-12,-25,19,25,4,'#eaf6ff')+
      pen('M-9-6h18','#9fb3d5',3) +
      path('M-11-25C-32-53-1-56-9-79C17-64 25-41 11-25Z','#983f48')+
      path('M-11-30C-31-54 1-55-9-79C12-68 20-46 6-36L0-39Z',top('ruby'))+
      shine('M-9-46q0-5 5-11',4);
    return move(110,88,path(body,'#db873e')+move(0,-6,path(body,top('wood')))+
      move(0,-10,path(body,'#ffe9b4')) + paint+smile(-7,8,.95),-14) +
      move(186,79,brush,29) + blink(51,34,13)+blink(219,102,12)+dot(191,21,5,'#ff7381');
  }
  function friends() {
    const star = 'M-9-37Q0-54 9-37L18-20 38-17Q55-14 43 0L28 14 31 33Q34 51 17 43L0 34-18 43Q-34 51-31 33L-28 14-43 0Q-56-14-37-17L-18-20Z';
    return move(90,91,rect(-43,-37,86,84,17,shade('sea'))+rect(-43,-44,86,84,17,top('sea'))+
      shine('M-31-17v-6q0-10 10-10h12')+smile(-2,0,1.25),-13) +
      move(168,65,dot(0,5,45,shade('ruby'))+dot(0,0,45,top('ruby'))+
        shine('M-30-14q6-14 21-18',6)+smile(2,0,1.26,true),12)+
      move(141,105,move(0,5,path(star,shade('lemon')))+path(star,top('lemon'))+
        shine('M-8-18l7-13',4)+smile(0,3,1.05),9,.99)+blink(36,40,13)+blink(220,106,14);
  }
  function candy(d,t,width,details) {
    return pen(d,shade(t),width+2,'transform="translate(0 7)"')+pen(d,top(t),width)+details;
  }
  function vowels() {
    const A = candy('M-42 44L-8-41Q0-61 8-41L42 44M-30 20H30','ruby',27,
      shine('M-27-9l13-31',6)+shine('M-32 4l-1 3',5));
    const E = candy('M26-37H-24V37H29M-22-1H18','plum',25,shine('M-28-25v-12h22',5));
    return move(86,75,A,-9) + move(176,88,E,10) +
      blink(202,22,12)+blink(36,66,9)+dot(149,26,6,'#ffbd42')+
      pen('M125 39l7-10','#fff',6)+pen('M220 107l10 6','#ff7a91',6);
  }
  function block(x,y,turn,t,d) {
    return move(x,y,rect(-38,-31,76,76,13,shade(t))+rect(-38,-39,76,76,13,top(t))+
      rect(-30,-31,60,60,9,'#fff9e9')+pen(d,shade(t),10)+pen(d,pigments[t][1],9),turn);
  }
  function alphabet() {
    return block(88,103,-10,'leaf','M-13 14L-13-15H1C16-15 17-1 3-1H-10M1-1C19-1 19 14 4 14H-13')+
      block(170,103,10,'mango','M11-11C-18-32-24 26 9 12L12 10')+
      block(132,49,6,'ruby','M-15 14L-2-14Q0-18 2-14L15 14M-9 5H9')+
      blink(51,45,14)+blink(202,45,10)+dot(70,29,4,'#ffc72d');
  }
  function numbers() {
    return move(59,89,candy('M-17-18L5-34V35','sea',24,shine('M-15-23l15-11',5)),-15) +
      move(194,91,candy('M-26-29C12-58 43-7-8-2C42-1 29 56-23 32','leaf',22,
        shine('M-20-35q9-7 21-5',5)),12) +
      move(124,78,candy('M-31-27C-24-64 53-55 23-10L-30 43H33','mango',25,
        shine('M-31-36q6-14 28-15',6)+shine('M12-48l2 1',5)),-3)+
      blink(45,28,12)+blink(209,29,10)+dot(179,22,5,'#ff7983');
  }
  function jigsaw() {
    function piece(x,y,deg,t,d,glint) {
      return move(x,y,move(0,6,path(d,shade(t)))+path(d,top(t))+shine(glint,4),deg);
    }
    return move(123,85,
      piece(0,0,0,'pink','M0 0H-24C-14-22-48-22-38 0H-63V49Q-63 62-50 62H0V39C-21 49-21 14 0 24Z','M-53 12v15')+
      piece(0,0,0,'sea','M0 0V25C-20 15-20 48 0 38V62H50Q63 62 63 49V0H39C49 21 14 21 24 0Z','M9 10h5')+
      piece(0,0,0,'lemon','M0 0V-24C22-14 22-48 0-38V-62H-50Q-63-62-63-49V0H-38C-48-21-14-21-24 0Z','M-53-38v-7q0-7 7-7h11')+
      piece(33,-7,26,'leaf','M0 0H24C14 21 48 21 38 0H63V-49Q63-62 50-62H0V-38C21-48 21-14 0-24Z','M10-52h24'),-9,.93)
      +blink(219,93,13)+blink(46,45,12);
  }
  function tile(game) {
    const illustrations = {draw:paintBox,forms:friends,vowels,alphabet,numbers,puzzle:jigsaw};
    return svg('0 0 256 165',oval(129,146,78,9,'#3f356820') + illustrations[game](),'toy');
  }

  function sunshine() {
    let rays = '';
    for (let i=0; i<12; i++) rays += move(0,0,pen('M0-57v-12','#ffce46',9),i*30);
    return rays+dot(0,2,47,'#ffa933')+dot(0,0,47,top('lemon'))+
      shine('M-29-19q7-11 20-14',6)+smile(0,5,1.56);
  }
  function cloud(x,y,s,flip) {
    const d='M-86 22Q-116 20-111-6Q-106-30-80-27C-77-67-18-79 0-40C18-48 38-41 42-19C68-30 78-15 80 0C114 0 111 22 93 22Z';
    return move(x,y,group('transform="scale('+(flip?-1:1)+' 1)"',
      move(0,7,path(d,'#d7f6ff'))+path(d,'white')),0,s);
  }
  function meadow() {
    const hills = path('M0 25Q200 20 440 150T980 135T1440 18V278H0Z','#a6e576')+
      path('M0 55Q134 42 423 169T971 163T1440 54V278H0Z','#84d879')+
      path('M0 159Q245 47 589 174T1120 183T1440 147V278H0Z','#c7ef76')+
      path('M0 182Q245 70 589 197T1120 206T1440 170V278H0Z','#a5e26d');
    function blossom(x,y,s,c) {
      let petals='';
      for (let i=0;i<5;i++) petals += move(0,0,oval(0,-11,8,11,c),i*72);
      return move(x,y,pen('M0 8q-5 15 0 33','#3bad6b',6)+
        path('M-1 35q-17-1-20-17 19-1 20 17M0 29q3-15 19-14Q18 28 0 29','#39b470')+
        petals+dot(0,0,8,'#ffb938'),-8,s);
    }
    function bush(x,y,s,c) {
      return move(x,y,path('M-103 40Q-109-7-70-5Q-55-41-22-21C-11-80 65-64 61-16C101-30 123 15 113 40Z',c)+
        oval(15,-38,10,5,'#ffffff3b')+dot(33,-33,4,'#ffffff3b'),0,s);
    }
    const grass = 'M-10-4l10 8 8-14';
    return hills + bush(17,156,1.8,'#45c893')+bush(1423,163,1.9,'#52ca8c')+
      bush(145,207,1.12,'#72d872')+bush(1277,219,1.5,'#78d96f')+
      path('M0 219Q190 157 470 200T1020 219T1440 175V289H0Z','#87d964')+
      bush(13,248,1.55,'#24b697')+bush(1423,241,1.46,'#29bd95')+
      [[240,175],[368,218],[88,242],[476,255],[690,244],[1000,250],[1156,201],[1324,243]].map(
        ([x,y])=>move(x,y,pen(grass,'#5bc669',6),-10)).join('')+
      blossom(97,183,1,'white')+blossom(158,220,.76,'#ff94a0')+blossom(290,199,.5,'white')+
      blossom(1217,224,.78,'#ffd957')+blossom(1314,177,1.1,'white')+blossom(1368,214,.69,'#ff97bd')+
      group('class="portrait-bushes"', bush(216,219,1.9,'#52ca8c')+bush(1262,225,2.1,'#52ca8c')+
        bush(263,271,1.55,'#24b697')+bush(1179,269,1.46,'#29bd95')+
        blossom(351,215,1.13,'white')+blossom(419,237,.75,'#ff94a0')+
        blossom(1115,213,1.33,'white')+blossom(1047,243,.74,'#ffcf47'));
  }
  function landscape() {
    const flight = pen('M1 118C43 106 86 122 93 87C102 48 41 61 66 93S149 107 191 46','white',3,
      'stroke-dasharray="6 10" opacity=".85"') +
      move(186,47,path('M-21-19L54-15 7 28 4 8-9 10Z','#66a9ea')+
        path('M-21-19L54-15-6 2Z','#fff')+path('M4 8L54-15 7 28Z','#e7f8ff')+
        path('M-6 2L54-15 4 8-9 10Z','#afdfff'),-23);
    return '<svg class="defs" width="0" height="0"><defs>'+defs+'</defs></svg>' +
      svg('0 0 250 470',cloud(15,102,1.6)+cloud(185,173,.41,true)+cloud(70,390,.92,true)+
        blink(163,284,12)+blink(183,257,6)+dot(85,200,5,'white'),'sky-left')+
      svg('0 0 250 470',cloud(218,160,1.63,true)+cloud(63,291,.47)+cloud(228,410,1.12)+
        blink(94,57,14)+blink(71,75,7)+dot(171,247,4,'white'),'sky-right')+
      svg('-77 -77 154 154',sunshine(),'sun')+
      svg('0 -4 260 140', flight, 'plane')+
      svg('0 0 1440 274',meadow(),'meadow').replace('<svg ','<svg preserveAspectRatio="none" ');
  }

  const forms = [
    ['Cuadrado','M20 9H80Q91 9 91 20V80Q91 91 80 91H20Q9 91 9 80V20Q9 9 20 9Z','M18 29V21Q18 17 26 17H41'],
    ['Círculo','M93 50a43 43 0 1 1-86 0 43 43 0 1 1 86 0','M20 35Q27 21 41 18'],
    ['Estrella','M45 9Q50-1 55 9L67 32 91 36Q101 38 94 46L76 64 80 88Q82 98 72 93L50 81 28 93Q18 98 20 88L24 64 6 46Q-1 38 9 36L33 32Z','M42 34L50 18'],
    ['Corazón','M45 90C27 73 4 57 4 33C4 8 34 1 50 23C66 1 96 8 96 33C96 57 73 73 55 90Q50 95 45 90','M14 35Q14 21 28 20'],
    ['Triángulo','M44 12Q50 2 56 12L96 82Q101 92 90 92H10Q-1 92 4 82Z','M31 53L49 23'],
    ['Rombo','M45 7Q50 2 55 7L94 45Q99 50 94 55L55 93Q50 98 45 93L6 55Q1 50 6 45Z','M24 41L47 18']
  ];
  function form(i,c) {
    const [,d,glint]=forms[i];
    return svg('0 0 100 104',move(0,4,path(d,c)+path(d,'#3b1a522e'))+path(d,c)+shine(glint,5));
  }
  // The face stays legible at tab size and the rays fit the maskable safe area.
  function appIcon() {
    const sky='<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#329cfa"/><stop offset="1" stop-color="#92edff"/></linearGradient>';
    let rays='';
    for(let i=0;i<12;i++) rays+=move(0,0,pen('M0-57v-15','#ffbd27',15),i*30);
    const sun=rays+dot(0,3,56,'#ffa22b')+dot(0,0,56,top('lemon'))+
      shine('M-39-21Q-32-37-15-41',7)+smile(0,5,2.1);
    return svg('-100 -100 200 200','<defs>'+defs+sky+'</defs>'+
      rect(-100,-100,200,200,0,'url(#sky)')+cloud(-75,97,.75)+cloud(92,100,.87,true)+
      move(0,0,sun,-10)+blink(-67,-62,13)+blink(68,-56,9));
  }
  window.art = {landscape, icon, wordmark, tile, forms, form, appIcon,
    prize:()=>svg('-81 -81 162 162',sunshine())};
})();
