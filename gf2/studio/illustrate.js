'use strict';

// Night Relay, an original set of courier portraits. All geometry is in a 640 x 800 frame.
const { createCanvas, loadImage } = require('canvas');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const pilots = require('../pilots.json');
const ink = '#19192f', white = '#fffaf0', metal = '#39425b';
const p = (d, color, stroke = 'none', width = 2, alpha = 1) =>
  `<path d="${d}" fill="${color}" stroke="${stroke}" stroke-width="${width}" opacity="${alpha}"/>`;
const line = (d, color = ink, width = 2, alpha = 1) => p(d, 'none', color, width, alpha);
const oval = (x,y,w,h,c,a = 1) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" opacity="${a}"/>`;
const g = (transform, shapes) => `<g transform="${transform}">${shapes}</g>`;
const grad = (id, ...colors) => `<linearGradient id="${id}" x2="0%" y2="100%">${colors.map((c,i) =>
  `<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('');
const flip = shape => g('translate(640 0) scale(-1 1)', shape);
const both = shape => shape + flip(shape);
const random = seed => () => (seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296;
const star = (x,y,r,c) => g(`translate(${x} ${y}) scale(${r})`,p('M0 -1 Q.08 -.12 .74 0 Q.08 .12 0 1 Q-.08 .12 -.74 0 Q-.08 -.12 0 -1',c));

// Main hair shade, low light, shine, jacket trim and iris.
const palettes = [
  '4855bc 202251 9eadff ff704d 5ce8ed', 'f0c593 b86454 fff1c2 18e1c4 378e99',
  'e35043 742139 ff9b6a ffc745 7fe8ce', '3c254f 20172f 9964a1 ff5975 ff8554',
  '39b9b1 1e486b b9ffdb eafb48 65e7f8', 'f7ece7 8886a7 ffffff ff584e f5ad48',
  '5a4079 272345 cd91d2 56f4fc d2fa55', 'ffa1ac 9a416f ffd7de ff3e65 9f79e6',
  '975843 522b43 f6a366 90ee8e bceb61', '80a4d9 3e4985 ccf2ff fcc930 429bd9',
  '252c44 121126 647899 f27743 d1f4f5', 'ad9deb 574e93 f4ebff f75d9a 7663e1',
  '44685c 1f314a 8adb9e ffbd45 ff8a5c', 'f88548 933948 ffd893 5dd4fa 69c6ab',
  'c4cdde 646387 fefaf9 3be1cc f87790', 'efc657 b8653d fff3a7 ff4997 7c68cc',
  '22243b 100f27 485183 cc77ff fe668c', '424d6e 202139 839dca 55fdb3 47e9ff',
  'b54479 501d4d ff91b3 ffb878 f7bf4f', '604344 341e31 c7866d 62cbef 81c6d5',
  '527cb1 262c5b 70def2 f9596a ffd768'
];
const skin = ['ffe1ce f79b8a b0505b','f5c094 e6816d 9c4148','b96951 873748 51223a',
  'ffe9dd f9af9e c16368','e29571 b95658 763344','fcd2b1 e68d73 964452'];
const skies = ['284189 6addec fbf8cc 264c76','822861 ff9463 ffff82 652c55',
  '3a2c83 d488c9 ffcdb1 513979','102a57 087faf 97f8ca 173d68','c44541 ffbc4e fcf1ac 93354d',
  '2670c6 99e3fc ffffff 47528f','181633 383485 ea5884 282757','234968 66b7bf f9dfc1 2a5465'];
const split = s => s.split(' ').map(x=>'#'+x);
function horizon(index, rng, sun, horizon) {
  const side = index%2 ? 160 : 500;
  let svg = p('M0 0H640V800H0Z','url(#sky)');
  svg += repeat(80,()=>oval(rng()*640,rng()*390,rng()*1.6+.2,1.3,white,.53));
  svg += oval(side,255,164,164,sun,.17)+oval(side,255,147,147,sun,.32)+oval(side,255,136,136,sun,.92);
  svg += g('rotate(-11 310 200)', repeat(38,()=> {
    const x = rng()*850-170, y = rng()*370+50;
    return p(`M${x} ${y}l${80+rng()*130} -1 -24 2 -8 2 -164 2z`,white,'none',0,rng()*.58);
  }));
  for (let j=0;j<3;j++) {
    const h=345+j*80;
    svg += p(`M-10 650 V${h}`+repeat(30,i=>` L${i*24} ${h+Math.round(rng()*44)}`)+'V800H-10Z',horizon,'none',0,.2+j*.18);
    svg += repeat(23,()=>{
      const x=Math.floor(rng()*670)-30,y=h+50-Math.floor(rng()*104),w=10+rng()*38;
      return g(`translate(${x} ${y})`,p(`M0 170V0h${w}V170`,horizon,'none',0,.45+j*.18)+line('M6 0v-25 M9 -3v-8',horizon,1.3)+
        repeat(4,i=>p(`M3 ${i*11+5}h${w/3}v2H3`,sun,'none',0,rng()*.7)));
    });
  }
  svg += line('M-30 210Q235 432 703 203 M-30 200Q305 480 703 195 M-30 190Q304 455 708 191',ink,2,.5);
  svg += g(`translate(${side<320?43:597} ${200+rng()*80})`,p('M-2 0H2L7 480H-7Z M-32 20h64v4h-64z M-32 35h64v3h-64z',horizon)+
    line('M-26 8v10m18 -10v10m16 -10v10m18 -10v10 M-25 36L0 63 25 36',horizon,3));
  return svg;
}

function eye({iris,style,gaze,shadow,highlight}, far) {
  const tilt=[-6,2,5,-2,3,-3][style];
  const height=[1.03,.88,.79,1.16,1.02,.94][style];
  const blink = !far && style===4;
  const lx=far? -gaze : gaze;
  const brow=far? -2:0;
  const shape='M-53 -12Q-10 -41 38 -5Q31 20 6 25Q-35 27 -53 -12Z';
  const id=far?'far':'near';
  let svg = g(`rotate(${brow+tilt/2})`,p(`M-49 -47 Q-27 ${-67+tilt} 37 ${-46-tilt} Q36 ${-39-tilt} 22 ${-43-tilt} Q-25 ${-60+tilt} -49 -47`,ink));
  svg += line('M-42 -29Q-18 -42 8 -31',shadow,2,.75);
  if (blink) svg+=p('M-54 1Q-43 4 -39 1Q-9 -13 35 9Q-9 0 -29 10Q-44 12 -54 1 M-38 4l-14 -9 8 12z',ink);
  else {
    svg+=`<clipPath id="${id}"><path d="${shape}"/></clipPath>`;
    svg+=`<g clip-path="url(#${id})">`+p(shape,'#fff8f4')+p('M-61 -34H48V-1Q-20 -20 -40 10Z','#c1aed1');
    svg+=g(`translate(${lx} 1)`,oval(0,0,26,32,ink)+oval(0,0,23,29,'url(#iris)')+
      p('M-22 2Q0 24 22 1Q17 26 0 25Q-15 24 -22 2',highlight,'none',0,.55)+
      line('M-17 9l5 -4 M-12 17l3 -6 M0 22v-6 M13 15l-3 -3 M17 8l-3 -2',white,2,.47)+oval(0,-3,10,17,ink)+
      oval(0,-7,6,9,'#0d1024')+oval(-11,-9,7.2,5.8,'#fff')+oval(-18,-3,2.1,2.1,white)+
      oval(13,8,4,3,white,.87)+oval(-5,18,3.8,2,iris)+star(7,-12,5.4,white));
    svg+='</g>';
    svg+=p('M-65 -25Q-55 -16 -42 -21Q-14 -36 19 -17L40 -4Q-12 -29 -42 -6L-39 12Q-49 8 -53 -7L-63 -9L-54 -12Z',ink);
    svg+=p('M-41 -19l-13 -12 8 17 M-30 -22l-6 -10 1 10',ink)+line('M-33 17Q-20 27 -4 26 M-30 19l-6 2 M-24 23l-3 3',ink,2.2);
    svg+=line('M-38 -17Q-25 -23 -12 -23',iris,1.5,.64);
  }
  return g(`translate(${far?413:259} ${far?308:315}) scale(${far?-.76:1} ${height}) rotate(${tilt})`,svg);
}
function face(o) {
  const {tone,blush,shadow,style,accent,index}=o;
  const jaw='M154 256Q145 149 283 115Q462 106 467 244L455 332Q461 374 433 411Q394 462 355 486Q341 493 320 482Q261 458 224 423L197 384L167 372Z';
  const lips=[
    'M308 420Q339 426 373 407 Q349 431 320 424Z',
    'M310 415Q335 423 364 414Q353 433 331 427Z',
    'M318 421L340 416 358 418 342 419Z',
    'M309 411Q344 419 371 404Q351 440 330 429Z',
    'M308 412Q331 420 367 409Q351 447 328 432Z',
    'M318 411Q343 421 360 407Q345 423 318 411Z'
  ][style];
  let svg=p(jaw,'url(#skin)',ink,4);
  svg+=p('M172 299L204 284L211 332Q218 407 317 478Q254 452 225 420L199 378Z',blush)+
    p('M197 279Q246 254 266 224L259 268Q318 237 335 216L310 279Q388 212 406 237Q433 275 455 286L468 221L338 134 187 158Z',blush,'none',0,.64);
  svg+=p('M214 326Q170 271 148 310Q137 336 165 368Q185 398 206 390L220 375',tone,ink,3.2);
  svg+=p('M194 342Q166 300 159 326L166 345Q179 331 187 357L180 365L200 374Z',blush)+line('M162 337Q150 301 179 323 M177 343Q186 339 190 360',shadow,2);
  svg+=oval(186,378,8,8,ink)+oval(186,376,5,5,accent);
  svg+=line('M185 381L182 416',ink,2.5)+p('M182 393l8 16 -9 26 -6 -26z',accent,ink,2)+star(181,409,7,white);
  svg+=oval(261,363,62,32,'url(#blush)')+oval(420,353,44,26,'url(#blush)');
  svg+=repeat(5,i=>line(`M${231+i*9} 368l6 -10 M${397+i*7} 359l6 -8`,shadow,1.5,.58));
  svg+=eye(o,false)+eye(o,true);
  svg+=p('M350 336L368 373 350 381 357 371Z',blush)+line('M353 380l5 -3 M366 373l-2 -3',shadow,1.8)+oval(354,366,3,2.5,white,.72);
  if(index%4===0) svg+=oval(294,360,2.9,2.8,ink);
  if(index%5===1) svg+=repeat(15,i=>oval(254+i*11,354+Math.sin(i*7)*6,1.7+i%2,1.7,shadow,.59));
  svg+=p(lips,style===3||style===4?shadow:blush,ink,1.9);
  if(style===3||style===4)svg+=p('M319 415Q346 419 362 412L355 419Q343 423 326 420Z',white);
  svg+=line('M334 437l10 -1',white,2.8,.73)+line('M332 442h15',shadow,2.2,.38);
  svg+=line('M454 342Q453 397 405 436',white,3,.75);
  return svg;
}

function backHair(o) {
  const {cut,light,dark,accent,hair}=o;
  let svg='';
  if(cut===0||cut===4||cut===6) {
    const tail=p('M200 149C-65 -65 28 348 -116 386 Q-9 382 64 250Q24 397 -48 408Q64 411 76 335C94 449 -24 509 -124 478C45 669 137 443 134 335Q161 423 112 460C200 405 119 190 217 174Z','url(#hair)',ink,4)+
      p('M156 155C19 52 86 303 -54 353Q-1 335 49 229Q42 281 34 293Q112 99 142 197Z',light,'none',0,.63)+
      line('M174 172C79 -2 106 273 -53 326M181 163C16 149 188 463 -32 522 M155 114C26 7 79 188 -8 219',dark,2.5)+
      p('M104 153l36 -30 47 11 -12 26 -32 -11 -31 28Z',accent,ink,3);
    svg+=g(`translate(${cut===4?5:-16} ${cut===6?63:-29})`,tail);
    if(cut===6)svg+=flip(tail);
  }
  if(cut===2||cut===8) {
    const bun=oval(166,106,78,69,ink)+oval(166,106,74,65,'url(#hair)')+
      p('M104 128Q91 39 188 51Q134 50 129 114Q152 60 218 77Q157 72 158 147Z',light,'none',0,.57)+
      line('M98 123Q133 12 222 88M106 141Q154 158 190 67M105 84Q92 171 225 153',dark,3)+
      p('M128 152L180 124 208 125 201 144 147 170Z',accent,ink,3);
    svg+=cut===2?both(bun):g('translate(59 -11)',bun);
  }
  const long=[1,3,5,7].includes(cut);
  const path=long?'M157 169Q297 -7 441 150Q501 198 499 332C506 512 600 556 714 451Q680 523 569 553Q651 551 682 538Q631 699 455 637L409 697H145Q16 672 -83 556Q8 592 71 541Q-51 535 -80 434Q75 494 92 309Q102 204 157 169Z':
    'M142 156Q322 -31 461 172Q484 221 487 308Q490 397 545 402L485 404L512 439Q455 437 454 423L458 468L422 448L395 481L197 475L118 452L91 432L112 413L54 408Q96 388 91 289Q88 211 142 156Z';
  svg+=p(path,'url(#hair)',ink,4);
  svg+=p('M152 382Q281 257 453 365L448 453Q434 479 392 503L268 511 193 479Z',dark);
  if(long)svg+=both(p('M131 262Q156 520 -34 516Q47 535 88 500Q65 543 0 572Q120 546 151 484Q119 555 62 605Q165 590 208 442L187 262Z',dark,'none',0,.75)+
    line('M109 307Q102 523 -39 504 M186 384Q112 605 -10 587 M124 432Q97 487 39 493',light,3,.72));
  if(cut===3||cut===7)svg+=both(p('M142 285Q185 422 48 507T-27 671Q-20 611 92 599Q194 586 191 369Z',hair,ink,3)+line('M164 374Q172 544 37 575Q-20 590 -21 641',light,4));
  return svg;
}

function bangs(o) {
  const {dark,light,hair,fringe,cut,accent,index}=o;
  const fill='url(#fringe)';
  let svg=p('M119 345C55 212 136 87 226 75C314 29 436 74 470 168Q519 249 476 355Q455 324 448 255L416 218L312 191L231 252L189 306Q143 258 119 345Z',fill,ink,3.6);
  svg+=p('M214 88Q305 37 386 96Q322 63 251 105Q232 86 187 115Z',light,'none',0,.78);
  const cuts=[
    'M356 114Q323 214 169 273L202 278Q270 271 327 202Q311 252 268 261Q363 251 378 184Q400 243 461 276L441 236Q481 276 478 318Q514 136 358 94',
    'M176 143Q145 218 180 279L223 259L228 205L242 252L291 245L304 185L312 248L381 240L388 192L401 241L455 247L440 203L478 271Q463 100 335 97',
    'M161 158Q135 227 183 274L244 247Q276 236 297 181Q298 232 265 264Q330 248 345 214Q319 311 373 337Q346 306 382 222L400 263L401 228Q440 258 452 261L437 198Q477 220 480 310Q507 97 295 85',
    'M360 126Q304 196 178 248Q200 255 233 248L193 276Q273 265 302 227Q267 300 193 309Q342 299 366 201Q412 237 440 315L433 254Q475 296 490 323Q477 123 363 107',
    'M227 101Q195 156 194 234L212 301Q225 253 252 204L248 257L283 228Q285 267 335 283L308 216Q345 260 380 258L359 220Q399 253 424 252L420 208L465 274Q480 142 358 91',
    'M156 190Q151 264 195 281Q178 260 192 236Q225 280 293 259Q258 244 258 208Q274 256 337 254L324 211Q350 237 406 254L386 210L457 276Q437 251 441 218L478 292Q492 112 350 87'
  ];
  svg+=p(cuts[fringe],fill,ink,3.1);
  svg+=p('M189 158Q208 80 291 80Q401 66 441 164Q321 203 189 158Z','url(#crown)');
  const mirror=fringe===0||fringe===3;
  const stroke=mirror?'M368 108Q325 167 275 182 M351 115Q336 138 276 166 M324 100Q288 109 222 163 M387 117Q426 147 435 203 M390 142Q398 182 412 198 M237 101Q204 131 199 163':
    'M275 85Q213 130 219 198 M271 116Q255 144 254 188 M316 108Q296 162 308 200 M392 133Q416 163 423 206 M417 135Q458 169 461 224 M330 192Q332 214 344 230';
  svg+=line(stroke,dark,2,.53);
  svg+=p('M136 209Q160 122 246 112L226 127L251 121L229 153L225 136L187 154L197 138L156 185L162 164Z M277 113L294 106L289 117L319 105L304 132L298 118L264 137Z M392 118L411 133L407 123Q466 154 472 202L443 159L450 181L428 154L411 146Z',light,'none',0,.77);
  svg+=line('M140 176Q165 136 209 126M252 124l34 -15 M373 107l23 10',white,2.6,.64);
  const lock=cut%3===0?'M202 152Q118 236 222 338Q199 295 207 266L225 292Q178 224 226 161':
    cut%3===1?'M222 134Q120 229 196 377Q208 420 152 471Q257 435 227 345L217 298L249 328Q202 272 224 225L231 267L244 205':
    'M209 162Q143 246 209 394L200 321Q215 377 265 392Q177 279 235 163';
  svg+=p(lock,fill,ink,3.3)+line('M180 248Q171 206 219 155M189 277L194 298',light,3.2,.73);
  if(cut===5||cut===7||cut===1)svg+=p('M150 202Q110 305 131 435Q146 505 94 549Q193 529 175 406Q199 456 181 489Q202 478 197 415Q189 357 159 303',fill,ink,3.1)+line('M143 282Q126 433 148 452Q154 477 141 491',light,4);
  if(cut%2===1)svg+=p('M452 187Q486 276 446 374L472 340Q457 406 423 434Q527 386 486 219',fill,ink,3.2);
  svg+=line('M193 97Q102 121 109 241M234 69Q292 32 340 64M128 260Q126 327 172 357 M475 207Q518 330 468 381',dark,2.1);
  if(index%4!==1)svg+=p(index%2?'M341 72Q310 -7 222 26Q305 9 323 76':'M250 85Q182 -1 126 82Q188 21 235 97',hair,ink,2.5);
  if(index%3!==0)svg+=g('translate(152 226) rotate(-34)',p('M0 0H61V8H0z M10 14H73V20H10z',accent,ink,2)+line('M13 2h41 M29 16h36',white,1.5));
  return svg;
}

function flightGear(o) {
  const {accent,gear,iris}=o;
  const ear=g('translate(146 325) rotate(-13)',
    p('M-30 -66L-3 -81H28L47 -43V34L18 61H-28L-44 30V-39Z',ink,ink,4)+
    p('M-39 -42L-22 -59H8L29 -37V29L12 48H-25L-39 28Z',metal,accent,4)+
    p('M-36 -42L-20 -57H7L18 -45H-11L-36 -19Z',white,'none',0,.5)+
    oval(-5,-1,25,30,ink)+oval(-5,-1,19,23,accent)+oval(-5,-1,14,17,ink)+
    p('M-13 3L-4 -12 4 -11 -5 4Z M-7 10L2 -5 9 -4 1 11Z',white)+
    line('M-22 39h6m6 0h4m5 0h5',accent,3)+line('M-20 57Q-55 119 -4 149',ink,5));
  const cap=p('M114 237L88 216L105 147Q140 39 296 48Q427 54 458 161L273 183Z',ink,ink,5)+
    p('M106 162Q151 42 303 59Q231 93 237 172L100 205Z',metal)+line('M127 174L148 130 211 113 M259 164Q253 81 310 62',white,2,.45)+
    p('M100 190Q299 128 473 147L566 187Q429 161 255 196L108 228Z',accent,ink,4)+
    p('M235 199Q370 123 565 178Q574 186 560 190Q479 181 452 210L400 189Z',ink,ink,3)+
    p('M305 110l25 -31h22l-29 31z M330 115l23 -25h24l-25 25z',white)+
    line('M260 184Q380 130 560 179',white,3,.9);
  const lenses=p('M194 289Q240 272 319 289Q334 302 320 342Q309 368 254 365Q194 359 194 289 M374 287Q433 265 463 281Q473 330 438 347Q390 364 375 333Z',iris,'none',0,.18)+
    line('M194 289Q240 272 319 289Q334 302 320 342Q309 368 254 365Q194 359 194 289 M374 287Q433 265 463 281Q473 330 438 347Q390 364 375 333Z M325 303Q352 287 373 299 M157 307L199 294',ink,5)+
    p('M226 287L241 284 216 342 211 332Z M249 284H257L226 348H222Z M421 281H434L399 343H393Z',white,'none',0,.65);
  const pins=g('translate(142 184) rotate(-25)',p('M-14 -4H58V6H-14Z M-14 11H41V21H-14Z',ink)+star(30,0,35,white)+star(30,0,17,accent));
  const visor=p('M99 242Q199 110 438 123L469 151L466 186L411 202L360 171Q263 210 234 204L202 188L115 274Z',ink,ink,4)+
    p('M211 161L289 140L363 138L320 188L246 195Z M371 136L433 132L461 152L456 180L410 190Z','url(#visor)',accent,3)+
    p('M258 151L280 147L252 191L243 188Z M295 146L309 143L274 190H269Z M402 135L421 134L401 172L396 165Z',white,'none',0,.76)+
    line('M115 239L182 182 M120 250L152 219',accent,5);
  const hood=p('M156 404Q26 322 82 160Q127 21 296 27Q522 23 530 312L494 382Q514 176 394 115Q200 48 149 261Z',metal,ink,5)+
    p('M100 325Q60 59 295 36Q96 80 126 378Z',accent)+line('M152 155Q321 -58 492 199',white,4,.8);
  const comm=ear+line('M151 374Q183 424 281 417',ink,6)+p('M271 408l27 -2 4 15 -31 4z',ink)+line('M277 416l16 -2',accent,3);
  return [comm,cap+ear,lenses,pins,visor+ear,cap,hood+ear,lenses+ear,visor][gear];
}

function jacket(o) {
  const {tone,blush,shadow,accent,coat,index}=o;
  const base=[metal,'#e2ebed',ink,'#fb664c',accent][coat];
  let svg=p('M235 356L239 473L192 504L52 549Q31 560 0 620V844H654L610 602Q590 531 428 504L381 474L380 362Z',base,ink,5);
  svg+=p('M241 370L246 470L211 495Q248 591 362 665Q415 598 424 517L377 474L375 393Z',tone,ink,4)+
    p('M243 414L245 471L230 498L346 570L386 490L377 423Z',blush)+p('M244 398L246 459L326 509L380 478L386 412Z',shadow)+
    p('M244 493Q309 528 390 498L413 531L395 691H271L245 542Z',ink,ink,3)+line('M249 504Q303 538 385 512 L399 554',accent,6);
  svg+=p('M229 483Q140 400 71 456L54 484L119 538L223 557L317 713L346 623Z M397 475L486 425L544 483L482 535L385 662Z',metal,ink,5);
  svg+=p('M195 436Q117 404 69 454L149 525L80 540L164 709L362 781L357 631L218 499Z M427 425L404 520L353 636L388 808H543L552 556L482 533L539 475Z',base,ink,5);
  svg+=p('M73 453L154 520L331 641L194 453L178 487Z M444 455L406 576L502 491Z',ink,'none',0,.55);
  svg+=p('M80 455L174 464L254 548L204 525L195 535Z M422 537L447 452L519 478L462 489Z',accent,ink,2);
  svg+=line('M113 538L162 541L341 672L362 817 M386 624L483 557L526 574 M389 648V790',ink,6)+
    line('M177 561L339 686 M394 644L479 585 M145 577L201 693',white,3,.72);
  svg+=p('M51 554L108 538L193 597L163 646L190 789H101L46 648L8 634Z M558 545L596 580L531 700L502 812H453L495 617Z',ink,ink,4);
  svg+=p('M39 570L94 552L162 605L150 634L70 586L19 605Z M508 623L554 557L578 572L534 657Z',metal)+
    line('M51 583L94 566L157 611 M523 634L565 569',accent,8)+
    g('translate(114 645) rotate(22)',p('M-29 -20H29V27H-29Z',ink,white,3)+line('M-20 0H20',accent,8)+line('M-20 13H5',white,4));
  svg+=p('M10 594L44 555L97 539L67 564Z M202 471L314 591L238 530Z M445 434L508 468L451 448Z',white,'none',0,.64);
  if(index%4===2)svg+=p('M168 449Q242 508 404 487L439 514L407 586L334 617Q251 557 134 544L106 493L-25 476L-14 437Q54 499 168 449Z',accent,ink,4)+
    p('M176 472Q244 522 390 506L285 528L341 537L384 561L295 553L346 601Q177 527 129 527Z',ink,'none',0,.31)+line('M127 493L239 519 M316 559Q381 568 418 541',white,4,.72);
  return svg;
}

function paint(pilot,index) {
  const rng=random(77271+Number(pilot.id)*997);
  const [hair,dark,light,accent,iris]=split(palettes[(index*5+Math.floor(index/21))%palettes.length]);
  const [tone,blush,shadow]=split(skin[Math.floor(rng()*skin.length)]);
  const [sky,mist,sun,far]=split(skies[(index*3+Math.floor(index/4))%skies.length]);
  const o = {index,hair,dark,light,accent,iris,tone,blush,shadow,highlight:sun,
    cut:(index*7+Math.floor(index/9))%9, fringe:Math.floor(rng()*6),gear:(index*5+Math.floor(index/3))%9,
    coat:Math.floor(rng()*5),style:Math.floor(rng()*6),gaze:Math.round(rng()*20-6)};
  const defs=grad('sky',sky,mist,sun,far)+grad('iris',ink,iris,white)+grad('skin',blush,tone,tone,tone)+
    grad('hair',hair,dark,dark)+grad('fringe',hair,hair,hair,dark)+grad('crown',hair,hair,hair)+grad('visor',iris,ink,accent)+
    `<radialGradient id="blush"><stop stop-color="${blush}"/><stop offset="100%" stop-color="${blush}" stop-opacity="0"/></radialGradient>`;
  let scene=horizon(index,rng,sun,far);
  const angle=Math.round(-11+rng()*20);
  const rotation=`rotate(${angle} 299 432)`;
  const figures=g(rotation,backHair(o))+jacket(o)+g(rotation,face(o)+bangs(o)+flightGear(o));
  scene+=index%2 ? flip(figures) : figures;
  scene+=repeat(11,()=>star(rng()<.5?rng()*135:525+rng()*115,90+rng()*540,3+rng()*12,white));
  scene+=repeat(26,()=>p(`M${rng()*680} ${380+rng()*380}l-28 24 -3 -1Z`,accent,'none',0,rng()*.9));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="1600" viewBox="0 0 640 800" stroke-linejoin="round" stroke-linecap="round"><defs>${defs}</defs>${scene}</svg>`;
}

async function illustrate() {
  const files = {};
  const album = createCanvas(9*144,7*156).getContext('2d');
  const root = path.join(__dirname,'..');
  for(const [i,pilot] of pilots.entries()) {
    const source=await loadImage(Buffer.from(paint(pilot,i)));
    for(const [folder,width,height,left,top,size] of [['cards',960,1200,0,0,1280],['portraits',432,432,84,12,1112]]) {
      const ctx=createCanvas(width,height).getContext('2d');
      ctx.patternQuality='best';
      ctx.drawImage(source,left,top,size,size*height/width,0,0,width,height);
      if(folder==='portraits'){
        const x=i%9*144, y=Math.floor(i/9)*156;
        album.drawImage(ctx.canvas,x,y,144,144);album.fillStyle=ink;album.fillRect(x,y+144,144,12);
        album.font='bold 10px sans-serif';album.fillStyle=white;album.fillText(`${pilot.id}   ${pilot.name}`,x+6,y+154);
      }
      const file=`${folder}/${pilot.id}.jpg`;
      const data=ctx.canvas.toBuffer('image/jpeg',{quality:folder==='cards'?.95:.92,chromaSubsampling:false});
      fs.writeFileSync(path.join(root,file),data);
      files[file]={bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')};
    }
  }
  fs.writeFileSync(path.join(root,'manifest.json'),JSON.stringify({files},null,2)+'\n');
  fs.writeFileSync(path.join(root,'previews/roster.jpg'),album.canvas.toBuffer('image/jpeg',{quality:.94}));
  console.log(`Illustrated ${pilots.length} pilots, wrote ${Object.keys(files).length} pictures.`);
}
if(require.main===module) illustrate().catch(error=>{console.error(error);process.exitCode=1;});
module.exports={paint};
