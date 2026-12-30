(() => {
  const host = document.createElement('aside');
  host.setAttribute('aria-label', 'Mini game');
  document.body.append(host);
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `
    <style>
      :host{position:fixed;right:14px;bottom:max(14px,env(safe-area-inset-bottom));z-index:40;font:14px system-ui;color:#fff1fa}
      button,section{background:#321b30;color:inherit;border:1px solid #bf789d;border-radius:22px;box-shadow:0 6px 24px #18061e33}
      button{font:600 14px system-ui;cursor:pointer;padding:11px 15px;touch-action:none}
      button:hover,button:focus-visible,button:active{background:#914061}
      section{padding:12px;width:192px;max-height:80dvh;overflow:auto}
      header,footer{display:flex;align-items:center;justify-content:space-between;gap:5px}
      header button{padding:7px 10px}
      footer button{flex:1;font-size:18px}
      canvas{display:block;background:linear-gradient(#261427,#562642);border-radius:14px;margin:8px 0;width:100%}
      p{font-size:12px;text-align:center;margin:8px 0 2px}
      @media(max-width:600px){section{width:154px}}
    </style>
    <button id="open">✦ Play</button>
    <section hidden>
      <header><b>Star Hop</b><output>0</output><button id="pause" aria-label="Pause">Ⅱ</button><button id="close" aria-label="Close game">×</button></header>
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
    if(y>270){
      ended=true; run(false);
      get('p').textContent='Score '+score+' · Press ↻ to retry';
    } else frame=requestAnimationFrame(tick);
  }
  function run(on){
    cancelAnimationFrame(frame);running=on;dir=0;
    if(on && ended)reset();
    pause.textContent=ended?'↻':on?'Ⅱ':'▶';
    pause.setAttribute('aria-label',ended?'Replay':on?'Pause':'Resume');
    if(on){last=performance.now();frame=requestAnimationFrame(tick)}
  }
  launch.onclick=()=>{launch.hidden=true;panel.hidden=false;reset();board.focus({preventScroll:true});run(true)};
  pause.onclick=()=>run(!running);
  get('#close').onclick=()=>{run(false);panel.hidden=true;launch.hidden=false;launch.focus({preventScroll:true})};
  root.querySelectorAll('footer button').forEach((b,i)=>{
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);dir=i?1:-1};
    b.onlostpointercapture=()=>dir=0;
  });
  panel.onkeydown=e=>{
    if(e.key==='Escape')get('#close').click();
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();dir=e.key==='ArrowLeft'?-1:1;
    }
  };
  panel.onkeyup=()=>dir=0;
  panel.onfocusout=()=>dir=0;
  window.addEventListener('blur',()=>{if(running)run(false)});
})();
