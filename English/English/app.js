(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

/* ---------------- contacts ---------------- */
var CONTACT={
  facebook:'https://www.facebook.com/be.bo.911682/',
  zalo:'https://zalo.me/0358417913',
  tiktok:'https://www.tiktok.com/@boxinchao2006',
  gmail:'hoangxuantruc2006@gmail.com'
};
var toastEl=$('#toast'),toastT;
function toast(msg){toastEl.textContent=msg;toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){toastEl.classList.remove('on')},4000)}
function copy(text){
  if(navigator.clipboard&&navigator.clipboard.writeText){return navigator.clipboard.writeText(text)}
  return new Promise(function(res,rej){try{var t=document.createElement('textarea');t.value=text;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();document.execCommand('copy');document.body.removeChild(t);res()}catch(e){rej(e)}})
}
$$('[data-ct]').forEach(function(a){
  var k=a.getAttribute('data-ct');
  if(k!=='gmail'){a.href=CONTACT[k];a.target='_blank';a.rel='noopener'}
  else{a.href='mailto:'+CONTACT.gmail;a.addEventListener('click',function(e){e.preventDefault();copy(CONTACT.gmail).then(function(){toast('Email copied:\n'+CONTACT.gmail)},function(){location.href='mailto:'+CONTACT.gmail})})}
});

/* ---------------- scroll reveal ---------------- */
var io=null,SN=new WeakMap(),SENT=[];
function sentinel(el){
  /* observe an untransformed, unmasked copy of the element's box, so that
     off-screen starting offsets and masks never stop the reveal */
  var s=document.createElement('i');s.className='e sn';
  ['--x','--y','--w','--h'].forEach(function(k){s.style.setProperty(k,el.style.getPropertyValue(k))});
  el.parentNode.insertBefore(s,el);SN.set(s,el);SENT.push(s);return s;
}
/* Home page: every section reveals as ONE group (all of its elements together), in page order.
   Each project section is two groups: its title first, then its images together with the "Xem thêm dự án" button.
   GB = design-y where each group starts: hero | landing title, images | thiệp title, images | social title, images |
   poster title, images | 10 ngày title, images | quy trình | giúp bạn | about | FAQ */
var GB=[0,1345,1700,3110,4300,5360,6000,6955,7950,9015,9900,11112,12980,14200,15836,16500];
var hst=$('#hstage'),GR=[];
function grp(el){var y=parseFloat(el.style.getPropertyValue('--y'))||0;for(var i=GB.length-2;i>0;i--)if(y>=GB[i])return i;return 0}
function setIn(t,on){if(t.length!==undefined&&!t.classList){for(var i=0;i<t.length;i++)t[i].classList.toggle('in',on)}else t.classList.toggle('in',on)}
if('IntersectionObserver' in window){
  /* elements animate in when their section scrolls into view and out again when it leaves (so it replays both ways) */
  io=new IntersectionObserver(function(es){es.forEach(function(e){var t=SN.get(e.target);if(t)setIn(t,e.isIntersecting)})},{rootMargin:'0px 0px -16% 0px',threshold:0});
  $$('[data-r]').forEach(function(el){
    if(hst&&hst.contains(el)){var g=grp(el);(GR[g]=GR[g]||[]).push(el)}
    else io.observe(sentinel(el));
  });
  /* images + "Xem thêm dự án" follow their title: when both are on screen together the title plays first */
  [2,4,6,8,10].forEach(function(g){(GR[g]||[]).forEach(function(el){el.style.setProperty('--d',((parseFloat(el.style.getPropertyValue('--d'))||0)+.55).toFixed(2)+'s')})});
  GR.forEach(function(list,g){
    var s=document.createElement('i');s.className='e sn';
    s.style.setProperty('--x',0);s.style.setProperty('--y',GB[g]);s.style.setProperty('--w',2124);s.style.setProperty('--h',GB[g+1]-GB[g]);
    hst.appendChild(s);SN.set(s,list);SENT.push(s);io.observe(s);
  });
}else{$$('[data-r]').forEach(function(el){el.classList.add('in')})}

/* the last screenful of a page can never reach the 16% trigger line, so reveal it once the page is scrolled to the end */
var rafB=0;
window.addEventListener('scroll',function(){
  if(rafB)return;
  rafB=requestAnimationFrame(function(){
    rafB=0;
    var de=document.documentElement;
    if(window.scrollY+window.innerHeight<de.scrollHeight-3)return;
    SENT.forEach(function(s){var r=s.getBoundingClientRect();if(r.height&&r.top<window.innerHeight&&r.bottom>0){var t=SN.get(s);if(t)setIn(t,true)}});
  });
},{passive:true});

