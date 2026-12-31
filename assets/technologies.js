for (const list of document.querySelectorAll('.technologies')) {
  const viewport=document.createElement('div');
  viewport.className='tech-window';
  viewport.tabIndex=0;
  viewport.setAttribute('role','group');
  viewport.setAttribute('aria-label','Technologies. Focus to read the full list.');
  const track=document.createElement('div');
  track.className='tech-track';
  list.before(viewport);
  viewport.append(track);
  track.append(list);
  track.style.setProperty('--duration',Math.max(16,list.offsetWidth/32)+'s');
  for(let i=0;i<3;i++){
    const copy=list.cloneNode(true);
    copy.setAttribute('aria-hidden','true');
    track.append(copy);
  }
  viewport.addEventListener('click',()=>{
    viewport.toggleAttribute('data-paused');
    viewport.blur();
  });
}
