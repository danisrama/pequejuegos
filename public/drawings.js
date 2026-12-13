/* One set of paths for the coloured cards, finger painting and the four puzzle pieces.
 * All coordinates are in the same 800 × 600 space. Each outlined area accepts paint.
 * Highlights, faces and outlines sit on a transparent sheet above the child's strokes. */
(function () {
  'use strict';
  const ink='#393555', white='#fffdf8', gold='#ffcf47', orange='#ff9345', red='#ff5a61',
    pink='#ff8dae', blue='#5bbafb', glass='#a4e6ff', teal='#36d4be', leaf='#77d963',
    green='#26b981', violet='#ac8bff', cream='#ffe5ad', brown='#c27a50', milk='#fff4d8';
  const tau=Math.PI*2;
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
  function render(canvas,subject,mode) {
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
      area('M494 430C637 471 568 304 660 328C742 351 665 573 493 518Z',orange);
      line('M600 389Q633 414 677 405M567 439Q587 475 625 482',12);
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
      area('M493 462Q564 472 597 420C650 368 701 456 623 502Q531 561 478 508Z',brown);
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
      area('M266 293C213 227 91 169 89 232Q78 317 95 398C104 457 222 364 266 338Z',red);
      line('M128 275l56 24M129 344l51-15',10);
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
        area(ellipse(x,y,r),glass,8);spot(x-r/3,y-r/3,r/4,'white');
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
      area('M300 355Q213 400 150 318L111 352Q187 484 309 412Z',violet);
      area('M482 394Q585 380 590 487L647 477Q650 328 484 343Z',violet);
      area(ellipse(132,314,50),gold); area(ellipse(625,491,51),gold);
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
      });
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
      },i*Math.PI/6);
      area(ellipse(400,300,181),gold,14);
      face(400,304,1.20);
      gleam('M280 223Q309 175 369 161M402 158h5',16);
    }
    function cloud() {
      area('M213 409C77 409 82 245 183 228C179 145 242 103 313 139C367 18 564 62 557 204C676 174 751 374 608 406C571 433 521 432 493 409Q404 468 313 411Q259 441 213 409Z',glass,14);
      face(403,298,1.15);
      gleam('M352 165Q383 103 456 121M486 138l5 4',15);
      [247,400,553].forEach((x,i)=>at(x,i===1?528:500,1,()=>{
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
    const subjects={cat,fish,flower,dog,robot,tree,car,sun,cloud,mountain,house,bus};
    subjects[subject]();
    c.restore();
  }

  window.drawings={
    render,
    catalog:[
      ['car','Coche','honey'], ['bus','Autobús','sky'], ['cat','Gato','rose'], ['dog','Perro','mint'],
      ['fish','Pez','sky'], ['flower','Flor','lilac'], ['robot','Robot','honey'], ['tree','Árbol','lime'],
      ['sun','Sol','mint'], ['cloud','Nube','rose'], ['mountain','Montaña','lime'], ['house','Casa','lilac']
    ]
  };
})();
