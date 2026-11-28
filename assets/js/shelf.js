/* =====================================================================
   PROJECTS — scroll-driven book shelf + 3D opening book
   ---------------------------------------------------------------------
   Shelf
   - The section is tall (one "step" of scroll per book) and its inner
     .pin is sticky, so plain vertical scrolling walks through every
     book before the testimonials. No horizontal scroll hijacking.
   - Scroll progress -> target T (with a small hold on each book) ->
     spring s. Each book's openness is smoothstep(1-|index-s|): the
     centred one turns 90deg to face you, tilted -4.5deg, lifted, and
     leans toward the cursor.
   - Tabs, spines, keyboard arrows all scroll the page to that book.
   Book viewer
   - Clicking the open cover (or the play button / Enter) flies the
     cover out of the shelf to the centre, then opens it like a real
     book: the hard cover swings open on its spine, two leaves turn,
     and the inside pages show the project.
   Art
   - Covers/spines are generated SVG from the project's `box` colours
     + motif, with an aged-paper overlay in CSS (.face::before).
   ===================================================================== */
(async function(){
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches, fine=matchMedia('(pointer:fine)').matches;
  const EASE='cubic-bezier(.2,.8,.2,1)',EASE_IO='cubic-bezier(.76,0,.18,1)',D=calm?1:1;
  const $=id=>document.getElementById(id);

  /* ---------- data (CMS first, static fallback) ---------- */
  let P=window.PROJECTS.slice();
  if(window.CMS_URL){
    try{
      const r=await fetch(window.CMS_URL.replace(/\/$/,'')+'/api/projects?limit=100&sort=order&depth=1');
      const j=await r.json();
      if(j.docs&&j.docs.length)P=j.docs.map(d=>({slug:d.slug,name:d.name,order:d.order,year:d.year||'',industry:d.industry||'',
        tags:(d.tags||[]).map(t=>t.tag),summary:d.summary||'',box:Object.assign({bg:'#3f7a55',fg:'#f6efdc',accent:'#3f7a55',motif:'sun'},d.box||{}),
        coverUrl:d.coverImage&&d.coverImage.url?(/^https?:/.test(d.coverImage.url)?d.coverImage.url:window.CMS_URL.replace(/\/$/,'')+d.coverImage.url):null}));
    }catch(e){console.warn('CMS unavailable, using static projects',e)}
  }
  P.sort((a,b)=>(a.order||0)-(b.order||0));
  const N=P.length,NUM=i=>String(i+1).padStart(2,'0');

  /* ---------- generated book art ---------- */
  function motif(b,w,h){const m=b.fg,f=b.fg;switch(b.motif){
    case'sun':return `<circle cx="${w*.62}" cy="${h*.47}" r="${w*.19}" fill="${m}" opacity=".85"/><path d="M0 ${h*.64} Q${w*.3} ${h*.53} ${w*.55} ${h*.62} T${w} ${h*.58} V${h} H0Z" fill="${f}" opacity=".16"/><path d="M0 ${h*.75} Q${w*.4} ${h*.64} ${w} ${h*.73} V${h} H0Z" fill="${f}" opacity=".26"/>`;
    case'rings':return [0,1,2,3,4].map(i=>`<circle cx="${w/2}" cy="${h*.56}" r="${w*(.07+i*.075)}" fill="none" stroke="${f}" stroke-width="${w*.018}" opacity="${.9-i*.15}"/>`).join('');
    case'stripes':return Array.from({length:8},(_,i)=>`<rect x="${w*.1}" y="${h*.36+i*h*.055}" width="${w*.8}" height="${h*.018}" fill="${f}" opacity="${.25+i*.08}"/>`).join('');
    case'grid':return Array.from({length:25},(_,i)=>`<rect x="${w*.16+(i%5)*w*.14}" y="${h*.38+Math.floor(i/5)*w*.14}" width="${w*.09}" height="${w*.09}" fill="${f}" opacity="${((i*7)%5)/7+.2}"/>`).join('');
    case'arch':return `<path d="M${w*.24} ${h*.84} V${h*.52} A${w*.26} ${w*.26} 0 0 1 ${w*.76} ${h*.52} V${h*.84}Z" fill="none" stroke="${f}" stroke-width="${w*.02}" opacity=".85"/><path d="M${w*.34} ${h*.84} V${h*.55} A${w*.16} ${w*.16} 0 0 1 ${w*.66} ${h*.55} V${h*.84}Z" fill="${f}" opacity=".2"/><circle cx="${w/2}" cy="${h*.5}" r="${w*.035}" fill="${f}"/>`;
    default:return Array.from({length:6},(_,i)=>`<path d="M${w*.08} ${h*.44+i*h*.06} q${w*.105} ${-h*.035} ${w*.21} 0 t${w*.21} 0 t${w*.21} 0 t${w*.21} 0" fill="none" stroke="${f}" stroke-width="${w*.014}" opacity="${.4+i*.1}"/>`).join('')}}
  const serif='Newsreader,Georgia,serif',sans='Inter Tight,sans-serif';
  function coverSVG(p,i){const w=474,h=900,b=p.box,f=b.fg;
    if(p.coverUrl)return `<rect width="${w}" height="${h}" fill="${b.bg}"/><image href="${p.coverUrl}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`;
    const long=p.name.length>10,words=p.name.split(' ');
    return `<rect width="${w}" height="${h}" fill="${b.bg}"/>
    <rect x="22" y="22" width="${w-44}" height="${h-44}" fill="none" stroke="${f}" stroke-width="1.5" opacity=".55"/>
    <rect x="30" y="30" width="${w-60}" height="${h-60}" fill="none" stroke="${f}" stroke-width=".8" opacity=".35"/>
    <text x="${w/2}" y="86" text-anchor="middle" fill="${f}" font-family="${sans}" font-weight="600" font-size="15" letter-spacing="4" opacity=".85">CHAPTER ${NUM(i)}</text>
    <text x="${w/2}" y="${long?168:190}" text-anchor="middle" fill="${f}" font-family="${serif}" font-size="${long?62:84}" letter-spacing="-1">${long?words.map((t,k)=>`<tspan x="${w/2}" dy="${k?64:0}">${t}</tspan>`).join(''):p.name}</text>
    ${motif(b,w,h)}
    <line x1="${w/2-40}" y1="${h-112}" x2="${w/2+40}" y2="${h-112}" stroke="${f}" stroke-width="1.2" opacity=".6"/>
    <text x="${w/2}" y="${h-78}" text-anchor="middle" fill="${f}" font-family="${sans}" font-weight="600" font-size="14" letter-spacing="3.5" opacity=".9">${(p.industry||'').toUpperCase()}</text>`}
  function spineSVG(p,i){const w=100,h=840,b=p.box,f=b.fg;
    return `<rect width="${w}" height="${h}" fill="${b.bg}"/>
    <g stroke="${f}" opacity=".7"><line x1="0" y1="44" x2="${w}" y2="44" stroke-width="2"/><line x1="0" y1="52" x2="${w}" y2="52" stroke-width=".8"/>
    <line x1="0" y1="${h-44}" x2="${w}" y2="${h-44}" stroke-width="2"/><line x1="0" y1="${h-52}" x2="${w}" y2="${h-52}" stroke-width=".8"/></g>
    <circle cx="${w/2}" cy="104" r="16" fill="none" stroke="${f}" stroke-width="1.6" opacity=".8"/><circle cx="${w/2}" cy="104" r="5" fill="${f}" opacity=".8"/>
    <text transform="translate(${w/2+11},${h*.2}) rotate(90)" fill="${f}" font-family="${serif}" font-size="${p.name.length>10?34:42}" letter-spacing="1.5">${p.name.toUpperCase()}</text>
    <text x="${w/2}" y="${h-82}" text-anchor="middle" fill="${f}" font-family="${sans}" font-weight="600" font-size="12" letter-spacing="2.5" opacity=".9">CH.</text>
    <text x="${w/2}" y="${h-62}" text-anchor="middle" fill="${f}" font-family="${serif}" font-size="20">${NUM(i)}</text>`}
  const svg=(vb,inner)=>`<svg viewBox="${vb}" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;

  /* ---------- DOM ---------- */
  const sec=$('projects'),pin=sec.querySelector('.pin'),stage=$('stage'),shelf=$('shelf'),tabsEl=$('tabs'),ind=tabsEl.querySelector('.ind'),
        capLines=[...sec.querySelectorAll('.capline')],play=$('play'),bar=sec.querySelector('.progress b');
  sec.style.setProperty('--steps',Math.max(2,N*0.75+1));
  let H,ws,d,gap,W=innerWidth;
  function measure(){const p=document.createElement('div');p.style.cssText='position:absolute;visibility:hidden;height:var(--H)';pin.appendChild(p);H=p.offsetHeight;p.remove();
    ws=H*.12;d=H*474/900;gap=H*.022;stage.style.setProperty('--ws',ws+'px');stage.style.setProperty('--d',d+'px');W=innerWidth}
  measure();
  const tapes=P.map((p,i)=>{
    const el=document.createElement('div');el.className='tape';
    const sp=document.createElement('div'),cv=document.createElement('div');sp.className='face sp';cv.className='face cv';
    sp.innerHTML=svg('0 0 100 840',spineSVG(p,i));cv.innerHTML=svg('0 0 474 900',coverSVG(p,i));
    sp.dataset.cursor=p.name;
    el.append(sp,cv);stage.appendChild(el);
    const t={i,el,sp,cv,lift:0,r:0};
    el.addEventListener('pointerenter',()=>hover=i);el.addEventListener('pointerleave',()=>{if(hover===i)hover=-1});
    el.addEventListener('click',()=>{if(open)return;if(Math.abs(t.r)<.5)openBook();else goTo(i)});
    return t});
  const tabs=P.map((p,i)=>{const b=document.createElement('button');b.textContent=p.name;b.onclick=()=>goTo(i);tabsEl.appendChild(b);return b});
  function moveInd(){const b=tabs[active];if(!b)return;ind.style.width=b.offsetWidth+'px';ind.style.transform=`translateX(${b.offsetLeft-4}px)`}

  /* ---------- scroll <-> shelf ---------- */
  const secTop=()=>sec.getBoundingClientRect().top+scrollY;
  const range=()=>sec.offsetHeight-innerHeight;
  function progress(){return Math.max(0,Math.min(1,(scrollY-secTop())/range()))}
  function goTo(i){window.site.scrollTo(secTop()+range()*(N>1?i/(N-1):0)+1,{duration:1.1})}
  const sm=x=>x*x*(3-2*x);
  function targetFromScroll(){const t=progress()*(N-1),i=Math.min(N-2,Math.floor(t)),f=t-i;
    if(N<2)return 0; return i+sm(Math.max(0,Math.min(1,(f-.2)/.6)))}

  /* ---------- caption ---------- */
  function setCaption(p,dir,first){
    const html=[`${p.name}`,`<span class="pill k">${p.industry}</span>${(p.tags||[]).map(t=>`<span class="pill">${t}</span>`).join('')}`];
    capLines.forEach((line,k)=>{
      const old=[...line.querySelectorAll('.in')],n=document.createElement('span');n.className='in';n.innerHTML=html[k];
      if(calm||first){old.forEach(o=>o.remove());line.appendChild(n);return}
      old.forEach(o=>{if(o._l)return;o._l=1;o.animate([{transform:getComputedStyle(o).transform},{transform:`translateY(${-dir*110}%)`}],{duration:650,easing:EASE,fill:'both'}).onfinish=()=>o.remove()});
      line.appendChild(n);n.animate([{transform:`translateY(${dir*110}%)`},{transform:'translateY(0)'}],{duration:650,easing:EASE,fill:'both',delay:k*60});
    })}
  let active=-1;
  function setActive(i,dir,first){active=i;const p=P[i];
    sec.style.setProperty('--accent',p.box.accent);document.documentElement.style.setProperty('--accent',p.box.accent);
    tabs.forEach((b,k)=>b.classList.toggle('on',k===i));moveInd();setCaption(p,dir,first)}

  /* ---------- frame loop ---------- */
  let s=targetFromScroll(),hover=-1,tiltX=0,tiltY=0,onCover=false,open=false,setCur=false,vis=false,last=performance.now();
  new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(sec);
  function frame(now){
    requestAnimationFrame(frame);
    const dt=Math.min(.05,(now-last)/1000);last=now;if(!vis&&!open)return;
    const T=targetFromScroll();
    s+=(T-s)*(calm?1:1-Math.exp(-9*dt));if(Math.abs(T-s)<1e-4)s=T;
    bar.style.transform=`scaleX(${N>1?s/(N-1):1})`;
    const a=Math.max(0,Math.min(N-1,Math.round(s)));if(a!==active)setActive(a,Math.sign(T-s)||1,active<0);
    const R=shelf.getBoundingClientRect(),cy=R.top+R.height/2,mx=window.cursor.x,my=window.cursor.y,inSec=mx>-900&&my>R.top-100&&my<R.bottom+100;
    onCover=inSec&&!open&&Math.abs(mx-W/2)<.5*d&&Math.abs(my-cy)<.5*H&&Math.abs(T-s)<.15;
    if(onCover&&!setCur){window.cursor.set('Open',true);setCur=true}else if(!onCover&&setCur){window.cursor.set(null);setCur=false}
    const tyT=onCover?(mx-W/2)/(.5*d)*9:(inSec?(mx-W/2)/W*5:0),txT=onCover?-(my-cy)/(H/2)*6:0,kt=calm?1:1-Math.exp(-7*dt);
    tiltY+=(tyT-tiltY)*kt;tiltX+=(txT-tiltX)*kt;
    tapes.forEach(t=>{
      const r=t.i-s;t.r=r;
      const o=sm(Math.max(0,1-Math.abs(r))),tg=(hover===t.i&&Math.abs(r)>.5&&!open)?1:0;
      t.lift+=(tg-t.lift)*(calm?1:1-Math.exp(-12*dt));
      const x=r*(ws+gap)+(d-ws+2*gap)*(Math.abs(r)<1?(r+Math.sin(Math.PI*r)/Math.PI)/2:Math.sign(r)*.5);
      if(Math.abs(x)>W/2+1.5*d){t.el.style.visibility='hidden';return}
      if(!t.hidden)t.el.style.visibility='visible';
      t.el.style.transform=`translate3d(${x}px,${-o*.03*H-t.lift*.06*H}px,${o*.2*H}px) rotateZ(${-4.5*o}deg) rotateX(${tiltX*o}deg) rotateY(${-90*o+tiltY*o}deg)`;
      t.el.style.zIndex=Math.round(100-Math.abs(r)*4);
      t.sp.style.setProperty('--shade',o*.55+(.06*Math.min(3,Math.abs(r))));t.cv.style.setProperty('--shade',(1-o)*.5)});
    const ps=open?0:sm(Math.max(0,1-Math.abs(T-s)*4));
    play.style.left=(W/2-.5*d-4)+'px';play.style.top=(R.top-pin.getBoundingClientRect().top+R.height/2+.38*H)+'px';
    play.style.transform=`scale(${ps})`;play.style.pointerEvents=ps>.5?'auto':'none';
  }
  requestAnimationFrame(frame);
  shelf.addEventListener('click',e=>{if(open)return;const R=shelf.getBoundingClientRect();
    if(Math.abs(e.clientX-W/2)<.5*d&&Math.abs(e.clientY-(R.top+R.height/2))<.5*H){e.stopPropagation();openBook()}},true);
  play.onclick=()=>openBook();
  addEventListener('keydown',e=>{
    if(open){if(e.key==='Escape')closeBook();return}
    const r=sec.getBoundingClientRect();if(r.top>innerHeight*.5||r.bottom<innerHeight*.5)return;
    if(e.key==='ArrowRight'||e.key==='ArrowDown'&&false)goTo(Math.min(N-1,active+1));
    if(e.key==='ArrowLeft')goTo(Math.max(0,active-1));
    if(e.key==='Enter'&&document.activeElement===document.body)openBook()});
  addEventListener('resize',()=>{measure();moveInd()});
  document.fonts&&document.fonts.ready.then(moveInd);
  setActive(Math.max(0,Math.min(N-1,Math.round(s))),1,true);

  /* =================== 3D BOOK VIEWER =================== */
  const view=$('bookview'),scene=view.querySelector('.bscene'),bg=view.querySelector('.bg'),closeb=view.querySelector('.closeb');
  let book=null,anims=[],cur=null;
  const ARROW='<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11 11 3M5 3h6v6"/></svg>';
  function build(p,i){
    const tags=`<span class="pill k">${p.industry}</span>${(p.tags||[]).map(t=>`<span class="pill">${t}</span>`).join('')}`;
    book=document.createElement('div');book.className='book';
    book.innerHTML=`
      <div class="block"></div>
      <div class="pg" style="transform:translateZ(0)"><div class="side paper"><div class="pgin r">
        <div class="no">Chapter ${NUM(i)}${p.year?' · '+p.year:''}</div><h2>${p.name}</h2><div class="tags">${tags}</div>
        ${p.summary?`<p>${p.summary}</p>`:''}
        <a class="go" href="#" data-cursor="Soon" onclick="return false">Read the case study<i>${ARROW}</i></a>
        <span class="folio">${(i+1)*2+1}</span></div></div></div>
      <div class="leaf l2"><div class="side paper"></div><div class="side back paper"></div></div>
      <div class="leaf l1"><div class="side paper"></div><div class="side back paper"><div class="pgin l">
        <div class="big">${NUM(i)}</div><div class="cap2">${p.industry}${p.year?', '+p.year:''}</div><span class="folio">${(i+1)*2}</span></div></div></div>
      <div class="cover"><div class="side front">${svg('0 0 474 900',coverSVG(p,i))}<div class="shade"></div></div><div class="side back endpaper"></div></div>`;
    scene.appendChild(book);
    return {cover:book.querySelector('.cover'),l1:book.querySelector('.l1'),l2:book.querySelector('.l2'),shade:book.querySelector('.shade')};
  }
  function dims(){const vw=innerWidth,vh=view.clientHeight,small=vw<760;
    let pw=small?(vw-28)/2:Math.min(vw*.34,440,(vh-110)*474/900);pw=Math.max(140,pw);return{pw,ph:pw*900/474,vw,vh}}
  const place=(cx,cy,sc,rz,ry,pw,ph)=>`translate(${cx-pw/2}px,${cy-ph/2}px) scale(${sc}) rotateZ(${rz}deg) rotateY(${ry}deg)`;
  const leafT=(a,z)=>`rotateY(${a}deg) translateZ(${z}px)`;
  function openBook(){
    if(open)return;open=true;goTo(active);
    const i=active,p=P[i],t=tapes[i];cur={i,t};
    window.site.lock();if(setCur){window.cursor.set(null);setCur=false}
    const {pw,ph,vw,vh}=dims();
    view.style.setProperty('--pw',pw+'px');view.style.setProperty('--ph',ph+'px');view.style.setProperty('--accent',p.box.accent);
    const parts=build(p,i);cur.parts=parts;
    const r=t.cv.getBoundingClientRect(),top=view.getBoundingClientRect().top;
    const c0={x:r.left+r.width/2,y:r.top-top+r.height/2,s:Math.min(r.width,r.height*474/900)/pw};
    view.style.visibility='visible';t.hidden=true;t.el.style.visibility='hidden';
    book.style.transformOrigin='50% 50%';
    parts.cover.style.transform=leafT(0,3);parts.l2.style.transform=leafT(0,2);parts.l1.style.transform=leafT(0,1);
    const k=calm?0:1,ms=v=>Math.max(1,v*k);
    anims=[
      book.animate([
        {transform:place(c0.x,c0.y,c0.s,-4.5,0,pw,ph),offset:0},
        {transform:place(vw/2,vh/2,1,0,-8,pw,ph),offset:.45},
        {transform:place(vw/2+pw/2,vh/2,1,0,0,pw,ph),offset:1}],{duration:ms(1900),easing:EASE_IO,fill:'both'}),
      bg.animate([{opacity:0},{opacity:1}],{duration:ms(600),fill:'both'}),
      parts.cover.animate([{transform:leafT(0,3)},{transform:leafT(-178,3)}],{duration:ms(1150),delay:ms(820),easing:EASE_IO,fill:'both'}),
      parts.shade.animate([{opacity:0},{opacity:.55,offset:.6},{opacity:.2}],{duration:ms(1150),delay:ms(820),fill:'both'}),
      parts.l2.animate([{transform:leafT(0,2)},{transform:leafT(-176,2)}],{duration:ms(900),delay:ms(1250),easing:EASE_IO,fill:'both'}),
      parts.l1.animate([{transform:leafT(0,1)},{transform:leafT(-174,1)}],{duration:ms(900),delay:ms(1450),easing:EASE_IO,fill:'both'}),
      closeb.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:ms(400),delay:ms(1600),fill:'both'})];
    setTimeout(()=>closeb.focus({preventScroll:true}),calm?0:1700);
  }
  function closeBook(){
    if(!open||!cur||cur.closing)return;cur.closing=true;
    const {pw,ph,vw,vh}=dims(),parts=cur.parts,t=cur.t,k=calm?0:1,ms=v=>Math.max(1,v*k);
    const r=t.cv.getBoundingClientRect(),top=view.getBoundingClientRect().top;
    /* the shelf cover is hidden, but its rect is still valid */
    const c0={x:r.left+r.width/2,y:r.top-top+r.height/2,s:Math.min(r.width,r.height*474/900)/pw};
    anims.forEach(a=>a.cancel());
    const A=[
      parts.l1.animate([{transform:leafT(-174,1)},{transform:leafT(0,1)}],{duration:ms(700),easing:EASE_IO,fill:'both'}),
      parts.l2.animate([{transform:leafT(-176,2)},{transform:leafT(0,2)}],{duration:ms(700),delay:ms(150),easing:EASE_IO,fill:'both'}),
      parts.cover.animate([{transform:leafT(-178,3)},{transform:leafT(0,3)}],{duration:ms(900),delay:ms(300),easing:EASE_IO,fill:'both'}),
      book.animate([
        {transform:place(vw/2+pw/2,vh/2,1,0,0,pw,ph),offset:0},
        {transform:place(vw/2,vh/2,1,0,-8,pw,ph),offset:.5},
        {transform:place(c0.x,c0.y,c0.s,-4.5,0,pw,ph),offset:1}],{duration:ms(1700),delay:ms(250),easing:EASE_IO,fill:'both'}),
      bg.animate([{opacity:1},{opacity:0}],{duration:ms(500),delay:ms(1300),fill:'both'}),
      closeb.animate([{opacity:1},{opacity:0}],{duration:ms(200),fill:'both'})];
    A[3].onfinish=()=>{t.hidden=false;t.el.style.visibility='visible';view.style.visibility='hidden';
      A.forEach(a=>a.cancel());book.remove();book=null;cur=null;open=false;window.site.unlock()};
  }
  closeb.onclick=closeBook;
  bg.addEventListener('click',closeBook);
})();
