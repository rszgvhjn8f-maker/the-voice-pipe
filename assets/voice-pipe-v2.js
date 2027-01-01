/* Voice Pipe V2.0 — shared navigation and publication register. */
(() => {
  const nav = document.querySelector('.section-nav');
  if (nav) {
    // Activate the published collection in older V2 readers without replacing their publication files.
    nav.querySelectorAll('.pending-link').forEach(pending=>{
      if(pending.textContent.trim()==='History of HMCS Tecumseh - Coming Soon'){
        const a=document.createElement('a');
        a.href=nav.querySelector('a[href^="https://voicepipe.ca/"]')?'https://voicepipe.ca/history/tecumseh/':'/history/tecumseh/';
        a.textContent='History of HMCS Tecumseh';
        pending.replaceWith(a);
      }
    });
    const menus = [...nav.querySelectorAll('details')];
    menus.forEach(d => d.addEventListener('toggle', () => {
      if (d.open) menus.forEach(other => { if (other !== d) other.open = false; });
    }));
    document.addEventListener('click', e => {
      if (!nav.contains(e.target)) menus.forEach(d => d.open = false);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        const open = menus.find(d => d.open);
        if (open) { open.open = false; open.querySelector('summary').focus(); }
      }
    });
  }

  const $ = (id) => document.getElementById(id);
  const dateParts = () => {
    const parts = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Edmonton',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const p = k => parts.find(x => x.type === k).value;
    return {year:p('year'),month:p('month'),day:p('day'),ymd:p('year')+'-'+p('month')+'-'+p('day'),md:p('month')+'-'+p('day')};
  };
  const create = (tag, cls, text) => {
    const e = document.createElement(tag);
    if(cls) e.className = cls;
    if(text != null) e.textContent = String(text);
    return e;
  };
  function internalLink(href) {
    return typeof href === 'string' && /^\/(?!\/)[^\s]*$/.test(href);
  }
  function indicatorActive(indicator,t=dateParts().ymd) {
    return Boolean(indicator && ['NEW','UPDATED'].includes(indicator.label) && t>=indicator.start && t<indicator.expires);
  }
  function hasActiveIndicator(p) {
    return p.status==='published' && indicatorActive(p.indicator);
  }
  function syncIndicator(tag,indicator,today) {
    if(!tag)return;
    const active=indicatorActive(indicator,today);
    tag.textContent=active?indicator.label:'';
    tag.hidden=!active;
  }
  function publicationCard(p, latest, template) {
    const a = template.cloneNode(true);
    a.href = p.href;
    const tile = a.querySelector('.issue-date');
    tile.setAttribute('aria-label',p.title);
    tile.querySelector('small').textContent=p.month;
    tile.querySelector('strong').textContent=p.year;
    const heading=a.querySelector('h2');
    heading.textContent=p.title+(latest?' — Latest Edition':'');
    if(hasActiveIndicator(p))heading.append(create('span','vp-indicator',p.indicator.label));
    a.querySelector('p').textContent=[p.volume,p.description].filter(Boolean).join(' — ');
    return a;
  }
  const sectionSearch = [
    ['Remembering People','/people/'],['Roll of Honour','/book-of-remembrance/roll-of-honour/'],
    ['In Memoriam','/book-of-remembrance/in-memoriam/'],['Remembering History','/history/'],
    ['History of HMCS Tecumseh','/history/tecumseh/'],
    ['On This Day','/on-this-day/'],['Did You Know…?','/did-you-know/'],
    ['Preserving the Present','/present/'],['Archives','/archive/']
  ];
  let regular = [
    {title:'November 2026',href:'/issues/2026-11/'},
    {title:'October 2026',href:'/issues/2026-10/'}
  ];
  let special=[], historical=[];
  const search = $('search');
  if(search && $('results')) search.addEventListener('submit', e => {
    e.preventDefault();
    const q = $('q').value.trim().toLowerCase(), r=$('results');
    r.replaceChildren();
    if(!q)return;
    const matches=[...sectionSearch,...regular.map(p=>[p.title+' Newsletter',p.href]),...special.map(p=>[p.title,p.href]),...historical.map(p=>[[p.title,p.volume].filter(Boolean).join(' — '),p.href])].filter(x=>x[0].toLowerCase().includes(q));
    if(!matches.length)r.append(create('p',null,'No matching sections or publications.'));
    matches.forEach(([n,u])=>{const a=create('a',null,n);a.href=u;r.append(a);});
  });
  function newsCard(p, graphic) {
    const linked=p.status==='published' && internalLink(p.href);
    const row=create(linked?'a':'div','item');
    if(linked)row.href=p.href;
    if(p.graphic==='did-you-know' && graphic)row.append(graphic.cloneNode(true));
    else if(p.tile && p.tile.label && p.tile.value) {
      const tile=create('div','tile');tile.append(create('small',null,p.tile.label),create('strong',null,p.tile.value));row.append(tile);
    }
    else if(p.month && p.year) {
      const tile=create('div','tile');tile.append(create('small',null,p.month),create('strong',null,p.year));row.append(tile);
    }
    const copy=create('div','news-copy'), heading=create('strong',null,p.title);
    copy.append(heading,create('p','muted',p.description));
    if(hasActiveIndicator(p))heading.append(create('span','vp-indicator',p.indicator.label));
    row.append(copy);
    if(linked) {const arrow=create('span','arrow','›');arrow.setAttribute('aria-hidden','true');row.append(arrow);}
    return row;
  }
  async function publications() {
    try {
      const response=await fetch('/assets/voice-pipe-publications.json',{cache:'no-cache'});
      if(!response.ok)throw new Error('Publication register unavailable');
      const db=await response.json();
      const items=(db.regular||[]).filter(p=>internalLink(p.href)&&p.date&&p.month&&p.year&&p.title).sort((a,b)=>b.date.localeCompare(a.date));
      if(items.length) {
        regular=items;
        document.querySelectorAll('[data-latest-edition]').forEach(a=>a.href=items[0].href);
        document.querySelectorAll('[data-regular-list]').forEach(list=>{
          const template=list.querySelector('a.portal');
          if(!template)return;
          const present=list.dataset.regularList==='recent';
          list.replaceChildren(...(present?items.slice(0,4):items).map((p,i)=>publicationCard(p,present&&i===0,template)));
        });
      }
      special=(db.special||[]).filter(p=>p.status==='published'&&internalLink(p.href)&&p.date&&p.month&&p.year&&p.title).sort((a,b)=>b.date.localeCompare(a.date));
      if(special.length) document.querySelectorAll('[data-special-list]').forEach(list=>{
        const template=list.querySelector('a.portal');
        if(template)list.replaceChildren(...special.map(p=>publicationCard(p,false,template)));
      });
      historical=(db.historical||[]).filter(p=>p.status==='published'&&internalLink(p.href)&&p.date&&p.month&&p.year&&p.title).sort((a,b)=>b.date.localeCompare(a.date));
      if(historical.length) document.querySelectorAll('[data-historical-list]').forEach(list=>{
        const template=list.querySelector('a.portal');
        if(template)list.replaceChildren(...historical.map(p=>publicationCard(p,false,template)));
      });
      const news=$('vp-news-items');
      if(news && Array.isArray(db.whatsNew) && db.whatsNew.length) {
        const graphic=news.querySelector('a[href="/did-you-know/"] img');
        news.replaceChildren(...db.whatsNew.map(p=>newsCard(p,graphic)));
      }
      const today=dateParts().ymd;
      syncIndicator($('vp-otd-tag'),db.indicators?.onThisDay,today);
      document.querySelectorAll('[data-vp-indicator]').forEach(tag=>syncIndicator(tag,db.indicators?.[tag.dataset.vpIndicator],today));
    } catch (_) { /* Keep verified static links and fallback content. */ }
  }
  // The calendar and this teaser share the same Calgary date and editorial priority.
  const exceptionalFeatures=new Set(['VP-0844','VP-0854','VP-0857','VP-0407']);
  const isPrincipal=r=>r.category==='remembrance' && String(r.priority)==='0' && Boolean(r.memorial_ids?.length);
  function dailyTier(r) {
    if(r.id==='VP-0657' && r.month_day==='11-11')return 0;
    if(isPrincipal(r))return 1;
    if(exceptionalFeatures.has(r.id) || String(r.priority)==='1')return 2;
    const groups=r.collections||[];
    if(groups.includes('Tecumseh') || groups.includes('HMCS Tecumseh'))return 3;
    if(groups.includes('Naval Reserve'))return 4;
    if(groups.includes('RCN') || r.category==='naval operations' || r.category==='naval history')return 5;
    return 6;
  }
  function compareDaily(a,b) {
    const tierA=dailyTier(a),tierB=dailyTier(b);
    if(tierA!==tierB)return tierA-tierB;
    if(tierA===1)return String(a.memorial_ids[0]).localeCompare(String(b.memorial_ids[0]),'en-CA');
    return Number(a.priority??99)-Number(b.priority??99)||Number(a.year)-Number(b.year);
  }
  let calendarDb=null, dailyRecords=[], dailyIndex=0, dailyLabel='', paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function renderDaily() {
    const r=dailyRecords[dailyIndex]; if(!r)return;
    $('vp-otd-title').textContent=r.title;
    const fact=typeof r.fact==='string'?r.fact.replaceAll('{{record_count}}',new Intl.NumberFormat('en-CA').format(calendarDb.records.length)).trim():'';
    const first=fact.split(/\n\s*\n/)[0];
    $('vp-otd-summary').textContent=first.length<=185?first:first.slice(0,182).replace(/\s+\S*$/,'')+'…';
    $('vp-otd-date').textContent=dailyLabel+(r.year?' · '+r.year:'');
    if($('vp-otd-position'))$('vp-otd-position').textContent=(dailyIndex+1)+' / '+dailyRecords.length;
  }
  function stepDaily(delta){if(dailyRecords.length>1){dailyIndex=(dailyIndex+delta+dailyRecords.length)%dailyRecords.length;renderDaily();}}
  const controls=$('vp-otd-controls'), card=document.querySelector('.vp-otd');
  if(controls){
    const pause=$('vp-otd-pause');
    const sync=()=>{pause.textContent=paused?'Play':'Pause';pause.setAttribute('aria-label',paused?'Resume automatic rotation':'Pause automatic rotation');};
    sync();pause.addEventListener('click',()=>{paused=!paused;sync();});
    $('vp-otd-prev').addEventListener('click',()=>stepDaily(-1));
    $('vp-otd-next').addEventListener('click',()=>stepDaily(1));
    setInterval(()=>{if(!paused&&!document.hidden&&!card.matches(':hover')&&!card.contains(document.activeElement))stepDaily(1);},12000);
  }
  async function teaser() {
    if(!$('vp-otd-title'))return;
    try {
      if(!calendarDb) {
        const res=await fetch('/on-this-day/events.json',{cache:'no-cache'});
        if(!res.ok)throw new Error('Calendar unavailable');
        calendarDb=await res.json();
      }
      const now=dateParts(), all=calendarDb.records;
      const dateLabel=new Intl.DateTimeFormat('en-CA',{month:'long',day:'numeric',timeZone:'America/Edmonton'}).format(new Date());
      const byId=new Map(all.map(r=>[r.id,r]));
      const today=(calendarDb.days?.[now.md]||[]).map(id=>byId.get(id)).filter(Boolean).sort(compareDaily);
      $('vp-otd-date').textContent=dateLabel;
      if(!today.length) {
        dailyRecords=[];if(controls)controls.hidden=true;
        $('vp-otd-title').textContent='Explore the historical calendar';
        $('vp-otd-summary').textContent='Browse other dates and discover stories from our naval and military heritage.';
        return;
      }
      dailyRecords=today;dailyIndex=0;dailyLabel=dateLabel;
      if(controls)controls.hidden=today.length<2;
      renderDaily();
    } catch (_) { /* The calendar link and generic description stay available. */ }
  }
  publications();
  teaser();
  if($('vp-otd-title')) {
    let selected=dateParts().ymd;
    setInterval(()=>{const next=dateParts().ymd;if(next!==selected){selected=next;teaser();publications();}},60000);
  }
})();
