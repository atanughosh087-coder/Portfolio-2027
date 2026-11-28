/* =====================================================================
   CURSOR + RUBBER-BAND TRAIL (whole site, fine pointers only)
   - A dot with an optional label pill. Any element with
     data-cursor="Label" shows that label while hovered; data-cursor-big
     turns it into a filled disc (used on the open book cover).
   - Behind it, a chain of dots on springs: each dot chases the one in
     front of it, so fast moves stretch the chain like a rubber band,
     it overshoots and bounces back, and the tail fades out.
   - window.cursor lets other modules (hero, shelf) drive the state.
   ===================================================================== */
(function(){
  const fine=matchMedia('(pointer:fine)').matches, calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  window.cursor={x:-999,y:-999,set(){},sel(){}};
  if(!fine)return;
  document.documentElement.classList.add('has-cursor');
  const el=document.createElement('div');el.className='cur nolbl';el.innerHTML='<div class="dot"></div><div class="lbl"></div>';
  const lbl=el.querySelector('.lbl');document.body.appendChild(el);
  const cv=document.createElement('canvas');cv.id='trail';document.body.appendChild(cv);
  const ctx=cv.getContext('2d');let dpr=1,W=0,H=0;
  function size(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0)}
  size();addEventListener('resize',size);

  let mx=-999,my=-999,forced=null,forcedBig=false,hoverLbl=null,hoverBig=false,inWin=false;
  function apply(){
    const t=forced!=null?forced:hoverLbl, big=forcedBig||hoverBig;
    if(t){lbl.textContent=t;el.classList.remove('nolbl')}else el.classList.add('nolbl');
    el.classList.toggle('big',!!big&&!!t);
  }
  window.cursor={
    get x(){return mx},get y(){return my},
    set(text,big){forced=text;forcedBig=!!big;apply()},        // null clears
    sel(on,lx,ly){el.classList.toggle('sel',on);if(on){el.style.setProperty('--lx',lx+'px');el.style.setProperty('--ly',ly+'px')}}
  };
  function hit(target){
    const t=target&&target.closest?target.closest('[data-cursor],a,button'):null;
    const d=t&&t.closest('[data-cursor]');
    hoverLbl=d?d.dataset.cursor:null;hoverBig=!!(d&&d.hasAttribute('data-cursor-big'));
    el.classList.toggle('link',!!t&&!d&&/^(A|BUTTON)$/.test(t.tagName));
    apply();
  }
  addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;mx=e.clientX;my=e.clientY;inWin=true;
    el.style.transform=`translate3d(${mx}px,${my}px,0)`;hit(e.target);
  },{passive:true});
  /* content moves under a still mouse while scrolling, so re-check what is under it */
  let sq=0;addEventListener('scroll',()=>{if(sq||mx<-900)return;sq=requestAnimationFrame(()=>{sq=0;hit(document.elementFromPoint(mx,my))})},{passive:true});
  document.documentElement.addEventListener('mouseleave',()=>{inWin=false;el.style.display='none'});
  document.documentElement.addEventListener('mouseenter',()=>{el.style.display=''});

  if(calm)return;
  /* spring chain */
  const N=18,P=Array.from({length:N},()=>({x:-999,y:-999,vx:0,vy:0}));
  let last=performance.now(),started=false;
  const green=[63,122,85];
  (function frame(now){
    requestAnimationFrame(frame);
    const dt=Math.min(.033,(now-last)/1000);last=now;
    if(mx<-900)return;
    if(!started){P.forEach(p=>{p.x=mx;p.y=my});started=true}
    let energy=0;
    for(let i=0;i<N;i++){
      const p=P[i],t=i?P[i-1]:{x:mx,y:my};
      const k=i?260:420, c=i?13:20;            // stiffness, damping
      const ax=(t.x-p.x)*k-p.vx*c, ay=(t.y-p.y)*k-p.vy*c;
      p.vx+=ax*dt;p.vy+=ay*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
      energy+=Math.abs(p.vx)+Math.abs(p.vy)+Math.abs(t.x-p.x)+Math.abs(t.y-p.y);
    }
    ctx.clearRect(0,0,W,H);
    if(!inWin||energy<2)return;
    for(let i=N-1;i>=0;i--){
      const p=P[i],f=1-i/N, r=1.2+4.2*f, a=.05+.55*f*f;
      ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);
      ctx.fillStyle=`rgba(${green[0]},${green[1]},${green[2]},${a})`;ctx.fill();
    }
  })(last);
})();
