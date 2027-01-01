
(()=>{'use strict';
const root=document.documentElement, scenes=[...document.querySelectorAll('[data-scene]')], layers=[...document.querySelectorAll('.back-layer')], menu=document.getElementById('menu'), textBtn=document.getElementById('toggle-text'), textLabel=document.getElementById('text-label'), backdrop=document.getElementById('backdrop'), frameBtn=document.getElementById('frame-toggle'), frameLabel=document.getElementById('frame-label'), credit=document.getElementById('fixed-credit'), cap=document.getElementById('fixed-caption'), dialog=document.getElementById('photo-view'), viewer=document.getElementById('viewer-image'), progress=document.getElementById('progress'), currentTitle=document.getElementById('current-title');
let active=null, activePhoto=null, layerIndex=0, scheduled=false, savedY=0, returnFocus=null, textHidden=false, framing='balanced', photoOpen=false, manualModal=false;
const frameModes=['balanced','whole','fill'], frameNames={balanced:'Balanced',whole:'Whole photo',fill:'Fill screen'};
function headerHeight(){return document.querySelector('header').getBoundingClientRect().height}
function setFraming(mode){
 framing=frameModes.includes(mode)?mode:'balanced';
 root.classList.toggle('whole-photo',framing==='whole');
 root.classList.toggle('fill-photo',framing==='fill');
 const next=frameModes[(frameModes.indexOf(framing)+1)%frameModes.length];
 frameBtn.setAttribute('aria-label','Photo framing: '+frameNames[framing]+'. Change to '+frameNames[next]);
 frameLabel.textContent=frameNames[framing];
 menu.open=false;
 requestUpdate();
}
function setTextHidden(hidden){
 const flow=active?.querySelector('.scene-flow');
 textHidden=!!(hidden&&activePhoto&&flow);
 active?.classList.toggle('text-hidden',textHidden);
 if(flow){flow.inert=textHidden;if(textHidden)flow.setAttribute('aria-hidden','true');else flow.removeAttribute('aria-hidden');}
 backdrop.classList.toggle('photo-only',textHidden);
 textBtn.setAttribute('aria-pressed',String(textHidden));
 textBtn.setAttribute('aria-label',textHidden?'View Text — return to narrative':'View Picture — show complete photograph');
 textBtn.title=textHidden?'Restore text at the same reading position':'Hide text and see the complete photograph';
 textLabel.textContent=textHidden?'View Text':'View Picture';
 credit.hidden=!textHidden;
 requestUpdate();
}
function tabletLayout(){
 return matchMedia('(min-width:691px) and (max-width:1366px),(any-pointer:coarse) and (min-width:691px)').matches;
}
function updateToolbar(){
 const hasPhoto=!!activePhoto, keep=tabletLayout();
 textBtn.hidden=!hasPhoto&&!keep;
 textBtn.disabled=!hasPhoto;
 textBtn.title=hasPhoto?(textHidden?'Restore text at the same reading position':'Hide text and see the complete photograph'):'This section has no background photograph';
}
function update(){
 scheduled=false;
 const top=headerHeight()+2;let next=scenes[0];
 for(const s of scenes){if(s.getBoundingClientRect().top<=top)next=s;else break}
 const footer=document.getElementById('sources');if(footer.getBoundingClientRect().top<=top)next=null;
 if(next!==active){
  if(textHidden)setTextHidden(false);
  active=next;activePhoto=next?.querySelector('.scene-photo')||null;
  currentTitle.textContent=next?.dataset.title||'Photographic sources';
  for(const a of menu.querySelectorAll('a[href^="#"]')){if(next&&a.hash==='#'+next.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
  if(activePhoto){
   const nextPhoto=scenes.slice(scenes.indexOf(next)+1).find(s=>s.querySelector('.scene-photo'))?.querySelector('.scene-photo img');if(nextPhoto&&typeof Image!=='undefined'){const pre=new Image();pre.src=nextPhoto.src;}
   const image=activePhoto.querySelector('img'), old=layers[layerIndex];layerIndex=1-layerIndex;const n=layers[layerIndex];
   n.src=image.src;n.style.setProperty('--focus',next.style.getPropertyValue('--focus')||'50% 50%');n.style.setProperty('--mobile-focus',next.style.getPropertyValue('--mobile-focus')||'50% 50%');
   n.style.setProperty('--wide-zoom',next.style.getPropertyValue('--wide-zoom')||'1.10');n.style.setProperty('--portrait-zoom',next.style.getPropertyValue('--portrait-zoom')||'1.32');
   n.style.opacity='1';old.style.opacity='0';
   cap.innerHTML=activePhoto.querySelector('figcaption').innerHTML;credit.hidden=!textHidden;credit.classList.toggle('right',next.classList.contains('left'));
  }else{credit.hidden=true}
 }
 updateToolbar();
 const max=root.scrollHeight-innerHeight;progress.style.width=(max>0?Math.min(100,Math.max(0,scrollY/max*100)):0)+'%';
 // Attribution is a static footnote in photo-only mode, never a
 // scrolling narrative item or an overlay in the normal reading view.
 credit.hidden=!(activePhoto&&textHidden);
}
function requestUpdate(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
addEventListener('scroll',requestUpdate,{passive:true});addEventListener('resize',requestUpdate,{passive:true});
if(window.ResizeObserver)new ResizeObserver(requestUpdate).observe(document.querySelector('main'));
function jump(id){
 const target=document.getElementById(id);if(!target)return;
 if(textHidden)setTextHidden(false);
 if(target.classList.contains('sidequest-panel')){const trigger=document.querySelector('[data-quest-open="'+target.id+'"]');if(trigger){openQuest(trigger,true);return;}}
 menu.open=false;
 requestAnimationFrame(()=>{if(target.matches('[data-scene]')||target.id==='sources'){scrollTo({top:Math.max(0,scrollY+target.getBoundingClientRect().top-headerHeight()),behavior:'instant'});}else target.scrollIntoView({block:'start',behavior:'instant'});requestUpdate();});
}
document.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-quest-open]');
 if(trigger){e.preventDefault();openQuest(trigger);return;}
 const ret=e.target.closest('[data-quest-return]');
 if(ret){e.preventDefault();closeQuest(ret.dataset.questReturn);return;}
 const a=e.target.closest('a[href^="#"]');
 if(a&&a.hash.length>1){let id=decodeURIComponent(a.hash.slice(1));if(document.getElementById(id)){e.preventDefault();if(activeQuest){const p=document.getElementById(activeQuest),pos=questPositions.get(activeQuest);p?.classList.remove('is-open');pos?.trigger.setAttribute('aria-expanded','false');questPositions.delete(activeQuest);activeQuest=null;}cancelQuestRestore();if(location.hash!==a.hash){try{history.pushState(null,'',a.hash);lastHash=location.hash;}catch(e){}}jump(id);}}
 if(!e.target.closest('#menu'))menu.open=false;
 const volume=document.getElementById('volume-menu');
 if(volume&&!e.target.closest('#volume-menu'))volume.open=false;
 if(volume&&a&&e.target.closest('#volume-menu'))volume.open=false;
 const exhibit=e.target.closest('[data-exhibit]');if(exhibit)openPhoto(exhibit.closest('figure'),exhibit);
});

const questPositions=new Map();
let activeQuest=null, pendingReturn=null, lastHash=location.hash, restoreToken=0;
try{history.scrollRestoration='manual'}catch(e){}
addEventListener('pagehide',()=>{try{sessionStorage.setItem('vp-scroll:'+location.pathname,location.hash+'|'+scrollY)}catch(e){}});
const navType=typeof performance!=='undefined'?performance.getEntriesByType?.('navigation')?.[0]?.type:null;
if(navType==='back_forward'){try{const saved=sessionStorage.getItem('vp-scroll:'+location.pathname);if(saved&&saved.startsWith(location.hash+'|')){requestAnimationFrame(()=>scrollTo(0,Number(saved.split('|').pop())||0));}}catch(e){}}
function questViewport(){
 const vv=window.visualViewport;
 return {top:vv?.offsetTop||0,width:vv?.width||innerWidth,height:vv?.height||innerHeight};
}
function questScroll(y){
 scrollTo({top:Math.max(0,y),left:0,behavior:'instant'});
}
function cancelQuestRestore(){
 restoreToken++;
 root.classList.remove('quest-restoring');
}
['touchstart','pointerdown','wheel','keydown'].forEach(type=>addEventListener(type,cancelQuestRestore,{passive:true}));
function captureQuest(trigger){
 const vp=questViewport();
 return {trigger,y:scrollY,top:trigger.getBoundingClientRect().top-vp.top,width:vp.width,hash:location.hash,entry:false};
}
function restoreQuest(pos){
 if(!pos)return;
 const token=++restoreToken;
 root.classList.add('quest-restoring');
 const apply=()=>{
  if(token!==restoreToken)return;
  const vp=questViewport();
  const target=pos.trigger?.isConnected
   ?scrollY+pos.trigger.getBoundingClientRect().top-vp.top-pos.top
   :pos.y;
  questScroll(target);
  requestUpdate();
 };
 // Collapse first, then correct after Safari's layout/focus and toolbar adjustments.
 apply();
 requestAnimationFrame(()=>{apply();requestAnimationFrame(apply);});
 if(typeof setTimeout==='function'){
  setTimeout(apply,120);setTimeout(()=>{apply();if(token===restoreToken)root.classList.remove('quest-restoring');},320);
 }else requestAnimationFrame(()=>{if(token===restoreToken)root.classList.remove('quest-restoring');});
}
function openQuest(trigger,fromHistory=false){
 const panel=document.getElementById(trigger.dataset.questOpen);
 if(!panel)return;
 if(panel.classList.contains('is-open')){if(!fromHistory)closeQuest(panel.id);return;}
 cancelQuestRestore();
 let pos=captureQuest(trigger);
 if(activeQuest){
  const prior=questPositions.get(activeQuest);
  const old=document.getElementById(activeQuest);
  old?.classList.remove('is-open');prior?.trigger.setAttribute('aria-expanded','false');
  if(prior?.entry){pos.hash=prior.hash;pos.entry=true;}
  questPositions.delete(activeQuest);
 }
 activeQuest=panel.id;
 questPositions.set(panel.id,pos);
 trigger.setAttribute('aria-expanded','true');panel.classList.add('is-open');
 menu.open=false;
 const volume=document.getElementById('volume-menu');if(volume)volume.open=false;
 if(!fromHistory){
  try{
   const state={vpQuest:panel.id,returnHash:pos.hash,returnY:pos.y,returnTop:pos.top};
   if(pos.entry)history.replaceState(state,'','#'+panel.id);
   else history.pushState(state,'','#'+panel.id);
   pos.entry=true;
   lastHash=location.hash;
  }catch(e){pos.entry=false;}
 }
 requestAnimationFrame(()=>{
  if(activeQuest!==panel.id)return;
  // A touch browser may scroll unexpectedly when focus moves; leave focus on
  // the launcher there, but focus the new region for keyboard readers.
  if(!matchMedia('(any-pointer:coarse)').matches)panel.focus({preventScroll:true});
  questScroll(scrollY+panel.getBoundingClientRect().top-headerHeight()-12);
  requestUpdate();
 });
}
function closeQuest(id,fromHistory=false){
 const panel=document.getElementById(id);if(!panel)return;
 const pos=questPositions.get(id);
 const trigger=pos?.trigger||document.querySelector('[data-quest-open="'+id+'"]');
 panel.classList.remove('is-open');trigger?.setAttribute('aria-expanded','false');
 questPositions.delete(id);if(activeQuest===id)activeQuest=null;
 if(!matchMedia('(any-pointer:coarse)').matches)trigger?.focus({preventScroll:true});
 if(pos)restoreQuest(pos);
 if(!fromHistory&&pos?.entry&&history.state?.vpQuest===id){
  pendingReturn=pos;
  try{history.back()}catch(e){pendingReturn=null;}
 }else if(!fromHistory&&location.hash==='#'+id){
  try{history.replaceState(null,'',pos?.hash||location.pathname+location.search);lastHash=location.hash;}catch(e){}
 }
}
function historyNavigation(){
 // Browser Back and Return to story restore the original scroll position
 // instead of jumping to the chapter anchor. Deduplicate popstate/hashchange.
 const hash=location.hash;
 if(hash===lastHash&&!pendingReturn&&!(activeQuest&&hash!=='#'+activeQuest))return;
 lastHash=hash;
 if(pendingReturn){
  const pos=pendingReturn;pendingReturn=null;restoreQuest(pos);return;
 }
 if(activeQuest&&hash!=='#'+activeQuest){
  closeQuest(activeQuest,true);
  const target=document.getElementById(hash.slice(1));
  if(!target?.classList.contains('sidequest-panel'))return;
 }
 if(hash){
  const target=document.getElementById(decodeURIComponent(hash.slice(1)));
  if(target?.classList.contains('sidequest-panel')){
   const trigger=document.querySelector('[data-quest-open="'+target.id+'"]');
   if(trigger){openQuest(trigger,true);const state=history.state,pos=questPositions.get(target.id);if(pos&&state?.vpQuest===target.id){pos.entry=true;pos.hash=state.returnHash||'';pos.y=state.returnY;pos.top=state.returnTop;}return;}
  }
  jump(decodeURIComponent(hash.slice(1)));
 }else{scrollTo(0,0);requestUpdate();}
}
addEventListener('popstate',historyNavigation);
addEventListener('hashchange',historyNavigation);
function openPhoto(figure,trigger){
 if(!figure||photoOpen)return;
 const img=figure.querySelector('img');
 if(!img)return;
 savedY=scrollY;returnFocus=trigger||document.activeElement;viewer.src=img.src;viewer.alt=img.alt;
 document.getElementById('photo-caption').innerHTML=figure.querySelector('figcaption').innerHTML;
 photoOpen=true;manualModal=false;
 try{
  if(typeof dialog.showModal!=='function')throw new Error('Native dialog unavailable');
  dialog.showModal();
 }catch(e){
  manualModal=true;dialog.classList.add('manual-modal');dialog.setAttribute('open','');dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');
 }
 root.style.overflow='hidden';
 document.getElementById('close-photo').focus({preventScroll:true});
}
function finishPhoto(){
 if(!photoOpen)return;
 photoOpen=false;manualModal=false;dialog.classList.toggle('manual-modal',false);
 dialog.removeAttribute('aria-modal');root.style.overflow='';
 scrollTo(0,savedY);
 if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
 requestUpdate();
}
function closePhoto(){
 if(!photoOpen)return;
 if(!manualModal&&typeof dialog.close==='function'){
  try{dialog.close();}catch(e){dialog.removeAttribute('open');}
 }else dialog.removeAttribute('open');
 finishPhoto();
}
frameBtn.addEventListener('click',()=>setFraming(frameModes[(frameModes.indexOf(framing)+1)%frameModes.length]));
textBtn.addEventListener('click',()=>setTextHidden(!textHidden));
document.getElementById('close-photo').addEventListener('click',closePhoto);
dialog.addEventListener('close',finishPhoto);
addEventListener('keydown',e=>{if(e.key==='Escape'){
 if(photoOpen){if(manualModal){e.preventDefault();closePhoto();}return;}
 const volume=document.getElementById('volume-menu');
 if(menu.open)menu.open=false;else if(volume?.open)volume.open=false;else if(textHidden)setTextHidden(false);else {const panel=document.activeElement?.closest('.sidequest-panel.is-open');if(panel)closeQuest(panel.id);}
}});
if(location.hash)jump(decodeURIComponent(location.hash.slice(1)));
update();root.classList.add('enhanced');
})();
