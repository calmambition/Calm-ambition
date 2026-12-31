/* Shared by the home, About, Approach, Burnout explained and FAQ pages. Each part does nothing if its page isn't loaded. */
const nav=document.getElementById('nav');
window.addEventListener('scroll',()=>nav.classList.toggle('scrolled',window.scrollY>60));
const observer=new IntersectionObserver((entries)=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}});},{threshold:.12});
function refreshReveals(){document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));}
function toggleMobileMenu(){const mn=document.getElementById('mobileNav');const btn=document.getElementById('mobileMenuToggle');const open=mn.classList.toggle('mobile-open');btn.setAttribute('aria-expanded',String(open));}
/* The home file holds two views: the home page and the contact page (#contact). */
function showPage(page){
  const view=document.getElementById(page==='contact'?'contactPage':'home');
  if(!view)return;
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p===view));
  document.getElementById('mobileNav').classList.remove('mobile-open');
  document.getElementById('mobileMenuToggle').setAttribute('aria-expanded','false');
  window.scrollTo({top:0,behavior:'instant'});
  setTimeout(refreshReveals,100);
}
function showRoad(road){document.getElementById('panelChronic').classList.remove('active');document.getElementById('panelResolved').classList.remove('active');document.getElementById('btnChronic').classList.remove('toggle-active','toggle-active-resolved');document.getElementById('btnResolved').classList.remove('toggle-active','toggle-active-resolved');document.querySelectorAll('.road-step,.road-outcome').forEach(el=>el.classList.remove('visible'));const indicator=document.getElementById('toggleIndicator');if(road==='chronic'){document.getElementById('panelChronic').classList.add('active');document.getElementById('btnChronic').classList.add('toggle-active');indicator.className='toggle-indicator chronic';animateRoadSteps(document.getElementById('panelChronic'));}else{document.getElementById('panelResolved').classList.add('active');document.getElementById('btnResolved').classList.add('toggle-active','toggle-active-resolved');indicator.className='toggle-indicator resolved';animateRoadSteps(document.getElementById('panelResolved'));}}function animateRoadSteps(panel){if(!panel)return;if(window.roadsLayout)setTimeout(window.roadsLayout,30);panel.querySelectorAll('.road-step').forEach((s,i)=>setTimeout(()=>s.classList.add('visible'),i*100));const outcome=panel.querySelector('.road-outcome');if(outcome)setTimeout(()=>outcome.classList.add('visible'),600);}
function toggleFaq(el){const item=el.parentElement;const open=item.classList.toggle('open');el.setAttribute('aria-expanded',String(open));el.querySelector('.faq-toggle').textContent=open?'−':'+';}
/* Phone bar: shows once the hero button has scrolled away, hides on Contact and while the menu is open */
(function(){
  const bar=document.getElementById('applyBar'),hero=document.getElementById('heroApply');
  if(!bar||!('IntersectionObserver' in window))return;
  const contact=document.getElementById('contactPage'),menu=document.getElementById('mobileNav');
  let heroSeen=!!hero;
  const update=()=>bar.classList.toggle('show',!heroSeen&&!(contact&&contact.classList.contains('active'))&&!menu.classList.contains('mobile-open'));
  if(hero)new IntersectionObserver(es=>{heroSeen=es[es.length-1].isIntersecting;update();}).observe(hero);
  const watch=new MutationObserver(update);
  [contact,menu].forEach(el=>{if(el)watch.observe(el,{attributes:true,attributeFilter:['class']});});
  update();
})();
/* Contact form: errors show beside the field, and a failed send keeps everything typed. */
function setFieldError(input,text){
  const id=input.id+'-error';
  let note=document.getElementById(id);
  if(!text){if(note)note.remove();input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');return;}
  if(!note){note=document.createElement('p');note.id=id;note.className='form-error';input.insertAdjacentElement('afterend',note);}
  note.textContent=text;
  input.setAttribute('aria-invalid','true');
  input.setAttribute('aria-describedby',id);
}
function handleFormSubmit(e){
  e.preventDefault();
  const form=document.getElementById('contactForm');
  const btn=form.querySelector('.form-submit');
  if(btn.disabled)return;
  const fnameEl=form.querySelector('#fname'),emailEl=form.querySelector('#email'),status=document.getElementById('formStatus');
  const fname=fnameEl.value.trim(),email=emailEl.value.trim();
  status.textContent='';
  setFieldError(fnameEl,fname?'':'Please enter your first name.');
  setFieldError(emailEl,!email?'Please enter your email address.':(emailEl.validity.valid?'':'Please check your email address. It should look like name@example.com.'));
  const firstBad=form.querySelector('[aria-invalid="true"]');
  if(firstBad){firstBad.focus();return;}
  const label=btn.textContent;
  btn.textContent='Sending…';btn.disabled=true;
  fetch('https://formspree.io/mkoepynv',{method:'POST',body:new FormData(form),headers:{'Accept':'application/json'}}).then(r=>{
    if(!r.ok)throw new Error('Form service returned '+r.status);
    form.innerHTML='<div class="form-thanks" tabindex="-1" style="padding:2rem 0;outline:none"><p style="font-family:\'Cormorant Garamond\',serif;font-size:1.7rem;color:var(--dark);line-height:1.3;margin-bottom:1rem;"></p><p style="font-size:.95rem;color:var(--charcoal);line-height:1.9;">Your message has been received. I\'ll be in touch within 48 hours to arrange a conversation.</p></div>';
    form.querySelector('.form-thanks p').textContent='Thank you, '+fname+'.';
    form.querySelector('.form-thanks').focus();
  }).catch(()=>{
    btn.textContent=label;btn.disabled=false;
    status.innerHTML='Your message didn\'t send. Everything you typed is still here, so please try again. If it still won\'t send, email me at <a href="mailto:hello@calmambition.com.au">hello@calmambition.com.au</a>.';
  });
}
['fname','email'].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener('input',()=>setFieldError(el,''));});
refreshReveals();
/* Burnout Explained chart: two traces over five rounds, with the unresolved floor drawn as rising steps.
   Geometry is built in real pixels from the chart's width, so lines and labels stay legible on phones. */