/* "Message me": make the four Contact buttons in the side bar swell so visitors see where to reach out */
var sideEl=$('.side');
$$('.sd-item',sideEl).forEach(function(el,i){el.style.setProperty('--i',i)});
$$('[data-goto]').forEach(function(a){a.addEventListener('click',function(e){
  e.preventDefault();
  sideEl.classList.remove('attn');void sideEl.offsetWidth;sideEl.classList.add('attn');
  clearTimeout(sideEl._t);sideEl._t=setTimeout(function(){sideEl.classList.remove('attn')},2200);
})});

/* ---------------- detail page ---------------- */
var P=window.PROJECTS||{};
var TABS=[
  {id:'10ngay',label:'10 days',stk:'10 DAYS',big:'10 POSTERS',items:(P['10ngay']||{}).items},
  {id:'canhan',label:'Personal posters',stk:'PERSONAL',big:'POSTERS',items:(P.canhan||{}).items},
  {id:'landing',label:'Landing page',stk:'LANDING',big:'PAGE',landing:true},
  {id:'thiep',label:'Invitation cards',stk:'INVITATION',big:'CARDS',items:(P.thiep||{}).items},
  {id:'social',label:'Social post',stk:'SOCIAL',big:'POST',items:(P.social||{}).items},
  {id:'poster',label:'Ad posters',stk:'ADVERTISING',big:'POSTERS',items:(P.poster||{}).items}
];
var dstage=$('#dstage'),tabbar=$('#tabbar'),dtitle=$('#dtitle'),flow=$('#flow');
var cur=null,idx=0,timer=null,paused=false,items=[],els=[],capEl=null;

tabbar.innerHTML=TABS.map(function(t){return '<a class="tab" role="tab" href="#du-an-'+t.id+'" data-id="'+t.id+'">'+t.label+'</a>'}).join('');

var mctx=document.createElement('canvas').getContext('2d');
function em(text){mctx.font='100px LoT';return mctx.measureText(text).width/100}

function ink(text){
  mctx.font='100px LoT';var m=mctx.measureText(text),lh=.946;
  var base=(lh-(m.fontBoundingBoxAscent+m.fontBoundingBoxDescent)/100)/2+m.fontBoundingBoxAscent/100;
  return {top:Math.max(0,m.actualBoundingBoxAscent/100-base),bot:Math.max(0,base+m.actualBoundingBoxDescent/100-lh)};
}
function titleCard(t){
  var ready=(document.fonts&&document.fonts.load)?document.fonts.load('100px LoT'):Promise.resolve();
  ready.then(function(){if(cur!==t)return;
    var big=em(t.big),S=Math.min(299,(t.big.replace(/ /g,'').length<=4?515:880)/big);
    var fs=110,sw=(em(t.stk)+.84)*fs;if(sw>860)fs=fs*860/sw;sw=(em(t.stk)+.84)*fs;
    var k=ink(t.big),pt='calc('+k.top+'em + 5*var(--u))',pb='calc('+k.bot+'em + 5*var(--u))';
    /* tight, but the tilted sticker's low corner and the word's tallest accent never touch */
    var gap=4+sw*.0203;
    dtitle.innerHTML='<div class="tcg" style="--cy:471;--gap:'+gap.toFixed(1)+';--sc:1">'+
      '<div class="stk" style="font-size:calc('+fs+'*var(--u))">'+t.stk+'</div>'+
      '<div class="big" style="font-size:calc('+S+'*var(--u));--pt:'+pt+';--pb:'+pb+'"><span class="b2" aria-hidden="true">'+t.big+'</span><span class="b1">'+t.big+'</span></div></div>';
    fitTitle();
    dtitle.classList.remove('swap');void dtitle.offsetWidth;dtitle.classList.add('swap');
  });
}
/* the title (sticker + big word) is one group: shrink it to fit the free area and keep it centred */
function fitTitle(){
  var g=$('.tcg',dtitle);if(!g)return;
  var u=dstage.getBoundingClientRect().width/2128;if(!u)return;
  g.style.setProperty('--sc','1');
  var w=g.offsetWidth/u,h=g.offsetHeight/u;
  g.style.setProperty('--sc',String(Math.min(1,940/w,470/h)));
}
window.addEventListener('resize',fitTitle);

