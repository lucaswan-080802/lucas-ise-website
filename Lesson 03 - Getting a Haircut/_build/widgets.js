/* ===========================================
   HEAD DIAGRAM: top / sides / ends (+ bangs)
   =========================================== */
var HAIR='M110 300 C100 190 180 95 300 95 C420 95 500 190 490 300 L505 535 L95 535Z';
var LABS={
  top:{x:740,y:70,from:[740,102],to:[565,128]},
  sides:{x:740,y:330,from:[740,362],to:[662,380]},
  ends:{x:10,y:470,from:[240,502],to:[328,498]},
  bangs:{x:10,y:150,from:[240,182],to:[410,210]}
};
var HID=0;
function headSVG(bangs){
  var id='hdH'+(++HID),z=bangs?'bangs':'top',h='<svg class="hd" viewBox="0 0 980 700" role="img" aria-label="A head with the top, sides and ends of the hair marked">';
  h+='<defs><clipPath id="'+id+'"><path d="'+HAIR+'"/></clipPath></defs><g transform="translate(200 0)">';
  h+='<path d="M20 700 Q40 590 160 575 L440 575 Q560 590 580 700Z" fill="#454847"/>';
  h+='<path class="z" data-z="sides" d="'+HAIR+'"/>';
  h+='<rect class="z" data-z="ends" x="90" y="440" width="420" height="100" clip-path="url(#'+id+')"/>';
  h+='<g class="layers"><path d="M122 330 C142 380 150 420 138 470M146 300 C166 360 172 410 162 450"/><path d="M478 330 C458 380 450 420 462 470M454 300 C434 360 428 410 438 450"/></g>';
  h+='<rect x="258" y="465" width="84" height="125" rx="22" fill="#E3AE8A"/>';
  h+='<ellipse cx="300" cy="335" rx="122" ry="150" fill="#E8B592"/>';
  h+='<path d="M236 318 Q256 304 276 314M324 314 Q344 304 364 318" fill="none" stroke="#1E201F" stroke-width="6" stroke-linecap="round"/>';
  h+='<circle cx="256" cy="345" r="10" fill="#1E201F"/><circle cx="344" cy="345" r="10" fill="#1E201F"/>';
  h+='<path d="M300 360 q-10 30 5 40" fill="none" stroke="#C99573" stroke-width="5" stroke-linecap="round"/>';
  h+='<path d="M258 415 Q300 450 342 415" fill="none" stroke="#1E201F" stroke-width="6" stroke-linecap="round"/>';
  h+='<path class="z" data-z="top" d="M128 250 C126 150 200 97 300 97 C400 97 474 150 472 250 C440 205 372 168 300 168 C228 168 160 205 128 250Z"/>';
  h+='<path class="z" data-z="'+z+'" d="M128 250 C160 205 228 168 300 168 C372 168 440 205 472 250 C444 272 372 264 300 264 C228 264 156 272 128 250Z"/>';
  h+='</g>';
  Object.keys(LABS).forEach(function(k){
    var L=LABS[k];
    h+='<g class="lab off" data-l="'+k+'"><line x1="'+L.from[0]+'" y1="'+L.from[1]+'" x2="'+L.to[0]+'" y2="'+L.to[1]+'"/><rect x="'+L.x+'" y="'+L.y+'" width="230" height="64" rx="32"/><text x="'+(L.x+115)+'" y="'+(L.y+43)+'"></text></g>';
  });
  return h+'</svg>';
}
function setHead(svg,st,mode){
  svg.dataset.mode=mode||'';
  ['top','sides','ends','bangs'].forEach(function(k){
    var s=st[k];
    [].forEach.call(svg.querySelectorAll('[data-z='+k+']'),function(p){p.dataset.s=s?s[0]:''});
    var g=svg.querySelector('.lab[data-l='+k+']');
    if(!g)return;
    g.classList.toggle('off',!s||!s[1]);
    g.classList.remove('cut','keep');
    if(s&&s[0])g.classList.add(s[0]);
    g.querySelector('text').textContent=s&&s[1]||'';
  });
}
function mountHead(name,bangs){
  var host=document.querySelector('[data-head='+name+']');host.innerHTML=headSVG(bangs);return host.firstChild;
}

/* 1 · labels only */
(function(){
  var h=mountHead('s1');
  setHead(h,{top:['','TOP'],sides:['','SIDES'],ends:['','ENDS']},'');
})();

