/* One set of paths for the coloured cards, finger painting and the four puzzle pieces.
 * All coordinates are in the same 800 × 600 space. Each outlined area accepts paint.
 * Highlights, faces and outlines sit on a transparent sheet above the child's strokes. */
(function () {
  'use strict';
  const ink='#393555', white='#fffdf8', gold='#ffcf47', orange='#ff9345', red='#ff5a61',
    pink='#ff8dae', blue='#5bbafb', glass='#a4e6ff', teal='#36d4be', leaf='#77d963',
    green='#26b981', violet='#ac8bff', cream='#ffe5ad', brown='#c27a50', milk='#fff4d8';
  const tau=Math.PI*2;
  const animalArt=new Map();
  const path=d=>typeof d==='string' ? new Path2D(d) : d;
  function ellipse(x,y,rx,ry=rx,angle=0) {
    const p=new Path2D();
    p.ellipse(x,y,rx,ry,angle,0,tau);
    return p;
  }
  function box(x,y,w,h,r) {
    return path('M'+(x+r)+' '+y+'h'+(w-2*r)+'q'+r+' 0 '+r+' '+r+
      'v'+(h-2*r)+'q0 '+r+' '+(-r)+' '+r+'h'+(2*r-w)+'q'+(-r)+' 0 '+(-r)+' '+(-r)+
      'v'+(2*r-h)+'q0 '+(-r)+' '+r+' '+(-r)+'Z');
  }
  function render(canvas,subject,mode,motion=null) {
    const c=canvas.getContext('2d');
    const overlay=mode==='overlay', mask=mode==='mask', light=mode==='paper';
    c.save();
    c.clearRect(0,0,canvas.width,canvas.height);
    if (overlay || light) {
      c.fillStyle='white';
      c.fillRect(0,0,canvas.width,canvas.height);
    }
    c.scale(canvas.width/800,canvas.height/600);
    c.lineCap=c.lineJoin='round';
    function at(x,y,s,fn,rotation=0) {
      c.save(); c.translate(x,y); c.rotate(rotation); c.scale(s,s); fn(); c.restore();
    }
    // The animation is opt-in. The paint, mask and gallery always use the exact original drawing.
    const sway=(frequency=1)=>motion ? Math.sin(tau*frequency*motion.time)*motion.strength : 0;
    const spin=turns=>motion ? tau*turns*motion.progress : 0;
    function pivot(x,y,angle,fn,sx=1,sy=1) {
      c.save(); c.translate(x,y); c.rotate(angle); c.scale(sx,sy); c.translate(-x,-y);
      fn(); c.restore();
    }
    function fill(d,color) {
      c.fillStyle=color;
      c.fill(path(d));
    }
    function detail(d,color) { if (!mask && !light) fill(d,color); }
    function line(d,w=10,color=ink) {
      if (mask || light) return;
      c.strokeStyle=color; c.lineWidth=w; c.stroke(path(d));
    }
    function area(d,color,w=12) {
      const p=path(d);
      if (mask) { fill(p,'white'); return; }
      if (light) { fill(p,color); fill(p,'rgba(255,255,255,.90)'); return; }
      if (overlay) {
        c.save();
        c.clip(p);
        c.setTransform(1,0,0,1,0,0);
        c.clearRect(0,0,canvas.width,canvas.height);
        c.restore();
      } else fill(p,color);
      // A soft lower rim gives the same relief on any colour a child chooses.
      c.save();
      c.clip(p);
      c.translate(-3,-w*1.25);
      line(p,w*1.3,'rgba(66,39,89,.105)');
      c.restore();
      line(p,w);
    }
    const spot=(x,y,r,color)=>detail(ellipse(x,y,r),color);
    const gleam=(d,w=11)=>line(d,w,'rgba(255,255,255,.77)');
    function eye(x,y,r=17) {
      detail(ellipse(x,y,r,r*1.22),ink);
      spot(x-r*.28,y-r*.42,r*.34,'white');
    }
    function face(x,y,s=1) {
      at(x,y,s,()=>{
        eye(-73,0); eye(73,0);
        line('M-25 16C-17 42 17 42 25 16',10);
        [-1,1].forEach(side=>detail(ellipse(side*108,29,25,15),'#ff9695'));
      });
    }
    function animal(x,y,s,dog=false) {
      at(x,y,s,()=>{
        eye(-88,-17,21); eye(88,-17,21);
        detail('M-21 7Q-29-6-12-6H12Q29-6 21 7L8 20Q0 28-8 20Z',ink);
        if (dog) area('M-6 35Q10 29 41 35V60A23 23 0 0 1-5 60Z',red,8);
        line('M0 17V25C0 49-36 57-46 31M0 25C0 49 36 57 46 31',9);
        [-1,1].forEach(side=>detail(ellipse(side*127,21,30,17),'#ff9493'));
      });
    }
    function star(x,y,s=1,color=gold) {
      at(x,y,s,()=>area('M-8-35Q0-51 8-35L17-18 37-15Q51-13 40-2L26 12 29 31Q32 47 17 39L0 30-17 39Q-32 47-29 31L-26 12-40-2Q-51-13-37-15L-17-18Z',color,9));
    }
    function cat() {
      pivot(494,480,.28*sway(2.2),()=>{
        area('M494 430C637 471 568 304 660 328C742 351 665 573 493 518Z',orange);
        line('M600 389Q633 414 677 405M567 439Q587 475 625 482',12);
      });
      area('M284 293Q221 357 239 471Q245 533 379 531Q525 540 536 462Q544 368 468 298Z',orange);
      area(ellipse(388,432,82,94),milk,10);
      area('M279 422L285 486Q246 487 245 520Q245 548 300 548Q355 548 351 510L345 448Z',cream);
      area('M484 422L479 486Q518 487 520 520Q520 548 465 548Q410 548 414 510L419 448Z',cream);
      line('M277 540v-16M300 542v-18M465 541v-16M488 540v-16',7);
      area('M184 196C177 144 177 33 215 49L310 107Q380 89 450 107L546 49C586 32 585 147 576 196C668 378 448 388 380 388C312 388 100 377 184 196Z',orange,14);
      area('M211 162L217 89 275 126Z',pink,9);
      area('M550 162L544 89 486 126Z',pink,9);
      detail('M331 112Q350 184 366 105L395 105Q410 182 428 111Q378 99 331 112',brown);
      detail(ellipse(380,295,75,54),milk);
      animal(380,262,1.08);
      line('M204 272L116 252M203 304L123 315M556 272L644 252M558 304L640 315',10);
      gleam('M224 208Q235 187 257 175');
    }
    function dog() {
      pivot(493,480,.36*sway(3),()=>area('M493 462Q564 472 597 420C650 368 701 456 623 502Q531 561 478 508Z',brown));
      area(ellipse(390,433,158,103),cream);
      area(ellipse(391,451,77,79),white,9);
      [291,491].forEach(x=>at(x,503,1,()=>{
        area(ellipse(0,0,57,51),cream);line('M-21 46v-19M10 48v-20',8);
      }));
      area(box(263,330,256,69,34),teal);
      area(ellipse(391,402,30),gold,9);gleam('M379 395l4-5',7);
      area('M199 205C199 68 303 61 390 71C508 49 592 99 592 213C622 309 556 365 390 365C230 365 168 302 199 205Z',cream,14);
      area(ellipse(484,212,80,87,.3),brown,9);
      area('M284 98C227 40 127 92 116 238C107 320 195 349 235 262Q279 181 284 98Z',brown);
      area('M501 96C571 46 642 90 670 222C688 312 595 342 555 258Q515 177 501 96Z',brown);
      gleam('M155 188Q169 126 222 113');
      detail(ellipse(390,281,85,61),white); animal(390,236,1.14,true);
    }
    function fish() {
      pivot(240,315,.33*sway(2.6),()=>{
        area('M266 293C213 227 91 169 89 232Q78 317 95 398C104 457 222 364 266 338Z',red);
        line('M128 275l56 24M129 344l51-15',10);
      },1-.16*Math.abs(sway(2.6)),1);
      area('M321 206C284 95 428 24 538 164L456 248Z',orange);
      line('M368 142l9 23M414 113l12 34',9);
      area('M366 434C386 539 510 521 533 435L468 389Z',red);
      area('M211 305C245 202 365 132 480 150C670 172 748 374 556 453C414 514 245 427 211 305Z',gold,14);
      area('M318 193Q341 177 377 166C328 229 296 328 364 446Q320 427 298 405Q233 290 318 193Z',orange,10);
      area('M441 148Q480 146 515 157C451 234 436 357 510 465Q475 475 439 470C371 385 355 254 441 148Z',orange,10);
      area('M445 311C405 252 309 268 358 352C410 435 455 366 445 311Z',red);
      line('M390 324l24 7',9);eye(548,266,25);detail(ellipse(551,329,25,16),pink);
      line('M586 335Q597 363 626 346',10);
      gleam('M511 196q49 16 66 40');
      [[694,224,31],[619,123,20],[711,76,15]].forEach(([x,y,r])=>{
        const rise=motion ? 28*sway(.75+x/800) : 0;
        area(ellipse(x,y-rise,r),glass,8);spot(x-r/3,y-rise-r/3,r/4,'white');
      });
    }
    function flower() {
      area('M383 345Q402 420 377 543Q387 565 414 548Q447 452 419 342Z',green);
      area('M390 507Q237 532 208 397Q366 367 390 507Z',leaf);
      area('M426 485Q430 345 589 370Q580 495 426 485Z',green);
      line('M284 441l101 66M431 481l86-67',8);
      for (let i=0;i<8;i++) {
        at(400,224,1,()=>{
          area('M-32-66C-135-245 135-245 32-66L0-10Z',i%2 ? '#ffb2cc' : pink,11);
          gleam('M-35-135q3-24 23-28',8);
        },i*Math.PI/4);
      }
      area(ellipse(400,224,99),gold);
      face(400,219,.64);
    }
    function robot() {
      line('M400 64v87',17);
      area(ellipse(400,61,33),red,11);
      gleam('M386 56q2-9 10-11',8);
      [271,410].forEach(x=>{
        area(box(x+15,421,79,111,25),violet);
        area(box(x,489,116,68,31),blue);
      });
      pivot(300,380,.36*sway(1.8),()=>{
        area('M300 355Q213 400 150 318L111 352Q187 484 309 412Z',violet);
        area(ellipse(132,314,50),gold);
      });
      pivot(484,375,-.48*sway(1.8),()=>{
        area('M482 394Q585 380 590 487L647 477Q650 328 484 343Z',violet);
        area(ellipse(625,491,51),gold);
      });
      area(box(257,302,286,178,46),teal);
      area(box(322,369,156,72,22),milk,10);
      spot(359,405,16,red);spot(405,405,16,gold);spot(447,405,16,green);
      area(box(154,176,495,105,34),violet);
      area(box(202,109,396,230,68),blue,14);
      area(box(241,147,318,151,53),'#ccf6ff',11);
      gleam('M266 192q4-22 33-23h45',10);
      face(400,220,1.05);
    }
    function tree() {
      area('M353 290Q377 480 297 540H507Q423 442 448 291Z',brown);
      line('M401 442L400 356M400 392l-42-34M401 377l45-40',11);
      area('M305 357C121 409 98 226 198 201C176 122 267 74 320 107C367 13 526 38 524 136C593 115 640 178 615 233C722 344 550 415 494 365Q395 438 305 357Z',green,14);
      area('M327 300C227 329 175 210 272 174C267 125 311 101 346 118C392 63 488 107 484 173C585 148 609 283 519 303Q445 321 408 286Q373 318 327 300Z',leaf,10);
      [[280,244],[406,175],[523,251]].forEach(([x,y])=>at(x,y,1,()=>{
        line('M0-21q-5-26 8-33',10);
        area('M0-25C-67-58-47 57 0 36C46 59 68-56 0-25Z',red,9);
        gleam('M-24-1q0-9 9-12',7);
      }));
      line('M388 493q6-8 4-21',9);
      area('M219 547Q202 472 265 513Q270 461 314 508Q340 475 356 547Z',leaf,10);
      area('M433 547Q449 476 495 516Q530 459 542 514Q611 484 587 547Z',green,10);
    }
    function wheel(x,y,r) {
      at(x,y,r/79,()=>{
        area(ellipse(0,0,79),'#555776',13);
        area(ellipse(0,0,43),'#eef4ff',10);
        area(ellipse(0,0,16),gold,7);
        gleam('M-54-21Q-42-49-20-54',8);
      },spin(3));
    }
    function passenger(x,y,s,kind) {
      at(x,y,s,()=>{
        const color=kind==='cat'?orange:kind==='bear'?brown:white;
        if(kind==='cat') {
          area('M-50 1L-50-46-18-26Q0-34 18-26L50-46 50 1C62 71-62 71-50 1Z',color,8);
        } else {
          [-1,1].forEach(side=>{
            if(kind==='bear') area(ellipse(34*side,-20,22),brown,8);
            else area(ellipse(20*side,-28,13,39,side*.18),white,7);
          });
          area(ellipse(0,12,52,43),color,8);
        }
        animal(0,14,.263);
      });
    }
    function car() {
      area('M85 366Q94 293 163 275L205 185C240 104 280 88 381 88Q503 88 547 186L591 267C673 273 722 318 722 395Q722 455 653 455H150Q59 455 85 366Z',red,15);
      area('M213 266L251 190Q277 132 333 132H364V267Z',glass,11);
      gleam('M267 235l35-62M301 239l19-34',12);
      area('M405 132Q480 132 508 199L542 267H405Z',glass,11);
      passenger(461,217,.82,'cat');
      // The window sill keeps the passenger neatly behind the door.
      line('M405 268h136',11);
      line('M378 294V390Q378 416 404 416H470',9);
      area(box(401,298,54,23,11),milk,8);
      area(box(80,328,52,46,16),orange,10);
      area(ellipse(673,347,34,41,-.49),gold,10);
      gleam('M661 340l7-9',8);
      area(box(66,400,89,44,21),teal,10);
      area(box(650,402,90,43,21),teal,10);
      star(316,340,.72,white);
      wheel(222,445,82); wheel(565,445,82);
      gleam('M240 171q26-50 71-55M335 115h17');
    }
    function bus() {
      area(box(143,81,73,53,18),red,10);
      area(box(554,81,73,53,18),red,10);
      area('M65 194Q65 110 148 110H587Q659 110 679 181L720 324Q733 355 733 421Q733 464 687 464H114Q65 464 65 410Z',gold,15);
      area(box(580,212,162,28,12),orange,8);
      area(box(708,183,43,79,20),teal,9);
      [102,250,398].forEach((x,i)=>{
        area(box(x,159,127,146,23),glass,10);
        passenger(x+64,248,1.02,['bear','bunny','cat'][i]);
        line('M'+(x+26)+' 305h77',10);
        gleam('M'+(x+20)+' 199v-10q0-12 11-12',8);
      });
      area('M562 305V159H603Q630 159 637 187L668 305Z',glass,11);
      gleam('M586 221l21-35M600 256l21-35',10);
      area(box(69,335,658,44,8),orange,10);
      area(box(371,332,89,100,15),cream,9);
      star(416,379,.73,red);
      line('M388 417h56',7);
      area(box(61,395,59,46,14),red,9);
      area(box(675,380,60,55,18),white,9);
      wheel(211,451,77);wheel(580,451,77);
      gleam('M151 132h167M344 132h34',9);
    }
    function sun() {
      for (let i=0;i<12;i++) at(400,300,1,()=>{
        area('M-50-147L-21-241Q0-281 21-241L50-147Z',i%2?gold:orange,11);
      },i*Math.PI/6+spin(1));
      area(ellipse(400,300,181),gold,14);
      face(400,304,1.20);
      gleam('M280 223Q309 175 369 161M402 158h5',16);
    }
    function cloud() {
      area('M213 409C77 409 82 245 183 228C179 145 242 103 313 139C367 18 564 62 557 204C676 174 751 374 608 406C571 433 521 432 493 409Q404 468 313 411Q259 441 213 409Z',glass,14);
      face(403,298,1.15);
      gleam('M352 165Q383 103 456 121M486 138l5 4',15);
      [247,400,553].forEach((x,i)=>at(x,(i===1?528:500)+24*sway(1.4+i*.12),1,()=>{
        area('M0-44C-8-44-35-4-35 9A35 35 0 0 0 35 9Q32-16 0-44Z',[blue,violet,teal][i],10);
        gleam('M-15 9l4-11',7);
      }));
    }
    function mountain() {
      area(ellipse(245,174,79),gold);
      gleam('M192 162q6-27 35-40',9);
      area('M290 479L445 122Q486 12 536 126L742 479Z',violet,14);
      area('M398 231L446 120Q486 12 536 126L602 239 528 207 484 263 445 208Z',white,11);
      area('M66 479L220 216Q255 145 306 212L517 479Z',blue,14);
      area('M166 308L219 216Q255 145 306 212L381 307 306 284 266 334 218 283Z',white,11);
      area('M94 466Q228 382 398 455Q595 397 721 457Q769 493 661 514Q428 558 132 519Q36 508 94 466Z',leaf);
      [[609,441,1],[522,488,.72],[166,482,.76]].forEach(([x,y,s])=>at(x,y,s,()=>{
        area(box(-16,-42,32,63,8),brown,8);
        area('M-58-20L-26-78H-44L0-164 44-78H26L58-20Z',green,11);
      }));
    }
    function house() {
      area(box(508,93,76,175,10),orange,12);
      area(box(494,77,105,42,12),red,10);
      area('M171 251L400 100 629 251V512Q629 536 604 536H194Q171 536 171 512Z',cream,14);
      area('M108 258L370 69Q399 45 434 69L694 257Q729 287 687 311Q669 320 645 305L401 134 156 306Q121 326 100 296Q86 276 108 258Z',red,14);
      gleam('M184 232L324 131M350 112l14-10',10);
      area(ellipse(400,235,45),glass,11);
      line('M358 235h84M400 195v82',8);
      area('M334 534V393A66 66 0 0 1 466 393V534Z',teal);
      area(ellipse(428,438,13),gold,6);
      [206,495].forEach(x=>at(x,319,1,()=>{
        area(box(0,0,99,112,14),glass,11);
        line('M48 4v104M3 52h91',8);
        area(box(-12,103,123,24,10),orange,8);
      }));
      area('M211 545H113C54 542 64 474 107 479C106 422 182 417 187 474C240 449 266 535 211 545Z',leaf,11);
      area('M671 545H569C512 542 521 473 568 479C565 423 649 425 648 480C712 449 729 539 671 545Z',green,11);
      [[140,499],[617,490]].forEach(([x,y])=>at(x,y,1,()=>{
        for(let i=0;i<5;i++) at(0,0,1,()=>detail(ellipse(0,-18,12,17),pink),i*tau/5);
        spot(0,0,11,gold);
      }));
    }
    function beacon(x,y){
      area(box(x-48,y-49,96,55,22),motion && sway(2.6)>.15?'#c3f6ff':blue,11);
      gleam('M'+(x-28)+' '+(y-23)+'l10-9',8);
      line('M'+(x-52)+' '+y+'h104',13);
    }
    function police(){
      const navy='#2762b7';
      area('M76 309Q76 267 119 267H151L242 154Q270 120 316 120H430Q477 120 507 159L591 267L692 285Q736 292 736 335V413Q736 452 695 452H106Q69 452 69 415Z',white,14);
      beacon(374,118);
      area('M202 260L275 170Q288 155 319 155H353V260Z',glass,10);
      gleam('M275 229l36-48');
      area('M389 155H430Q462 155 479 181L542 260H389Z',glass,10);
      passenger(449,219,.75,'cat');
      line('M389 260h153');
      area(box(69,302,665,74,14),navy,10);
      for(let x=112;x<292;x+=48)area(box(x,322,31,31,5),milk,6);
      area('M338 292Q394 304 449 292V353Q449 396 394 416Q338 396 338 353Z',gold,9);
      star(394,348,.77,white);
      area(box(63,291,48,68,16),red,9);
      area(box(670,305,68,53,18),gold,10);
      area(box(642,401,106,43,20),navy);
      wheel(208,447,81);wheel(580,447,81);
    }
    function ambulance(){
      area(box(66,86,396,367,41),white,14);
      area('M447 453V164H560Q613 164 636 216L681 308Q730 312 730 365V453Z',white,14);
      beacon(521,162);
      area('M481 294V200H560Q589 200 603 230L634 294Z',glass,10);
      passenger(539,254,.78,'bear');
      line('M481 294h153');
      area(box(65,332,661,66,14),gold,10);
      line('M85 366h149l19-20 23 43 23-38 15 15h340',10,red);
      area('M225 124H301V181H358V257H301V314H225V257H168V181H225Z',red,12);
      gleam('M246 166v-20h23',8);
      area(box(88,111,52,40,13),blue,9);
      area(box(662,335,72,48,13),orange,9);
      area(box(649,411,96,42,16),teal,10);
      wheel(196,453,77);wheel(561,453,77);
    }
    function roller(){
      area(box(60,251,399,192,42),orange,14);
      area('M224 306V127H401L452 306Z',gold,13);
      area('M252 270V150H377L409 270Z',glass,10);
      passenger(324,221,1,'bunny');
      line('M252 270h157');
      area(box(191,88,256,51,23),orange,12);
      area(box(305,48,62,43,16),gold,10);
      area(box(51,214,177,71,26),gold,12);
      line('M90 237v23M130 237v23M170 237v23',11);
      wheel(190,423,110);
      area(box(410,281,218,251,100),'#bacad6',13);
      area(ellipse(620,407,112,125),'#8698ac',14);
      area(ellipse(620,407,80,93),'#dbe7ee',10);
      gleam('M579 358q14-26 39-26');
      area('M295 320H415L488 376H622Q661 376 661 413Q661 453 622 453H457L386 400H311Z',gold,12);
      area(ellipse(619,414,19),orange,8);
      line('M464 385l-17 26M493 399l-16 29M526 399l-16 29',12);
    }
    function patrol(){
      const pine='#127051',dark='#54596a';
      area(box(48,204,81,192,30),dark,13);
      line('M55 253h26M55 295h26M55 337h26',9);
      area('M107 411V136Q107 102 139 102H450Q478 102 494 137L547 253H682Q713 253 713 282V420Z',white,14);
      area(box(96,84,387,43,19),white,12);
      beacon(398,86);
      area(box(139,149,162,100,14),glass,10);
      line('M220 150v97',9);gleam('M159 214l30-44',10);
      area('M341 249V150H456L502 249Z',glass,10);
      passenger(409,209,.75,'bear');
      line('M341 249h161');
      area(box(104,271,611,161,19),pine,12);
      area(box(326,271,175,154,11),white,10);
      area(box(342,286,40,15,7),dark,6);
      at(419,356,1,()=>{
        line('M-28 29L27-24M-27-24L27 29',11,pine);
        area('M-25-37L-14-23H14L25-37L9-33L0-46L-9-33Z',gold,5);
        area(ellipse(0,0,13),gold,6);
      });
      area(box(103,291,35,67,10),red,8);
      area(box(634,277,81,98,10),dark,9);
      area(ellipse(677,322,29),milk,8);
      area(box(89,403,652,42,12),dark,11);
      wheel(225,448,91);wheel(596,448,91);
    }
    function tractor(){
      area(box(539,156,39,170,15),'#686886');
      area(box(524,143,69,34,14),milk,10);
      area('M153 355V144Q153 108 189 108H350Q385 108 394 144L435 318Z',green,14);
      area('M192 297V153H355L391 297Z',glass,10);
      passenger(295,218,1.12,'bear');
      area(box(119,80,303,59,28),leaf,14);
      gleam('M153 101h94');
      area('M175 284H620Q691 284 691 355V446H175Z',leaf,14);
      area(box(616,309,82,111,24),green);
      area(box(634,320,58,42,15),milk,9);
      line('M465 320v49M502 320v49M539 320v49',15,green);
      area(box(305,414,430,45,17),teal);
      area('M57 361Q105 228 242 248Q349 256 390 381L341 397Q255 208 95 388Z',gold);
      wheel(220,410,131);wheel(605,459,82);
      for(let i=0;i<12;i++) at(220,410,1,()=>line('M-14-115L13-101',10,ink),i*tau/12+spin(3));
    }
    function excavator(){
      area(box(61,395,478,130,65),'#575977',14);
      area(box(91,421,418,78,39),milk,10);
      for(let x=143;x<500;x+=101) area(ellipse(x,460,26),orange,9);
      pivot(389,339,.14*sway(.65),()=>{
        area('M354 314L493 81Q514 49 546 73L556 122L532 161L438 360Z',gold,14);
        pivot(536,103,.13*sway(.9),()=>{
          area('M513 114L649 343L704 324L562 85Q527 47 513 114Z',orange,13);
          pivot(682,344,.4*sway(.95),()=>{
            area('M647 305L728 322Q771 472 652 488L551 447L575 417L614 425L601 391L639 398Z',gold,14);
            area(ellipse(682,344,20),orange,9);
            line('M718 377Q714 433 661 449',11,orange);
          });
        });
        area(ellipse(536,103,23),milk,9);
      });
      area('M157 344V175Q157 135 199 135H300Q331 135 346 172L385 313Z',orange,14);
      area('M192 295V170H301L345 295Z',glass,10);
      passenger(260,244,.96,'bunny');
      area(box(134,113,216,44,21),gold);
      area(box(48,283,408,119,38),gold,14);
      area(box(75,309,135,66,21),orange,9);
      line('M107 329v25M143 329v25M179 329v25',10);
      area(ellipse(389,339,39),orange,10);
      area(ellipse(389,339,16),milk,8);
      gleam('M238 309h68');
    }
    function truck(kind) {
      const fire=kind==='fire', dump=kind==='dump';
      const cab=fire?red:dump||kind==="crane"?blue:green;
      area(box(89,354,617,104,34),teal,14);
      if(kind==='crane'){
        area(box(69,322,389,97,22),orange,14);
        area(box(300,242,127,107,25),gold);
        area('M365 265L155 85L112 129L304 328Z',milk,12);
        area('M418 261L245 122L171 193L321 342Z',gold,14);
        gleam('M249 157l85 68');
        area(ellipse(355,293,38),orange);
        area(ellipse(355,293,14),milk,8);
        pivot(124,108,.25*sway(1),()=>{
          area(box(113,81,22,121,10),'#686886',8);
          area('M108 213H139V242C145 303 43 306 48 244Q52 222 76 241Q86 271 108 244Z',orange,10);
          area(ellipse(124,209,27),gold,10);
        });
        area(ellipse(124,108,38),orange,12);
        area(ellipse(124,108,15),milk,8);
        for(let x=120;x<410;x+=58) line('M'+x+' 343l-20 27',14);
      } else if (dump) {
        pivot(160,375,-.5*(motion ? Math.pow(Math.sin(Math.PI*motion.progress),2) : 0),()=>{
          area('M94 181Q69 177 80 202L159 361Q166 378 190 378H431Q454 378 461 356L502 176L524 149Q538 124 512 124H461L421 181Z',gold,14);
          area(box(60,162,388,45,20),orange);
          line('M169 243l40 92M278 243v92M400 243l-21 92',19,orange);
          gleam('M89 182h121');
        });
      } else if (fire) {
        area(box(83,189,394,206,29),red,14);
        area(box(118,228,166,135,18),milk,10);
        line('M144 268h113M144 303h113M174 337h54',9);
        area(ellipse(375,292,67),blue);
        area(ellipse(375,292,30),gold,9);
        at(94,147,1,()=>{
          for(let x=28;x<540;x+=63) area(box(x,-26,21,56,9),milk,7);
          [-44,21].forEach(y=>area(box(-12,y,552,27,13),gold,9));
        },-.11);
      } else {
        area('M184 126L90 169L51 331Q43 372 88 372H211Z',green,14);
        area(box(137,102,347,287,47),leaf,14);
        area(box(126,104,364,55,26),green);
        gleam('M160 126h101');
        at(309,272,1,()=>{
          for(let i=0;i<3;i++) at(0,0,1,()=>area('M-88 30L-42-50L-56-58L-3-80L4-24L-10-32L-55 48Z',white,7),i*tau/3);
        });
      }
      area(box(537,130,67,65,28),fire?(motion&&sway(2.6)>.15?'#c3f6ff':blue):orange,10);
      gleam('M556 160l5-8',8);
      area('M465 219Q465 175 510 175H592Q643 175 662 219L701 314Q732 330 732 368V422Q732 458 696 458H465Z',cab,14);
      area('M501 310V230Q501 210 521 210H590Q617 210 629 237L659 310Z',glass,10);
      passenger(567,264,.83,fire?'cat':dump?'bear':'bunny');
      line('M501 310h158');
      area(box(494,337,51,21,10),milk,8);
      area(box(679,345,54,49,19),gold,10);
      area(box(666,410,80,40,18),milk,10);
      wheel(183,448,73); wheel(340,448,73); wheel(589,448,79);
    }
    function boat() {
      area(box(287,68,101,142,24),red);
      area(box(273,61,129,44,19),orange);
      area(box(187,167,409,206,38),milk,14);
      area(box(159,144,465,52,25),teal);
      [218,342,466].forEach((x,i)=>{
        area(box(x,221,99,97,23),glass,10);
        passenger(x+49,276,.75,['cat','bear','bunny'][i]);
        line('M'+(x+20)+' 318h59');
      });
      area('M84 348Q66 348 74 370Q126 520 254 520H493Q633 520 735 320Q746 293 714 300Q490 348 84 348Z',blue,15);
      area('M116 443Q389 471 667 424Q588 527 493 527H254Q173 527 116 443Z',red);
      [237,386,535].forEach((x,i)=>area(ellipse(x,398-i*i*3,31),gold,10));
      gleam('M112 375l17 30');
    }
    function plane() {
      area('M299 254L208 99Q193 72 227 72H299Q324 72 344 92L497 242Z',blue,14);
      area('M109 303L57 163Q48 134 78 134H134Q157 134 173 156L254 266Z',red,14);
      star(127,203,.58,gold);
      area('M69 290Q50 258 92 258L394 222Q559 169 636 248Q745 274 745 345Q745 421 559 421H360Q148 410 69 290Z',milk,15);
      area('M501 228Q582 191 640 249L689 270Q634 313 514 304Q491 300 501 228Z',glass,11);
      gleam('M535 265l17-26M569 268l15-22');
      [218,312,406].forEach((x,i)=>area(ellipse(x,310-i*9,34,39),blue,10));
      face(618,351,.57);
      area('M343 357H512Q540 357 518 382L326 525Q306 540 283 540H206Q178 540 194 514Z',red,14);
      gleam('M263 474l84-91');
    }
    function helicopter() {
      line('M406 418l-32 81M575 421l32 78',28);
      area(box(300,484,394,40,20),teal,11);
      area(box(443,91,48,105,19),orange);
      pivot(467,92,0,()=>area(box(210,73,514,37,18),blue,11),
        motion ? 1-.82*motion.strength*Math.abs(Math.sin(tau*3*motion.time)) : 1,1);
      area(ellipse(467,92,35,30),gold,10);
      area('M355 274L161 227L130 159Q122 142 101 145L75 150Q60 154 66 178L100 313Q105 331 127 333L360 374Z',orange,14);
      area('M270 304Q270 153 446 153Q677 153 728 341Q755 453 604 453H438Q270 453 270 304Z',gold,15);
      area('M508 186Q660 204 695 334H548Q508 334 508 294Z',glass,11);
      gleam('M551 270l26-42M577 286l22-36');
      area(box(340,213,129,122,31),glass,10);
      passenger(405,280,1,'bear');
      line('M367 335h74');
      face(580,383,.62);
      star(405,392,.61,red);
      at(125,262,1,()=>{
        for(let i=0;i<3;i++) at(0,0,1,()=>area(box(-21,-97,42,99,21),red,10),i*tau/3+.55+spin(6));
        area(ellipse(0,0,30),milk,10);
      });
    }
    function locomotive() {
      // A classic steam engine, with large, individually paintable panels.
      area(box(91,365,580,80,22),red,14);
      // Cowcatcher, buffer and the forward running board.
      area('M645 394H693L749 478H632Z',red,12);
      line('M668 416l-9 49M687 430l4 35M707 452l10 13',8);
      area(box(656,358,67,35,15),milk,10);
      // Cab at the rear.
      area(box(100,166,224,233,27),green,14);
      area(box(132,207,144,122,22),glass,11);
      passenger(203,277,.92,'bear');
      line('M145 329h118',10);
      gleam('M151 242v-12q0-9 12-9',8);
      area(box(76,145,262,47,22),red,12);
      gleam('M103 162h165',9);
      area(box(134,345,120,30,11),gold,9);
      // Steam dome and flared chimney rise above the boiler.
      area('M355 248V205Q355 171 396 171Q437 171 437 205V248Z',gold,12);
      area(box(344,219,104,27,12),orange,9);
      area('M554 251L544 143H606L596 251Z',ink,12);
      area('M530 117Q530 105 542 105H609Q621 105 621 117L614 143Q612 151 602 151H549Q539 151 537 143Z',red,11);
      gleam('M553 122h44',7);
      // Cylindrical boiler and round smokebox at the front.
      area(box(281,239,355,152,61),teal,14);
      area(box(327,239,34,152,14),gold,10);
      area(box(496,239,34,152,14),gold,10);
      gleam('M377 261h99',11);
      area(box(565,237,85,157,39),'#555776',12);
      area(ellipse(634,315,41,71),'#747996',11);
      area(ellipse(640,315,20,36),gold,9);
      area(box(608,201,57,45,17),gold,10);
      gleam('M624 216h15',7);
      area(box(83,380,587,42,18),red,12);
      // Driving wheels and a smaller leading wheel.
      [183,340,497].forEach(x=>{
        wheel(x,453,73);
        pivot(x,453,spin(3),()=>line('M'+x+' 410v20M'+x+' 476v20M'+(x-43)+' 453h20M'+(x+23)+' 453h20',7));
      });
      wheel(639,454,48);
      c.save(); c.translate(-17*Math.sin(spin(3)),17*(Math.cos(spin(3))-1));
      area(box(171,458,338,25,11),gold,8);
      [183,340,497].forEach(x=>area(ellipse(x,470,10),milk,6));
      c.restore();
    }
    function trex() {
      area(box(424,360,104,161,39),orange);
      area('M463 176C351 162 334 372 68 249Q54 414 319 442C482 474 561 359 542 209Z',red);
      area(ellipse(461,332,63,89,.45),cream);
      area('M301 355C310 247 481 315 394 443Q482 453 454 524H325Q289 511 310 424',red);
      line('M386 519q0-24 13-27M421 519q0-22 10-24',8);
      area('M448 289Q493 273 510 315Q499 347 469 328L446 352Q403 345 448 289Z',red);
      area('M392 184C367 8 641 31 678 115Q740 236 659 265Q415 318 392 184Z',red);
      area('M522 201L550 240L575 209L607 243L628 207L660 231L678 195Z',white,7);
      line('M502 185Q527 228 695 192',10);
      eye(481,140,24); spot(647,152,10,ink); spot(461,189,16,pink);
      gleam('M434 114Q455 86 509 86');
      [[240,340],[283,320],[327,291]].forEach(([x,y])=>spot(x,y,15,gold));
    }
    function bronto() {
      [307,480].forEach(x=>area(box(x,361,85,145,35),blue));
      area('M53 248Q131 307 234 251Q337 184 445 257C549 316 449 72 593 75L620 168C588 277 668 466 389 456Q94 446 53 248Z',teal);
      [243,425].forEach(x=>{
        area(box(x,372,97,163,38),teal);
        line('M'+(x+45)+' 529v-21m28 17v-17',8);
      });
      area(ellipse(614,131,105,82),teal);
      eye(577,121,20); spot(682,125,8,ink); spot(561,159,14,pink);
      line('M620 155Q643 185 677 158');
      gleam('M551 94Q574 72 609 73');
      [[228,310,19],[302,283,29],[375,302,22],[428,331,13]].forEach(([x,y,r])=>area(ellipse(x,y,r),gold,7));
    }
    function ptero() {
      [-1,1].forEach(side=>{
        c.save(); c.translate(400,0); c.scale(side,1);
        if(motion){ c.translate(40,285); c.rotate(.28*sway(1.9)); c.scale(1-.24*Math.abs(sway(1.9)),1); c.translate(-40,-285); }
        area('M16 285Q152 105 352 132Q258 208 242 365Q129 321 59 435Z',violet);
        line('M67 310Q147 208 310 155M75 328L218 223L166 353',9);
        area(ellipse(54,473,28,47,-.5),orange);
        c.restore();
      });
      area(ellipse(400,355,98,133),violet);
      area(ellipse(400,384,63,80),milk);
      area('M330 212L235 64Q231 44 259 54L418 109Z',pink);
      area(ellipse(397,194,108,102),violet);
      area('M348 202Q389 176 451 201L407 325Q398 339 390 321Z',gold);
      line('M366 239Q400 227 436 239',8);
      eye(345,165,18); eye(454,165,18);
      spot(318,213,13,pink); spot(479,213,13,pink);
    }
    function croc() {
      [278,507].forEach(x=>area(box(x,347,85,113,36),green));
      for(let x=149;x<449;x+=71)
        area('M'+x+' 302l28-90q9-17 20 0l44 89Z',green,10);
      area('M52 158Q127 297 224 269Q408 218 526 270L583 396C446 465 66 460 52 158Z',leaf);
      [222,428].forEach(x=>at(x,365,1,()=>{
        area('M0 0C-50 150 56 152 119 130Q140 76 74 75L83 11',leaf);
        line('M65 136v-18m27 15v-16',8);
      }));
      area('M439 293C394 154 469 68 535 146Q611 91 610 234L689 215C791 211 760 408 613 390Q436 393 439 293Z',leaf);
      area('M516 309L542 350L567 319L598 359L625 320L654 352L683 312Z',white,8);
      line('M495 291Q547 344 723 303');
      eye(487,189,22); eye(562,187,22);
      spot(488,248,17,pink); spot(692,259,10,ink);
      [191,267,343].forEach(x=>area(ellipse(x,310,24,17),green,7));
    }
    // Feeding portraits share their geometry with print/paint/puzzle.
    // Outlined regions are paintable; small unoutlined details remain ink.
    function portrait(root) {
      at(100,30,3,()=>{
        function visit(el,style) {
          const attr=name=>el.getAttribute(name);
          const num=(name, fallback=0)=>attr(name)===null?fallback:Number(attr(name));
          const fillColor=attr('fill')||style.fill;
          const strokeColor=attr('stroke')||style.stroke;
          const strokeWidth=num('stroke-width',style.width);
          // The feeding-only ground shadow is not part of the animal.
          if(num('opacity',1)<.5)return;
          c.save();
          // Only the local portraits' translate, scale and rotate transforms.
          (attr('transform')||'').replace(/(translate|scale|rotate)\(([^)]+)\)/g,(_,kind,args)=>{
            const [a,b,d]=args.trim().split(/[ ,]+/).map(Number);
            if(kind==='translate')c.translate(a,b||0);
            else if(kind==='scale')c.scale(a,b===undefined?a:b);
            else{
              c.translate(b||0,d||0); c.rotate(a*Math.PI/180); c.translate(-(b||0),-(d||0));
            }
            return '';
          });
          if(motion && el.localName==='g' && attr('class')==='bite'){
            // Use the existing mouth origin of the full-body animals where available.
            const origin=(attr('style')||'').match(/transform-origin:([\d.]+)px\s+([\d.]+)px/);
            const x=origin ? Number(origin[1]) : 100, y=origin ? Number(origin[2]) : 146;
            c.translate(x,y); c.scale(1,1-.38*motion.strength*(.5+.5*Math.sin(tau*2.2*motion.time))); c.translate(-x,-y);
          }
          if(motion && el.localName==='g' && attr('class')==='trunk'){
            c.translate(75,113);c.rotate(.24*sway(1.6));c.translate(-75,-113);
          }
          let shape;
          switch(el.localName){
            case 'path': shape=path(attr('d')); break;
            case 'circle': shape=ellipse(num('cx'),num('cy'),num('r')); break;
            case 'ellipse': shape=ellipse(num('cx'),num('cy'),num('rx'),num('ry')); break;
            case 'rect': shape=box(num('x'),num('y'),num('width'),num('height'),num('rx')); break;
          }
          if(shape){
            if(fillColor!=='none'){
              if(strokeColor==='none')detail(shape,fillColor);
              else area(shape,fillColor,Math.min(5,strokeWidth));
            }else if(strokeColor!=='none')line(shape,strokeWidth,strokeColor);
          }
          Array.from(el.children).forEach(child=>visit(child,{fill:fillColor,stroke:strokeColor,width:strokeWidth}));
          c.restore();
        }
        visit(root,{fill:'#fff',stroke:'#413757',width:6});
      });
    }
    const subjects={trex,bronto,ptero,croc,locomotive,police,ambulance,roller,patrol,tractor,excavator,crane:()=>truck("crane"),garbage:()=>truck('garbage'),fire:()=>truck('fire'),dump:()=>truck('dump'),boat,plane,helicopter,cat,fish,flower,dog,robot,tree,car,sun,cloud,mountain,house,bus};
    if(animalArt.has(subject))portrait(animalArt.get(subject));
    else subjects[subject]();
    c.restore();
  }

  window.drawings={
    render,
    addAnimal(id,name,theme,markup){
      if(this.catalog.some(item=>item[0]===id||item[1]===name))return;
      // Only local, original illustration markup is registered here.
      const doc=new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">'+markup+'</svg>','image/svg+xml');
      animalArt.set(id,doc.documentElement);
      this.catalog.push([id,name,theme]);
    },
    catalog:[
      ['car','Coche','honey'], ['bus','Autobús','sky'], ['cat','Gato','rose'], ['dog','Perro','mint'],
      ['fish','Pez','sky'], ['flower','Flor','lilac'], ['robot','Robot','honey'], ['tree','Árbol','lime'],
      ['sun','Sol','mint'], ['cloud','Nube','rose'], ['mountain','Montaña','lime'], ['house','Casa','lilac'],
      ['garbage','Basura','mint'], ['fire','Bomberos','honey'], ['dump','Volquete','sky'],
      ['boat','Barco','rose'], ['plane','Avión','lime'], ['helicopter','Helicóptero','lilac'],
      ['tractor','Tractor','mint'], ['excavator','Excavadora','sky'], ['crane','Camión grúa','honey'],
      ['police','Policía','sky'], ['ambulance','Ambulancia','rose'],
      ['roller','Apisonadora','honey'], ['patrol','Guardia Civil','mint'],
      ['locomotive','Locomotora de vapor','honey'],
      ['trex','Tiranosaurio','lime'], ['bronto','Brontosaurio','sky'],
      ['ptero','Pterodáctilo','rose'], ['croc','Cocodrilo','honey']
    ]
  };
})();