var MAXW=500,MAXH=536,OFF=[0,482,840],SC=[1,.75,.42],BR=[1,.8,.55];
function buildFlow(t){
  flow.innerHTML='';items=t.items||[];els=[];idx=0;
  items.forEach(function(it,i){
    var s=Math.min(MAXW/it.w,MAXH/it.h),w=Math.round(it.w*s),h=Math.round(it.h*s);
    var d=document.createElement('div');d.className='fl-item';
    d.style.width='calc('+w+'*var(--u))';d.style.height='calc('+h+'*var(--u))';
    d.innerHTML='<img src="'+it.src+'" alt="'+(it.cap||t.label)+'" draggable="false" '+(i<5?'':'loading="lazy"')+'>';
    d.addEventListener('click',function(){if(i===idx){openLB(it)}else{go(i,true)}});
    flow.appendChild(d);els.push(d);
  });
  capEl=document.createElement('div');capEl.className='fl-cap';flow.appendChild(capEl);
  ['prev','next'].forEach(function(k){
    var b=document.createElement('button');b.className='fl-arrow fl-'+k;b.setAttribute('aria-label',k==='prev'?'Previous image':'Next image');
    b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">'+(k==='prev'?'<path d="M15 4l-8 8 8 8"/>':'<path d="M9 4l8 8-8 8"/>')+'</svg>';
    b.addEventListener('click',function(){go(idx+(k==='prev'?-1:1),true)});flow.appendChild(b);
  });
  layout(true);
}
function rank(i){var N=items.length,r=((i-idx+N/2)%N+N)%N-N/2;if(N%2===0&&r===-N/2)r=N/2;return Math.round(r)}
function layout(first){
  var N=items.length;if(!N)return;
  els.forEach(function(d,i){
    var r=rank(i),a=Math.abs(r),sg=r<0?-1:1,vis=a<=2;
    var off=vis?OFF[a]*sg:1250*sg,sc=vis?SC[a]:.3;
    if(first)d.style.transition='none';
    d.style.transform='translate(-50%,-50%) translateX(calc('+off+'*var(--u))) scale('+sc+')';
    d.style.opacity=vis?1:0;d.style.zIndex=String(10-a);d.style.pointerEvents=vis?'auto':'none';
    d.style.filter=vis?'brightness('+BR[a]+')':'brightness(.4)';
    if(first){void d.offsetWidth;d.style.transition=''}
  });
  var it=items[idx];capEl.textContent=it.cap||'';capEl.style.opacity=it.cap?1:0;
}
function go(i,user){var N=items.length;if(!N)return;idx=((i%N)+N)%N;layout();if(user)restart()}
function tick(){if(!paused&&!document.hidden&&cur&&!cur.landing&&lb.hidden)go(idx+1)}
function restart(){clearInterval(timer);timer=setInterval(tick,3600)}
flow.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')paused=true});
flow.addEventListener('pointerleave',function(){paused=false});
var sx=null;
flow.addEventListener('pointerdown',function(e){sx=e.clientX});
window.addEventListener('pointerup',function(e){if(sx===null)return;var dx=e.clientX-sx;sx=null;if(Math.abs(dx)>45&&cur&&!cur.landing){go(idx+(dx<0?1:-1),true)}});
document.addEventListener('keydown',function(e){
  if(!cur)return;
  if(e.key==='Escape')closeLB();
  if(e.key==='ArrowRight')go(idx+1,true);if(e.key==='ArrowLeft')go(idx-1,true);
});

var lb=$('#lb'),lbi=$('img',lb);
function openLB(it){lbi.src=it.src;lbi.alt=it.cap||'';lb.hidden=false;paused=true}
function closeLB(){lb.hidden=true;paused=false}
lb.addEventListener('click',closeLB);

function showTab(id){
  var t=TABS.filter(function(x){return x.id===id})[0]||TABS[0];
  cur=t;
  $$('.tab',tabbar).forEach(function(a){var on=a.getAttribute('data-id')===t.id;a.classList.toggle('on',on);a.setAttribute('aria-selected',on)});
  titleCard(t);
  var foot=$('#dfoot'),img=$('#dlimg');
  if(t.landing){
    dstage.classList.add('show-landing');
    var lh=2128*9275/1366;
    foot.style.setProperty('--y',String(778+Math.round(lh)));
    dstage.style.setProperty('--H',String(778+Math.round(lh)+391));
    flow.innerHTML='';
  }else{
    dstage.classList.remove('show-landing');
    foot.style.setProperty('--y','1413');dstage.style.setProperty('--H','1804');
    buildFlow(t);
  }
  restart();
}

/* ---------------- routing ---------------- */
var pHome=$('#page-home'),pDetail=$('#page-detail'),last=null;
function route(){
  var h=(location.hash||'#home').slice(1),m=h.match(/^du-an-(.+)$/);
  if(m){
    pHome.hidden=true;pDetail.hidden=false;
    $('.pill-home').classList.remove('on');$('.pill-detail').classList.add('on');
    showTab(m[1]);
  }else{
    pDetail.hidden=true;pHome.hidden=false;cur=null;
    $('.pill-detail').classList.remove('on');$('.pill-home').classList.add('on');
  }
  var key=m?'d':'h';
  if(key!==last||!m){window.scrollTo(0,0)}else{window.scrollTo(0,0)}
  last=key;
}
window.addEventListener('hashchange',route);
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){route()});
route();
})();
