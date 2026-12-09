(function(){
  const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  const ui = document.createElement('div');
  ui.id = 'mobUI';
  ui.style.cssText = `position:fixed;inset:0;pointer-events:none;z-index:15;display:${isTouch?'block':'none'}`;
  ui.innerHTML = `
    <div id="joyBase" style="position:fixed;bottom:24px;left:24px;width:120px;height:120px;border-radius:50%;background:#0f172a99;border:2px solid #38bdf888;pointer-events:auto;touch-action:none">
      <div id="joyKnob" style="position:absolute;top:38px;left:38px;width:44px;height:44px;border-radius:50%;background:#38bdf8cc;box-shadow:0 0 14px #38bdf8"></div>
    </div>
    <div style="position:fixed;bottom:22px;right:22px;display:grid;grid-template-columns:repeat(3,64px);gap:10px;pointer-events:auto;touch-action:none">
      <button id="mbGun" style="height:56px;border-radius:14px;border:1px solid #38bdf8;background:#0f172acc;color:#fff;font-weight:800;font-size:13px">🔫 Смена</button>
      <button id="mbEmp" style="height:56px;border-radius:14px;border:1px solid #c084fc;background:#0f172acc;color:#e9d5ff;font-weight:800;font-size:13px">⚡ ЭМИ</button>
      <button id="mbJmp" style="height:56px;border-radius:14px;border:1px solid #4ade80;background:#0f172acc;color:#bbf7d0;font-weight:800;font-size:13px">⬆️ Прыг</button>
      <button id="mbRay" style="height:64px;border-radius:14px;border:1px solid #38bdf8;background:#0f172acc;color:#7dd3fc;font-weight:800;font-size:13px">🔦 Маяк</button>
      <button id="mbUse" style="height:64px;border-radius:14px;border:1px solid #facc15;background:#ca8a04dd;color:#fff;font-weight:900;font-size:16px">✋ E</button>
      <button id="mbFire" style="height:64px;border-radius:14px;border:2px solid #ef4444;background:#dc2626ee;color:#fff;font-weight:900;font-size:15px">🔥 ОГОНЬ</button>
    </div>`;
  document.body.appendChild(ui);

  const jb = document.getElementById('joyBase'), jk = document.getElementById('joyKnob');
  let jId = null, firing = false, lookId = null, lx = 0, ly = 0;

  jb.addEventListener('touchstart', e => { e.preventDefault(); jId = e.changedTouches[0].identifier; moveJoy(e.changedTouches[0]); }, {passive:false});
  jb.addEventListener('touchmove', e => { e.preventDefault(); for(const t of e.changedTouches) if(t.identifier===jId) moveJoy(t); }, {passive:false});
  function resetJoy(){ jId = null; jk.style.transform = 'translate(0,0)'; kd.KeyW = kd.KeyS = kd.KeyA = kd.KeyD = 0; }
  jb.addEventListener('touchend', e => { for(const t of e.changedTouches) if(t.identifier===jId) resetJoy(); });
  jb.addEventListener('touchcancel', resetJoy);

  function moveJoy(t){
    const r = jb.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + r.height/2;
    let dx = t.clientX - cx, dy = t.clientY - cy;
    const dist = Math.hypot(dx, dy), max = 42;
    if(dist > max){ dx = (dx/dist)*max; dy = (dy/dist)*max; }
    jk.style.transform = `translate(${dx}px,${dy}px)`;
    kd.KeyW = dy < -12 ? 1 : 0;
    kd.KeyS = dy > 12 ? 1 : 0;
    kd.KeyA = dx < -12 ? 1 : 0;
    kd.KeyD = dx > 12 ? 1 : 0;
  }

  C.addEventListener('touchstart', e => {
    if(!run || paused || termOpen) return;
    for(const t of e.changedTouches){
      if(lookId === null){ lookId = t.identifier; lx = t.clientX; ly = t.clientY; }
    }
  }, {passive:true});
  C.addEventListener('touchmove', e => {
    if(!run || paused || termOpen) return;
    for(const t of e.changedTouches){
      if(t.identifier === lookId){
        tYaw -= (t.clientX - lx) * 0.0065;
        tPitch = Math.max(-0.65, Math.min(0.65, tPitch - (t.clientY - ly) * 0.005));
        lx = t.clientX; ly = t.clientY;
      }
    }
  }, {passive:true});
  C.addEventListener('touchend', e => { for(const t of e.changedTouches) if(t.identifier===lookId) lookId = null; });

  const mf = document.getElementById('mbFire');
  mf.addEventListener('touchstart', e => { e.preventDefault(); firing = true; shoot(); }, {passive:false});
  mf.addEventListener('touchend', () => firing = false);
  setInterval(() => { if(firing && run && !paused && !termOpen) shoot(); }, 110);

  document.getElementById('mbUse').addEventListener('touchstart', e => { e.preventDefault(); if(run && !paused) interact(); }, {passive:false});
  document.getElementById('mbEmp').addEventListener('touchstart', e => { e.preventDefault(); if(run && !paused) fireEmp(); }, {passive:false});
  document.getElementById('mbJmp').addEventListener('touchstart', e => { e.preventDefault(); if(run && !paused && jumps < 2){ vy = 5.1; jumps++; } }, {passive:false});
  document.getElementById('mbGun').addEventListener('touchstart', e => { e.preventDefault(); if(run && !paused) cycleGun(1); }, {passive:false});
  document.getElementById('mbRay').addEventListener('touchstart', e => { e.preventDefault(); if(run && !paused) beaconT = 4.5; }, {passive:false});
})();
