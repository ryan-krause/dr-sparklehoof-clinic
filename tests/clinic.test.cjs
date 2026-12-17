// Run with node --test tests/clinic.test.cjs. No browser dependencies.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

function boot(w = 1170, h = 810) {
  const listeners = {};
  let now = 0, frame, timerId = 0;
  const timers = new Map();
  const storage = new Map();
  const gradient = { addColorStop() {} };
  const ctx = new Proxy({}, { get(target, key) {
    if (key in target) return target[key];
    return (...args) => {
      for (const a of args) if (typeof a === 'number') assert.ok(Number.isFinite(a), `${key}: nonfinite drawing coordinate`);
      if (String(key).startsWith('create')) return gradient;
    };
  }});
  function el() {
    const classes = new Set(['hidden']);
    return { style: {}, dataset: {}, innerHTML: '', textContent: '',
      classList: {add: x => classes.add(x), remove: x => classes.delete(x), contains: x => classes.has(x), toggle(x,b) { if (b) classes.add(x); else classes.delete(x); }},
      addEventListener(type, fn) { this[type] = fn; },
      querySelectorAll: () => [], getContext: () => ctx,
      getBoundingClientRect: () => ({left:0, top:0, width:w, height:h}), setPointerCapture() {},
    };
  }
  const ids = Object.fromEntries(['clinic-canvas','hud-needs','btn-refresh-clinic','dressup-popover','dressup-rows','btn-dressup-random','btn-dressup-close','heal-banner','heal-badge','heal-title'].map(id => [id,el()]));
  const sandbox = { console, Math, Set, Object, performance: {now: () => now},
    document: {hidden:false, getElementById:id => ids[id] || null, addEventListener:(t,f) => listeners[t]=f},
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    setTimeout:(fn,ms)=>{timers.set(++timerId,{fn,at:now+ms});return timerId;}, clearTimeout:id=>timers.delete(id),
    requestAnimationFrame:fn=>frame=fn,
    addEventListener:(t,f)=>listeners[t]=f, devicePixelRatio:2,
  };
  sandbox.window = sandbox;
  sandbox.ClinicAudio = new Proxy({}, {get:()=>()=>{}});
  vm.createContext(sandbox);
  for (const file of ['clinic','canvas','app']) {
    let source = fs.readFileSync(path.join(root,`js/${file}.js`),'utf8');
    if (file === 'canvas') source = source.replace('  return {\n    init,', '  window.inspectCanvas = () => ({state, doctorOutfit, shotState, wallDiag, balloonPump, xrayScanner, particles, patient, getLayout});\n  return {\n    init,');
    if (file === 'app') source = source.replace('  // Boot!', '  window.inspectClinic = () => ({clinic, save});\n  // Boot!');
    vm.runInContext(source,sandbox,{filename:`js/${file}.js`});
  }
  function advance(ms) {
    for (let i=0;i<ms;i+=16) {
      now+=16;
      for (const [id,t] of [...timers]) if (t.at<=now) {timers.delete(id);t.fn();}
      frame(now);
    }
  }
  function event(type,x,y,id=1) {
    const e={clientX:x,clientY:y,pointerId:id,button:0};
    if(type==='pointerdown') ids['clinic-canvas'][type](e); else listeners[type](e);
  }
  function tap(x,y) {event('pointerdown',x,y);event('pointerup',x,y);}
  function drag(x,y,tx,ty) {event('pointerdown',x,y);event('pointermove',tx,ty);event('pointerup',tx,ty);}
  function tool(id) {
    const l=sandbox.inspectCanvas().getLayout(), s=l.scale;
    const dest=[l.patientX,l.patientY];
    const drawer=l.cabinet.drawers.find(d=>d.tools.includes(id));
    if(drawer) {
      tap(drawer.x+20,drawer.y+drawer.h/2);advance(700);
      const x=drawer.trayX+drawer.trayW/drawer.tools.length*(drawer.tools.indexOf(id)+0.5),y=drawer.trayY+drawer.trayH/2;
      if(id==='shot') {
        tap(x,y);tap(l.magicVial.x,l.magicVial.y);advance(1200);
        event('pointerdown',...dest);advance(1300);event('pointerup',...dest);
      } else drag(x,y,...dest);
      // Close the drawer if still open.
      if(id!=='shot') {tap(drawer.x+20,drawer.y+drawer.h/2);advance(500);}
    } else if(id==='scale') tap(l.scaleX,l.tableY+18);
    else if(id==='height') tap(l.heightChartX,l.tableY-70);
    else if(id==='thermometer') drag(l.doctorX-35*s*2.26,l.doctorHeadY+76*s*2.26,...dest);
    else if(id==='stethoscope') drag(l.doctorX+16*s*2.26,l.doctorHeadY+104*s*2.26,...dest);
    else if(id==='ecg') drag(l.ecgUnit.leadsX,l.ecgUnit.leadsY,...dest);
    else if(id==='otoscope') drag(l.diagUnit.otoX,l.diagUnit.otoY,...dest);
    else if(id==='eyelight') drag(l.diagUnit.eyeX,l.diagUnit.eyeY,...dest);
    else if(id==='bp') {
      drag(l.bpUnit.cuffX,l.bpUnit.cuffY,...dest);
      for(let i=0;i<4;i++)tap(l.bpUnit.bulbX,l.bpUnit.bulbY);
    } else throw Error(`No interaction for ${id}`);
  }
  advance(1000);
  return {sandbox,ids,advance,event,tap,drag,tool,listeners};
}