(function(){
  "use strict";
  var root=document.getElementById('btfw');if(!root)return;
  var svg=root.querySelector('.btfw-chart');
  var NS='http://www.w3.org/2000/svg';
  function el(n,a){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);return e;}
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}

  /* Heights as a share of full activation: 0 is rest, 1 is the peak. Eleven points, peak and trough alternating. */
  var RES=[0,1,0,1,0,1,0,1,0,1,0];
  var UN=[0,.96,.14,.93,.29,.88,.46,.83,.59,.76,.71];
  var FLOOR=[0,UN[2],UN[4],UN[6],UN[8]]; /* where each round starts for the unresolved system */
  var CAPS=["The demand arrives. Both systems rise to meet it.","Resolved returns to rest. Unresolved does not fully come down.","The resting floor creeps up. Each round starts higher.","Range narrows. There is less left to give.","One system rests. The other can no longer switch off."];

  var num=root.querySelector('.btfw-num'),cap=root.querySelector('.btfw-caption'),ticks=root.querySelectorAll('.btfw-tick'),
      payoff=root.querySelector('.btfw-payoff'),closer=root.querySelector('.btfw-closer'),replay=root.querySelector('.btfw-replay');

  var G=null,progress=0;
  function smooth(p){
    var d="M "+p[0].x+" "+p[0].y;
    for(var i=0;i<p.length-1;i++){
      var p0=p[i-1]||p[i],p1=p[i],p2=p[i+1],p3=p[i+2]||p2;
      d+=" C "+(p1.x+(p2.x-p0.x)/6)+" "+(p1.y+(p2.y-p0.y)/6)+" "+(p2.x-(p3.x-p1.x)/6)+" "+(p2.y-(p3.y-p1.y)/6)+" "+p2.x+" "+p2.y;
    }
    return d;
  }
  function ptAtX(path,total,x){
    var lo=0,hi=total;
    for(var i=0;i<22;i++){var m=(lo+hi)/2;if(path.getPointAtLength(m).x<x)lo=m;else hi=m;}
    return path.getPointAtLength((lo+hi)/2);
  }

  function build(){
    var W=Math.round(svg.getBoundingClientRect().width);
    if(!W||(G&&G.W===W))return;
    var H=Math.round(clamp(W*0.3,200,300)),X0=7,X1=W-7,BASE=H-30,TOP=14,AMP=BASE-TOP,STEP=(X1-X0)/10;
    while(svg.firstChild)svg.removeChild(svg.firstChild);
    svg.setAttribute('viewBox','0 0 '+W+' '+H);
    svg.style.height=H+'px';
    function pts(a){return a.map(function(v,i){return{x:X0+STEP*i,y:BASE-AMP*v};});}

    var defs=el('defs'),cp=el('clipPath',{id:'btfwReveal'}),rect=el('rect',{x:0,y:0,width:0,height:H});
    cp.appendChild(rect);defs.appendChild(cp);svg.appendChild(defs);

    for(var r=1;r<5;r++){var x=X0+STEP*2*r;svg.appendChild(el('line',{x1:x,y1:TOP,x2:x,y2:BASE,stroke:'#D8E4D4','stroke-width':1}));}

    var g=el('g',{'clip-path':'url(#btfwReveal)'});
    for(var f=1;f<5;f++){
      var fx=X0+STEP*2*f,fy=BASE-AMP*FLOOR[f];
      g.appendChild(el('rect',{x:fx,y:fy,width:STEP*2,height:BASE-fy,fill:'#A98E5F',opacity:.2}));
      g.appendChild(el('line',{x1:fx,y1:fy,x2:fx+STEP*2,y2:fy,stroke:'#A98E5F','stroke-width':1.5}));
    }
    var lineRes=el('path',{d:smooth(pts(RES)),fill:'none',stroke:'#5C7A5C','stroke-width':2.5,'stroke-linecap':'round','stroke-linejoin':'round'});
    var lineUn=el('path',{d:smooth(pts(UN)),fill:'none',stroke:'#1E2820','stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'});
    g.appendChild(lineRes);g.appendChild(lineUn);svg.appendChild(g);

    svg.appendChild(el('line',{x1:0,y1:BASE,x2:W,y2:BASE,stroke:'#2E3D30','stroke-width':1,opacity:.45}));
    var bl=el('text',{x:X0,y:BASE+20,fill:'#2E3D30','font-size':11,'font-family':'Hanken Grotesk, sans-serif','letter-spacing':'0.16em'});
    bl.textContent='REST';svg.appendChild(bl);

    var dotRes=el('circle',{r:5,fill:'#5C7A5C',stroke:'#F5F0E8','stroke-width':2,opacity:0});
    var dotUn=el('circle',{r:5.5,fill:'#1E2820',stroke:'#F5F0E8','stroke-width':2,opacity:0});
    svg.appendChild(dotRes);svg.appendChild(dotUn);

    G={W:W,X0:X0,X1:X1,rect:rect,lineRes:lineRes,lineUn:lineUn,lenR:lineRes.getTotalLength(),lenU:lineUn.getTotalLength(),dotRes:dotRes,dotUn:dotUn};
    frame(progress);
  }

  function frame(p){
    progress=p;
    if(!G)return;
    var x=G.X0+(G.X1-G.X0)*p;
    G.rect.setAttribute('width',p>=1?G.W:Math.max(0,x));
    var show=p>0.002?1:0,cx=clamp(x,G.X0,G.X1);
    var pr=ptAtX(G.lineRes,G.lenR,cx),pu=ptAtX(G.lineUn,G.lenU,cx);
    G.dotRes.setAttribute('cx',pr.x);G.dotRes.setAttribute('cy',pr.y);G.dotRes.setAttribute('opacity',show);
    G.dotUn.setAttribute('cx',pu.x);G.dotUn.setAttribute('cy',pu.y);G.dotUn.setAttribute('opacity',show);
    var ri=Math.min(4,Math.floor(p*5+0.001));
    if(num)num.textContent='0'+(ri+1);
    if(cap.getAttribute('data-r')!=ri){
      cap.setAttribute('data-r',ri);cap.textContent=CAPS[ri];
      cap.classList.remove('in');void cap.offsetWidth;cap.classList.add('in');
    }
    for(var t=0;t<5;t++)ticks[t].classList.toggle('on',t===ri);
  }

  function setEnd(on){payoff.classList.toggle('show',on);closer.classList.toggle('show',on);root.classList.toggle('ended',on);}
  function eio(t){return t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;}
  function gentle(t){return 0.78*t+0.22*eio(t);}

  var DUR=16000,raf=null,startT=null,playing=false,hasPlayed=false,gen=0,playCount=0;
  var reduce=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function tick(ts){
    if(!playing)return;
    if(startT===null)startT=ts;
    var raw=clamp((ts-startT)/DUR,0,1);
    frame(gentle(raw));
    if(raw<1){raf=requestAnimationFrame(tick);return;}
    playing=false;var gg=gen;playCount++;
    setTimeout(function(){if(gg===gen)setEnd(true);},380);
    if(playCount<2){setTimeout(function(){if(gg===gen)play();},5000);}
    else{setTimeout(function(){if(gg===gen&&replay)replay.classList.add('show');},700);}
  }
  function play(){build();setEnd(false);if(replay)replay.classList.remove('show');cancelAnimationFrame(raf);gen++;startT=null;playing=true;hasPlayed=true;raf=requestAnimationFrame(tick);}
  function stop(){playing=false;gen++;cancelAnimationFrame(raf);}
  function showStatic(){build();stop();frame(1);setEnd(true);hasPlayed=true;if(replay)replay.classList.add('show');}
  function start(){if(hasPlayed)return;if(reduce)showStatic();else play();}

  if(replay)replay.addEventListener('click',function(){playCount=1;play();});
  build();
  if('ResizeObserver' in window){new ResizeObserver(build).observe(svg);}else{window.addEventListener('resize',build);}
  window.btfwStart=start;
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting)start();
      else{stop();hasPlayed=false;}
    });},{threshold:0.35}).observe(root);
  }else{start();}
})();
(function(){
  var home=document.getElementById('home');
  if(!home)return;
  /* These used to be views inside the home page. Old links such as index.html#about go to the new pages. */
  var moved={about:'about/',testimonials:'about/',method:'method/',burnout:'burnout/',faq:'faq/'};
  function routeFromHash(){
    var h=(location.hash||'').replace('#','').toLowerCase();
    if(moved[h]){location.replace(moved[h]);return;}
    if(h==='contact'){showPage('contact');return;}
    /* The home page has no hash of its own, so Back to it arrives here with an empty or home-section hash. */
    if(['','home','hero','for-who'].indexOf(h)<0||home.classList.contains('active'))return;
    showPage('home');
    var section=h&&h!=='home'&&document.getElementById(h);
    /* Wait a moment so this lands after showPage's own scroll to the top. */
    if(section)setTimeout(function(){section.scrollIntoView({behavior:'instant'});},60);
  }
  routeFromHash();
  window.addEventListener('hashchange',routeFromHash);
})();
/* Burnout explained: play the first road, then the closing line, once the page is open. */
if(document.getElementById('panelChronic')){
  setTimeout(()=>animateRoadSteps(document.getElementById('panelChronic')),350);
  setTimeout(()=>{const rf=document.getElementById('roadsReframe');if(rf)rf.classList.add('visible');},1200);
}
/* Interactive pieces: fit list (home), method path (Method), call steps (Contact). */
(function(){
  "use strict";
  var WORDS=['','one','two','three','four','five'];

  /* 1. Fit list */
  var fit=document.getElementById('fitCheck');
  if(fit){
    var picks=fit.querySelectorAll('.fit-pick');
    var countEl=document.getElementById('fitCount');
    var nextEl=document.getElementById('fitNext');
    var resultEl=document.getElementById('fitResult');
    picks.forEach(function(b){
      b.addEventListener('click',function(){
        b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));
        var n=fit.querySelectorAll('.fit-pick[aria-pressed="true"]').length;
        countEl.textContent=n?(n===picks.length?"That's all five.":"That's "+WORDS[n]+" of five."):'';
        nextEl.hidden=n<3;
        resultEl.classList.toggle('show',n>0);
      });
    });
  }

  /* 2. Method path */
  var mp=document.getElementById('mpath');
  if(mp){
    var svg=mp.querySelector('.mpath-lines');
    var Y=41,DIP=104;
    var CAPTIONS={
      1:"We start here, and we come back. Later work changes the map we drew first.",
      2:"Recovery work turns up things the first map missed, so we go back to Surface and redraw it.",
      3:"Sometimes a new habit won't hold because Stabilise work is unfinished. We go back and finish it."
    };
    var textEl=document.getElementById('mpathText');
    var jump=document.getElementById('mpathJump');
    var layout=function(){
      var w=mp.clientWidth;if(!w)return;
      var x1=w/6,x2=w/2,x3=w*5/6,o=5,top=Y+10;
      svg.setAttribute('viewBox','0 0 '+w+' 120');
      var arc=function(from,to){return 'M'+from+' '+top+' C'+from+' '+DIP+' '+to+' '+DIP+' '+to+' '+(top+2);};
      var head=function(x){return 'M'+(x-4)+' '+(top+9)+' L'+x+' '+(top+1)+' L'+(x+4)+' '+(top+9);};
      svg.querySelector('.mpath-fwd').setAttribute('d','M'+x1+' '+Y+' H'+x3);
      svg.querySelector('.mpath-back1').setAttribute('d',arc(x2-o,x1));
      svg.querySelector('.mpath-head1').setAttribute('d',head(x1));
      svg.querySelector('.mpath-back2').setAttribute('d',arc(x3,x2+o));
      svg.querySelector('.mpath-head2').setAttribute('d',head(x2+o));
    };
    layout();
    if('ResizeObserver' in window){new ResizeObserver(layout).observe(mp);}
    else{window.addEventListener('resize',layout);window.addEventListener('hashchange',function(){setTimeout(layout,50);});}
    var nodes=mp.querySelectorAll('.mpath-node');
    nodes.forEach(function(nd){
      nd.addEventListener('click',function(){
        var p=nd.getAttribute('data-phase');
        nodes.forEach(function(x){x.setAttribute('aria-pressed',String(x===nd));});
        mp.setAttribute('data-sel','0');void mp.offsetWidth;mp.setAttribute('data-sel',p);
        textEl.textContent=CAPTIONS[p];
        jump.hidden=false;jump.setAttribute('data-phase',p);
        for(var i=1;i<=3;i++){var c=document.getElementById('phaseCard'+i);if(c)c.classList.toggle('is-current',String(i)===p);}
      });
    });
    jump.addEventListener('click',function(){
      var c=document.getElementById('phaseCard'+jump.getAttribute('data-phase'));
      if(c)c.scrollIntoView({behavior:'smooth',block:'center'});
    });
  }

  /* 3. Call steps */
  var cs=document.getElementById('callSteps');
  if(cs){
    var steps=cs.querySelectorAll('.call-step');
    steps.forEach(function(li,idx){
      li.querySelector('.call-head').addEventListener('click',function(){
        steps.forEach(function(o,j){
          o.classList.toggle('open',o===li);
          o.classList.toggle('done',j<idx);
          o.querySelector('.call-head').setAttribute('aria-expanded',String(o===li));
        });
      });
    });
  }
})();
/* Two roads.
   Wide screens show both roads side by side with each step aligned to its partner.
   Narrow screens keep the toggle. The return loop on the Resolved road is sized here in both modes. */
