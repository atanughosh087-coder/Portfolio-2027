/* =====================================================================
   NAV + SMOOTH SCROLL
   - Lenis smooth scrolling (falls back to native if the CDN fails)
   - Scrollspy: the black pill slides to the section in view
   - "Get in touch" slides into the nav once the hero is out of view
   - window.site.scrollTo / lock / unlock are shared with other modules
   ===================================================================== */
(function(){
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let lenis=null;
  if(window.Lenis&&!calm){
    lenis=new Lenis({duration:1.15,easing:t=>1-Math.pow(1-t,4),smoothWheel:true});
    (function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(performance.now());
  }
  const navH=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'))||68;
  window.site={
    lenis,
    scrollTo(y,opts={}){
      if(lenis)lenis.scrollTo(y,{duration:opts.duration||1.2,immediate:!!opts.immediate,force:true});
      else window.scrollTo({top:y,behavior:opts.immediate?'instant':'smooth'});
    },
    lock(){lenis?lenis.stop():document.documentElement.style.overflow='hidden'},
    unlock(){lenis?lenis.start():document.documentElement.style.overflow=''}
  };
  /* in-page links */
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');if(!a)return;
    const id=a.getAttribute('href').slice(1),el=id?document.getElementById(id):null;if(!el)return;
    e.preventDefault();
    const y=id==='home'?0:el.getBoundingClientRect().top+scrollY-(id==='contact'?0:navH()*0);
    window.site.scrollTo(y);history.replaceState(null,'','#'+id);
  });
  /* scrollspy + sliding indicator */
  const links=[...document.querySelectorAll('.navl a')],ind=document.querySelector('.navl .ind');
  const secs=links.map(a=>document.getElementById(a.getAttribute('href').slice(1)));
  let cur=-1;
  function mark(i){if(i===cur)return;cur=i;
    links.forEach((a,k)=>a.classList.toggle('on',k===i));
    if(i<0){ind.style.width='0px';return}
    const a=links[i];ind.style.width=a.offsetWidth+'px';ind.style.transform=`translateX(${a.offsetLeft}px)`}
  function spy(){
    const probe=innerHeight*.4;let idx=-1;
    secs.forEach((s,i)=>{if(!s)return;const r=s.getBoundingClientRect();if(r.top<=probe&&r.bottom>probe)idx=i});
    /* inside the footer no nav item is active */
    mark(idx);
    const hero=document.getElementById('home').getBoundingClientRect();
    document.body.classList.toggle('past-hero',hero.bottom<navH()+40);
  }
  addEventListener('scroll',spy,{passive:true});addEventListener('resize',()=>{cur=-2;spy()});
  document.fonts&&document.fonts.ready.then(()=>{cur=-2;spy()});
  spy();
})();
