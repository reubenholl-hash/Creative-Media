// Playhead — scroll position drives a fake video timeline + timecode readout
(function(){
  const fill = document.querySelector('.playhead-fill');
  const code = document.querySelector('.nav-code');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fmt(totalFrames){
    const fps = 24;
    const ff = totalFrames % fps;
    let s = Math.floor(totalFrames / fps);
    const hh = Math.floor(s / 3600); s %= 3600;
    const mm = Math.floor(s / 60); s %= 60;
    const pad = n => String(n).padStart(2,'0');
    return `${pad(hh)}:${pad(mm)}:${pad(s)}:${pad(ff)}`;
  }

  function update(){
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? (window.scrollY / max) : 0;
    if(fill) fill.style.width = (pct*100).toFixed(2) + '%';
    if(code) code.textContent = fmt(Math.round(pct * 60 * 24));
  }

  update();
  window.addEventListener('scroll', update, { passive:true });
  window.addEventListener('resize', update);

  // reveal on scroll
  const targets = document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window && !reduced){
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold:0.14 });
    targets.forEach(t=>io.observe(t));
  } else {
    targets.forEach(t=>t.classList.add('in'));
  }

  // mobile nav toggle
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if(toggle && links){
    toggle.addEventListener('click', ()=>{
      const open = links.classList.toggle('open');
      toggle.textContent = open ? 'Close' : 'Menu';
      toggle.setAttribute('aria-expanded', open);
    });
  }

  // custom rec cursor — desktop only, respects reduced motion
  if(!reduced && matchMedia('(hover:hover)').matches){
    const cur = document.createElement('div');
    cur.className = 'rec-cursor';
    document.body.appendChild(cur);
    window.addEventListener('mousemove', (e)=>{
      cur.classList.add('active');
      cur.style.left = e.clientX + 'px';
      cur.style.top = e.clientY + 'px';
    }, { passive:true });
    document.querySelectorAll('a, button, .frame-card').forEach(el=>{
      el.addEventListener('mouseenter', ()=>cur.classList.add('hover'));
      el.addEventListener('mouseleave', ()=>cur.classList.remove('hover'));
    });
    document.addEventListener('mouseleave', ()=>cur.classList.remove('active'));
  }
})();
