/* Motion briefing: 31 purpose-built 3D compositions for all 34 scenes.
   Contract: draw(visual, ctx, w, h, seconds, reduced, ox, oy [, viewport]).
   World geometry always goes through RIG3D; camera gestures remain real 3D.
   Animation is explanatory and deterministic, never live incident telemetry. */
window.VISUALS = (function () {
  'use strict';
  const R = window.RIG3D, C = R.C, A = R.a, TAU = R.TAU;
  const scenes = Object.create(null);
  const ease = v => 1 - Math.pow(1 - R.clamp(v, 0, 1), 3);
  const enter = (t, delay = 0, duration = .85) => ease((t - delay) / duration);
  const phase = (t, speed = .22, offset = 0) => ((t * speed + offset) % 1 + 1) % 1;
  const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  // Per-scene labels reuse geometry without importing another report's products or fixes.
  const textOption = (visual, key, index, fallback) =>
    typeof visual[key]?.[index] === 'string' ? visual[key][index] : fallback;

  function stage(ctx, w, h, t, options = {}) {
    const e = enter(t);
    const camera = R.cam(t, { pitch: 0.52, yaw: .22, pitchMin: 0.3,
      ...options, dist: (options.dist || 1000) + (1 - e) * 180 });
    const g = R.rig(ctx, camera, w, h);
    // A restrained instrument deck gives solids scale and grounded shadows.
    g.prism(0, 330, 0, 545, 8, 6, C.steel, { alpha: .16, edge: .20, rot: Math.PI / 6 });
    g.loop([0, 320, 0], 490, A(C.cyan, .12), { seg: 48, width: .8 });
    for (let i = -2; i <= 2; i++) {
      g.beam([-520, 320, i * 160], [520, 320, i * 160], A(C.cyan, .055), { width: .6, core: false });
      g.beam([i * 200, 320, -360], [i * 200, 320, 360], A(C.cyan, .055), { width: .6, core: false });
    }
    return g;
  }
  function label(g, p, text, tone = C.ink, size = 11, o = {}) {
    g.label(p, text, tone, size, { plate: true, ...o });
  }
  function heading(g, text, tone = C.steel) {
    label(g, [0, -350, 0], text, tone, 11, { priority: 2 });
  }
  function node(g, p, text, tone, t, i = 0, shape = {}) {
    const e = enter(t, i * .055);
    const [x, y, z] = p, hx = shape.hx || 60, hy = shape.hy || 42, hz = shape.hz || 42;
    // A dark machined body, luminous front inset and a separate plinth.
    g.box(x, y + hy + 12, z, hx + 10, 5, hz + 8, C.steel, { alpha: .42, edge: .24 });
    g.box(x, y + (1 - e) * 65, z, hx, Math.max(1, hy * e), hz, tone, { alpha: .88, edge: .65 });
    g.box(x - hx + 7, y, z - hz - 1, 2, Math.max(1, (hy - 8) * e), 1, tone, { alpha: .9, flat: true });
    for (let j = 0; j < 3; j++) g.beam([x + hx - 20, y - 20 + j * 12, z - hz - 2],
      [x + hx - 8, y - 20 + j * 12, z - hz - 2], A(tone, .6), { width: 1.3, core: false });
    if (text) label(g, [x, y - hy - 36, z], text, tone, shape.font || 11);
  }
  function wire(g, a, b, tone = C.cyan, width = 1.2) {
    g.beam(a, b, A(tone, .26), { width, core: false });
  }
  function flow(g, a, b, t, tone = C.cyan, offset = 0, speed = .22) {
    wire(g, a, b, tone);
    const k = phase(t, speed, offset);
    const tail = lerp(a, b, Math.max(0, k - .12)), head = lerp(a, b, k);
    g.beam(tail, head, A(tone, .75), { width: 2.2 });
    g.dot(head, 2.7, tone, { alpha: .9 });
  }
  function curve(g, a, b, t, tone, offset = 0, lift = 85) {
    const at = k => { const p = lerp(a, b, k); p[1] -= Math.sin(k * Math.PI) * lift; return p; };
    for (let i = 0; i < 12; i++) wire(g, at(i / 12), at((i + 1) / 12), tone);
    g.dot(at(phase(t, .2, offset)), 3, tone, { alpha: .9 });
  }
  function ring(g, p, r, tone = C.cyan, plane = 'xz') {
    g.loop(p, r, A(tone, .6), { plane, width: 1.2, seg: 48 });
  }
  function gate(g, p, tone, text) {
    g.box(...p, 9, 94, 80, tone, { alpha: .35, edge: .85, glow: true });
    for (let i = -2; i <= 2; i++) wire(g, [p[0] - 10, p[1] + i * 32, p[2] - 72], [p[0] - 10, p[1] + i * 32, p[2] + 72], tone);
    if (text) label(g, [p[0], p[1] - 128, p[2]], text, tone, 10);
  }
  function tick(g, p, tone = C.green, cross = false) {
    const [x,y,z] = p;
    if (cross) {
      g.beam([x-7,y-7,z],[x+7,y+7,z],tone,{width:2});
      g.beam([x+7,y-7,z],[x-7,y+7,z],tone,{width:2});
    } else {
      g.beam([x-9,y,z],[x-2,y+7,z],tone,{width:2});
      g.beam([x-2,y+7,z],[x+12,y-10,z],tone,{width:2});
    }
  }

  scenes.radar = (ctx,w,h,t) => {
    const g = stage(ctx,w,h,t,{pitch: 0.56,yaw:.16,pitchMin: 0.3});
    const y = 80, r = 425;
    g.prism(0,180,0,150,55,8,C.steel,{alpha:.65,edge:.35});
    g.prism(0,110,0,r+20,12,64,C.cyan,{alpha:.3,edge:.5});
    for(let i=1;i<=4;i++) ring(g,[0,y,0],r*i/4,C.cyan);
    for(let i=0;i<12;i++) {
      const a=i*TAU/12;
      wire(g,[Math.cos(a)*r*.15,y,Math.sin(a)*r*.15],[Math.cos(a)*r,y,Math.sin(a)*r],C.cyan);
    }
    const a=t*.48;
    for(let i=0;i<12;i++)g.band([0,y-2,0],0,r,a-i*.035,a-(i+1)*.035,C.green,{seg:1,alpha:(1-i/12)*.17});
    g.beam([0,y-4,0],[Math.cos(a)*r,y-4,Math.sin(a)*r],C.green,{width:2});
    for(let i=0;i<5;i++) {
      const ang=i*2.399, rad=150+i*43;
      const p=[Math.cos(ang)*rad,y-18,Math.sin(ang)*rad];
      g.octa(...p,8,i===2?C.amber:C.cyan,{alpha:.8});
      wire(g,p,[p[0],y-95,p[2]],C.cyan);
    }
    heading(g,'OCTOBER 2026 / INCIDENT BRIEFING',C.cyan);
    label(g,[0,265,260],'DISCLOSURE → EXPOSURE → RESPONSE',C.steel,10);
    g.flush();
  };

  scenes.timeline = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{yaw:.08,pitch: 0.52});
    const marks=o.marks||[], n=marks.length;
    wire(g,[-500,200,0],[500,200,0],C.amber,3);
    marks.forEach((name,i)=>{
      const x=-470+i*940/Math.max(1,n-1), e=enter(t,i*.12);
      g.box(x,200-115*e,0,3,115*e+1,3,i===n-1?C.green:C.amber,{alpha:.9});
      node(g,[x,-65,-10],null,i===n-1?C.green:C.cyan,t,i,{hx:38,hy:22,hz:28});
      label(g,[x,-135,0],name,i===n-1?C.green:C.ink,12);
      if(i<n-1)flow(g,[x,200,0],[x+940/Math.max(1,n-1),200,0],t,C.amber,i*.23);
    });
    heading(g,'DISCLOSURE TIMELINE');
    label(g,[-240,270,0],'SILENCE',C.amber,11); label(g,[470,270,0],'PUBLIC',C.green,11);
    g.flush();
  };

  scenes.grid = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.62,yaw:-.12,pitchMin: 0.34});
    const cols=o.cols||9, rows=o.rows||5, gap=86, hot=new Set(o.hot||[]);
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++) {
      const i=row*cols+col, hit=hot.has(i), x=(col-(cols-1)/2)*gap, z=(row-(rows-1)/2)*gap;
      const rise=enter(t,(row+col)*.025), height=hit?105+12*Math.sin(t*1.4+i):22;
      g.box(x,140-height*rise/2,z,28,Math.max(1,height*rise/2),28,hit?C.red:C.cyan,{alpha:hit?.92:.46,edge:hit?.9:.3});
      if(hit) { g.octa(x,110-height,z,7,C.red,{alpha:.9});wire(g,[x,140-height,z],[x,-110-height,z],C.red); }
    }
    // A scan plane shows an inspection, not new infections appearing over time.
    const z=-rows*gap/2+phase(t,.12)*rows*gap;
    g.beam([-cols*gap/2,152,z],[cols*gap/2,152,z],A(C.cyan,.65),{width:1.6});
    heading(g,'DEPENDENCY INSPECTION',C.cyan);
    label(g,[0,260,260],`${cols*rows} CELLS / ${hot.size} HIGHLIGHTED`,C.steel,10);
    g.flush();
  };

  scenes.fanout = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.18});
    const hub=[0,-90,0], n=o.nodes||14;
    node(g,hub,'CUSTOMER DB',C.amber,t,0,{hx:95,hy:58,hz:66});
    ring(g,[0,145,0],410,C.cyan);
    for(let i=0;i<n;i++) {
      const a=i*TAU/n, p=[Math.cos(a)*430,130,Math.sin(a)*350];
      node(g,p,null,C.cyan,t,i,{hx:19,hy:22,hz:19});
      curve(g,hub,p,t,C.cyan,i/n,65);
    }
    heading(g,'ONE DATABASE / MANY DEPENDENCIES');
    g.flush();
  };

  scenes.keys = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.12});
    const n=o.count||8, weak=o.weakIndex==null?3:o.weakIndex;
    for(let i=0;i<n;i++) {
      const x=(i-(n-1)/2)*128, y=i===weak?30:0, tone=i===weak?C.red:C.cyan;
      ring(g,[x,y-60,0],27,tone,'xy');
      g.box(x,y+5,0,9,42,12,tone,{alpha:.9,edge:.8});
      for(let j=0;j<2;j++)g.box(x+16,y+15+j*19,0,12,5,12,tone,{alpha:.9});
      label(g,[x,150,0],i===weak?'WEAK':`CA-${i+1}`,tone,10);
      wire(g,[x,-145,0],[x,y-90,0],C.steel);
      if(i===weak) {tick(g,[x,y-60,-30],C.red,true); ring(g,[x,20,0],68+8*Math.sin(t*1.2),C.red,'xy');}
    }
    wire(g,[-500,-145,0],[500,-145,0],C.steel);
    heading(g,'ONE WEAK KEY / SHARED TRUST',C.amber);
    g.flush();
  };

  scenes.ladder = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:-.18});
    const steps=o.steps||[], n=steps.length, gap=Math.min(240,920/Math.max(1,n-1));
    steps.forEach((name,i)=>{
      const x=(i-(n-1)/2)*gap, y=190-i*52, z=(i-(n-1)/2)*24, tone=i===o.hot?C.amber:C.cyan;
      g.box(x,y,z,Math.min(88,gap*.4),14+enter(t,i*.06)*4,60,tone,{alpha:.85,edge:.65});
      label(g,[x,y-64,z],name,tone,11);
      wire(g,[x,y+18,z],[x,290,z],C.steel);
      if(i<n-1)flow(g,[x,y,z],[x+gap,y-52,z+24],t,C.green,i*.12);
    });
    heading(g,'RELEASE LINES / VERSION HISTORY');
    g.flush();
  };

  scenes.matrix = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.62,yaw:-.25,pitchMin: 0.34});
    const cols=o.cols||11, rows=o.rows||5, n=cols*rows;
    for(let i=0;i<n;i++) {
      const x=(i%cols-(cols-1)/2)*75,z=(Math.floor(i/cols)-(rows-1)/2)*80;
      const on=enter(t,i*.009), last=i===n-1, tone=last&&o.swap?C.green:C.amber;
      g.box(x,130-on*24,z,27,8+on*16,27,tone,{alpha:.35+on*.45,edge:.5});
    }
    heading(g,'PATCH MATRIX / VERIFY THE EXACT BUILD',C.cyan);
    if(o.swap) {
      label(g,[-235,270,220],'AFFECTED 21.0.12.1',C.red,11);
      label(g,[235,270,220],'FIXED 21.0.13',C.green,11);
    }
    g.flush();
  };

  scenes.chain = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.08});
    const nodes=o.nodes||[], n=nodes.length;
    const pts=nodes.map((_,i)=>[(i-(n-1)/2)*230,(i%2?70:-40),0]);
    pts.forEach((p,i)=>{
      node(g,p,nodes[i],i===n-1?C.amber:C.cyan,t,i,{hx:50,hy:45,hz:45});
      label(g,[p[0],p[1]+100,0],String(i+1).padStart(2,'0'),C.steel,10);
      if(i<n-1)flow(g,p,pts[i+1],t,C.red,i*.14,.3);
    });
    heading(g,'CAPABILITY CHAIN',C.red);
    if(o.deadline)label(g,[460,240,0],'DUE 10-23',C.red,12);
    g.flush();
  };

  scenes.clock = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.15});
    const r=270, centre=[-120,-10,0];
    g.prism(...centre,r+30,24,64,C.cyan,{alpha:.5,edge:.5,axis:'z'});
    ring(g,[-120,-10,-28],r,C.cyan,'xy');
    for(let i=0;i<24;i++) {
      const a=i*TAU/24, r0=i%6===0?r-30:r-12;
      g.beam([-120+Math.cos(a)*r0,-10+Math.sin(a)*r0,-30],[-120+Math.cos(a)*r,-10+Math.sin(a)*r,-30],A(C.cyan,.6),{width:1,core:false});
    }
    const a=-Math.PI/2+phase(t,.035)*TAU;
    g.beam([-120,-10,-35],[-120+Math.cos(a)*(r-40),-10+Math.sin(a)*(r-40),-35],C.amber,{width:2});
    g.dot([-120,-10,-36],5,C.amber);
    label(g,[-120,75,-40],'6h17m',C.red,29,{bold:true,priority:1});
    (o.marks||[]).forEach((m,i)=>{
      const p=[360,-165+i*145,0];node(g,p,m[0],i===0?C.red:C.green,t,i,{hx:55,hy:20,hz:25});
      const angle=-Math.PI/2+m[1]*TAU;
      const mark=[-120+Math.cos(angle)*r,-10+Math.sin(angle)*r,-32];
      g.dot(mark,4,i===0?C.red:C.green,{alpha:.9});
      wire(g,mark,p,i===0?C.red:C.green);
    });
    heading(g,'THE EXPOSURE WINDOW',C.red);g.flush();
  };

  scenes.packages = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.12});
    const hub=[0,-80,0], items=o.items||[];
    node(g,hub,'CREDENTIALS',C.amber,t,0,{hx:85,hy:50,hz:60});
    ring(g,[0,160,0],410,C.red);
    items.forEach((name,i)=>{
      const a=i*TAU/items.length-.4, p=[Math.cos(a)*440,100,Math.sin(a)*320];
      node(g,p,name,C.cyan,t,i,{hx:43,hy:23,hz:30,font:10});
      // Compromised packages can collect a shared secret.
      curve(g,p,hub,t,C.red,i/items.length,40);
    });
    heading(g,'PACKAGE TRUST / SHARED SECRETS',C.amber);g.flush();
  };

  scenes.pillars = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.14});
    ['RAILWAY','ZEABUR','OPENCODE'].forEach((name,i)=>{
      const x=(i-1)*330;
      node(g,[x,95,0],name,C.cyan,t,i,{hx:90,hy:125,hz:65});
      for(let j=0;j<4;j++)g.box(x,10+j*50,-68,65,13,3,C.cyan,{alpha:.2,edge:.2});
      flow(g,[x,-230,0],[x,150,0],t,C.amber,i*.23);
      wire(g,[x,-230,0],[0,-230,0],C.amber);
    });
    heading(g,'AI PROVIDER KEYS',C.amber);g.flush();
  };

  scenes.dns = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.18});
    const core=[0,-10,0];
    node(g,core,'named / GSS-TSIG',C.amber,t,0,{hx:95,hy:68,hz:68});
    const n=o.clients||7;
    for(let i=0;i<n;i++) {
      const a=i*TAU/n, p=[Math.cos(a)*430,130,Math.sin(a)*330];
      node(g,p,null,C.steel,t,i,{hx:24,hy:26,hz:25});
      flow(g,p,core,t,i%2?C.red:C.cyan,i/n,.35);
    }
    ring(g,[0,100,0],170+phase(t,.2)*65,C.red);
    heading(g,'QUERY REPLAY → MEMORY CORRUPTION',C.red);g.flush();
  };

  scenes.leak = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.12});
    const ids=o.ids||[];
    g.box(-420,0,0,12,270,65,C.cyan,{alpha:.5});
    g.box(420,0,0,12,270,65,C.red,{alpha:.5});
    ids.forEach((id,i)=>{
      const y=-225+i*90;
      flow(g,[-405,y,0],[405,y,0],t,C.red,i*.13,.25);
      label(g,[0,y-25,0],'ZDI-CAN-'+id,C.ink,11);
      g.octa(420,y,-20,8,C.red,{alpha:.85});
    });
    label(g,[-420,-315,0],'PRIVATE',C.cyan,12);label(g,[420,-315,0],'PUBLIC LKML',C.red,12);
    label(g,[0,300,0],'EMBARGO LOST',C.red,13);g.flush();
  };

  scenes.bars = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:-.18});
    const values=o.values||[104,1], names=o.labels||[], max=Math.max(...values);
    values.forEach((v,i)=>{
      const x=(i-.5)*440, height=(v/max)*420*enter(t,i*.15), tone=i?C.red:C.amber;
      g.box(x,260-height/2,0,90,Math.max(2,height/2),90,tone,{alpha:.9,edge:.75});
      for(let j=0;j<=4;j++)wire(g,[x-100,260-j*105,110],[x+100,260-j*105,110],C.steel);
      label(g,[x,220-height,-100],String(v),tone,30,{bold:true,priority:1});
      label(g,[x,300,100],names[i]||'',C.steel,11);
    });
    heading(g,'14 DAYS / DIFFERENT MEASURES',C.amber);g.flush();
  };

  scenes.core = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.18});
    g.prism(0,0,0,170,85,6,C.cyan,{alpha:.7,edge:.8,rot:Math.PI/6});
    g.prism(0,-12,0,110,86,6,C.amber,{alpha:.6,edge:.8,rot:Math.PI/6});
    const parts=o.parts||[];
    parts.forEach((name,i)=>{
      const a=i*TAU/6-Math.PI/2, p=[Math.cos(a)*430,Math.sin(a)*240,0],panic=name==='SLAB';
      node(g,p,name,panic?C.steel:C.cyan,t,i,{hx:32,hy:30,hz:30});
      flow(g,p,[0,0,0],t,panic?C.amber:C.red,i*.13,.22);
    });
    label(g,[0,-10,-120],'KERNEL',C.ink,17,{bold:true,priority:1});
    flow(g,[0,70,0],[0,265,200],t,C.amber,0,.22);
    label(g,[0,270,210],'HOST ROOT / 5 OF 6',C.amber,12);
    heading(g,'SIX KERNEL SUBSYSTEMS',C.cyan);
    if(o.fixed)label(g,[0,365,200],o.fixed,C.green,9);
    g.flush();
  };

  scenes.channels = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.10});
    const names=o.labels||['PUBLISHED','MODIFIED','FEEDS','OSS-SEC'];
    names.forEach((name,i)=>{
      const x=-420+i*280, tone=i===3?C.green:C.cyan;
      g.box(x,20,0,72,210,65,tone,{wire:true,alpha:0,edge:.55});
      label(g,[x,-260,0],name,tone,10);
      const y=-180+phase(t,.14,i*.15)*400;
      g.box(x,y,0,66,2,60,tone,{alpha:.6,edge:.65});
      for(let j=0;j<5;j++)g.box(x,-130+j*70,0,42,3,3,tone,{alpha:.3});
    });
    const k=phase(t,.13), caught=k>.65;
    const p=[caught?420:-280,-150+k*330,-95];
    g.octa(...p,17,caught?C.green:C.red,{alpha:.9});
    label(g,[p[0],p[1]-45,p[2]],caught?'CAUGHT':'MISSED',caught?C.green:C.red,11);
    label(g,[0,300,0],'DISCLOSURE CHANNELS MATTER',C.amber,12);g.flush();
  };

  scenes.stack = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.18});
    const cards=o.cards||[];
    cards.forEach((card,i)=>{
      const y=-220+i*84, x=(i%2?20:-20)+Math.sin(t*.65+i)*5, z=i*12;
      g.box(x,y,z,420,30,15,card.sev==='crit'?C.red:C.amber,{alpha:.66,edge:.4});
      label(g,[x-390,y,z-18],card.name,C.ink,11,{align:'left'});
      label(g,[x+390,y,z-18],card.cve?'→ '+card.fix:card.fix+' / NO CVE',card.cve?C.green:C.amber,10,{align:'right'});
    });
    heading(g,'58 ADVISORIES / 24 HOURS',C.cyan);g.flush();
  };

  scenes.decode = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.08});
    const core=[80,-40,0], out=[470,-40,0];
    [[-440,-200,0],[-440,45,0]].forEach((p,i)=>{
      node(g,p,i?'express / raw':'fetch RESPONSE',C.cyan,t,i,{hx:70,hy:35,hz:35,font:10});
      flow(g,p,core,t,C.amber,i*.4,.25);
    });
    node(g,core,'BROTLI DECODER',C.red,t,2,{hx:100,hy:80,hz:65});
    node(g,out,'PROCESS',C.red,t,3,{hx:45,hy:45,hz:45});
    flow(g,core,out,t,C.red,.2,.25);
    label(g,[470,85,0],'MARKER FILE',C.red,11);
    node(g,[-330,250,0],'bare http server',C.steel,t,4,{hx:85,hy:25,hz:35,font:10});
    wire(g,[-220,250,0],[-80,250,0],C.steel);tick(g,[-60,250,0],C.steel,true);
    label(g,[150,255,0],'NO INFLATE / NO DECODER',C.steel,10);
    heading(g,'CRAFTED BLOCK → NATIVE DECODER',C.amber);g.flush();
  };

  scenes.before = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.08});
    const y=150, patch=240;
    wire(g,[-490,y,0],[510,y,0],C.steel,2);
    gate(g,[patch,y,0],C.green,'PATCH');
    [['10.17',-460],['10.21 02:00',-90],['10.21 14:00',240],['10.22',470]].forEach(([name,x])=>{
      wire(g,[x,y-10,0],[x,y+16,0],C.steel);label(g,[x,240,0],name,x===patch?C.green:C.steel,10);
    });
    ring(g,[-460,y-10,0],26+4*Math.sin(t*1.2),C.amber,'xy');
    for(let i=0;i<5;i++)flow(g,[-160,y-20-i*12,0],[patch-18,y-20-i*12,0],t,C.red,i*.14,.3);
    label(g,[-250,-150,0],'482,342',C.amber,32,{bold:true,priority:1});
    label(g,[-250,-80,0],'REQUESTS / FIRST 24 H',C.steel,11);
    label(g,[-250,-20,0],'ATTEMPTS ≠ COMPROMISES',C.amber,10);
    heading(g,'FOUR DAYS BEFORE THE ADVISORY',C.amber);g.flush();
  };

  scenes.funnel = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.12});
    const cards=o.cards||[
      {id:'CVE-2026-111497',score:'9.2',kind:'CVSS 4.0'},
      {id:'CVE-2026-114625',score:'9.9',kind:'CNA'},
      {id:'CVE-2026-91637',score:'9.9',kind:'CNA'}];
    g.box(130,-10,0,10,235,85,C.cyan,{alpha:.35,edge:.8});
    cards.forEach((card,i)=>{
      const k=phase(t,.22,i*.23), x=-330+Math.sin(k*Math.PI)*250, y=-175+i*130;
      g.box(x,y,0,140,25,15,C.amber,{alpha:.8,edge:.65});
      label(g,[x,y, -20],card.kind+' / '+card.score,C.amber,11);
      wire(g,[x+145,y,0],[112,y,0],C.red);
    });
    label(g,[365,-120,0],'0 ROWS',C.red,24,{bold:true,priority:1});
    label(g,[365,-55,0],'CNA / CVSS 4.0',C.steel,10);
    flow(g,[-440,260,0],[430,260,0],t,C.green,0,.22);
    label(g,[0,310,0],'PRIMARY SCORE → PASS',C.green,10);
    heading(g,'cvssV3Severity=CRITICAL',C.cyan);g.flush();
  };

  scenes.ledger = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.12});
    const rows=o.rows||[
      {name:'ARISTA VELOCLOUD',figure:'9.9',tone:'red'}, {name:'LINUX KSMBD',figure:'9.0',tone:'amber'},
      {name:'CAPCOM ID',figure:'11,774,247',tone:'amber'}, {name:'ONAMAE DESKTOP CLOUD',figure:'26,739',tone:'amber'}];
    rows.forEach((row,i)=>{
      const y=-190+i*130, tone=C[row.tone]||C.amber;
      g.box(0,y,0,490,40,16,C.steel,{alpha:.5,edge:.25});
      label(g,[-455,y-8,-20],row.name,C.ink,11,{align:'left'});
      label(g,[280,y-8,-20],row.figure,tone,16,{align:'right',bold:true});
      flow(g,[310,y,0],[450,y,0],t,C.green,i*.2,.22);
      tick(g,[465,y,-20],C.green);
    });
    heading(g,'NEWS → PRIMARY SOURCE',C.cyan);
    label(g,[0,320,0],'FIGURES KEEP THEIR ORIGINAL MEANING',C.steel,10);g.flush();
  };

  scenes.checklist = (ctx,w,h,t,o) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.08});
    const conditions=o.conditions||['handler = php_binary','ini_set → php','before session_start','upload_progress on'];
    [-285,285].forEach((x,col)=>{
      const tone=col?C.green:C.red;
      label(g,[x,-280,0],col?'MITIGATED':'EXPOSED',tone,13);
      conditions.forEach((text,i)=>{
        const y=-165+i*100;
        g.box(x,y,0,215,28,18,tone,{alpha:.52+enter(t,i*.1)*.25,edge:.5});
        if(w>=500)label(g,[x-195,y,-22],text,C.ink,10,{align:'left'});
        else if(col===0)label(g,[0,y,-35],text,C.ink,10);
        tick(g,[x+190,y,-25],tone,col&&i===conditions.length-1);
      });
    });
    label(g,[0,260,0],'session.upload_progress.enabled = 0',C.green,12,{priority:1});
    heading(g,'FOUR CONDITIONS / ONE LINE',C.amber);g.flush();
  };

  scenes.intelConfluence = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.1});
    const names=['NVD','GHSA','KEV','JVN','FEEDS'];
    names.forEach((name,i)=>{
      const x=-450+i*225, p=[x,-170,(i%2)*80];
      node(g,p,name,i===2?C.red:C.cyan,t,i,{hx:50,hy:30,hz:40});
      curve(g,p,[0,95,0],t,i===2?C.red:C.cyan,i*.17,40);
    });
    for(let i=0;i<3;i++)g.prism(0,100+i*35,0,155+i*12,12,6,C.amber,{alpha:.8-i*.17,edge:.7,rot:Math.PI/6});
    label(g,[0,80,-125],'24',C.amber,38,{bold:true,priority:1});
    label(g,[0,260,0],'REVIEWED GROUPS',C.ink,12);
    heading(g,'COLLECT / CROSS-CHECK / PRIORITIZE',C.cyan);g.flush();
  };

  scenes.exploitIsolation = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.10});
    [['ARISTA VCO','VALID SESSION'],['COLLABORA','BUILT-IN CODE / NO AUTH']].forEach(([name,condition],i)=>{
      const y=-120+i*280;
      node(g,[-390,y,0],name,C.red,t,i,{hx:75,hy:40,hz:40});
      gate(g,[0,y,0],C.green,null);
      flow(g,[-310,y,0],[-25,y,0],t,C.red,i*.3,.35);
      node(g,[365,y,0],'PATCHED',C.green,t,i,{hx:80,hy:50,hz:45});
      wire(g,[20,y,0],[275,y,0],C.green);
      label(g,[-365,y+95,0],condition,C.steel,10);
      label(g,[365,y+100,0],'UPDATE + INVESTIGATE',C.green,10);
    });
    heading(g,'EXPLOITED / PATCH AND TRIAGE',C.red);g.flush();
  };

  scenes.packageBoundaries = (ctx,w,h,t,v={}) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.15});
    ['PILLOW','WASMTIME','LARAVEL','ECHO'].forEach((name,i)=>{
      const x=-420+i*280, tone=[C.amber,C.cyan,C.green,C.amber][i];
      g.box(x,20,0,100,135,75,tone,{alpha:.58,edge:.6});
      g.box(x,20,-10,64,85,55,tone,{wire:true,edge:.8});
      label(g,[x,-175,0],textOption(v,'labels',i,name),tone,12);
      const k=phase(t,.16,i*.17);
      g.octa(x,-30+k*75,-95,16,C.red,{alpha:.9});
      label(g,[x,220,0],textOption(v,'details',i,['IMAGE','WASM','TOKEN','PROXY'][i]),C.steel,11);
      tick(g,[x,130,-78],C.green);
    });
    heading(g,v.heading??'FOUR PACKAGES / FOUR BOUNDARIES');g.flush();
  };

  scenes.bundledLayers = (ctx,w,h,t,v={}) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.26});
    const layers=[['APP INPUT','REGEXP','ONIGMO'],['MODULE','BUNDLED','BROTLI'],['REQUEST','DIRECTIVES','WORKER']];
    ['RUBY','PERL','NGINX'].forEach((name,i)=>{
      const x=(i-1)*340;
      label(g,[x,-255,0],textOption(v,'labels',i,name),C.ink,14);
      layers[i].forEach((text,j)=>{
        const y=-70+j*110, tone=j===1?C.amber:C.cyan;
        g.box(x,y,0,120,20,100,tone,{alpha:.8,edge:.7});
        label(g,[x,y,-110],typeof v.layers?.[i]?.[j] === 'string' ? v.layers[i][j] : text,tone,11);
      });
      const y=-125+phase(t,.13,i*.2)*340;
      g.box(x,y,0,128,1.5,108,C.green,{alpha:.5,edge:.9});
    });
    heading(g,v.heading??'PATCH THE COPY THAT ACTUALLY RUNS',C.green);g.flush();
  };

  scenes.agentPermissions = (ctx,w,h,t,v={}) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.14});
    node(g,[0,0,0],v.centerLabel??'AGENT',C.amber,t,0,{hx:60,hy:60,hz:60});
    const targets=[[-425,-170,'AUTH','IDENTITY'],[425,-170,'TLS','TRANSPORT'],[-425,170,'VAULT','SCOPE'],[425,170,'MODEL','INPUT']];
    targets.forEach(([x,y,name,tag],i)=>{
      const dest=[x,y,0], mid=[x*.53,y*.53,0];
      node(g,dest,textOption(v,'labels',i,tag),C.cyan,t,i,{hx:65,hy:35,hz:40,font:10});
      ring(g,mid,34,C.green,'xy');
      flow(g,[0,0,0],mid,t,C.amber,i*.19,.25);
      wire(g,mid,dest,C.green);
      label(g,[mid[0],mid[1]+(y<0?-60:65),0],textOption(v,'details',i,name),C.green,11);
    });
    heading(g,v.heading??'AUTHORITY MUST PASS EVERY GATE',C.amber);g.flush();
  };

  scenes.domesticRoutes = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch: 0.6,yaw:.10,pitchMin: 0.3});
    // A locator only: the cards are product groups, never incident cities.
    const islands=[
      [[50,-177],[74,-190],[110,-164],[101,-140],[73,-143],[57,-125],[38,-140]],
      [[58,-127],[74,-106],[60,-77],[42,-54],[33,-19],[8,4],[-17,15],[-30,43],[-65,57],[-85,83],[-125,92],[-158,114],[-195,114],[-211,99],[-184,79],[-143,73],[-108,57],[-89,28],[-47,12],[-26,-13],[4,-25],[17,-58],[43,-84]],
      [[-149,115],[-116,112],[-101,126],[-136,142],[-160,133]],
      [[-207,117],[-177,131],[-181,160],[-207,184],[-230,168],[-227,139]]
    ];
    const map=([x,z],y=100)=>[(x+65)*1.65,y,z*1.65];
    for(const island of islands) {
      g.quad(island.map(p=>map(p,119)),A(C.cyan,.25),{fill:A(C.cyan,.08)});
      g.quad(island.map(p=>map(p)),A(C.cyan,.7),{fill:A(C.cyan,.10)});
      for(let i=0;i<island.length;i++)wire(g,map(island[i]),map(island[i],119),C.cyan);
    }
    const groups=[[-430,-120,0,'LDAP'],[-400,150,140,'LIFF'],[390,110,100,'WEB / API']];
    groups.forEach(([x,y,z,name],i)=>{
      const p=[x,y,z];node(g,p,name,C.amber,t,i,{hx:60,hy:35,hz:40,font:10});
      flow(g,p,[60,70,0],t,C.cyan,i*.24,.2);
    });
    gate(g,[200,100,120],C.green,null);
    heading(g,'JAPAN / PRODUCT AND ACCESS REVIEW',C.cyan);
    label(g,[0,300,220],'SCHEMATIC LOCATOR / NOT INCIDENT LOCATIONS',C.steel,9);g.flush();
  };

  scenes.firmwareFleet = (ctx,w,h,t,v={}) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.06});
    const lines=['10.8','10.7','10.4','8.13','8.10'];
    const fixes=['10.8.1.2','10.7.2.7','10.4.1.14','8.13.3.1','8.10.0.24'];
    lines.forEach((name,i)=>{
      const x=-560+i*280;
      node(g,[x,70,0],textOption(v,'labels',i,name),C.cyan,t,i,{hx:70,hy:135,hz:65,font:11});
      label(g,[x,260,0],textOption(v,'details',i,fixes[i]),C.green,10);
      for(let j=0;j<5;j++) {
        g.box(x,-25+j*47,-68,51,13,2,C.cyan,{alpha:.25,edge:.4});
        g.dot([x+40,-25+j*47,-73],1.8,C.green,{glow:false});
      }
      const y=-70+phase(t,.13,i*.15)*275;
      g.beam([x-70,y,-72],[x+70,y,-72],C.green,{width:1.5});
    });
    heading(g,v.heading??'HPE AOS / 72 CVEs / 8 MAX-SCORE',C.amber);
    label(g,[0,320,0],v.footer??'MATCH THE RELEASE LINE / NOT DEVICE COUNT',C.steel,10);g.flush();
  };

  scenes.trustRenewal = (ctx,w,h,t,v={}) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.14});
    ['CERTIFICATE','SECURE BOOT','CREDENTIALS'].forEach((name,i)=>{
      const x=(i-1)*350;
      node(g,[x,-40,0],textOption(v,'labels',i,name),C.cyan,t,i,{hx:112,hy:100,hz:30,font:11});
      ring(g,[x,-40,-40],36,C.green,'xy');tick(g,[x,-40,-43]);
      flow(g,[x,70,0],[x,175,100],t,C.steel,i*.2,.18);
      g.box(x,210,100,52,18,24,C.steel,{wire:true,edge:.4});tick(g,[x,210,70],C.steel,true);
      label(g,[x,115,0],textOption(v,'details',i,['REVOKE','VERIFY DBX','ROTATE'][i]),C.green,12);
    });
    heading(g,v.heading??'REPAIR THE CHAIN OF TRUST',C.amber);g.flush();
  };

  // Tailworm: explanatory lab threat models, never live attack telemetry.
  scenes.tailwormMesh = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.3,pitch:.55});
    const hub=[0,-40,0], peers=[[-350,-160,-170],[320,-150,-170],[-350,120,170],[320,120,170]];
    node(g,hub,'POLICY',C.cyan,t,0,{hx:70,hy:64,hz:60});
    peers.forEach((p,i)=>{
      const tone=i===0?C.amber:i===3?C.steel:C.cyan;
      node(g,p,['SOURCE','SSH HOST','SERVE','NO GRANT'][i],tone,t,i+1,{hx:75,hy:48,hz:50,font:10});
      wire(g,hub,p,C.steel);
      if(i<3)flow(g,hub,p,t,tone,i*.2,.16);
      else {const q=lerp(hub,p,.6);gate(g,q,C.steel,'DENIED');}
    });
    ring(g,hub,142,C.amber,'xy');
    heading(g,'TAILWORM / CHECK THE ALLOWED PATHS',C.amber);
    label(g,[0,270,0],'LAB FINDINGS / SCOPE UNDER REVIEW',C.steel,10);g.flush();
  };
  scenes.tailwormPrivilege = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.22,pitch:.5});
    const a=[-360,40,0],b=[-30,40,0],c=[330,-70,0];
    node(g,a,'APPROVED PEER',C.cyan,t,0,{hx:90,hy:55});
    gate(g,[-200,40,0],C.green,'SSH RULE');
    node(g,b,'SESSION USER',C.cyan,t,1,{hx:90,hy:55});
    node(g,c,'ROOT SOCKET',C.amber,t,2,{hx:92,hy:100,hz:50});
    flow(g,a,b,t,C.green,0,.2);flow(g,b,c,t,C.amber,.45,.2);
    g.box(160,60,0,8,150,110,C.amber,{wire:true,edge:.6});
    label(g,[160,-150,0],'PRIVILEGE BOUNDARY',C.amber,10);
    label(g,[0,245,160],'CHECK MODE GATES ENTRY / NOT SOCKET PRIVILEGE',C.steel,10);
    heading(g,'SSH FORWARDING / AUTHORIZED ENTRY REQUIRED',C.cyan);g.flush();
  };
  scenes.tailwormControl = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.3,pitch:.5});
    for(let i=0;i<5;i++){
      const x=-410+i*72;
      g.box(x,80,40,22,34,32,C.cyan,{alpha:.7,edge:.4});
      flow(g,[x,30,40],[-100,-10,0],t,C.amber,i*.16,.12);
    }
    gate(g,[-80,20,0],C.cyan,'RATE / EXPOSURE');
    node(g,[200,20,0],'HEADSCALE',C.amber,t,0,{hx:130,hy:145,hz:80});
    for(let i=0;i<6;i++){
      const k=phase(t,.08,i*.13);
      g.box(200,140-i*42,0,102,10+8*k,60,i<4?C.cyan:C.amber,{alpha:.5,edge:.35});
    }
    label(g,[200,235,90],'MEMORY / REGISTRATION',C.amber,10);
    heading(g,'SELF-HOSTED CONTROL PLANE / LIMIT + MONITOR',C.cyan);g.flush();
  };
  scenes.tailwormConnector = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.25,pitch:.58});
    const client=[-390,80,0],relay=[-90,30,0];
    node(g,client,'ENTITLED CLIENT',C.cyan,t,0,{hx:85,hy:55});
    node(g,relay,'CONN25',C.amber,t,1,{hx:70,hy:75,hz:65});
    flow(g,client,relay,t,C.cyan,0,.17);
    [[310,-170,-150],[330,20,0],[310,200,150]].forEach((p,i)=>{
      node(g,p,['APP','METADATA','CLUSTER'][i],i===0?C.green:C.amber,t,i+2,{hx:75,hy:40,hz:42,font:10});
      const barrier=lerp(relay,p,.55);gate(g,barrier,i===0?C.green:C.amber,i===0?'ALLOW':'RESTRICT');
      flow(g,relay,lerp(relay,p,i===0?1:.5),t,i===0?C.green:C.amber,i*.23,.15);
    });
    heading(g,'EXPERIMENTAL CONNECTOR / VALIDATE REAL DESTINATIONS',C.amber);g.flush();
  };
  scenes.tailwormServe = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.28,pitch:.52});
    const front=[-300,20,0];node(g,front,'SERVE CONFIG',C.cyan,t,0,{hx:120,hy:80,hz:55});
    const paths=[[200,-170,-160],[250,10,0],[200,185,150]];
    paths.forEach((p,i)=>{
      node(g,p,['APP AUTH','LOCAL API','EXTERNAL BIND'][i],i===0?C.green:C.amber,t,i+1,{hx:100,hy:40,hz:42,font:10});
      curve(g,front,p,t,i===0?C.green:C.amber,i*.25,35);
    });
    ring(g,[250,10,0],120,C.amber,'xy');
    heading(g,'CONFIGURATION + MOUNTS + BACKEND AUTHORIZATION',C.cyan);
    label(g,[-240,240,100],'AUDIT UNIX SOCKET FORWARDS',C.amber,11);g.flush();
  };
  scenes.tailwormResponse = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.18,pitch:.55});
    const names=['INVENTORY','RESTRICT','REVOKE','TRACK FIX'];
    names.forEach((name,i)=>{
      const x=-390+i*260, y=80-i*35, tone=i===2?C.amber:C.cyan;
      node(g,[x,y,0],name,tone,t,i,{hx:96,hy:60,hz:55,font:10});
      g.box(x,y+90,0,110,5,68,C.steel,{alpha:.4,edge:.3});
      tick(g,[x,y,-60],i===3?C.steel:C.green,i===2);
      if(i<3)flow(g,[x+100,y,0],[x+160,y-35,0],t,C.cyan,i*.2,.18);
    });
    heading(g,'REBUILD + IDENTITY REVOCATION',C.amber);
    label(g,[0,275,80],'1.104.2 CERTIFICATE FIX ≠ TAILWORM FIX',C.steel,10);g.flush();
  };
  scenes.nightDelta = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.25,pitch:.58});
    for(let i=0;i<2;i++){
      const x=i===0?-270:270;
      g.prism(x,110,0,155,45,6,i?C.amber:C.cyan,{alpha:.7,edge:.6,rot:Math.PI/6});
      label(g,[x,-100,0],i?'MODIFIED 87':'PUBLISHED 87',i?C.amber:C.cyan,12);
      for(let j=0;j<8;j++){
        const a=j*TAU/8+t*.1,p=[x+Math.cos(a)*130,20,Math.sin(a)*100];
        g.octa(...p,5,C.cyan,{alpha:.7});
      }
    }
    flow(g,[-160,40,0],[160,40,0],t,C.green,0,.2);
    label(g,[0,220,140],'SAME IDENTIFIERS / DO NOT SUM',C.green,12);
    heading(g,'FIXED WINDOW / 07:34 → 14:18 UTC',C.cyan);g.flush();
  };
  scenes.nightRestoration = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.24,pitch:.55});
    const a=[-330,20,0],b=[20,20,0],c=[350,20,0];
    node(g,a,'ARCHIVES',C.cyan,t,0,{hx:100,hy:110,hz:70});
    node(g,b,'RESTORE FIRST',C.green,t,1,{hx:90,hy:55,hz:55});
    node(g,c,'RE-ENROLL',C.steel,t,2,{hx:85,hy:55,hz:55});
    flow(g,a,b,t,C.green,0,.12);wire(g,b,c,C.steel);gate(g,[190,20,0],C.amber,'AWAIT GUIDANCE');
    for(let i=0;i<4;i++)g.box(-330,-55+i*48,-75,75,4,1,C.cyan,{alpha:.6});
    heading(g,'CONNECTWISE / OCT 25 14:00 UTC',C.amber);
    label(g,[0,260,80],'RESTORATION TARGET ≠ RECONNECT PERMISSION',C.steel,10);g.flush();
  };

  // October 26: explanatory models, not a live activity feed.
  scenes.morningEvidence = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.15,pitch:.52});
    const a=[-330,45,70],b=[0,-80,-20],c=[330,45,70];
    node(g,a,'OBSERVATIONS',C.cyan,t,0,{hx:105,hy:80,hz:65});
    node(g,b,'VERIFY SOURCE',C.amber,t,1,{hx:100,hy:115,hz:70});
    node(g,c,'ATTRIBUTION',C.steel,t,2,{hx:95,hy:55,hz:65});
    flow(g,a,b,t,C.cyan,0,.14);wire(g,b,c,C.steel);
    gate(g,[180,0,30],C.amber,'NOT CONFIRMED');
    heading(g,'28 PUBLISHED / 4276 MODIFIED / OVERLAP',C.cyan);
    label(g,[0,270,60],'ATTEMPT ≠ COMPROMISE ≠ INITIAL ACCESS',C.amber,11);g.flush();
  };
  scenes.socketRepair = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.24,pitch:.55});
    const a=[-320,15,0],b=[0,15,0],c=[330,15,0];
    node(g,a,'IPv4',C.cyan,t,0,{hx:80,hy:70,hz:60});
    node(g,b,'CACHED BUFFER',C.red,t,1,{hx:105,hy:35,hz:45});
    node(g,c,'IPv6',C.amber,t,2,{hx:95,hy:115,hz:70});
    flow(g,a,b,t,C.cyan,0,.2);flow(g,c,b,t,C.red,.5,.2);
    for(let i=0;i<4;i++)g.box(-70+i*45,115,0,16,5,36,i<2?C.green:C.red,{alpha:.75});
    ring(g,b,150,C.amber,'xy');
    heading(g,'WINDOWS .NET / CVE-2026-70197',C.amber);
    label(g,[0,275,70],'OOB FIX → REBUILD → VERIFY RUNTIME',C.green,11);g.flush();
  };
  scenes.embeddedPhp = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.25,pitch:.52});
    g.box(80,20,0,300,180,150,C.steel,{alpha:.22,edge:.7});
    g.box(80,20,0,210,125,110,C.cyan,{alpha:.25,edge:.65});
    node(g,[80,20,0],'PHP',C.amber,t,0,{hx:80,hy:65,hz:60});
    node(g,[-370,150,60],'VENDOR FIX',C.green,t,1,{hx:80,hy:50,hz:40});
    flow(g,[-285,140,60],[-140,60,0],t,C.green,0,.12);
    label(g,[80,-240,0],'RUGGEDCOM APE1808',C.steel,12);
    label(g,[80,215,110],'PAN-OS / CHECK THE RELEASE LINE',C.cyan,11);
    heading(g,'DEPENDENCIES INSIDE APPLIANCES',C.amber);g.flush();
  };
  scenes.datedArchive = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.18,pitch:.56});
    const pts=[];
    for(let i=0;i<10;i++) {
      const row=i<5?0:1,col=i<5?i:9-i;
      const p=[-360+col*180,-110+row*265,(i%2)*25];pts.push(p);
      const tone=i===9?C.amber:C.cyan;
      g.box(p[0],p[1],p[2],65,60*enter(t,i*.05),18,tone,{alpha:.5,edge:.7});
      label(g,[p[0],p[1]-90,p[2]],String(17+i),tone,16);
      if(i)flow(g,pts[i-1],p,t,tone,i*.1,.09);
    }
    heading(g,'OCTOBER 17—26 / DAILY RECORD',C.amber);
    label(g,[0,295,70],'OBSERVED / PUBLISHED / FIXED / REVISED',C.steel,11);g.flush();
  };

  // Deployment paths are a schematic: an SDK/runtime update does not replace
  // the already-linked decoder inside a bundled or NativeAOT application.
  scenes.deploymentPaths = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch:.52,yaw:.18});
    ['SHARED','BUNDLE','AOT'].forEach((name,i)=>{
      const x=(i-1)*380, tone=i===0?C.green:C.amber;
      label(g,[x,-255,0],name,C.ink,13);
      node(g,[x,-125,0],['RUNTIME','BUILD','SDK/PACK'][i],C.cyan,t,i,{hx:70,hy:34,hz:48,font:10});
      node(g,[x,185,0],'RUNNING',tone,t,i+3,{hx:70,hy:34,hz:48,font:10});
      flow(g,[x,-75,0],[x,130,0],t,tone,i*.2,.17);
      g.prism(x,35,0,44,6,6,tone,{alpha:.55,edge:.6});
      label(g,[x,20,-105],['RESTART','REDEPLOY','REPUBLISH'][i],tone,10);
    });
    heading(g,'UPDATE THE BINARY THAT ACTUALLY RUNS',C.green);g.flush();
  };

  scenes.releaseStates = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch:.5,yaw:.12});
    const rows=[['PAN-OS','RELEASED',C.green],['NEAT','STAGED',C.amber],['CONNECTWISE','TARGET',C.cyan]];
    rows.forEach(([name,status,tone],i)=>{
      const y=-210+i*210;
      node(g,[-380,y,0],name,C.steel,t,i,{hx:82,hy:30,hz:38,font:10});
      node(g,[380,y,0],status,tone,t,i+3,{hx:74,hy:30,hz:38,font:10});
      wire(g,[-275,y,0],[275,y,0],C.steel);
      const end=i===0?265:i===1?90:-85;
      flow(g,[-270,y,0],[end,y,0],t,tone,i*.23,.16);
      g.octa(end,y,0,16,tone,{alpha:.8});
      if(i>0)g.box(220,y,0,4,42,45,C.amber,{wire:true,edge:.6});
    });
    heading(g,'RELEASE / DEPLOYMENT / RESTORATION');g.flush();
  };

  scenes.accountControls = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch:.48,yaw:.16});
    const rows=[['CREDENTIALS','CHANGE',C.cyan],['SESSIONS','LOG OUT',C.amber],['APPS / DEVICES','REVIEW',C.green]];
    rows.forEach(([name,action,tone],i)=>{
      const y=-210+i*210;
      node(g,[-360,y,0],name,C.steel,t,i,{hx:94,hy:30,hz:40,font:10});
      gate(g,[0,y,0],tone,'');
      flow(g,[-250,y,0],[-28,y,0],t,tone,i*.2,.14);
      node(g,[350,y,0],action,tone,t,i+3,{hx:80,hy:30,hz:40,font:10});
      wire(g,[28,y,0],[240,y,0],tone);
    });
    heading(g,'ACCOUNT CHECKS / SCHEMATIC');g.flush();
  };

  scenes.packageResponse = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch:.52,yaw:.1});
    const positions=[[-390,-180,0],[0,-180,0],[390,-180,0]];
    [['MATCH VERSION',C.cyan],['ISOLATE',C.amber],['REBUILD',C.green]].forEach(([name,tone],i)=>{
      node(g,positions[i],name,tone,t,i,{hx:86,hy:48,hz:52,font:10});
      if(i)flow(g,[positions[i-1][0]+105,-180,0],[positions[i][0]-105,-180,0],t,tone,i*.25,.14);
    });
    node(g,[0,180,0],'REVOKE CREDENTIALS',C.amber,t,4,{hx:128,hy:35,hz:42,font:11});
    wire(g,[0,-100,0],[0,100,0],C.amber);
    ring(g,[0,180,0],180,C.amber,'xz');
    heading(g,'PACKAGE RESPONSE / SCHEMATIC');g.flush();
  };

  scenes.restoreStatus = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch:.5,yaw:.14});
    const rows=[['CONNECTWISE','PREPARING',C.amber],['GMO NOTICE','THREAT CLOCK',C.cyan],['SOFTBANK','RESUMED',C.green]];
    rows.forEach(([name,status,tone],i)=>{
      const y=-210+i*210;
      node(g,[-380,y,0],name,C.steel,t,i,{hx:100,hy:30,hz:38,font:10});
      node(g,[380,y,0],status,tone,t,i+3,{hx:86,hy:30,hz:38,font:10});
      wire(g,[-250,y,0],[250,y,0],C.steel);
      flow(g,[-240,y,0],[i===2?240:90,y,0],t,tone,i*.22,.16);
      if(i<2)g.box(200,y,0,4,42,45,C.amber,{wire:true,edge:.6});
    });
    heading(g,'PREPARATION / DEADLINE / RESUME');g.flush();
  };

  scenes.brotliReach = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch:.46,yaw:.12});
    node(g,[0,-240,0],'BROTLI DECODER',C.amber,t,0,{hx:110,hy:32,hz:42,font:11});
    const leaves=[[-390,160,'NET',C.cyan],[-130,160,'LIBJXL',C.amber],[130,160,'CLICKHOUSE',C.green],[390,160,'ARROW',C.steel]];
    leaves.forEach(([x,y,name,tone],i)=>{
      node(g,[x,y,0],name,tone,t,i+1,{hx:78,hy:28,hz:36,font:10});
      wire(g,[0,-180,0],[x,y-50,0],tone);
      flow(g,[0,-180,0],[x,y-55,0],t,tone,i*.18,.12);
    });
    heading(g,'CVE-2026-111497 / NOT HTTP/2');g.flush();
  };

  scenes.consulIdentity = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch:.44,yaw:.18});
    node(g,[-360,-150,0],'REACHABLE API',C.cyan,t,0,{hx:100,hy:42,hz:55});
    gate(g,[0,-150,0],C.amber,'ACL CHECK');
    node(g,[360,-150,0],'CACHED KEY',C.amber,t,1,{hx:95,hy:42,hz:55});
    flow(g,[-245,-150,0],[-30,-150,0],t,C.cyan,0,.16);
    flow(g,[30,-150,0],[245,-150,0],t,C.amber,.4,.16);
    node(g,[-230,190,0],'RESTRICT API',C.green,t,2,{hx:100,hy:28,hz:40});
    node(g,[230,190,0],'PATCH / REVIEW',C.green,t,3,{hx:110,hy:28,hz:40});
    ring(g,[360,-150,0],125,C.amber,'xy');
    heading(g,'CONSUL / CACHED SERVICE IDENTITY');g.flush();
  };

  scenes.sandboxAuth = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch:.5,yaw:.12});
    node(g,[-380,-100,0],'PUBLIC PORT',C.cyan,t,0,{hx:85,hy:42,hz:55});
    gate(g,[-100,-100,0],C.amber,'AUTH REQUIRED');
    g.box(270,-70,0,180,145,130,C.steel,{wire:true,edge:.6});
    node(g,[270,-60,0],'SANDBOX ROOT',C.amber,t,1,{hx:95,hy:38,hz:45});
    flow(g,[-275,-100,0],[130,-100,0],t,C.cyan,0,.17);
    node(g,[0,240,0],'MOUNTED WORKSPACE',C.amber,t,2,{hx:130,hy:25,hz:40,font:10});
    node(g,[400,240,0],'SECRETS',C.green,t,3,{hx:75,hy:25,hz:40});
    wire(g,[270,85,0],[0,185,0],C.amber);
    wire(g,[270,85,0],[400,185,0],C.green);
    heading(g,'OPENHANDS / AUTHENTICATE THE SANDBOX');g.flush();
  };

  scenes.disclosureState = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch:.4,yaw:.12});
    const states=[['PUBLICATION',C.amber],['CONTENTS',C.cyan],['RANSOMWARE',C.steel]];
    states.forEach(([text,tone],i)=>{
      const x=(i-1)*340;
      node(g,[x,-40,0],text,tone,t,i,{hx:115,hy:70,hz:70});
      label(g,[x,150,0],i===0?'CONFIRMED':i===1?'UNDER REVIEW':'UNCONFIRMED',tone,11);
      if(i===0)ring(g,[x,-40,0],155,C.amber,'xy');
    });
    heading(g,'GMO / SEPARATE EVIDENCE STATES');g.flush();
  };

  scenes.releaseGates = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch:.5,yaw:.15});
    [['PLAN',C.steel],['RELEASE',C.amber],['DEPLOY',C.cyan],['INVESTIGATE',C.green]].forEach(([text,tone],i)=>{
      const x=-420+i*280;
      node(g,[x,30,-i*35],text,tone,t,i,{hx:92,hy:42,hz:55});
      if(i)wire(g,[x-185,30,-(i-1)*35],[x-100,30,-i*35],tone);
      if(i===1)ring(g,[x,30,-i*35],130,C.amber,'xy');
    });
    label(g,[-140,220,-35],'BRANCH-SPECIFIC FIXES',C.amber,12);
    heading(g,'A RELEASE IS NOT A COMPLETED RESPONSE');g.flush();
  };

  scenes.thresholdShares = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch:.4,yaw:.18});
    node(g,[-370,130,0],'LEAF SHARE',C.amber,t,0,{hx:95,hy:38,hz:55});
    node(g,[-370,-170,0],'ANCESTOR SHARE',C.amber,t,1,{hx:120,hy:38,hz:55});
    flow(g,[-370,70,0],[-370,-100,0],t,C.amber,0,.13);
    label(g,[-160,0,0],'+ CHAIN CODE',C.amber,11);
    gate(g,[80,-30,0],C.cyan,'THRESHOLD REMAINS');
    node(g,[390,-160,70],'OTHER PARTY',C.cyan,t,2,{hx:100,hy:38,hz:55});
    node(g,[390,150,0],'FULL KEY',C.steel,t,3,{hx:95,hy:38,hz:55});
    wire(g,[390,-100,70],[390,85,0],C.steel);
    heading(g,'MPC / ONE PARTY IS NOT THE WHOLE KEY');g.flush();
  };

  scenes.eveningPackageResponse = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch:.45,yaw:.18});
    node(g,[-370,-120,0],'LOCKFILE / CI',C.cyan,t,0,{hx:115,hy:45,hz:65});
    gate(g,[-20,-120,0],C.amber,'ISOLATE HOST');
    flow(g,[-240,-120,0],[-60,-120,0],t,C.cyan,0,.15);
    node(g,[350,-120,0],'EXECUTION LOGS',C.amber,t,1,{hx:120,hy:45,hz:65});
    node(g,[0,210,0],'SEPARATE SAFE DEVICE',C.green,t,2,{hx:140,hy:38,hz:50});
    label(g,[350,215,0],'REVOKE / REISSUE',C.green,12);
    flow(g,[150,210,0],[310,210,0],t,C.green,.4,.12);
    heading(g,'MALICIOUS RELEASE / CHECK EXECUTION SCOPE');g.flush();
  };

  scenes.storm = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{pitch: 0.52,yaw:.16});
    const pts=[];
    for(let i=0;i<80;i++) {
      const a=i*2.399+t*.025, r=210+(i*43)%330;
      const p=[Math.cos(a)*r,((i*71)%470)-235,Math.sin(a)*r*.75];pts.push(p);
      g.octa(...p,i%9===0?12:5,i%9===0?C.amber:C.cyan,{alpha:i%9===0?.9:.5});
    }
    for(let i=0;i<80;i+=3)wire(g,pts[i],pts[(i+11)%80],C.cyan);
    g.prism(0,0,0,100,55,6,C.amber,{alpha:.8,edge:.85,rot:Math.PI/6});
    ring(g,[0,0,0],165,C.amber,'xy');
    label(g,[0,295,0],'THE CODE WE TRUST',C.amber,17,{priority:1});
    heading(g,'VERIFY / PATCH / REVOKE / ROTATE',C.cyan);g.flush();
  };

  // Review diagrams are explanatory relationships, never live telemetry.
  scenes.reviewScope = (ctx,w,h,t,v={}) => {
    const g=stage(ctx,w,h,t,{yaw:.18,pitch:.58});
    const labels=['NVD PUBLISHED','NVD MODIFIED','GHSA TYPES'];
    for(let i=0;i<3;i++){
      const p=[(i-1)*240,50-i*35,(i-1)*55];
      g.prism(...p,130,16,6,i===1?C.amber:C.cyan,{alpha:.4,edge:.7,rot:i});
      ring(g,p,145,i===1?C.amber:C.cyan);
      label(g,[p[0],p[1]-180,p[2]],textOption(v,'labels',i,labels[i]),C.cyan,10);
      if(i<2)flow(g,p,[(i)*240,15-i*35,i*55],t,C.amber,i*.2);
    }
    heading(g,v.heading??'OVERLAPPING RECORDS / DISTINCT CONDITIONS');g.flush();
  };
  scenes.reviewDatabase = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.25,pitch:.53});
    const p=[[-330,40,40],[-70,-30,0],[260,20,-30]];
    p.forEach((v,i)=>node(g,v,['AI SQL','PARSER','DATABASE'][i],i===1?C.amber:C.cyan,t,i,{hx:65,hy:65,hz:55,font:11}));
    flow(g,p[0],p[1],t,C.amber);flow(g,p[1],p[2],t,C.amber,.3);
    g.box(110,0,0,12,165,135,C.cyan,{alpha:.3,edge:.9});
    ring(g,p[2],125,C.cyan,'xy');
    label(g,[130,-220,0],'DB PRIVILEGES',C.cyan,12);
    heading(g,'VALIDATE SQL / DENY WRITES AT THE DATABASE');g.flush();
  };
  scenes.reviewClaims = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.2,pitch:.5});
    node(g,[-300,0,0],'SIGNED',C.cyan,t,0,{hx:75,hy:80,hz:55});
    for(let i=0;i<4;i++){
      const y=-160+i*100,missing=i===2;
      g.box(90,y,0,90,25,65,missing?C.amber:C.cyan,{alpha:missing?.12:.65,edge:.8});
      if(!missing)flow(g,[-225,0,0],[0,y,0],t,C.cyan,i*.15);
      label(g,[250,y,0],missing?'MISSING?':'CLAIM',missing?C.amber:C.cyan,10);
    }
    heading(g,'REJECT MISSING REQUIRED CLAIMS');g.flush();
  };
  scenes.reviewPackages = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.25,pitch:.57});
    for(let i=0;i<3;i++){
      const x=-280+i*280;
      g.box(x,50,0,75,75,75,i===1?C.amber:C.cyan,{alpha:.5,edge:.8});
      ring(g,[x,50,0],105,i===1?C.amber:C.cyan);
      label(g,[x,-110,0],['LOCKFILE','ISOLATE','REBUILD'][i],C.cyan,12);
      if(i<2)flow(g,[x+80,50,0],[x+200,50,0],t,C.amber,i*.3);
    }
    heading(g,'PACKAGE / VERSION / EXECUTION HISTORY');g.flush();
  };

  // October 29: frozen historical diagrams.
  scenes.latestScope = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.18,pitch:.58});
    for(let i=0;i<3;i++){
      const p=[(i-1)*220,40-i*45,(i-1)*75];
      g.prism(...p,150,12,6,[C.cyan,C.amber,C.steel][i],{alpha:.32,edge:.7,rot:t*.06+i});
      ring(g,p,170,[C.cyan,C.amber,C.steel][i]);
      for(let j=0;j<4;j++)g.box(p[0]-65+j*43,p[1]-45-Math.sin(t+j+i)*10,p[2],12,22,16,C.cyan,{alpha:.65});
      label(g,[p[0],p[1]-170,p[2]],['ADVISORIES','116 TOPICS','19 IMPACTS'][i],i===1?C.amber:C.cyan,10);
    }
    heading(g,'OVERLAP IS NOT AN INCIDENT COUNT');g.flush();
  };
  scenes.latestChain = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.20,pitch:.5});
    const p=[[-330,90,50],[-105,-40,0],[145,-140,-55],[350,-45,45]];
    p.forEach((point,i)=>node(g,point,['PHP','KERNEL','LDAP','UNKNOWN'][i],i===3?C.steel:i===2?C.amber:C.cyan,t,i,{hx:48,hy:40,hz:40,font:10}));
    for(let i=0;i<2;i++)flow(g,p[i],p[i+1],t,C.amber,i*.22);
    wire(g,p[2],p[3],C.steel);ring(g,p[2],85,C.amber,'xy');
    label(g,[0,250,50],'INVESTIGATE KEYS / DO NOT ASSUME SUCCESS',C.amber,10);
    heading(g,'RESEARCHER-REPORTED PATH / UNCERTAINTY RETAINED');g.flush();
  };
  scenes.latestAudit = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.26,pitch:.5});
    node(g,[-250,0,0],'ADMIN',C.cyan,t,0,{hx:75,hy:85,hz:65});
    for(let i=0;i<5;i++){
      const y=165-i*65,tone=i===2?C.steel:C.cyan;
      g.box(200,y,0,125,14,75,tone,{alpha:i===2?.10:.55,edge:i===2?.2:.7});
      if(i!==2)flow(g,[-175,0,0],[75,y,0],t,C.cyan,i*.12);
      else ring(g,[200,y,0],95,C.amber);
    }
    label(g,[200,-240,0],'AUDIT TRAIL',C.cyan,11);
    label(g,[0,265,0],'GAP IN EVIDENCE ≠ PROOF OF SAFETY',C.amber,11);
    heading(g,'OPERATIONS / RECORDS / INVESTIGATION LIMITS');g.flush();
  };
  scenes.latestDisclosure = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.28,pitch:.57});
    for(let i=0;i<5;i++){
      const x=-320+i*160,y=180-i*65,z=(i-2)*35;
      g.box(x,y,z,62,18+i*12,70,i<2?C.cyan:C.steel,{alpha:i<2?.75:.18,edge:.65});
      if(i<2)ring(g,[x,y-55-i*12,z],60+i*8,C.cyan);
      label(g,[x,y-110-i*12,z],['NOTICE','REVIEW','RECOVERY?','RESTORED?','ARREST?'][i],i<2?C.cyan:C.steel,9);
    }
    g.octa(-160,20-Math.sin(t*1.3)*12,-35,14,C.amber,{alpha:.9});
    heading(g,'PUBLISHED STATUS / OUTCOMES NOT ESTABLISHED');g.flush();
  };
  scenes.latestPasswords = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.18,pitch:.52});
    for(let i=0;i<2;i++){
      const x=i?230:-230,tone=i?C.amber:C.cyan;
      node(g,[x,10,0],i?'EMAIL KEYS':'MEMBER RECORDS',tone,t,i,{hx:100,hy:115,hz:85,font:11});
      for(let j=0;j<4;j++)g.box(x-45+j*30,-150,0,7,18,9,tone,{alpha:.8});
      ring(g,[x,15,0],160,tone);
    }
    g.octa(230,-195-Math.sin(t)*12,0,18,C.amber,{alpha:.9});
    label(g,[0,270,30],'RESET LEAKED KEYS / CHANGE REUSED PASSWORDS',C.amber,10);
    heading(g,'SEPARATE DATA CATEGORIES / DO NOT ADD AS PEOPLE');g.flush();
  };
  scenes.latestCare = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.22,pitch:.54});
    const p=[[-310,90,40],[0,10,-30],[310,-70,-90]];
    p.forEach((v,i)=>{
      node(g,v,['OCT 26','RESPONSE','OCT 28'][i],i===0?C.amber:C.cyan,t,i,{hx:65,hy:55,hz:55});
      if(i)flow(g,p[i-1],v,t,C.cyan,i*.2);
    });
    for(let i=0;i<7;i++)g.box(-280+i*90,155-i*20,10-i*18,44,5,45,C.steel,{alpha:.36,edge:.4});
    ring(g,p[2],110,C.cyan);g.octa(310,-180-Math.sin(t)*10,-90,15,C.cyan,{alpha:.9});
    label(g,[0,265,70],'REOPENING: ORGANIZATION STATEMENT',C.cyan,11);
    heading(g,'CARE CONTINUITY / DATA CLAIMS NEED SEPARATE EVIDENCE');g.flush();
  };

  // November 11: explanatory models, not observed attack telemetry.
  scenes.nov11ReactBranches = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.14,pitch:.5});
    const root=[-390,0,0];node(g,root,'RSC SERVER',C.amber,t,0,{hx:70,hy:55,hz:48});
    const fixes=['19.0.9','19.1.10','19.2.9','19.3.1'];
    fixes.forEach((v,i)=>{
      const p=[200,-210+i*135,(i-1.5)*35];
      curve(g,root,p,t,C.cyan,i*.18,40);
      g.box(...p,100,27,35,C.green,{alpha:.55+enter(t,i*.12)*.2,edge:.7});
      label(g,[p[0],p[1]-5,p[2]-40],v,C.ink,14,{bold:true});
    });
    label(g,[-350,210,0],'SERVER + RSC + REACHABLE INPUT',C.amber,10);
    heading(g,'REACT RSC / FOUR FIXED BRANCHES');g.flush();
  };
  scenes.nov11Proxy = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:-.2,pitch:.55});
    const client=[-390,60,0],proxy=[-80,-70,0],api=[300,60,0];
    node(g,client,'REMOTE',C.amber,t,0,{hx:48,hy:48,hz:48});
    node(g,proxy,'PROXY',C.cyan,t,1,{hx:65,hy:80,hz:55});
    node(g,api,'GPUSTACK',C.cyan,t,2,{hx:75,hy:65,hz:65});
    flow(g,client,proxy,t,C.amber);flow(g,proxy,api,t,C.amber,.3);
    curve(g,client,api,t,C.red,.5,210);
    gate(g,[115,50,0],C.green,'AUTH');
    label(g,[-50,-230,0],'TCP PEER / IP HEADER',C.amber,11);
    label(g,[280,260,0],'2.2.0 + KEY AUDIT',C.green,12);
    heading(g,'LOOPBACK IS NOT AN IDENTITY');g.flush();
  };
  scenes.nov11Restart = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.18,pitch:.55});
    g.box(-285,70,0,135,115,80,C.cyan,{alpha:.45,edge:.8});
    label(g,[-285,-125,0],'PACKAGE ON DISK',C.cyan,11);
    const daemon=[270,25,0];ring(g,daemon,140,C.amber,'xy');
    const a=t*.6;g.octa(daemon[0]+Math.cos(a)*100,daemon[1]+Math.sin(a)*100,0,18,C.amber,{alpha:.8});
    node(g,daemon,'SSHD',C.amber,t,1,{hx:60,hy:60,hz:60});
    flow(g,[-140,60,0],[120,60,0],t,C.green,0,.15);
    label(g,[0,170,0],'RESTART',C.green,15,{bold:true});
    label(g,[270,260,0],'CHECK RUNNING DAEMON',C.green,10);
    label(g,[-285,260,0],'BRANCH-SPECIFIC FIX',C.cyan,10);
    heading(g,'INSTALL → RESTART → VERIFY');g.flush();
  };
  scenes.nov11Decoder = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.1,pitch:.54});
    const upload=[-380,0,0],ext=[-85,0,0],ff=[270,-150,0],im=[270,150,0];
    g.box(...upload,50,80,14,C.amber,{alpha:.6,edge:.9});
    label(g,[-380,-150,0],'UPLOAD',C.amber,12);
    node(g,ext,'EXTENSION',C.cyan,t,1,{hx:65,hy:50,hz:45});
    flow(g,upload,ext,t,C.amber);curve(g,ext,ff,t,C.amber,.2,30);curve(g,ext,im,t,C.cyan,.5,30);
    node(g,ff,'FFMPEG',C.amber,t,2,{hx:75,hy:45,hz:45});
    node(g,im,'IMAGEMAGICK',C.cyan,t,3,{hx:85,hy:45,hz:45});
    label(g,[240,-275,0],'AVISYNTH? BUILD + RUNTIME',C.amber,9);
    label(g,[0,285,0],'PATCH + INVESTIGATE EXPOSED SECRETS',C.green,11);
    heading(g,'ACTIVE STORAGE / DECODER PRECONDITIONS');g.flush();
  };
  scenes.nov11PackageOrbit = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.2,pitch:.65});
    const names=['NPM 377','PIP 6','RUST 2','RUBYGEMS 1'];
    names.forEach((name,i)=>{
      const a=i*Math.PI/2,p=[Math.cos(a)*315,40,Math.sin(a)*260];
      g.box(...p,65,45+Math.sin(t*.8+i)*5,60,i===0?C.amber:C.cyan,{alpha:.6,edge:.65});
      label(g,[p[0],p[1]-105,p[2]],name,C.ink,11);
      curve(g,p,[0,-75,0],t,C.amber,i*.2,55);
    });
    g.prism(0,-75,0,95,22,6,C.green,{alpha:.6,edge:.8});
    label(g,[0,-220,0],'LOCKFILE / CI HISTORY',C.green,12);
    label(g,[0,285,0],'ISOLATE → REVOKE → REBUILD',C.green,11);
    heading(g,'386 ADVISORIES / NOT VICTIM COUNTS');g.flush();
  };

  // November 13: explanatory boundary models, not captured attack traffic.
  scenes.nov13TokenSplit = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.13,pitch:.54});
    const request=[-340,80,0],table=[0,0,0],api=[340,70,0];
    node(g,request,'NO LOGIN',C.amber,t,0,{hx:65,hy:50,hz:50});
    node(g,table,'TOKEN TABLE',C.cyan,t,1,{hx:95,hy:80,hz:60});
    node(g,api,'ADMIN API',C.red,t,2,{hx:65,hy:60,hz:60});
    flow(g,request,table,t,C.amber);flow(g,table,api,t,C.red,.3);
    g.octa(-25,-160,0,22,C.amber,{alpha:.85});
    label(g,[-25,-225,0],'CHALLENGE NONCE',C.amber,11);
    gate(g,[170,75,0],C.green,'TYPE CHECK');
    label(g,[0,270,0],'SEPARATE CHALLENGES FROM AUTH TOKENS',C.green,10);
    heading(g,'RUCIO / NONCE IS NOT IDENTITY');g.flush();
  };
  scenes.nov13ImagePolicy = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:-.12,pitch:.56});
    const upload=[-355,40,0],coder=[0,40,0],disk=[340,-110,0];
    g.box(...upload,48,80,15,C.amber,{alpha:.65,edge:.8});
    label(g,[-355,-105,0],'ATTACH',C.amber,13);
    node(g,coder,'IMAGEMAGICK',C.cyan,t,1,{hx:90,hy:60,hz:55});
    flow(g,upload,coder,t,C.amber);
    for(let i=0;i<4;i++)g.box(165,-165+i*95,0,12,24,70,i===1?C.green:C.steel,{alpha:.6,edge:.8});
    label(g,[160,-265,0],'POLICY',C.green,12);
    curve(g,coder,disk,t,C.red,.3,45);
    node(g,disk,'DISK + KEYS',C.red,t,2,{hx:65,hy:50,hz:50});
    label(g,[0,265,0],'PATCH / VERIFY POLICY / ROTATE SECRETS',C.green,10);
    heading(g,'NO PREVIEW REQUIRED / POLICY MUST APPLY');g.flush();
  };
  scenes.nov13PathLanes = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.12,pitch:.52});
    for(let lane=0;lane<2;lane++){
      const y=lane?155:-130,tone=lane?C.green:C.amber;
      const points=[[-340,y,0],[-20,y,0],[320,y,0]];
      points.forEach((p,i)=>node(g,p,(lane?['RAW PATH','REJECT / AUTH','APP']:['PROXY PATH','NORMALIZE','INNER PATH'])[i],tone,t,i+lane,{hx:65,hy:40,hz:40,font:10}));
      flow(g,points[0],points[1],t,tone,lane*.2);
      if(lane)gate(g,[160,y,0],C.green,'CHECK');
      flow(g,points[1],points[2],t,tone,.4+lane*.2);
    }
    label(g,[0,285,0],'CORE + NODE ADAPTER / CHECK BOTH',C.green,11);
    heading(g,'HONO / PATH INTERPRETATION AT TWO BOUNDARIES');g.flush();
  };
  scenes.nov13TenantIndex = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.17,pitch:.6});
    const a=[-330,-125,0],b=[-330,160,0],shared=[0,20,0];
    node(g,a,'TENANT A',C.cyan,t,0,{hx:65,hy:45,hz:45});
    node(g,b,'TENANT B',C.amber,t,1,{hx:65,hy:45,hz:45});
    g.prism(...shared,100,45,6,C.red,{alpha:.45,edge:.8,rot:t*.1});
    label(g,[0,-165,0],'SHARED BM25',C.red,12);
    curve(g,a,shared,t,C.cyan,0,30);curve(g,b,shared,t,C.amber,.4,30);
    for(let i=0;i<2;i++){
      const p=[330,-120+i*270,0],tone=i?C.amber:C.cyan;
      node(g,p,i?'INDEX B':'INDEX A',tone,t,i+2,{hx:65,hy:45,hz:45});
      ring(g,p,100,tone);wire(g,shared,p,C.steel);
    }
    label(g,[0,285,0],'FIX: REQUEST-LOCAL INDEX / ASSESS EXPOSURE',C.green,10);
    heading(g,'NORMAL CONCURRENCY / NO INJECTION REQUIRED');g.flush();
  };
  scenes.nov13TechnicianBoundary = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.2,pitch:.57});
    const endpoint=[-330,40,0],tech=[0,40,0],response=[325,40,0];
    node(g,endpoint,'ENDPOINT',C.amber,t,0,{hx:65,hy:65,hz:55});
    node(g,tech,'TECH CLIENT',C.cyan,t,1,{hx:65,hy:65,hz:55});
    curve(g,endpoint,tech,t,C.amber,0,85);gate(g,[-165,20,0],C.green,'26.6.5+');
    for(let i=0;i<3;i++){
      const p=[response[0],-150+i*175,0];
      g.box(...p,100,32,42,[C.green,C.cyan,C.amber][i],{alpha:.55,edge:.65});
      label(g,[p[0],p[1]-65,0],['REVOKE','INVESTIGATE','REMOVE'][i],C.ink,11);
    }
    ring(g,tech,125,C.green);flow(g,tech,response,t,C.cyan,.4);
    label(g,[0,285,0],'CONSOLE VERSION ≠ EVERY TECHNICIAN CLIENT',C.green,10);
    heading(g,'PROTECT THE CLIENT / REMEDIATE THE COMPROMISE');g.flush();
  };

  scenes.nov14UnrealLabel = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.21,pitch:.56});
    const client=[-335,20,0],s1=[-65,20,0],s2=[265,20,0];
    node(g,client,"USER TAG",C.amber,t,0,{hx:65,hy:55,hz:48,font:10});
    node(g,s1,"SERVER A",C.cyan,t,1,{hx:72,hy:65,hz:55});
    node(g,s2,"LINKED S2S",C.red,t,2,{hx:75,hy:65,hz:55,font:10});
    flow(g,client,s1,t,C.amber);
    curve(g,s1,s2,t,C.red,.2,75);
    gate(g,[95,10,0],C.green,"6.2.7.1");
    ring(g,s2,125,C.red);
    label(g,[0,285,0],"HOT-PATCH OR 6.2.7.1 / CHECK LABELED-RESPONSE",C.green,10);
    heading(g,"UNREALIRCD / S2S LABEL TAG INJECTION");g.flush();
  };
  scenes.nov14DynamicSocket = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.19,pitch:.58});
    const local=[-330,30,0],sock=[-15,30,0],daemon=[310,30,0];
    node(g,local,"LOCAL USER",C.amber,t,0,{hx:68,hy:55,hz:48,font:10});
    g.prism(...sock,95,40,6,C.red,{alpha:.48,edge:.85,rot:t*.09});
    label(g,[sock[0],sock[1]-145,0],"0777 SOCKET",C.red,11);
    node(g,daemon,"ROOT DAEMON",C.cyan,t,2,{hx:75,hy:68,hz:55,font:10});
    flow(g,local,sock,t,C.amber);
    gate(g,[145,20,0],C.green,"0660");
    flow(g,sock,daemon,t,C.red,.35);
    label(g,[0,285,0],"JUMBO HOTFIX / AUDIT DYNAMICCLI.LOG",C.green,10);
    heading(g,"CHECK POINT / DYNAMIC_SOCKET PRIVILEGE BOUNDARY");g.flush();
  };
  scenes.nov14SCKitSurface = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.22,pitch:.55});
    const rmm=[-325,-120,0],ep=[-325,145,0],srv=[0,-120,0],tech=[0,145,0],persist=[320,15,0];
    node(g,rmm,"RMM+ EXT",C.amber,t,0,{hx:65,hy:42,hz:42,font:10});
    node(g,srv,"SERVER API",C.cyan,t,1,{hx:68,hy:42,hz:42,font:10});
    node(g,ep,"ENDPOINT",C.amber,t,2,{hx:65,hy:42,hz:42,font:10});
    node(g,tech,"TECH 26.6.5+",C.green,t,3,{hx:72,hy:42,hz:42,font:10});
    node(g,persist,"PERSISTENCE",C.red,t,4,{hx:75,hy:58,hz:48,font:10});
    flow(g,rmm,srv,t,C.amber);flow(g,ep,tech,t,C.amber,.25);
    gate(g,[-160,135,0],C.green,"26.6.5+");
    curve(g,srv,persist,t,C.red,.15,45);curve(g,tech,persist,t,C.cyan,.45,-45);
    label(g,[0,285,0],"TWO SURFACES / REMOVE TASKS AND RUN KEYS",C.green,10);
    heading(g,"SCREENCONNECT / SCKIT & RELAYTRAP");g.flush();
  };
  scenes.nov14ApisixBoundary = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.24,pitch:.56});
    const req=[-340,20,0],gw=[-20,20,0],up=[315,-95,0],mcp=[315,140,0];
    node(g,req,"CLIENT HDR",C.amber,t,0,{hx:68,hy:55,hz:48,font:10});
    node(g,gw,"APISIX 3.20.0",C.cyan,t,1,{hx:80,hy:68,hz:55,font:10});
    node(g,up,"UPSTREAM",C.green,t,2,{hx:68,hy:45,hz:45,font:10});
    node(g,mcp,"MCP BRIDGE",C.amber,t,3,{hx:68,hy:45,hz:45,font:10});
    flow(g,req,gw,t,C.amber);
    gate(g,[-180,10,0],C.green,"STRIP");
    flow(g,gw,up,t,C.cyan,.2);flow(g,gw,mcp,t,C.amber,.45);
    ring(g,gw,130,C.cyan);
    label(g,[0,285,0],"7 FIXES / HEADERS, DOT SEGMENTS, MTLS & MCP",C.green,10);
    heading(g,"APACHE APISIX / GATEWAY & MCP BOUNDARIES");g.flush();
  };
  scenes.nov14DropbearSocket = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.18,pitch:.58});
    const key=[-335,20,0],tcp=[20,-125,0],unix=[20,145,0],docker=[325,145,0];
    node(g,key,"PERMITOPEN",C.cyan,t,0,{hx:70,hy:58,hz:48,font:10});
    node(g,tcp,"TCP FWD",C.green,t,1,{hx:65,hy:42,hz:42,font:10});
    node(g,unix,"STREAMLOCAL",C.amber,t,2,{hx:72,hy:42,hz:42,font:10});
    node(g,docker,"DOCKER.SOCK",C.red,t,3,{hx:75,hy:48,hz:45,font:10});
    flow(g,key,tcp,t,C.green);
    gate(g,[-150,-60,0],C.green,"CHECKED");
    flow(g,key,unix,t,C.amber,.3);
    flow(g,unix,docker,t,C.red,.5);
    ring(g,docker,110,C.red);
    label(g,[0,285,0],"NO UPSTREAM PATCH YET / SEPARATE OS GROUPS",C.amber,10);
    heading(g,"DROPBEAR SSH / TCP VS UNIX SOCKET FORWARDING");g.flush();
  };

  scenes.nov15ShiroCache = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.21,pitch:.56});
    const user=[-335,20,0],cache=[-40,-110,0],ldap=[-40,145,0],matcher=[295,20,0];
    node(g,user,"ANY PASSWD",C.amber,t,0,{hx:68,hy:52,hz:45,font:10});
    node(g,cache,"LDAP CACHE",C.cyan,t,1,{hx:72,hy:48,hz:45,font:10});
    node(g,ldap,"LDAP BIND",C.green,t,2,{hx:70,hy:45,hz:45,font:10});
    node(g,matcher,"ALLOW ALL",C.red,t,3,{hx:75,hy:58,hz:48,font:10});
    flow(g,user,cache,t,C.amber);
    flow(g,cache,matcher,t,C.red,.25);
    gate(g,[130,10,0],C.green,"3.0.2");
    ring(g,matcher,115,C.red);
    label(g,[0,285,0],"SHIRO 3.0.2 / DISABLE LDAP AUTH CACHE OR SET MATCHER",C.green,10);
    heading(g,"APACHE SHIRO / DEFAULTLDAPREALM & ANNOTATIONS");g.flush();
  };
  scenes.nov15PerlJsonSession = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.19,pitch:.58});
    const chunk=[-335,-110,0],cookie=[-335,140,0],incr=[0,-110,0],sess=[0,140,0],mem=[315,15,0];
    node(g,chunk,"1-BYTE / NUL",C.amber,t,0,{hx:70,hy:44,hz:42,font:10});
    node(g,incr,"INCR_PARSE",C.cyan,t,1,{hx:72,hy:46,hz:44,font:10});
    node(g,cookie,"SESSION ID",C.amber,t,2,{hx:68,hy:44,hz:42,font:10});
    node(g,sess,"MEMCACHED",C.red,t,3,{hx:72,hy:46,hz:44,font:10});
    node(g,mem,"JSON::XS 4.05",C.green,t,4,{hx:78,hy:58,hz:48,font:10});
    flow(g,chunk,incr,t,C.amber);flow(g,cookie,sess,t,C.red,.2);
    gate(g,[160,-60,0],C.green,"4.05");
    curve(g,incr,mem,t,C.cyan,.15,35);curve(g,sess,mem,t,C.amber,.4,-35);
    label(g,[0,285,0],"JSON::XS 4.05 & DANCER 1.3400 / REPLACE HTTP::SESSION",C.green,10);
    heading(g,"PERL JSON::XS & SESSION ID BOUNDARIES");g.flush();
  };
  scenes.nov15FrrBgpTlv = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.23,pitch:.56});
    const peer=[-335,20,0],tlv=[-25,20,0],rib=[305,-100,0],socks=[305,140,0];
    node(g,peer,"BGP UPDATE",C.amber,t,0,{hx:70,hy:55,hz:46,font:10});
    node(g,tlv,"ATTR 23 TLV",C.red,t,1,{hx:76,hy:62,hz:52,font:10});
    node(g,rib,"RIB REFCOUNT",C.cyan,t,2,{hx:75,hy:46,hz:44,font:10});
    node(g,socks,"ETTERCAP OOB",C.amber,t,3,{hx:75,hy:46,hz:44,font:10});
    flow(g,peer,tlv,t,C.amber);
    gate(g,[-180,10,0],C.green,"FILTER");
    flow(g,tlv,rib,t,C.red,.25);flow(g,tlv,socks,t,C.amber,.45);
    ring(g,tlv,120,C.red);
    label(g,[0,285,0],"FILTER EBGP ATTR 23 / PATCH FRR & AVOID UNTRUSTED PCAP",C.green,10);
    heading(g,"FRROUTING BGPD & ETTERCAP DISSECTORS");g.flush();
  };
  scenes.nov15DokployPulse = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.20,pitch:.57});
    const svc=[-330,-115,0],view=[-330,140,0],cron=[10,-115,0],api=[10,140,0],host=[320,15,0];
    node(g,svc,"SERVICENAME",C.amber,t,0,{hx:72,hy:44,hz:42,font:10});
    node(g,cron,"BACKUP CRON",C.red,t,1,{hx:74,hy:46,hz:44,font:10});
    node(g,view,"VIEWER ROLE",C.amber,t,2,{hx:70,hy:44,hz:42,font:10});
    node(g,api,"AI APPROVALS",C.cyan,t,3,{hx:74,hy:46,hz:44,font:10});
    node(g,host,"ROOT / AUDIT",C.green,t,4,{hx:76,hy:58,hz:48,font:10});
    flow(g,svc,cron,t,C.amber);flow(g,view,api,t,C.amber,.25);
    gate(g,[165,-60,0],C.green,"0.31.1");gate(g,[165,95,0],C.green,"6.8.0");
    curve(g,cron,host,t,C.red,.15,35);curve(g,api,host,t,C.cyan,.4,-35);
    label(g,[0,285,0],"DOKPLOY 0.31.1 & PULSE 6.8.0 / AUDIT BACKUPS & APPROVALS",C.green,10);
    heading(g,"DOKPLOY BACKUP SHELL & PULSE AI APPROVALS");g.flush();
  };
  scenes.nov15VimMedia = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.18,pitch:.58});
    const ps1=[-335,-110,0],xmt=[-335,140,0],vim=[15,-110,0],dec=[15,140,0],fix=[320,15,0];
    node(g,ps1,"U+2018..201B",C.amber,t,0,{hx:72,hy:44,hz:42,font:10});
    node(g,vim,"VIM PS1 K",C.cyan,t,1,{hx:68,hy:46,hz:44,font:10});
    node(g,xmt,"XMT / DTS",C.amber,t,2,{hx:68,hy:44,hz:42,font:10});
    node(g,dec,"GPAC / LIBDCA",C.red,t,3,{hx:76,hy:46,hz:44,font:10});
    node(g,fix,"9.2.1346 / 3.10.4",C.green,t,4,{hx:82,hy:58,hz:48,font:10});
    flow(g,ps1,vim,t,C.amber);flow(g,xmt,dec,t,C.red,.25);
    gate(g,[170,-55,0],C.green,"ESCAPE");
    curve(g,vim,fix,t,C.cyan,.2,35);curve(g,dec,fix,t,C.amber,.45,-35);
    label(g,[0,285,0],"VIM 9.2.1346 & NLTK 3.10.4 / CHECK GPAC & UNMAINTAINED LIBDCA",C.green,10);
    heading(g,"VIM POWERSHELL QUOTES, MEDIA & NLTK PARSERS");g.flush();
  };

  scenes.nov16GiteaRelease = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.21,pitch:.56});
    const init=[-335,-110,0],search=[-335,140,0],hook=[0,-110,0],hash=[0,140,0],fix=[315,15,0];
    node(g,init,"AUTO-INIT PUSH",C.amber,t,0,{hx:74,hy:44,hz:42,font:10});
    node(g,hook,"SYMLINK HOOK",C.red,t,1,{hx:74,hy:46,hz:44,font:10});
    node(g,search,"/REPO/SEARCH",C.amber,t,2,{hx:72,hy:44,hz:42,font:10});
    node(g,hash,"OWNER HASH",C.red,t,3,{hx:72,hy:46,hz:44,font:10});
    node(g,fix,"GITEA 28.4.0",C.green,t,4,{hx:78,hy:58,hz:48,font:10});
    flow(g,init,hook,t,C.red);flow(g,search,hash,t,C.red,.25);
    gate(g,[160,-60,0],C.green,"28.4.0");
    curve(g,hook,fix,t,C.cyan,.15,35);curve(g,hash,fix,t,C.amber,.4,-35);
    label(g,[0,285,0],"GITEA 28.4.0 / AUDIT HOOKS, WORKFLOWS & OWNER PASSWORDS",C.green,10);
    heading(g,"GITEA 28.4.0 / 20 SECURITY FIXES");g.flush();
  };
  scenes.nov16SaslOkhttp = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.19,pitch:.58});
    const srp=[-335,-110,0],fqdn=[-335,140,0],zero=[0,-110,0],pin=[0,140,0],guard=[315,15,0];
    node(g,srp,"SRP A = N",C.amber,t,0,{hx:70,hy:44,hz:42,font:10});
    node(g,zero,"ZERO SECRET",C.red,t,1,{hx:74,hy:46,hz:44,font:10});
    node(g,fqdn,"HOST.COM.",C.amber,t,2,{hx:70,hy:44,hz:42,font:10});
    node(g,pin,"PIN SKIPPED",C.red,t,3,{hx:74,hy:46,hz:44,font:10});
    node(g,guard,"DISABLE / TRIM",C.green,t,4,{hx:80,hy:58,hz:48,font:10});
    flow(g,srp,zero,t,C.red);flow(g,fqdn,pin,t,C.amber,.2);
    gate(g,[160,-60,0],C.green,"MOD N");
    curve(g,zero,guard,t,C.cyan,.15,35);curve(g,pin,guard,t,C.amber,.4,-35);
    label(g,[0,285,0],"REMOVE CYRUS SASL SRP PLUGIN & NORMALIZE OKHTTP HOSTNAMES",C.green,10);
    heading(g,"CYRUS SASL SRP & OKHTTP CERTIFICATEPINNER");g.flush();
  };
  scenes.nov16VllmDufsKroki = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.23,pitch:.56});
    const kv=[-335,-115,0],copy=[-335,140,0],race=[0,-115,0],kroki=[0,140,0],patch=[315,15,0];
    node(g,kv,"KV PREFIX",C.amber,t,0,{hx:70,hy:44,hz:42,font:10});
    node(g,race,"VLLM 0.32.0",C.cyan,t,1,{hx:72,hy:46,hz:44,font:10});
    node(g,copy,"WEBDAV COPY",C.amber,t,2,{hx:72,hy:44,hz:42,font:10});
    node(g,kroki,"BLOCKDIAG SSRF",C.red,t,3,{hx:78,hy:46,hz:44,font:10});
    node(g,patch,"0.47 / 0.36.0",C.green,t,4,{hx:78,hy:58,hz:48,font:10});
    flow(g,kv,race,t,C.amber);flow(g,copy,kroki,t,C.red,.25);
    gate(g,[160,90,0],C.green,"ACL");
    curve(g,race,patch,t,C.cyan,.2,35);curve(g,kroki,patch,t,C.amber,.45,-35);
    label(g,[0,285,0],"VLLM 0.32.0, DUFS 0.47.0 & KROKI 0.36.0",C.green,10);
    heading(g,"VLLM KV CACHE, DUFS WEBDAV & KROKI SSRF/XSS");g.flush();
  };
  scenes.nov16AssimpParsers = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.20,pitch:.57});
    const gltf=[-330,-115,0],lfs=[-330,140,0],oob=[10,-115,0],vm=[10,140,0],safe=[320,15,0];
    node(g,gltf,"GLTF / MD2",C.amber,t,0,{hx:70,hy:44,hz:42,font:10});
    node(g,oob,"ASSIMP 6.0.6",C.red,t,1,{hx:74,hy:46,hz:44,font:10});
    node(g,lfs,"GPAC / LFS",C.amber,t,2,{hx:70,hy:44,hz:42,font:10});
    node(g,vm,"MQUICKJS / UAF",C.cyan,t,3,{hx:78,hy:46,hz:44,font:10});
    node(g,safe,"26.02 / PATCH",C.green,t,4,{hx:78,hy:58,hz:48,font:10});
    flow(g,gltf,oob,t,C.red);flow(g,lfs,vm,t,C.amber,.25);
    gate(g,[165,-60,0],C.green,"PR");
    curve(g,oob,safe,t,C.red,.15,35);curve(g,vm,safe,t,C.cyan,.4,-35);
    label(g,[0,285,0],"GPAC 26.02.0 & MQUICKJS/ESCARGOT COMMITS / SANDBOX ASSIMP",C.green,10);
    heading(g,"ASSIMP, GPAC, LITTLEFS & JS ENGINE PARSERS");g.flush();
  };
  scenes.nov16PrestashopFrr = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.18,pitch:.58});
    const shop=[-335,-110,0],bgp=[-335,140,0],api=[15,-110,0],cache=[15,140,0],fix=[320,15,0];
    node(g,shop,"ID_SHOP=ALL",C.amber,t,0,{hx:72,hy:44,hz:42,font:10});
    node(g,api,"PRESTASHOP",C.red,t,1,{hx:72,hy:46,hz:44,font:10});
    node(g,bgp,"SOFT-RECONFIG",C.amber,t,2,{hx:76,hy:44,hz:42,font:10});
    node(g,cache,"ATTR REUSE",C.cyan,t,3,{hx:72,hy:46,hz:44,font:10});
    node(g,fix,"8.2.9 / 9.2.1",C.green,t,4,{hx:78,hy:58,hz:48,font:10});
    flow(g,shop,api,t,C.red);flow(g,bgp,cache,t,C.amber,.25);
    gate(g,[170,-55,0],C.green,"SCOPE");
    curve(g,api,fix,t,C.cyan,.2,35);curve(g,cache,fix,t,C.amber,.45,-35);
    label(g,[0,285,0],"PRESTASHOP 8.2.9/9.2.1, FRR 5C241056 & WP BLOCK BUILDER 3.0.0",C.green,10);
    heading(g,"PRESTASHOP MULTI-SHOP API & FRR ATTR CACHE");g.flush();
  };

  // December 4, 2026: dedicated 3D motion graphics for Acronis Backup KEV & Movable Type active exploitation.
  scenes.dec04KevDelta = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.24,pitch:.56,spin:true});
    const prev=[-310,60,45],kev=[0,-20,0],jp=[310,45,-45];
    g.prism(...prev,105,18,6,C.steel,{alpha:.38,edge:.75,rot:t*.05});
    ring(g,prev,128,C.steel);
    label(g,[prev[0],prev[1]-145,prev[2]],"PREV 1,810",C.steel,10);

    g.prism(...kev,138,24,6,C.cyan,{alpha:.52,edge:.9,rot:-t*.08});
    g.prism(kev[0],kev[1]-68,kev[2],88,16,6,C.amber,{alpha:.58,edge:.9,rot:t*.12});
    ring(g,kev,168,C.cyan);
    g.octa(kev[0],kev[1]-145-Math.sin(t*1.6)*12,kev[2],20,C.red,{alpha:.92});
    label(g,[kev[0],kev[1]-205,kev[2]],"KEV 1,811 (+1)",C.amber,11);

    node(g,jp,"JPCERT +1 REF",C.amber,t,2,{hx:76,hy:52,hz:52,font:10});
    ring(g,jp,120,C.amber);
    flow(g,prev,kev,t,C.cyan,.08);
    curve(g,kev,jp,t,C.amber,.35,-55);
    label(g,[0,265,0],"ACRONIS BACKUP (KEV 2026.12.03) + MOVABLE TYPE (JPCERT/CC)",C.cyan,10);
    heading(g,"12.04 DELTA / TWO ACTIVELY EXPLOITED PATHS");g.flush();
  };

  scenes.dec04AcronisAuth = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.22,pitch:.54,spin:true});
    const req=[-340,20,30],gatePos=[-95,0,0],cp=[155,-95,-35],pl=[155,110,35],vault=[340,8,0];
    g.octa(req[0],req[1]-Math.sin(t*1.8)*14,req[2],26,C.red,{alpha:.92});
    ring(g,req,72,C.red,'xy');
    label(g,[req[0],req[1]-105,req[2]],"UNAUTH REQUEST",C.red,10);

    // Broken authorization plane (CWE-863)
    g.box(gatePos[0],gatePos[1],gatePos[2],14,160,125,C.red,{alpha:.22,edge:.9});
    ring(g,gatePos,115,C.amber,'xy');
    label(g,[gatePos[0],gatePos[1]-205,gatePos[2]],"CWE-863 AUTH GAP",C.amber,10);

    node(g,cp,"cPANEL & WHM",C.amber,t,1,{hx:74,hy:46,hz:44,font:10});
    node(g,pl,"PLESK EXT",C.cyan,t,2,{hx:74,hy:46,hz:44,font:10});
    g.prism(...vault,66,90,6,C.red,{alpha:.48,edge:.85,rot:t*.1});
    label(g,[vault[0],vault[1]-145,vault[2]],"SENSITIVE DATA",C.red,10);

    flow(g,req,gatePos,t,C.red,0);
    curve(g,gatePos,cp,t,C.red,.15,38);
    curve(g,gatePos,pl,t,C.amber,.42,-38);
    flow(g,cp,vault,t,C.red,.22);
    flow(g,pl,vault,t,C.amber,.52);
    label(g,[0,275,0],"CVSS 7.5 HIGH · TARGETED EXPLOITATION OBSERVED ON cPANEL & WHM",C.amber,10);
    heading(g,"ACRONIS BACKUP / IMPROPER AUTHORIZATION");g.flush();
  };

  scenes.dec04AcronisDowngrade = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.20,pitch:.55,spin:true});
    const c193=[-310,-125,35],c193f=[280,-125,35];
    const c194=[-310,15,0],c194d=[15,15,0],c194f=[280,15,0];
    const pl=[-310,155,-35],plf=[280,155,-35];

    node(g,c193,"cPANEL 1.9.3",C.cyan,t,0,{hx:76,hy:36,hz:38,font:10});
    node(g,c193f,"1.9.3.1031",C.green,t,1,{hx:76,hy:36,hz:38,font:10});
    flow(g,c193,c193f,t,C.green,.05);

    node(g,c194,"cPANEL 1.9.4",C.red,t,2,{hx:76,hy:38,hz:40,font:10});
    g.prism(...c194d,78,24,6,C.amber,{alpha:.55,edge:.9,rot:-t*.14});
    ring(g,c194d,102,C.amber);
    label(g,[c194d[0],c194d[1]-88,c194d[2]],"DOWNGRADE RPM",C.amber,10);
    node(g,c194f,"1.9.3-1031",C.green,t,3,{hx:76,hy:38,hz:40,font:10});
    curve(g,c194,c194d,t,C.amber,.18,45);
    flow(g,c194d,c194f,t,C.green,.42);

    node(g,pl,"PLESK <1.8.12",C.cyan,t,4,{hx:76,hy:36,hz:38,font:10});
    node(g,plf,"1.8.12-659",C.green,t,5,{hx:76,hy:36,hz:38,font:10});
    flow(g,pl,plf,t,C.green,.28);

    label(g,[0,285,0],"1.9.4 FIX PENDING → DOWNGRADE TO 1.9.3-1031 UNTIL PATCHED",C.green,10);
    heading(g,"THREE REMEDIATION LANES / CHECK VERSION FIRST");g.flush();
  };

  scenes.dec04MovableTypeCmd = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.24,pitch:.54,spin:true});
    const wiz=[-300,-35,45],cmd=[35,-35,0],shield=[35,-180,0],fix=[315,-35,-40];
    node(g,wiz,"mt-wizard.cgi",C.red,t,0,{hx:82,hy:52,hz:48,font:10});
    ring(g,wiz,118,C.red);
    g.octa(wiz[0],wiz[1]-110-Math.sin(t*2)*12,wiz[2],18,C.red,{alpha:.95});

    g.prism(...cmd,96,44,6,C.amber,{alpha:.48,edge:.9,rot:t*.12});
    label(g,[cmd[0],cmd[1]-95,cmd[2]],"OS COMMAND EXEC",C.amber,10);
    flow(g,wiz,cmd,t,C.red,.05);

    g.box(shield[0],shield[1],shield[2],135,16,78,C.green,{alpha:.52,edge:.92});
    label(g,[shield[0],shield[1]-52,shield[2]],"WORKAROUND: DELETE mt-wizard.cgi",C.green,10);
    wire(g,shield,cmd,C.green);

    node(g,fix,"9.3.2 / 9.0.12 / 8.8.8",C.green,t,2,{hx:94,hy:52,hz:48,font:9});
    curve(g,cmd,fix,t,C.cyan,.3,42);

    // Lower deck: EOL & Cloud status cubes
    g.box(-160,155,20,90,26,56,C.red,{alpha:.42,edge:.8});
    label(g,[-160,215,20],"MT 3.3+ (INCL. EOL)",C.red,9);
    g.box(160,155,-20,90,26,56,C.green,{alpha:.48,edge:.8});
    label(g,[160,215,-20],"CLOUD FIXED 12/01",C.green,9);

    label(g,[0,285,0],"JPCERT-AT-2026-0036 · CVE-2026-125615 · ACTIVE EXPLOITATION",C.amber,10);
    heading(g,"MOVABLE TYPE / REMOVE WIZARD OR UPDATE NOW");g.flush();
  };

  scenes.dec04BackupAudit = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.26,pitch:.52,spin:true});
    const patched=[-285,15,20];
    node(g,patched,"PATCHED",C.green,t,0,{hx:72,hy:88,hz:62,font:11});
    ring(g,patched,126,C.green);

    const layers=[
      {y:-135,z:-35,tone:C.amber,name:"PROTECTION PLANS"},
      {y:10,z:0,tone:C.red,name:"PRE / POST COMMANDS"},
      {y:155,z:35,tone:C.cyan,name:"MT COMPROMISE CHECK"}
    ];
    layers.forEach((L,i)=>{
      const p=[185,L.y,L.z];
      g.box(p[0],p[1],p[2],155,22,82,L.tone,{alpha:.42,edge:.88});
      ring(g,p,110,L.tone);
      flow(g,[-210,15,20],[30,L.y,L.z],t,L.tone,i*.22);
      label(g,[p[0],p[1]-62,p[2]],L.name,L.tone,10);
    });
    g.octa(185,Math.sin(t*1.4)*140,0,16,C.amber,{alpha:.9});
    label(g,[0,275,0],"PATCHING CLOSES ENTRY ≠ PROVING NO PRIOR TAMPERING",C.amber,10);
    heading(g,"POST-PATCH FORENSICS / INSPECT PLANS & HOOKS");g.flush();
  };

  scenes.dec04ResponseQueue = (ctx,w,h,t) => {
    const g=stage(ctx,w,h,t,{yaw:.24,pitch:.56,spin:true});
    const steps=[
      {p:[-330,135,75],h:38,tone:C.cyan,tag:"1. INVENTORY"},
      {p:[-110,65,25],h:68,tone:C.red,tag:"2. MT PATCH/DEL"},
      {p:[110,-15,-25],h:98,tone:C.amber,tag:"3. ACRONIS 12/17"},
      {p:[330,-95,-75],h:128,tone:C.green,tag:"4. AUDIT LOGS"}
    ];
    steps.forEach((s,i)=>{
      g.box(s.p[0],s.p[1],s.p[2],74,s.h,68,s.tone,{alpha:.52,edge:.88});
      ring(g,[s.p[0],s.p[1]-s.h-22,s.p[2]],64,s.tone);
      label(g,[s.p[0],s.p[1]-s.h-62,s.p[2]],s.tag,s.tone,10);
      if(i<steps.length-1)flow(g,s.p,steps[i+1].p,t,s.tone,i*.2);
    });
    const active=steps[Math.floor(phase(t,.18)*4)%4];
    g.octa(active.p[0],active.p[1]-active.h-105-Math.sin(t*2)*8,active.p[2],16,C.amber,{alpha:.95});
    label(g,[0,275,0],"BOD 26-04 DUE 2026-12-17 · PRIORITIZE EXPOSED PANELS & CMS",C.cyan,10);
    heading(g,"ACTION SEQUENCE / CONTAIN, PATCH & VERIFY");g.flush();
  };

  const glowCache=new WeakMap();
  function getGlow(ctx,w,h) {
    let entry=glowCache.get(ctx);
    if(!entry||entry.w!==w||entry.h!==h) {
      const g=ctx.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,Math.max(w,h)*.6);
      g.addColorStop(0,'rgba(19,44,61,.42)');g.addColorStop(1,'rgba(5,8,13,0)');
      entry={w,h,g};glowCache.set(ctx,entry);
    }
    return entry.g;
  }

  function frame(ctx,w,h,t) {
    ctx.save();ctx.strokeStyle=A(C.steel,.28);ctx.lineWidth=.75;
    const m=8,L=14;
    for(const [x,y,sx,sy] of [[m,m,1,1],[w-m,m,-1,1],[m,h-m,1,-1],[w-m,h-m,-1,-1]]) {
      ctx.beginPath();ctx.moveTo(x,y+sy*L);ctx.lineTo(x,y);ctx.lineTo(x+sx*L,y);ctx.stroke();
    }
    // Quiet edge metering; no pulsing full-screen overlays.
    for(let i=0;i<12;i++) {
      const x=w/2-44+i*8;
      ctx.fillStyle=A(i<=phase(t,.06)*12?C.cyan:C.steel,.28);
      ctx.fillRect(x,h-7,3,2);
    }
    ctx.restore();
  }
  return {
    setOrbit(angle) { R.setOrbit(angle); },
    setTilt(yaw,pitch) { R.setTilt(yaw,pitch); },
    getTilt() { return R.getTilt(); },
    draw(visual,ctx,w,h,t,reduced,ox,oy,viewport) {
      const type=visual&&visual.type||'radar', fn=scenes[type]||scenes.radar;
      const v=viewport||{x:ox||0,y:oy||0,width:w,height:h};
      const time=reduced?4:Math.max(0,t);
      R.setView(v.width,v.height,v.anchorX == null ? .5 : v.anchorX,v.anchorY == null ? .5 : v.anchorY);
      ctx.clearRect(0,0,w,h);
      if(window.__labelSink)window.__labelSink.length=0;
      window.__viewOffset={x:v.x,y:v.y};
      ctx.save();ctx.translate(v.x,v.y);
      ctx.beginPath();ctx.rect(0,0,v.width,v.height);ctx.clip();
      ctx.fillStyle=getGlow(ctx,v.width,v.height);ctx.fillRect(0,0,v.width,v.height);
      fn(ctx,v.width,v.height,time,visual||{});
      frame(ctx,v.width,v.height,time);
      ctx.restore();
    }
  };
})();
