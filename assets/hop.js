(() => {
  const host = document.createElement('aside');
  host.setAttribute('aria-label', 'Mini game');
  const hero=document.getElementById('home');
  if(hero) hero.after(host);
  else document.querySelector('main').after(host);
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `
    <style>
      :host{position:fixed;right:0;top:50%;z-index:40;font:14px system-ui;color:#fff1fa}
      button,section{background:#321b30;color:inherit;border:1px solid #bf789d;border-radius:22px;box-shadow:0 6px 24px #18061e33}
      button{font:600 14px system-ui;cursor:pointer;padding:11px 15px;touch-action:none}
      button:hover,button:focus-visible,button:active{background:#914061}
      section{position:absolute;right:12px;top:50%;transform:translateY(-50%);transition:transform .32s ease,visibility .32s;
        padding:12px;width:clamp(176px,min(calc(var(--game-space) - 54px),65dvh - 100px),320px);
        max-height:86dvh;overflow:auto;box-shadow:0 14px 44px #13071133}
      section[inert]{transform:translate(110%,-50%);visibility:hidden}
      header,canvas{touch-action:pan-y;cursor:grab}
      header b{font-size:16px}
      #open{margin-right:12px;border-radius:999px;padding:12px 18px;background:#ffc5df;color:#321b30;border:1px solid #fff0f7;box-shadow:0 4px 18px #210c2038}
      #open:not([hidden]){display:flex;align-items:center;gap:8px}
      #open:hover,#open:focus-visible{background:#ffe3ef}
      #open{position:fixed;right:0;bottom:max(16px,env(safe-area-inset-bottom))}
      #close{font-size:18px}
      output{color:#ffe598;font-weight:700}
      @media(prefers-reduced-motion:reduce){section{transition:none}}
      header,footer{display:flex;align-items:center;justify-content:space-between;gap:5px}
      header button{padding:7px 10px}
      footer button{flex:1;font-size:18px}
      canvas{display:block;background:linear-gradient(#261427,#562642);border-radius:14px;margin:8px 0;width:100%}
      p{font-size:12px;text-align:center;margin:8px 0 2px}
      @media(max-width:959px), (max-height:520px) {
        :host{position:static;display:block;margin:0 auto;width:min(92%,354px)}
        section{position:static;transform:none;box-sizing:border-box;width:100%;max-height:none;
          display:grid;grid-template-columns:minmax(0,1fr);gap:10px;align-items:center;
          padding:12px;overflow:hidden;transition:none}
        section[inert]{display:none}
        header{grid-column:1/-1}
        canvas{margin:0;height:auto;aspect-ratio:192/248;touch-action:pan-y}
        footer{display:grid;grid-template-columns:1fr 1fr;gap:10px}
        footer button{height:54px;padding:0;font-size:21px;border-radius:17px}
        header button{min-width:44px;min-height:44px}
        p{align-self:start;font-size:13px;line-height:1.4;margin:0}
        #open{z-index:30;right:env(safe-area-inset-right,0px)}
      }
      @media(max-width:360px){section{gap:8px;padding:9px}}
      @media(max-height:600px){:host{max-width:clamp(186px,calc(75svh - 116px),334px)} section{padding:8px;gap:6px} footer button{height:44px} header b{font-size:14px}}
    </style>
    <button id="open" hidden aria-label="Play Star Hop" title="Play Star Hop"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3 1 15 8 3 15Z"/></svg>Play</button>
    <section inert>
      <header><b>Star Hop</b><output>0</output><button id="pause" aria-label="Pause">Ⅱ</button><button id="close" aria-label="Close Star Hop" title="Close game">×</button></header>
      <canvas width="384" height="496" tabindex="0" aria-label="Bounce up the platforms. Steer with left and right arrows."></canvas>
      <footer><button aria-label="Move left">←</button><button aria-label="Move right">→</button></footer>
      <p>Hold arrows to steer</p>
    </section>`;
  const get = s => root.querySelector(s);
  const panel=get('section'), launch=get('#open'), pause=get('#pause'), board=get('canvas');
  const ctx=board.getContext('2d');
  ctx.scale(2,2);
  let x,y,v,tiles,score,dir=0,last,frame,ended=false,running=false;
  function reset(){
    x=96; y=225; v=-290; score=0; ended=false;
    tiles=[96,145,76,39,110,155].map((x,i)=>({x,y:225-i*44,id:i}));
    get('output').value='0';
    get('p').textContent='Hold arrows to steer';
  }
  function tick(t){
    const dt=Math.min(.025,(t-last)/1000);
    last=t;
    x=Math.max(9,Math.min(183,x+dir*205*dt));
    const old=y;
    v+=630*dt; y+=v*dt;
    for(const tile of tiles){
      if(v>0 && old<=tile.y && y>=tile.y && Math.abs(x-tile.x)<30){
        y=tile.y; v=-290;
        score=Math.max(score,tile.id);
        get('output').value=String(score);
      }
    }
    if(y<94){
      for(const tile of tiles) tile.y+=94-y;
      y=94;
      if(tiles[0].y>256){
        tiles.shift();
        const top=tiles.at(-1);
        tiles.push({x:Math.max(25,Math.min(167,top.x+(Math.random()<.5?-1:1)*(34+Math.random()*42))),y:top.y-44,id:top.id+1});
      }
    }
    draw();
    if(y>270){
      ended=true; run(false);
      get("p").textContent="Score "+score+" · Press ↻ to retry";
    } else frame=requestAnimationFrame(tick);
  }
  function draw(){
    ctx.clearRect(0,0,192,248);
    ctx.fillStyle='#e7acc8';
    for(let i=1;i<32;i++)ctx.fillRect(i*73%192,i*i*11%248,1.4,1.4);
    ctx.shadowBlur=10; ctx.shadowColor='#ff9ccb';
    for(const tile of tiles){
      ctx.fillStyle=tile.id===score?'#ffe598':'#ffadd3';
      ctx.beginPath();ctx.roundRect(tile.x-23,tile.y,46,4,2);ctx.fill();
    }
    ctx.fillStyle='#ffe598';ctx.beginPath();
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5, r=i%2?6:12;
      ctx.lineTo(x+r*Math.sin(a),y-10-r*Math.cos(a));
    }
    ctx.closePath();ctx.fill();ctx.shadowBlur=0;
    ctx.fillStyle='#321b30';
    for(const dx of [-3,2])ctx.fillRect(x+dx,y-12,1.6,3);
  }
  function run(on){
    cancelAnimationFrame(frame);running=on;dir=0;
    if(on && ended)reset();
    pause.textContent=ended?'↻':on?'Ⅱ':'▶';
    pause.setAttribute('aria-label',ended?'Replay':on?'Pause':'Resume');
    if(on){last=performance.now();frame=requestAnimationFrame(tick)}
  }
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  function show(open,manual=false){
    panel.toggleAttribute('inert',!open);
    launch.hidden=open;

    document.body.classList.toggle('with-game',open);
    run(open && (manual || !reduced.matches));
    if(manual){

      (open?board:launch).focus({preventScroll:true});
    }
  }
  reset();
  draw();
  const compact=matchMedia('(max-width:959px), (pointer:coarse) and (max-height:520px)');
  function syncProjectGame(){
    const hide=!hero && compact.matches;
    host.style.display=hide?'none':'';
    show(!hide);
  }
  syncProjectGame();
  if(!hero) compact.addEventListener('change',syncProjectGame);
  launch.onclick=()=>{
    show(true,true);
    if(getComputedStyle(host).position==='static')host.scrollIntoView({block:'center'});
  };
  pause.onclick=()=>run(!running);
  get('#close').onclick=()=>show(false,true);
  for(const handle of [get('header'),board,launch]){
    let start;
    handle.addEventListener('pointerdown',e=>{
      if(e.target.closest('button') && handle!==launch)return;
      start=e.clientX;
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointerup',e=>{
      if(start===undefined)return;
      const dx=e.clientX-start;
      start=undefined;
      if(handle===launch && dx < -32)launch.click();
      if(handle!==launch && dx > 40)show(false,true);
    });
    handle.addEventListener('pointercancel',()=>start=undefined);
  }
  root.querySelectorAll('footer button').forEach((b,i)=>{
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(!running)run(true);dir=i?1:-1};
    b.onlostpointercapture=()=>dir=0;
  });
  const steer=e=>{
    if(panel.hasAttribute('inert') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)return;
    if(e.key==='Escape')get('#close').click();
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();if(!running)run(true);dir=e.key==='ArrowLeft'?-1:1;
    }
  };
  panel.onkeydown=steer;
  window.addEventListener('keydown',e=>{
    if(e.target===document.body || e.target===document.documentElement)steer(e);
  });
  window.addEventListener('keyup',e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key))dir=0;
  });
  panel.onfocusout=()=>dir=0;
  document.addEventListener('focusin',e=>{
    if(e.target.matches('textarea,input'))host.style.visibility='hidden';
  });
  document.addEventListener('focusout',()=>host.style.removeProperty('visibility'));
  window.addEventListener('blur',()=>{if(running)run(false)});
})();
