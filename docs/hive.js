// A honeycomb of bubbles seen through a lens: full size in the middle, smaller at the edges, swelling near the pointer.
let stop=()=>{};
export function hive(el,open){
  stop();
  const B0=[...el.children],D=122,pos=[[0,0]],dirs=[[-1,1],[-1,0],[0,-1],[1,-1],[1,0],[0,1]];
  for(let g=1;pos.length<B0.length;g++){let q=g,w=0;for(const[a,b]of dirs)for(let i=0;i<g;i++){pos.push([q,w]);q+=a;w+=b}}
  const xy=pos.slice(0,B0.length).map(([q,w])=>[D*(q+w/2),D*w*.866]),ext=Math.max(...xy.map(p=>Math.hypot(...p))),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let px=0,py=0,tx=0,ty=0,vx=0,vy=0,mx=null,my=null,h=0,down=null,moved=0,raf=0,intro=calm?1:0;
  const lim=()=>{const m=Math.hypot(tx,ty);if(m>ext){tx*=ext/m;ty*=ext/m}};
  const frame=()=>{
    if(!el.isConnected)return;const w=el.clientWidth/2,hh=el.clientHeight/2,rx=Math.min(w,460)*1.02,ry=hh*1.02;
    if(!down){tx+=vx;ty+=vy;vx*=.93;vy*=.93;lim()}const e=calm?1:.2;px+=(tx-px)*e;py+=(ty-py)*e;h+=((mx!==null&&!down?1:0)-h)*e;intro+=(1-intro)*.09;
    B0.forEach((b,i)=>{const x=xy[i][0]+px,y=xy[i][1]+py,q=Math.hypot(x/rx,y/ry),t=q?Math.tanh(q)/q:1,X=x*t,Y=y*t;let s=Math.max(.16,1/Math.cosh(q*.92)**2)*(b.className?1:.86),ox=0,oy=0;
      if(h>.01&&mx!==null){const dx=X-mx,dy=Y-my,d=Math.hypot(dx,dy),g=Math.exp(-d*d/9000)*h;s*=1+.42*g;const push=.5*h*Math.exp(-((d-95)**2)/5000)*26/(d||1);ox=dx*push;oy=dy*push;b.style.zIndex=Math.round(s*100)}
      const k=Math.min(1,Math.max(0,intro*1.6-Math.hypot(...xy[i])/ext*.6));b.style.transform=`translate(${X*k+ox}px,${Y*k+oy}px) scale(${s*k})`});
    const still=Math.abs(tx-px)+Math.abs(ty-py)+Math.abs(vx)+Math.abs(vy)<.05&&intro>.999&&!down&&Math.abs(h-(mx!==null?1:0))<.005;raf=still?0:requestAnimationFrame(frame)};
  const wake=()=>{if(!raf)raf=requestAnimationFrame(frame)};
  const loc=e=>{const r=el.getBoundingClientRect();return[e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]};
  el.addEventListener('pointerdown',e=>{if(e.button)return;down=[e.clientX,e.clientY];moved=0;vx=vy=0;wake()});
  const mv=e=>{if(!el.isConnected)return stop();if(down){const dx=e.clientX-down[0],dy=e.clientY-down[1];moved+=Math.abs(dx)+Math.abs(dy);down=[e.clientX,e.clientY];tx+=dx*1.25;ty+=dy*1.25;vx=dx*.35;vy=dy*.35;lim();wake()}else if(e.pointerType==='mouse'){if(el.contains(e.target)){[mx,my]=loc(e);wake()}else if(mx!==null){h=0;mx=my=null;wake()}}};
  const up=()=>{if(down){down=null;if(moved<8)vx=vy=0;wake()}};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('resize',wake);
  stop=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);removeEventListener('resize',wake);cancelAnimationFrame(raf);stop=()=>{}};
  const centre=i=>{vx=vy=0;tx=-xy[i][0];ty=-xy[i][1];wake()};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||(e.detail&&moved>=8))return;const i=+b.dataset.i;if(b.className){open(i)}else centre(i)});
  el.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')){el.scrollTop=el.scrollLeft=0;centre(+e.target.dataset.i)}});
  wake();
}