for(const [w,h] of [[1170,810],[1342,1000]]) test(`all 16 cases complete through pointer handlers at ${w}x${h}`,()=>{
  const t=boot(w,h), {sandbox:s}=t;
  for(let i=0;i<s.ClinicData.CASES.length;i++) {
    assert.equal(s.inspectClinic().clinic.caseIdx,i);
    for(const id of s.ClinicData.CASES[i].needs) {
      t.tool(id);
      assert.ok(s.inspectClinic().clinic.treatedTools.has(id),`case ${i+1}: ${id} unreachable; treated=${[...s.inspectClinic().clinic.treatedTools]}`);
    }
    assert.ok(s.inspectClinic().clinic.healedCurrent,`case ${i+1} not healed`);
    t.advance(4500);
  }
  assert.equal(s.inspectClinic().save.healedCases.length,16);
});

test('cancel, secondary touches, reset, outfit and scanner regressions',()=>{
  const t=boot(),s=t.sandbox,l=s.inspectCanvas().getLayout();
  const x=l.diagUnit.otoX,y=l.diagUnit.otoY;
  t.event('pointerdown',x,y,1);
  t.event('pointermove',l.patientX,l.patientY,2);
  t.event('pointerup',l.patientX,l.patientY,2);
  assert.equal(s.inspectCanvas().wallDiag.draggingTool,'otoscope');
  t.event('pointercancel',x,y,1);
  t.event('pointerup',l.patientX,l.patientY,1);
  assert.equal(s.inspectClinic().clinic.treatedTools.size,0);
  t.event('pointerdown',x,y);t.ids['btn-refresh-clinic'].click();
  assert.equal(s.inspectCanvas().wallDiag.draggingTool,null);
  t.event('pointerup',l.patientX,l.patientY);
  assert.equal(s.inspectClinic().clinic.treatedTools.size,0);
  t.event('pointerdown',l.balloonTank.x,l.balloonTank.y);t.listeners.blur();
  assert.equal(s.inspectCanvas().balloonPump.active,false);
  t.tap(l.doctorX,l.doctorHeadY);t.tap(l.doctorX,l.doctorHeadY);
  assert.equal(s.inspectCanvas().doctorOutfit.glasses,'stars');
  s.ClinicCanvas.setPatientState({xrayOn:true});
  t.advance(100);
  const halfW=166*l.scale*1.35/2, halfH=194*l.scale*1.35/2;
  t.drag(l.patientX-halfW-12,l.patientY,0,0);t.advance(100);
  const scan=s.inspectCanvas().xrayScanner;
  assert.ok(scan.x-halfW>=26,'scanner handle stays on screen');
  assert.ok(scan.y-halfH>=160,'scanner close control stays below task panel');
  t.ids['btn-dressup-close'].click();
});