(function(){
  "use strict";
  var split=document.getElementById('roadsSplit');
  var cycle=document.querySelector('#panelResolved .road-cycle');
  if(!split||!cycle)return;
  var loop=cycle.querySelector('.road-loop');
  var wide=window.matchMedia('(min-width: 1080px)');
  var panels=[document.getElementById('panelChronic'),document.getElementById('panelResolved')];

  function rows(panel){return panel.querySelectorAll('.road-step');}
  function outcome(panel){return panel.querySelector('.road-outcome');}

  function equalise(){
    var a=rows(panels[0]),b=rows(panels[1]),pairs=[];
    for(var i=0;i<Math.min(a.length,b.length);i++)pairs.push([a[i],b[i]]);
    pairs.push([outcome(panels[0]),outcome(panels[1])]);
    pairs.forEach(function(p){p[0].style.minHeight=p[1].style.minHeight='';});
    if(!wide.matches)return;
    pairs.forEach(function(p){
      var h=Math.max(p[0].getBoundingClientRect().height,p[1].getBoundingClientRect().height);
      p[0].style.minHeight=p[1].style.minHeight=Math.ceil(h)+'px';
    });
  }
  function measureLoop(){
    var nodes=cycle.querySelectorAll('.step-num');
    if(nodes.length<5||!cycle.offsetHeight)return;
    var c=cycle.getBoundingClientRect(),a=nodes[0].getBoundingClientRect(),b=nodes[4].getBoundingClientRect();
    var top=a.top+a.height/2-c.top,bottom=b.top+b.height/2-c.top;
    loop.style.top=top+'px';
    loop.style.height=(bottom-top)+'px';
    loop.style.width=Math.max(12,a.left-c.left-8)+'px';
  }
  /* On wide screens both roads reveal together, step by step. */
  function revealBoth(){
    if(!wide.matches)return;
    panels.forEach(function(panel){
      rows(panel).forEach(function(st,i){setTimeout(function(){st.classList.add('visible');},i*100);});
      setTimeout(function(){outcome(panel).classList.add('visible');},600);
    });
  }
  function layout(){revealBoth();equalise();measureLoop();}
  window.roadsLayout=layout;

  var lastW=0;
  function onResize(){var w=split.clientWidth;if(w===lastW)return;lastW=w;equalise();measureLoop();}
  if('ResizeObserver' in window)new ResizeObserver(onResize).observe(split);
  else window.addEventListener('resize',onResize);
  var onChange=function(){layout();};
  if(wide.addEventListener)wide.addEventListener('change',onChange);else if(wide.addListener)wide.addListener(onChange);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){equalise();measureLoop();});
})();
