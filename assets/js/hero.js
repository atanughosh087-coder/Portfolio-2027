/* =====================================================================
   HERO
   - live clock, ruler that drifts with the mouse
   - Figma-style selection square near the name: reveals an inverted
     (green) copy of the hero inside it; the "You" cursor label docks
     to the square's corner
   - stickers are magnetic (pulled toward the cursor) and float idly
   ===================================================================== */
(function(){
  const fine=matchMedia('(pointer:fine)').matches, calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const hero=document.getElementById('home'),rt=document.getElementById('rt'),inv=document.getElementById('inv'),
        sbox=document.getElementById('sbox'),nb=document.getElementById('namebox'),hin=document.getElementById('heroin'),
        clock=document.getElementById('clock');
  (function t(){clock.textContent=new Date().toLocaleTimeString('en-US');setTimeout(t,1000)})();
  /* inverted clone */
  const c=hin.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
  c.querySelectorAll('a').forEach(a=>{a.tabIndex=-1;a.removeAttribute('href')});inv.appendChild(c);
  /* ruler */
  function ruler(){rt.innerHTML='';for(let x=-100;x<=innerWidth+300;x+=50){const b=document.createElement('b');b.style.left=x+'px';
    if(x%100===0){if(x>=0)b.innerHTML='<em>'+x+'</em>'}else b.className='mi';rt.appendChild(b)}}
  ruler();addEventListener('resize',ruler);
  if(!fine||calm)return;

  let vis=true;new IntersectionObserver(e=>{vis=e[0].isIntersecting},{threshold:.2}).observe(hero);
  let px=0,py=0,S=0,rx=0,first=true;
  const mags=[...hero.querySelectorAll('.mag')].map(el=>({el,x:0,y:0,r:0}));
  let last=performance.now();
  (function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(!vis)return;
    const mx=window.cursor.x,my=window.cursor.y,inWin=mx>-900;
    if(first&&inWin){px=mx;py=my;first=false}
    const W=innerWidth,hr=hero.getBoundingClientRect(),n=nb.getBoundingClientRect(),bs=Math.min(300,W*.22);
    sbox.style.setProperty('--bs',bs+'px');
    px+=(mx-px)*(1-Math.exp(-18*dt));py+=(my-py)*(1-Math.exp(-18*dt));
    const near=inWin&&mx>n.left-40&&mx<n.right+40&&my>n.top-40&&my<n.bottom+40&&my>hr.top;
    S+=((near?1:0)-S)*(1-Math.exp(-12*dt));if(S<.003)S=0;
    window.cursor.sel(S>.5,bs/2-24,bs/2+8);
    if(S>0){const h=bs/2*S,t=py-h-hr.top,l=px-h-hr.left,r=hr.width-(px+h-hr.left),b=hr.height-(py+h-hr.top);
      inv.style.visibility='visible';inv.style.clipPath=`inset(${t}px ${r}px ${b}px ${l}px)`;
      sbox.style.visibility='visible';sbox.style.transform=`translate3d(${px}px,${py}px,0) scale(${S})`}
    else{inv.style.visibility='hidden';sbox.style.visibility='hidden'}
    const tg=inWin?Math.max(-80,Math.min(80,.2*(mx-W/2))):0;rx+=(tg-rx)*(1-Math.exp(-6*dt));rt.style.transform=`translateX(${-rx}px)`;
    mags.forEach(o=>{const el=o.el,cx=hr.left+el.offsetLeft+el.offsetWidth/2,cy=hr.top+el.offsetTop+el.offsetHeight/2;
      let tx=0,ty=0,tr=0;
      if(inWin){const vx=mx-cx,vy=my-cy,d=Math.hypot(vx,vy)||1,pull=Math.pow(Math.max(0,1-d/440),1.2),mv=Math.min(d,170)*.8*pull;
        tx=vx/d*mv;ty=vy/d*mv;tr=Math.max(-1,Math.min(1,vx/440))*14*pull}
      const k=1-Math.exp(-6*dt);o.x+=(tx-o.x)*k;o.y+=(ty-o.y)*k;o.r+=(tr-o.r)*k;
      el.style.translate=`${o.x}px ${o.y}px`;el.style.rotate=`${o.r}deg`});
  })(last);
})();
