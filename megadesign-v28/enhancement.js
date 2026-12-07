/* No network, text replacement, new form, submit or navigation handler. */
window.__megaDesign28Start=(site)=>{'use strict';
  const prior=window.__v28Saas;if(prior)prior.cleanup();
  const cleanups=[],animations=new Set();
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function animate(node,frames){if(reduced()||!node)return;for(const a of animations)if(a.effect?.target===node)a.cancel();const a=node.animate(frames,{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});animations.add(a);a.finished.catch(()=>{}).finally(()=>animations.delete(a));}
  function listen(node,type,handler){node.addEventListener(type,handler);cleanups.push(()=>node.removeEventListener(type,handler));}
  function mark(node,cls){node.classList.add(cls);cleanups.push(()=>node.classList.remove(cls));}
  const sectors=document.querySelector('.sect-grid');
  if(site==='vocalis.pro'&&sectors){mark(sectors,'v28-sectors');for(const card of sectors.querySelectorAll('.sect-card')){const run=()=>animate(card.querySelector('.icon'),[{transform:'scale(.90) rotate(-5deg)'},{transform:'scale(1) rotate(0deg)'}]);listen(card,'pointerenter',run);listen(card,'focus',run);}}
  const filters=document.querySelector('.filter-bar');
  if(site==='agents-ia.pro'&&filters){mark(filters,'v28-filters');const marker=document.createElement('span');marker.className='v28-filter-marker';marker.setAttribute('aria-hidden','true');filters.append(marker);cleanups.push(()=>marker.remove());let previous=null;
    const update=()=>{const active=filters.querySelector('.filter-btn.active');if(!active)return;const rect={x:active.offsetLeft,y:active.offsetTop,width:active.offsetWidth,height:active.offsetHeight};marker.style.width=rect.width+'px';marker.style.height=rect.height+'px';marker.style.transform=`translate(${rect.x}px,${rect.y}px)`;if(previous&&(previous.x!==rect.x||previous.y!==rect.y||previous.width!==rect.width||previous.height!==rect.height))animate(marker,[{transform:`translate(${previous.x}px,${previous.y}px)`,width:previous.width+'px',height:previous.height+'px'},{transform:`translate(${rect.x}px,${rect.y}px)`,width:rect.width+'px',height:rect.height+'px'}]);previous=rect;};
    const observer=new MutationObserver(update);observer.observe(filters,{subtree:true,attributes:true,attributeFilter:['class']});cleanups.push(()=>observer.disconnect());const resize=new ResizeObserver(update);resize.observe(filters);cleanups.push(()=>resize.disconnect());update();}
  if(site==='agentic-whatsup.com'){const groups=new Set([...document.querySelectorAll('button')].filter(x=>x.textContent.trim()==='General').map(x=>x.parentElement));for(const group of groups){if(group.querySelectorAll(':scope > button').length!==11)continue;mark(group,'v28-categories');listen(group,'click',e=>{const button=e.target.closest('button');if(button?.parentElement===group)animate(button.querySelector('svg'),[{transform:'scale(.7)'},{transform:'scale(1.15)'},{transform:'scale(1)'}]);});}}
  const motionChange=()=>{if(reduced())for(const a of animations)a.cancel();};const media=matchMedia('(prefers-reduced-motion: reduce)');media.addEventListener('change',motionChange);cleanups.push(()=>media.removeEventListener('change',motionChange));
  window.__v28Saas={cleanup(){for(const a of animations)a.cancel();for(const cleanup of cleanups.reverse())cleanup();delete window.__v28Saas;}};
};