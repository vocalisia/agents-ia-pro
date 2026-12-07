(() => {
 'use strict';
 const script=document.currentScript||document.querySelector('script[data-portfolio-site]');
 const site=script?.getAttribute('data-portfolio-site');
 const kind=script?.getAttribute('data-portfolio-kind');
 if(!site||window.__portfolioMotionLoaded)return;
 window.__portfolioMotionLoaded=true;
 const graphic=site==='suisy.ch'||site==='epargne-suisse.ch';
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
 const painter=canvas.getContext('2d');
 if(!painter)return;
 const rgba=color=>{painter.clearRect(0,0,1,1);painter.fillStyle=color;painter.fillRect(0,0,1,1);return [...painter.getImageData(0,0,1,1).data];};
 const lum=color=>{const a=rgba(color);return a[0]*.2126+a[1]*.7152+a[2]*.0722;};
 const transparent=color=>!color||rgba(color)[3]===0;
 const visible=el=>{const r=el.getBoundingClientRect(),c=getComputedStyle(el);return r.width>35&&r.height>15&&c.display!=='none'&&c.visibility!=='hidden'&&!el.closest('[hidden],[aria-hidden=true],[role=dialog],[aria-modal=true]');};
 const en=()=>document.documentElement.lang.startsWith('en');
 const activePath=()=>graphic?(site==='suisy.ch'?location.pathname.endsWith('/calcul-interets-composes.html'):/\/calculateurs\/3a\/?$/.test(location.pathname)):/^\/(?:fr|en|de|it|nl)?\/?(?:index\.html)?$/.test(location.pathname);
 const actionCopy=el=>el.textContent.replace(/\s+/g,' ').trim();
 const isCTA=el=>!(/politique|confidential|privacy|terms|désabonn/i.test(actionCopy(el)))&&(el.type==='submit'||/audit|démo|demo|devis|réserv|contact|comparer|calculer|réinitialiser|besoin|estimer|explorer|articles|services|obtenir|envoyer|recevoir|abonner|rechercher|demander|inscrire|parler|download|receive|get the|read articles/i.test(actionCopy(el)));
 let selected=null,timer=null,serial=0;
 function theme(root,primary){
  const p=getComputedStyle(primary||root),r=getComputedStyle(root);
  let accent=p.backgroundColor;
  if(transparent(accent))accent=p.backgroundImage.match(/(?:rgba?|oklab|oklch|lab|lch|color)\([^)]*\)/)?.[0]||p.color;
  const a=rgba(accent),fg=rgba(p.color);
  if(Math.max(...a.slice(0,3))-Math.min(...a.slice(0,3))<20&&Math.max(...fg.slice(0,3))-Math.min(...fg.slice(0,3))>60)accent=p.color;
  let bg=r.backgroundColor,parent=root.parentElement;
  while(transparent(bg)&&parent){bg=getComputedStyle(parent).backgroundColor;parent=parent.parentElement;}
  if(transparent(bg))bg='rgb(255,255,255)';
  const ink=lum(bg)<115?'rgb(248,250,252)':'rgb(17,24,39)';
  root.style.setProperty('--pm-accent',accent);root.style.setProperty('--pm-background',bg);root.style.setProperty('--pm-ink',ink);
  root.style.setProperty('--pm-action-ink',lum(accent)>150?'rgb(17,24,39)':'rgb(255,255,255)');
  if(r.borderRadius!=='0px')root.style.setProperty('--pm-radius',r.borderRadius);
  return {accent,bg,ink};
 }
 function reveal(el,index){if(el.dataset.pmReveal)return;el.dataset.pmReveal='1';el.style.setProperty('--pm-delay',Math.min(index*65,390)+'ms');el.classList.add('pm-reveal');}
 function decorateAction(el,primary){
  if(el.dataset.pmAction)return;
  el.dataset.pmAction='1';el.classList.add('pm-action',primary?'pm-primary':'pm-secondary');
 }
 function safeForm(form){return !form.querySelector('input[type=password],input[autocomplete="cc-number"],[data-stripe],iframe[src*="stripe"]')&&!/checkout|payment|billing|stripe/i.test(form.action+' '+form.id+' '+form.className);}
 function choose(){
  if(graphic)return site==='suisy.ch'?document.querySelector('#interets-result'):document.querySelector('[data-testid=capital-start]')?.closest('[aria-live]');
  if(site==='xn--factureimpaye-mhb.fr')return [...document.querySelectorAll('details')].find(visible)?.parentElement;
  const forms=kind==='formulaire'?[...document.forms].filter(visible).filter(safeForm).filter(f=>f.querySelector('input:not([type=hidden]),select,textarea')):[];
  forms.sort((a,b)=>score(b)-score(a));
  if(forms[0])return forms[0];
  const buttons=[...document.querySelectorAll('main a,main button,section a,section button')].filter(visible).filter(el=>!el.closest('header,nav,footer')&&actionCopy(el).length<110&&isCTA(el));
  const button=site==='boursier.be'?buttons.find(x=>/^Explorer les outils/.test(actionCopy(x)))||buttons[0]:buttons[0];
  if(!button)return null;
  const parent=button.parentElement,r=parent.getBoundingClientRect();
  return r.width<1150&&r.height<450&&!parent.querySelector('h1,h2,h3,p')&&parent.querySelectorAll('a,button').length<7?parent:button;
 }
 function score(f){return f.querySelectorAll('input:not([type=hidden]),select,textarea').length*10+(f.querySelector('textarea')?20:0)-(f.closest('footer')?40:0);}
 function enhanceForm(form){
  const actions=[...form.querySelectorAll('a,button')].filter(visible).filter(isCTA);
  const primary=actions.find(x=>x.type==='submit')||actions[0];
  if(site==='agentic-whatsup.com'){
   const microphone=[...form.querySelectorAll('button')].at(-1);theme(form,microphone);form.classList.add('pm-chat');microphone?.classList.add('pm-microphone');return;
  }
  const colors=theme(form,primary);
  form.classList.add('pm-form');
  const fields=[...form.querySelectorAll('input,select,textarea')].filter(visible).filter(x=>!['hidden','checkbox','radio','submit','button','range','color','file'].includes(x.type));
  let direct=0;
  fields.forEach((input,index)=>{
   if(input.dataset.pmField)return;
   input.dataset.pmField='1';const original=getComputedStyle(input),color=original.color,bg=original.backgroundColor;
   const alpha=rgba(bg)[3]/255,base=rgba(colors.bg),a=rgba(bg);const mixed=a.slice(0,3).map((v,i)=>v*alpha+base[i]*(1-alpha));
   const fillLum=mixed[0]*.2126+mixed[1]*.7152+mixed[2]*.0722;
   const text=fillLum>150&&lum(color)>180?'rgb(17,24,39)':fillLum<90&&lum(color)<70?'rgb(248,250,252)':color;
   input.style.setProperty('--pm-input-bg',transparent(bg)?`color-mix(in srgb,${colors.bg} 95%,${colors.accent} 5%)`:bg);
   input.style.setProperty('--pm-input-ink',text);
   let label=input.labels?.[0],parent=input.parentElement;
   if(!label){
    if(!input.id)input.id='portfolio-field-'+(++serial);
    label=document.createElement('label');label.htmlFor=input.id;label.dataset.pmGenerated='1';
    const hint=input.getAttribute('aria-label')||input.placeholder||input.name;
    const english=en()||/your@|download|receive insights|get the tips/i.test(hint+' '+actionCopy(primary||form));
    label.textContent=input.type==='email'||/@|email|e-mail/i.test(hint)?(english?'Email address':'Adresse e-mail'):input.tagName==='TEXTAREA'?(english?'Your message':'Votre message'):hint;
    parent.insertBefore(label,input);
   }
   if(label!==parent)label.classList.add('pm-label');
   input.classList.add('pm-control');
   if(parent!==form&&parent.querySelector('svg'))input.classList.add('pm-icon-control');
   if(parent!==form&&parent!==label){parent.classList.add(parent.querySelector('button')?'pm-field-row':'pm-field');if(parent.parentElement===form)direct++;reveal(parent,index);}
  });
  if(fields.length===2&&direct===2)form.classList.add('pm-two-fields');
  actions.forEach(x=>decorateAction(x,x===primary));
 }
 function parseNumber(node){return Number(node?.textContent.replace(/[^\d.,-]/g,'').replace(',','.'));}
 function generated(tag,className){const n=document.createElement(tag);n.className=className;n.dataset.pmGenerated='1';return n;}
 function updateCapital(root){
  const start=root.querySelector('[data-testid=capital-start]'),end=root.querySelector('[data-testid=capital-end]');
  const values=[parseNumber(start),parseNumber(end)],max=Math.max(...values);
  if(!start||!end||!Number.isFinite(max)||max<=0)return;
  [start,end].forEach((node,i)=>{
   node.classList.add('pm-capital');let track=node.parentElement.querySelector('.pm-track');
   if(!track){track=generated('div','pm-track');const bar=generated('div','pm-bar'+(i?' pm-bar-secondary':''));bar.style.setProperty('--pm-delay',i*160+'ms');track.append(bar);node.parentElement.append(track);}
   const bar=track.firstElementChild,ratio=(values[i]/max*100).toFixed(3)+'%';if(bar.style.getPropertyValue('--pm-ratio')!==ratio)bar.style.setProperty('--pm-ratio',ratio);
  });
  let summary=root.querySelector('.pm-summary');
  if(!summary){summary=generated('div','pm-summary');const axis=generated('div','pm-axis');axis.append(generated('span','pm-zero'),generated('span','pm-maximum'));summary.append(axis,generated('div','pm-difference'),generated('div','pm-caption'));root.append(summary);reveal(summary,2);}
  const format=n=>new Intl.NumberFormat(en()?'en-CH':'fr-CH').format(n);
  const texts=[['.pm-zero',en()?'Bars start at 0 CHF':'Base des barres : 0 CHF'],['.pm-maximum',format(max)+' CHF'],['.pm-difference',(en()?'Difference: ':'Écart : ')+format(Math.abs(values[0]-values[1]))+' CHF'],['.pm-caption',en()?'Between the two projected capitals shown':'Entre les deux capitaux projetés affichés']];
  for(const [selector,text]of texts){const n=summary.querySelector(selector);if(n.textContent!==text)n.textContent=text;}
 }
 function updateDonut(root){
  const donut=root.querySelector('.calc-donut');if(!donut)return;donut.classList.add('pm-donut');
  const value=root.querySelector('.calc-kpi:last-child strong')?.textContent;if(!value)return;
  let center=donut.querySelector('[data-pm-center]');
  if(!center){center=document.createElementNS('http://www.w3.org/2000/svg','text');center.dataset.pmGenerated='1';center.dataset.pmCenter='1';center.setAttribute('x','60');center.setAttribute('y','64');center.setAttribute('text-anchor','middle');center.setAttribute('fill','currentColor');center.style.font='700 15px '+getComputedStyle(root).fontFamily;donut.append(center);}
  if(center.textContent!==value)center.textContent=value;
  [...donut.querySelectorAll('.seg')].forEach((arc,i)=>{if(arc.dataset.pmArc)return;arc.dataset.pmArc='1';arc.style.setProperty('--pm-dash',arc.getAttribute('stroke-dasharray'));arc.style.setProperty('--pm-circumference',String(2*Math.PI*Number(arc.getAttribute('r'))));arc.style.setProperty('--pm-delay',i*160+'ms');arc.classList.add('pm-donut-segment');});
  [...root.querySelectorAll('.calc-kpi')].forEach((k,i)=>{k.classList.add('pm-kpi');reveal(k,i+2);});
 }
 function apply(){
  if(!activePath())return;
  if(!selected?.isConnected)selected=choose();
  if(!selected)return;
  if(graphic){site==='suisy.ch'?updateDonut(selected):updateCapital(selected);return;}
  if(selected.tagName==='FORM'){enhanceForm(selected);return;}
  if(selected.querySelector('details')){selected.classList.add('pm-faq');[...selected.querySelectorAll('details')].forEach(reveal);return;}
  const actions=[...(selected.matches('a,button')?[selected]:[]),...selected.querySelectorAll('a,button')].filter(visible).filter(isCTA);
  if(!actions.length)return;theme(selected,actions[0]);if(actions.length>1)selected.classList.add('pm-actions');actions.forEach((x,i)=>decorateAction(x,i===0));
 }
 function schedule(){clearTimeout(timer);timer=setTimeout(apply,140);}
 const observer=new MutationObserver(records=>{if(records.some(r=>!r.target.parentElement?.closest('[data-pm-generated]')&&!r.target.closest?.('[data-pm-generated]')))schedule();});
 function start(){apply();observer.observe(document.body,{childList:true,subtree:true,characterData:true});window.addEventListener('popstate',schedule);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else setTimeout(start,250);
})();