/* 4 · tap an expression, see cut / keep */
(function(){
  var s=document.getElementById('s4'),h=mountHead('s4');
  var ST={
    trim:{top:['keep','KEEP'],sides:['keep','KEEP'],ends:['cut','CUT: ends']},
    top:{top:['cut','CUT: a little'],sides:['keep','KEEP']},
    layers:{top:['cut','CUT: layers'],sides:['cut','CUT: layers'],ends:['keep','KEEP'],_layers:1},
    twocm:{ends:['cut','CUT: 2 cm']},
    keep:{top:['cut','CUT'],sides:['keep','KEEP: same']}
  };
  var btns=$$('.xb',s);
  function pick(b){
    var on=!b.classList.contains('open');
    btns.forEach(function(x){x.classList.remove('open')});
    if(on)b.classList.add('open');
    var d=on?ST[b.dataset.x]:{};
    if(d._layers)h.setAttribute('data-layers','');else h.removeAttribute('data-layers');
    setHead(h,d,'state');
  }
  btns.forEach(function(b){b.onclick=function(){pick(b)}});
  setHead(h,{},'state');
  onReset(s,function(){btns.forEach(function(x){x.classList.remove('open')});h.removeAttribute('data-layers');setHead(h,{},'state')});
  addEventListener('keydown',function(e){
    if(!s.classList.contains('active')||e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;
    if(/^[1-5]$/.test(e.key))pick(btns[+e.key-1]);
  });
})();

/* 8 · exit check picture */
(function(){
  var h=mountHead('s8',true);
  setHead(h,{ends:['cut','CUT: 1 cm'],bangs:['keep','KEEP: same']},'state');
})();

/* 3 · listen + glosses */
(function(){
  var s=document.getElementById('s3');
  $('[data-do=listen]',s).onclick=function(){
    speak($$('.typed .bub',s).map(function(b){return b.textContent}).join(' '));
  };
  var SK='<ellipse cx="100" cy="115" rx="44" ry="55" fill="#E8B592"/><circle cx="85" cy="114" r="4.5" fill="#1E201F"/><circle cx="115" cy="114" r="4.5" fill="#1E201F"/><path d="M87 142 Q100 152 113 142" fill="none" stroke="#1E201F" stroke-width="3.5" stroke-linecap="round"/>';
  var BASE='<path d="M30 220 Q40 188 100 182 Q160 188 170 220Z" fill="#454847"/>';
  var FR='<path d="M56 100 C54 55 80 38 100 38 C120 38 146 55 144 100 C130 80 115 72 100 72 C85 72 70 80 56 100Z" fill="#3B2A20"/>';
  var G={
    chop:{w:'big chop',d:'cutting your hair very short',svg:'<svg viewBox="0 0 200 220">'+BASE+'<path d="M54 120 C46 55 76 34 100 34 C124 34 154 55 146 120Z" fill="#3B2A20"/>'+SK+FR+'</svg>'},
    bob:{w:'chin-length bob',d:'a short cut: the hair ends at your chin',svg:'<svg viewBox="0 0 200 220">'+BASE+'<path d="M46 172 C38 62 70 30 100 30 C130 30 162 62 154 172Z" fill="#3B2A20"/>'+SK+FR+'</svg>'},
    hl:{w:'highlights',d:'lighter stripes of colour in your hair',svg:'<svg viewBox="0 0 200 220">'+BASE+'<path d="M44 200 C34 62 70 30 100 30 C130 30 166 62 156 200Z" fill="#3B2A20"/>'+SK+FR+'<g fill="none" stroke="#F6CC16" stroke-width="8" stroke-linecap="round"><path d="M64 58 C52 110 54 160 58 194"/><path d="M82 44 C70 100 72 150 74 186" stroke-width="6"/><path d="M142 58 C150 110 148 160 144 194"/><path d="M122 44 C132 100 130 150 128 186" stroke-width="6"/></g></svg>'}
  };
  var box=$('[data-gbox]',s);
  function show(k){
    var g=G[k];box.innerHTML=g.svg;
    var t=el('span');t.append(el('b',null,g.w),document.createTextNode(g.d));box.append(t);
  }
  $$('[data-g]',s).forEach(function(b){b.onclick=function(){show(b.dataset.g)}});
  onReset(s,function(){box.innerHTML='<span style="color:var(--gray-500)">Tap a word. Teacher-created pictures.</span>'});
})();

KEY.cues=[
  'I just want a trim.',
  'Take a little off the top.',
  'I want to get some layers.',
  'Could you take off just two centimeters, please?'
];
