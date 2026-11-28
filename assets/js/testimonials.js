/* =====================================================================
   TESTIMONIALS — ID cards hanging from a wire
   cards sway on springs, pushing the mouse across one swings it,
   hover adds a holographic shimmer, click/tap flips it to the quote.
   ===================================================================== */
(function(){
  const line=document.getElementById('line'),wire=document.getElementById('wire'),hangs=[...line.querySelectorAll('.hang')];
  const POS=[.13,.38,.63,.88],DROP=[40,90,60,95],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const st=hangs.map((_,i)=>({a:0,v:0,rest:i%2?2.5:-2}));let W=0;const sag=46;
  const yAt=x=>{const t=x/W;return 18+4*sag*t*(1-t)};
  function layout(){W=line.clientWidth;wire.setAttribute('d',`M0 18 Q${W/2} ${18+2*sag} ${W} 18`);
    hangs.forEach((h,i)=>{const x=POS[i]*W,cw=h.offsetWidth,card=h.querySelector('.card');
      h.style.left=(x-cw/2)+'px';h.style.top=yAt(x)+'px';h.querySelector('.str').style.height=DROP[i]+'px';
      h.querySelector('.clip').style.top=(DROP[i]-6)+'px';card.style.top=(DROP[i]+8)+'px'})}
  layout();addEventListener('resize',layout);
  hangs.forEach((h,i)=>{const c=h.querySelector('.card');
    const flip=()=>{c.classList.toggle('flip');c.dataset.cursor=c.classList.contains('flip')?'Flip back':'Flip';st[i].v+=(Math.random()>.5?1:-1)*60};
    c.addEventListener('click',flip);c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}});
    let px=null;
    c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--sx',((e.clientX-r.left)/r.width*100)+'%');
      if(px!==null)st[i].v+=(e.clientX-px)*.6;px=e.clientX});
    c.addEventListener('pointerleave',()=>px=null)});
  if(calm||matchMedia('(max-width:800px)').matches)return;
  let last=performance.now(),vis=false;
  new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(line);
  (function f(now){requestAnimationFrame(f);const dt=Math.min(.033,(now-last)/1000);last=now;if(!vis)return;const tt=now/1000;
    st.forEach((s,i)=>{const target=s.rest+Math.sin(tt*.9+i*1.7)*1.2;
      s.v+=(-(s.a-target)*28-s.v*3.2)*dt;s.a+=s.v*dt;s.a=Math.max(-18,Math.min(18,s.a));
      hangs[i].style.transform=`rotate(${s.a}deg)`})})(last);
})();
