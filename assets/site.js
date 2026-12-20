(() => {

  'use strict';
  const cfg = window.CAVES_CONFIG;
  const data = window.CAVES_DATA;
  const $ = (query, parent = document) => parent.querySelector(query);
  const $$ = (query, parent = document) => [...parent.querySelectorAll(query)];
  const el = (tag, cls = '', text = '') => {
    const node = document.createElement(tag);
    node.className = cls;
    node.textContent = text;
    return node;
  };
  const escape = (value) => String(value).replace(/[&<>"']/g, ch => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[ch]);
  const icon = (id) => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const two = n => String(n).padStart(2,'0');
  const dec = n => Number(n).toFixed(2);
  const pct = (n, precision = 2) => `${n.toFixed(precision)}%`;
  const time = s => `${Math.floor(s / 60)}:${two(Math.floor(s % 60))}`;
  const videoURL = slug => `./assets/videos/${slug}.mp4`;
  const still = () => document.body.classList.contains('still');
  const current = (parent, index) => $$('button', parent).forEach((b, i) => b.setAttribute('aria-pressed', i === index));
  const group = (parent, select) => {
    const all = $$('button',parent);
    all.forEach((b,i) => {
      b.onclick = () => {current(parent,i);select(i);};
      b.onkeydown = e => {
        const offsets={ArrowLeft:-1,ArrowRight:1,Home:-i,End:all.length-i-1};
        if (!(e.key in offsets)) return;
        e.preventDefault();
        const next=all[(i+offsets[e.key]+all.length)%all.length];
        next.focus(); next.click();
      };
    });
  };
  const logo = escape(cfg.title);
  data.methods[0].name = cfg.title;
  data.hardware[0].name = cfg.title;
  data.sequences[0].name = cfg.title;

  // The only publication-specific input is site-config.js.
  const longTitle = `${cfg.title}: ${cfg.subtitle}`;
  document.title = longTitle;
  $('meta[name="description"]').content = cfg.description;
  $('meta[property="og:title"]').content = longTitle;
  $('meta[property="og:description"]').content = cfg.description;
  $('meta[property="og:image"]').content = new URL(cfg.socialImage, location.href).href;
  $$('[data-title]').forEach(n => n.textContent = cfg.title);
  if(cfg.title.length>6) $('#name').classList.add('long');
  for (const word of cfg.subtitle.split(/(\s+)/)) {
    $('#subtitle').append(word.includes('-') ? el('span','unbroken',word) : document.createTextNode(word));
  }
  $('#venue').textContent = cfg.venue;
  $('#venue').hidden = !cfg.venue;
  $('#bibtex').textContent = cfg.bibtex;
  $$('.ico').forEach(svg => svg.setAttribute('aria-hidden','true'));

  function linkURL(a,url) {
    a.href=url;
    if (!url.startsWith('#')) { a.rel='noopener noreferrer'; a.target='_blank'; }
  }
  function fillPeople(where) {
    const authors = el('div','authors');
    const labs = el('div','institutions');
    const marks = el('div','markers');
    for (const person of cfg.authors) {
      const n = el(person.url ? 'a':'span','',person.name);
      if(person.url) linkURL(n,person.url);
      const affiliations = (person.affiliations || []).join(',');
      n.append(el('sup','',affiliations+(person.equal?'*':'')+(person.corresponding?'†':'')));
      authors.append(n);
    }
    for (const lab of cfg.institutions) {
      const n = el(lab.url ? 'a':'span','',lab.name);
      if(lab.url)linkURL(n,lab.url);
      n.prepend(el('sup','',lab.id)); labs.append(n);
    }
    if(cfg.authors.some(a=>a.equal))marks.append(el('span','','* Equal contribution'));
    if(cfg.authors.some(a=>a.corresponding))marks.append(el('span','','† Corresponding author'));
    where.replaceChildren(...[authors,labs,marks].filter(n=>n.childElementCount));
  }
  fillPeople($('#people'));
  function addResources(where, skip='') {
    const links = {paper:[cfg.links.paper?'Paper PDF':'Paper','paper'],arxiv:['arXiv','upRight'],code:['Code','code'],supplementary:['Supplementary','play'],bibtex:['BibTeX','quote']};
    for (const [key,[name,symbol]] of Object.entries(links)) {
      if (key===skip || (!cfg.links[key] && ['code','arxiv'].includes(key))) continue;
      const item = el(!cfg.links[key] && key!=='bibtex'?'button':'a');
      item.dataset.link=key;
      item.innerHTML=icon(symbol)+name;
      bindLink(item);
      where.append(item);
    }
  }
  function bindLink(node) {
    const key = node.dataset.link;
    const endpoint = cfg.links[key] || (key==='bibtex'?'#citation':'');
    if(endpoint) {
      linkURL(node, endpoint);
      if(endpoint==='#citation')node.addEventListener('click',()=>$('#reader').close());
    } else {
      node.addEventListener('click',e=>{
        e.preventDefault();
        showReader(key);
      });
    }
  }
  $$('[data-link]').forEach(bindLink);
  if(cfg.links.paper)$('[data-paper-label]').textContent='Paper PDF';
  addResources($('#resources'));
  addResources($('#cite-resources'),'bibtex');
  $('[data-abstract]').onclick=()=>showReader('paper');
  if(cfg.fullVideo) {
    $('#full-video').hidden=false;
    linkURL($('#full-video'),cfg.fullVideo);
  }

  // Navigation and motion-independent reading order.
  const header=$('#masthead'), nav=$('#nav'), menu=$('#nav-toggle');
  function toggleMenu(open) {
    header.classList.toggle('menu',open);
    menu.setAttribute('aria-expanded',open);
    menu.setAttribute('aria-label',open?'Close menu':'Open menu');
    menu.innerHTML=icon(open?'close':'menu');
  }
  menu.onclick=e=>{
    const open=!header.classList.contains('menu');
    toggleMenu(open);
    if(open&&e.detail===0)$('a',nav).focus();
  };
  header.addEventListener('focusout',e=>{
    if(e.relatedTarget&&!header.contains(e.relatedTarget)&&header.classList.contains('menu'))toggleMenu(false);
  });
  document.addEventListener('click',e=>{
    if(header.classList.contains('menu') && !e.composedPath().includes(menu)) toggleMenu(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && header.classList.contains('menu')){toggleMenu(false);menu.focus();}
  });
  const chapters=$$('[data-chapter]');
  const navLinks=$$('a',nav);
  let activeNav='', pendingNav=false;
  function updateNav() {
    pendingNav=false;
    header.classList.toggle('scrolled',scrollY>25);
    const active = chapters.filter(section=>section.getBoundingClientRect().top <= Math.min(180,innerHeight*.31)).at(-1);
    const id=scrollY+innerHeight>=document.documentElement.scrollHeight-3?'citation':(active?.id||'overview');
    if(activeNav===id)return;
    activeNav=id;
    navLinks.forEach(a=>{
      if(a.hash==='#'+id)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll',()=>{if(!pendingNav){pendingNav=true;requestAnimationFrame(updateNav);}}, {passive:true});
  window.addEventListener('resize',updateNav);
  updateNav();

  // Compact, data-derived figures introduce the four separate experiments.
  const {evolution,conditions,methods,hardware,sequences,random,recovery}=data;
  function polar(i,size,value=1,count=13) {
    const angle=2*Math.PI*i/count;
    return [size*(1+value*Math.sin(angle)),size*(1-value*Math.cos(angle))];
  }
  function points(scores,size){
    return scores.map((value,i)=>polar(i,size,value/100,scores.length).map(n=>n.toFixed(2)).join(',')).join(' ');
  }
  function glyph(index) {
    let shape='';
    if(index===0){
      const trend=evolution.map((d,i)=>[4+10*i,57-(d.overall-35)*.82]);
      const line=trend.map(p=>p.join(',')).join(' ');
      shape=`<polygon points="${line} 54,54 4,54" fill="url(#mini-fade)"/><polyline points="${line}" stroke="currentColor" stroke-width="1.85"/>`+trend.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2" fill="currentColor"/>`).join('');
    }else if(index===1){
      shape=[.33,.66,1].map(n=>`<polygon points="${points(conditions.map(()=>100*n),29)}" stroke="#aabece"/>`).join('')+
        conditions.map((_,i)=>`<path d="M29 29L${polar(i,29).join(' ')}" stroke="#bfd2e9"/>`).join('')+
        `<polygon points="${points(methods[0].scores,29)}" stroke="currentColor" stroke-width="1.6" fill="#0775ff30"/>`;
    }else if(index===2){
      shape=sequences[0].counts.map((n,i)=>`<rect x="${3+i*11}" y="5" width="6.5" height="48" rx="1.65" fill="#dae5f5"/><rect x="${3+i*11}" y="${53-4.8*n}" width="6.5" height="${4.8*n}" rx="1.65" fill="currentColor" opacity="${.47+.13*i}"/>`).join('');
    }else{
      shape=Array.from({length:90},(_,i)=>`<circle cx="${3+i%10*5.75}" cy="${6+Math.floor(i/10)*5.75}" r="1.84" fill="${i<83?'currentColor':'#b0bed2'}"/>`).join('');
    }
    return `<svg class="symbol" aria-hidden="true" viewBox="0 0 58 58" fill="none" color="var(--brand)" stroke-linejoin="round">${index?'':'<defs><linearGradient id="mini-fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--brand)" stop-opacity=".5"/><stop offset="1" stop-color="var(--brand)" stop-opacity=".02"/></linearGradient></defs>'}${shape}</svg>`;
  }
  $('#highlights').innerHTML=[
    ['+'+dec(evolution[5].overall-evolution[0].overall),' pts','Across five rounds','evolution'],
    [dec(methods[0].totals[0]),'%','Perturbation robustness','results'],
    [sequences[0].totals[0],'%','Unseen compositions','results'],
    [dec(hardware[0].total/90*100),'%','Real-world success','real-world']
  ].map(([value,suffix,desc,href],i)=>`<a class="stat" href="#${href}">${glyph(i)}<div><strong>${value}<span class="suffix">${suffix}</span></strong><small>${desc}</small></div></a>`).join('');
  $$('.stat')[0].onclick=()=>{stopRounds();round=5;plotMetric(0);};
  $$('.stat')[1].onclick=()=>$('#test-types button:first-child').click();
  $$('.stat')[2].onclick=()=>$('#test-types button:last-child').click();


  // Inline video players are silent. Offscreen videos stop decoding.
  const cinema=$('#cinema'), reader=$('#reader');
  const players = new Map();
  function tryPlay(video) {
    video.play()?.catch(e=>{
      if(e.name!=='AbortError' && e.name!=='NotAllowedError')video.controls=true;
    });
  }
  function syncPlayback(player) {
    const {video, visible, intent}=player;
    const wants = (intent==='play' || (intent==='auto'&&!still()));
    if((visible || player.above) && wants && !document.hidden && !document.querySelector('dialog[open]')) {
      if(video.paused && video.hasAttribute('src')){
        if(video.loop&&video.duration&&video.duration-video.currentTime<.04)video.currentTime=0;
        tryPlay(video);
      }
    } else video.pause();
  }
  function syncAll(){players.forEach(syncPlayback);}
  const visibleFilms=new IntersectionObserver(entries=>{
    for(const entry of entries) {
      const player = players.get(entry.target);
      player.visible = entry.isIntersecting;syncPlayback(player);
    }
  },{rootMargin:'40px 0px'});
  function register(video, scope=video) {
    video.muted=true;video.playsInline=true;
    const player={video,visible:false,intent:'auto'};
    players.set(scope,player);
    visibleFilms.observe(scope);
    return player;
  }
  // Basic preview servers (including python -m http.server) omit byte ranges.
  // On loopback only, finish the initial local transfers one at a time so
  // seeking, rapid clip changes and suspended offscreen decoders use HTTP cache.
  // On a hosted site keep native streaming, including for external masters.
  const loopback=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  let transfers=document.readyState==='complete'?Promise.resolve():
    new Promise(resolve=>window.addEventListener('load',resolve,{once:true}));
  const warmed=new Map();
  function attachFilm(video,path,{ready,poster}={}) {
    const src=new URL(path,document.baseURI);
    video.dataset.source=src.href;
    const attach=()=>{
      if(!video.isConnected||video.dataset.source!==src.href)return;
      // Apply below-the-fold posters with the film. On a simple HTTP server
      // this keeps their requests out of the initial artwork and font load.
      if(poster===null)video.removeAttribute('poster');
      else if(poster)video.poster=poster;
      if(video.src!==src.href)video.src=path;
      if(ready)ready();
      else syncAll();
    };
    if(!loopback || src.origin!==location.origin || video.src===src.href){attach();return;}
    video.preload='auto';
    if(!warmed.has(src.href)){
      transfers=transfers.then(async()=>{
        const file=await fetch(src);
        if(file.ok)await file.blob();
      }).catch(()=>warmed.delete(src.href));
      warmed.set(src.href,transfers);
    }
    warmed.get(src.href).then(attach);
  }
  function loadClip(video,slug,label,poster=slug) {
    video.setAttribute('aria-label',label);
    attachFilm(video,videoURL(slug),{poster:poster?`./assets/images/${poster}.webp`:null});
    video.dataset.clip=slug;
    video.loop=true;
  }
  function inlinePlayer(id,scope) {
    const box=$(id), video=$('video',box), controls=$('.media-controls',box);
    const player=register(video,scope);
    controls.innerHTML=`<button aria-label="Play video" class="film-toggle">${icon('play')}</button>
      <input type="range" min="0" max="1000" step="1" value="0" aria-label="Video position">
      <span aria-hidden="true">0:00 / 0:00</span>
      <button class="expand" aria-label="Expand video">${icon('expand')}</button>`;
    const toggle=$('button',controls), seek=$('input',controls);
    const reflect=()=>{
      const playing=!video.paused;
      toggle.setAttribute('aria-label',(playing?'Pause':'Play')+' video');
      toggle.innerHTML=icon(playing?'pause':'play');
      box.classList.toggle('playing',playing);
    };
    const update=()=>{
      if(!Number.isFinite(video.duration))return;
      const v=video.currentTime/video.duration;
      seek.value=String(Math.round(1000*v));
      seek.style.setProperty('--played',100*v+'%');
      const readout=`${time(video.currentTime)} / ${time(video.duration)}`;
      seek.setAttribute('aria-valuetext',readout);
      $('span',controls).textContent=readout;
    };
    seek.oninput=()=>{
      if(video.duration)video.currentTime=seek.valueAsNumber*video.duration/1000;
      update();
    };
    video.addEventListener('loadedmetadata',update);
    video.addEventListener('timeupdate',update);
    video.addEventListener('play',reflect);
    video.addEventListener('pause',reflect);
    video.addEventListener('ended',reflect);
    toggle.onclick=()=>{
      player.intent=video.paused?'play':'pause';
      syncPlayback(player);
    };
    video.onclick=()=>toggle.click();
    $('.expand',controls).onclick=()=>watch(video.dataset.source,video.getAttribute('aria-label'),video.poster,video.currentTime);
    return player;
  }

  // Chapter times for the simulated tasks follow the instruction changes in
  // the source film. The real sequences use their own camera timelines.
  const cueLists={
    execution:[[0,'Off-center bowl'],[1.17,'Revised instruction'],[5.92,'Placement']],
    recovery:[[0,'Failed grasp'],[1.79,'Step 58'],[4.46,'Two actions'],[8.96,'Teacher placement']],
    alignment:[[0,'Shared instruction'],[4.42,'Held-out attempt']],
    curriculum:[[0,'Repeated error'],[5.92,'Retest & probe']],
    ordered:[[0,'Cream cheese'],[3.42,'Butter'],[6.21,'Alphabet soup'],[10.04,'Tomato sauce']],
    'replay-physical':[[0,'Approach'],[4.12,'Grasp'],[5.9,'Lift'],[8.23,'Stack']],
    'replay-sim':[[0,'Approach'],[4.12,'Grasp'],[5.9,'Lift'],[8.23,'Stack']]
  };
  function cinemaChapters(video,src) {
    const slug=new URL(src,document.baseURI).pathname.split('/').pop().replace(/\.mp4$/,'');
    const order=orders.find(item=>item.slug===slug);
    const cues=order?order.words.map((word,i)=>[order.starts[i],word]):cueLists[slug];
    const wrap=$('#screen');
    wrap.dataset.format=order?'real':slug==='ordered'?'square':'wide';
    if(!cues)return;
    const chooser=el('div','cue-sheet');
    chooser.setAttribute('role','group');
    chooser.setAttribute('aria-label','Jump to a moment');
    chooser.style.setProperty('--columns',cues.length);
    chooser.innerHTML=cues.map(([start,stage],i)=>`<button><span>${two(i+1)}</span>${stage}</button>`).join('');
    const steps=$$('button',chooser);
    function update(){
      const active=cues.findLastIndex(([t])=>t<=video.currentTime+.015);
      steps.forEach((b,i)=>b.setAttribute('aria-pressed',active===i));
    }
    group(chooser,index=>{
      video.currentTime=cues[index][0];
      tryPlay(video);
    });
    video.addEventListener('timeupdate',update);
    video.addEventListener('seeked',update);
    wrap.append(chooser);update();
  }

  // The review deck sits below the frame so controls never cover a grasp.
  function cinemaControls(video,src) {
    const frame=el('div','deck');
    frame.innerHTML=`<button id="movie-play" aria-label="Play">${icon('play')}</button>
      <button id="back-frame" aria-label="Previous frame" aria-keyshortcuts="ArrowLeft" title="Previous frame (←)">${icon('step')}</button>
      <button id="next-frame" aria-label="Next frame" aria-keyshortcuts="ArrowRight" title="Next frame (→)">${icon('step')}</button>
      <span class="timecode">0:00.00</span>
      <input type="range" id="movie-seek" min="0" max="10000" value="0" aria-label="Movie position">
      <span class="duration"></span>
      <button id="sound" hidden aria-label="Mute">${icon('volume')}</button>
      <select aria-label="Playback speed" title="Playback speed">${[.25,.5,1,1.5,2].map(n=>`<option value="${n}"${n===1?' selected':''}>${n}×</option>`).join('')}</select>
      <button id="movie-full" aria-label="Full screen" title="Full screen">${icon('expand')}</button>`;
    const screen=$('#screen');
    screen.append(frame);
    const toggle=$('#movie-play'), seek=$('#movie-seek'), sound=$('#sound'), full=$('#movie-full');
    const stamp=$('.timecode',frame), length=$('.duration',frame);
    video.tabIndex=0;
    const slug=new URL(src,document.baseURI).pathname.split('/').pop();
    let fps=/(?:-lighting|-layout|order-[ab])\.mp4$/.test(slug)?20:/nominal|teaser/.test(slug)?30:24;
    // Derive the frame interval from the decoded timestamps for replacement films.
    if(video.requestVideoFrameCallback){
      let prev,samples=0;
      const measure=(_,info)=>{
        if(!video.isConnected)return;
        if(prev&&info.mediaTime>prev.mediaTime&&!video.seeking){
          const estimate=(info.presentedFrames-prev.presentedFrames)/(info.mediaTime-prev.mediaTime);
          if(estimate>=12&&estimate<121) {
            const nearest=[15,20,24000/1001,24,25,30000/1001,30,48,50,60000/1001,60,120].find(v=>Math.abs(estimate-v)<.01);
            fps=nearest||estimate;
            samples++;
          }
        }
        prev=info;
        if(samples<6)video.requestVideoFrameCallback(measure);
      };
      video.requestVideoFrameCallback(measure);
    }
    function update() {
      if(!Number.isFinite(video.duration))return;
      const t=video.currentTime, total=video.duration, progress=t/total;
      const word=`${time(t)}.${two(Math.floor(t*100)%100)}`;
      seek.value=Math.round(10000*progress);
      seek.style.setProperty('--played',`${progress*100}%`);
      seek.setAttribute('aria-valuetext',`${word} / ${time(total)}`);
      stamp.textContent=word;
      length.textContent=time(total);
      // The included clips are silent. Show audio controls for a master with sound.
      if(sound.hidden&&(video.webkitAudioDecodedByteCount||video.mozHasAudio||video.audioTracks?.length))sound.hidden=false;
    }
    function reflect() {
      const paused=video.paused;
      toggle.setAttribute('aria-label',paused?'Play':'Pause');
      toggle.innerHTML=icon(paused?'play':'pause');update();
    }
    function step(sign) {
      if(!video.duration)return;
      video.pause();
      const frameIndex=Math.floor(Math.min(video.currentTime,video.duration-.001)*fps+.0001);
      video.currentTime=Math.max(0,Math.min(video.duration-.001,(frameIndex+sign+.05)/fps));
      update();
    }
    $('#back-frame').onclick=()=>step(-1);
    $('#next-frame').onclick=()=>step(1);
    $('select',frame).onchange=e=>{video.playbackRate=Number(e.target.value);};
    seek.oninput=()=>{
      if(video.duration)video.currentTime=seek.valueAsNumber*video.duration/10000;
      update();
    };
    toggle.onclick=()=>video.paused?tryPlay(video):video.pause();
    video.onclick=()=>{video.focus({preventScroll:true});toggle.click();};
    video.onloadedmetadata=video.ontimeupdate=video.onseeked=update;
    video.onplay=video.onpause=video.onended=reflect;
    video.onvolumechange=()=>{
      sound.setAttribute('aria-label',video.muted?'Unmute':'Mute');
      sound.innerHTML=icon(video.muted?'mute':'volume');
    };
    sound.onclick=()=>{video.muted=!video.muted;};
    full.hidden=!document.fullscreenEnabled&&!video.webkitEnterFullscreen;
    full.onclick=async()=>{
      try{
        if(document.fullscreenElement)await document.exitFullscreen();
        else if(document.fullscreenEnabled)await screen.requestFullscreen();
        else video.webkitEnterFullscreen?.();
      }catch{full.hidden=true;}
    };
    screen.onfullscreenchange=()=>{
      const large=!!document.fullscreenElement;
      full.title=large?'Exit full screen':'Full screen';
      full.setAttribute('aria-label',full.title);
      full.innerHTML=icon(large?'contract':'expand');
    };
    screen.onkeydown=e=>{
      if(e.target.matches('select,input,.cue-sheet button')||e.altKey||e.metaKey||e.ctrlKey)return;
      if(['ArrowLeft','ArrowRight',',','.'].includes(e.key)){
        e.preventDefault();step(['ArrowLeft',','].includes(e.key)?-1:1);
      }else if((e.key===' '||e.key==='Enter')&&e.target===video){
        e.preventDefault();toggle.click();
      }
    };
  }
  function watch(src,title,poster,start=0) {
    const screen=$('#screen'), video=el('video');
    video.playsInline=true;
    video.setAttribute('aria-label',title);
    if(poster)video.poster=poster;
    screen.replaceChildren(video);
    cinemaControls(video,src);
    cinemaChapters(video,src);
    $('#cinema-title').textContent=title;
    cinema.showModal();
    video.focus({preventScroll:true});syncAll();
    attachFilm(video,src,{ready(){
      if(start)video.currentTime=start;
      tryPlay(video);
    }});
  }
  $$('dialog').forEach(dialog=>{
    $('[data-dismiss]',dialog).onclick=()=>dialog.close();
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog)return;
      const {left,right,top,bottom}=dialog.getBoundingClientRect();
      if(event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom)dialog.close();
    });
    dialog.addEventListener('close',()=>{
      if(dialog===cinema) {
        $('#screen video')?.pause();
        const screen=$('#screen');
        screen.onkeydown=screen.onfullscreenchange=null;
        screen.replaceChildren();
      }
      syncAll();
    });
  });
  document.addEventListener('visibilitychange',syncAll);
  document.addEventListener('motionchange',()=>{
    if(still()){
      stopRounds();cycling=false;phaseFilm.loop=true;cycleLabel();
    }
    players.forEach(player=>player.intent='auto');
    syncAll();
  });
  const teaser=inlinePlayer('#teaser-player');
  const topInView=new IntersectionObserver(([{isIntersecting}])=>{
    teaser.above=isIntersecting;
    syncPlayback(teaser);
  });
  topInView.observe($('.hero'));
  // Start on the opening screen and keep the teaser playing into the overview.
  const heroVideo=teaser.video;
  heroVideo.poster=cfg.heroPoster;
  attachFilm(heroVideo,cfg.heroVideo);
  heroVideo.setAttribute('aria-label',`${cfg.title} · Project teaser`);
  $('#watch').onclick=()=>watch(cfg.heroVideo,`${cfg.title} · Project teaser`,cfg.heroPoster);
  function showReader(key) {
    const paper=key==='paper';
    const body=$('.reader-content',reader);
    $('.mono',reader).textContent=paper?(cfg.venue||cfg.title):`${cfg.title} · Supplementary`;
    body.innerHTML=paper?`<h3 id="reader-title">${escape(longTitle)}</h3>
      <div class="byline"></div><h4>Abstract</h4>
      ${cfg.abstract.map(paragraph=>`<p>${escape(paragraph)}</p>`).join('')}
      <div class="resources"></div>`:
      `<h3 id="reader-title">Video chapters</h3><p>Selected recordings from the study. The simulation views show the two perspectives or attempts side by side.</p><div class="chapters"></div>`;
    if(paper) {
      fillPeople($('.byline',body));addResources($('.resources',body),'paper');
    } else {
      const list=$('.chapters',body);
      const sources=[...phases.map(p=>[p.slug,p.title]),['ordered','Ordered food collection'],['replay-physical','Physical stacking demonstration'],['replay-sim','Isaac Sim replay'],['order-a','Unseen composition · Cup first'],['order-b','Unseen composition · Banana first']];
      sources.forEach(([slug,title],i)=>{
        const button=el('button');
        button.innerHTML=`<span class="mono">${two(i+1)}</span>${title}${icon('play')}`;
        button.onclick=()=>watch(videoURL(slug),title,`./assets/images/${slug}.webp`);
        list.append(button);
      });
      if(cfg.fullVideo){
        const a=el('a','text-link','Full supplementary video');linkURL(a,cfg.fullVideo);list.after(a);
      }
    }
    if(!reader.open)reader.showModal();
    reader.scrollTop=0;syncAll();
  }

  // Method. Four synchronized pairs cropped from the submitted film.
  const phases = [
    {slug:'execution',title:'Subtask execution',views:['Scene camera','Wrist camera'],
     body:'The execution agent checks progress and chooses whether to continue, advance or replan. The VLA predicts actions from the scene, the overall goal and the current subtask.',
     caption:'The bowl sits on the rim. The agent asks the robot to push it toward the center of the plate.'},
    {slug:'recovery',title:'Failure diagnosis & recovery',views:['Student attempt','Teacher continuation'],
     body:'A fixed annotator locates the first visible error. The recovery agent selects a takeover point. After verified replay, a programmatic teacher completes the remaining actions.',
     caption:'The gripper closes, but the bowl stays on the table. Where should recovery start?'},
    {slug:'alignment',title:'Shared subtask alignment',views:['Training label','Held-out instruction'],
     body:'Successful attempts and corrections receive subtask labels. The agent keeps the wording for future instructions. The policy learns the matching actions.',
     caption:'“Place the black bowl on the plate.” The same instruction labels the training segment and guides the held-out attempt.'},
    {slug:'curriculum',title:'Self-challenging curriculum',views:['Initial state 12','Initial state 17'],
     body:'The curriculum agent revisits observed failures and changes one condition at a time to test possible causes. Only autonomous outcomes count toward progress.',
     caption:'Both attempts reach toward the bottle. A retest can check whether the same mistake persists after the update.'}
  ];
  const phaseList=$('#phase-list'), phaseVideo=inlinePlayer('#phase-player');
  const phaseFilm=phaseVideo.video;
  let phase=0, cycling=false;
  const phaseButtons=phases.map((p,i)=>{
    const row=el('div','phase');
    row.innerHTML=`<button type="button" aria-expanded="false" aria-controls="phase-${i}">
      <span class="node">${two(i+1)}</span><span>${p.title}</span>${icon('right')}</button>
      <div class="phase-expand" id="phase-${i}"><div><p>${p.body}</p></div></div>`;
    const button=$('button',row);
    button.onclick=()=>selectPhase(i,true);
    phaseList.append(row);
    return button;
  });
  const signal=$('#signal');
  function drawSignal(){
    const start=phaseButtons[0].offsetHeight/2;
    const end=phaseButtons.at(-1).getBoundingClientRect().top-phaseList.getBoundingClientRect().top+start;
    const x=phaseButtons[0].firstElementChild.getBoundingClientRect().right-signal.getBoundingClientRect().left-phaseButtons[0].firstElementChild.offsetWidth/2;
    const curve=`M${x} ${start} V${end} H${x-8} Q8 ${end} 8 ${end-32} V${start+32} Q8 ${start} ${x-8} ${start} Z`;
    $$('path',signal).forEach(path=>path.setAttribute('d',curve));
    const dot=$('circle',signal);
    dot.setAttribute('cx',x);
    dot.setAttribute('cy',start+phaseButtons[phase].getBoundingClientRect().top-phaseList.getBoundingClientRect().top);
  }
  function cycleLabel(){
    const b=$('#play-loop');
    b.setAttribute('aria-pressed',cycling);
    b.innerHTML=icon(cycling?'pause':'play')+(cycling?'Pause loop':'Play loop');
  }
  function selectPhase(i,play){
    phase=i;
    const p=phases[i];
    phaseButtons.forEach((b,j)=>{
      b.setAttribute('aria-expanded',j===i);
      b.parentElement.classList.toggle('active',i===j);
      $('#phase-'+j).setAttribute('aria-hidden',i!==j);
    });
    $('.view-labels').innerHTML=p.views.map(v=>`<span>${v}</span>`).join('');
    $('#phase-caption').textContent=p.caption;
    $('.phase-index').innerHTML=phases.map((_,j)=>`<i class="${i===j?'on':''}"></i>`).join('');
    loadClip(phaseFilm,p.slug,p.title+' · '+p.views.join(' and '));
    phaseFilm.loop=!cycling;
    phaseFilm.currentTime=0;
    if(play)phaseVideo.intent='play';
    syncPlayback(phaseVideo);drawSignal();
  }

  const phaseNotes=[
    [[5.92,'The push moves the bowl into place. The simulator records success at step 196.']],
    [[1.79,'The recovery agent selects step 58. Both views show the same state.'],
     [4.46,'The student reaches toward the bottle. The teacher grasps the bowl.'],
     [8.96,'The teacher places the bowl on the plate. These corrective actions become training targets.'],
     [13.38,'Across five rounds, the teacher recovers 2,719 of 3,221 failed student rollouts.']],
    [[4.42,'On the same 1,040 episodes, aligned wording scores 93.27%. Free-form wording scores 68.75%.']],
    [[5.92,'First retest the same layout. Then change one object and see where the gripper reaches.']]
  ];
  phaseFilm.addEventListener('timeupdate',()=>{
    if(phaseFilm.dataset.clip!==phases[phase].slug||phaseFilm.readyState<1)return;
    const cue=phaseNotes[phase].findLast(([t])=>t<=phaseFilm.currentTime);
    const words=cue?.[1]||phases[phase].caption;
    if($('#phase-caption').textContent!==words)$('#phase-caption').textContent=words;
  });
  phaseFilm.addEventListener('ended',()=>{if(cycling)selectPhase((phase+1)%4,true);});
  $('#play-loop').onclick=()=>{
    cycling=!cycling;
    if(cycling)selectPhase(phase,true);
    else{phaseFilm.loop=true;phaseVideo.intent='pause';syncPlayback(phaseVideo);}
    cycleLabel();
  };
  $('#phase-player .film-toggle').addEventListener('click',()=>{
    if(cycling){cycling=false;phaseFilm.loop=true;cycleLabel();}
  });
  new ResizeObserver(drawSignal).observe(phaseList);
  $$('.phase-expand').forEach(e=>new ResizeObserver(drawSignal).observe(e));
  cycleLabel();selectPhase(0,false);


  // Whole columns on compact screens. The round/task selection also moves the
  // active table page. The printed or wide table retains all source columns.
  const tablePages=new Map();
  function table(where,title,columns,rows,percent=true) {
    const target=$(where);
    const total=columns.length-1;
    const old=tablePages.get(where);
    old?.observer.disconnect();
    target.innerHTML=`<div class="pager" hidden>
      <button aria-label="Previous columns">${icon('right')}</button>
      <span aria-live="polite"></span>
      <button aria-label="Next columns">${icon('right')}</button>
    </div>
    <div class="table-scroll" role="region" aria-label="${escape(title)}" tabindex="0">
      <table><caption>${escape(title)}</caption><thead><tr>${columns.map(h=>`<th scope="col">${escape(h)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(row=>`<tr><th scope="row">${escape(row[0])}</th>${row.slice(1).map((value,i)=>{
        const n=typeof value==='number';
        const share=n?value/100:typeof value==='string'&&/^\d+\/\d+$/.test(value)?Number(value.split('/')[0])/Number(value.split('/')[1]):0;
        const bg=share?`--tone:${.035+.28*share**2}`:'--tone:.035';
        return `<td style="${bg}" data-col="${i}">${n&&percent?dec(value):escape(value)}</td>`;
      }).join('')}</tr>`).join('')}</tbody></table></div>`;
    const scroller=$('.table-scroll',target);
    const pager=$('.pager',target);
    const [previous,next]=$$('button',pager);
    const cells=$$('tr',target).map(row=>[...row.cells].slice(1));
    const grid=$('table',target);
    const label=where==='#evolution-table'?'Policies':where==='#hardware-table'?'Columns':percent?'Methods':'Columns';
    let first=0,size=total,chosen=0,width=0;
    function reveal(index) {
      chosen=index;
      first=Math.floor(chosen/size)*size;
      const last=Math.min(first+size,total);
      cells.forEach(row=>row.forEach((cell,i)=>{cell.hidden=i<first||i>=last;}));
      previous.disabled=first===0;
      next.disabled=last===total;
      $('span',pager).textContent=`${label} ${first+1}–${last} of ${total}`;
    }
    previous.onclick=()=>reveal(first-size);
    next.onclick=()=>reveal(first+size);
    function fit(){
      if(!target.clientWidth || target.clientWidth===width)return;
      width=target.clientWidth;
      grid.classList.remove('compact');
      cells.forEach(row=>row.forEach(cell=>{cell.hidden=false;}));
      cells[0].forEach((cell,i)=>{cell.textContent=columns[i+1];});
      const small=scroller.scrollWidth>scroller.clientWidth+1;
      grid.classList.toggle('compact',small);
      pager.hidden=!small;
      size=small?(width>635&&total>6?6:3):total;
      if(small&&where==='#result-table'&&!percent){
        cells[0].slice(0,-1).forEach((cell,i)=>{
          cell.textContent='Task '+(i+1);
          cell.title=columns[i+1];
          cell.setAttribute('aria-label',`Task ${i+1} · ${columns[i+1]}`);
        });
      }
      reveal(chosen);
    }
    const observer=new ResizeObserver(fit);
    observer.observe(target);
    tablePages.set(where,{observer,reveal});
    fit();
  }
  const conditionGroup=i=>i===0?'LIBERO':i<8?'Plus':'PRO';
  const rowsFor=scores=>conditions.map((name,i)=>[i===0?name:`${conditionGroup(i)} · ${name}`,...scores.map(d=>d.scores[i])]);
  table('#evolution-table','Autonomous success (%) · 80 episodes per condition · Figure 3',
    ['Condition','Initial π₀','Round 1','Round 2','Round 3','Round 4','Round 5'],
    [...rowsFor(evolution),['Overall',...evolution.map(d=>d.overall)]]);

  // Two views of a single round selection. Plot coordinates are percentages.
  const rounds=$('#round'), trend=$('#trend'), radar=$('#radar');
  const roundNames=['Initial', 'R1','R2','R3','R4','R5'];

  const categories=['Overall success',...conditions.map((name,i)=>i?`${conditionGroup(i)} · ${name}`:'Original LIBERO')];
  const scoreAt=(row,metric)=>metric===0?row.overall:row.scores[metric-1];
  function addSelector(container,name,label,action) {
    container.innerHTML=`<label class="measure">
      <select id="${name}" aria-label="${label}">
        ${categories.map((name,i)=>`<option value="${i}">${name}</option>`).join('')}
      </select>${icon('down')}</label>`;
    const picker=$('select',container);
    picker.onchange=()=>action(picker.selectedIndex);
    return picker;
  }
  let metric=0, evoValues=evolution.map(d=>d.overall);
  const selector=addSelector($('#metric'),'condition-choice','Success metric by round',plotMetric);
  let round=5, timer=0, morph=0, displayed=evolution[round].scores.slice();
  const roundKey=n=>n?`Round ${n}`:'Initial π₀';
  const trendX=i=>i*90;
  const trendY=v=>172-v*1.51;

  trend.innerHTML=`<svg viewBox="0 0 450 188" overflow="visible" role="img" aria-label="Success by round">
    <defs><linearGradient id="trend-fade" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="var(--brand)" stop-opacity=".3"/><stop offset="1" stop-color="var(--brand)" stop-opacity="0"/>
    </linearGradient><clipPath id="progress"><rect x="-10" y="-10" width="470" height="205"/></clipPath></defs>
    ${[0,25,50,75,100].map(v=>`<line y1="${trendY(v)}" y2="${trendY(v)}" x1="0" x2="450" class="grid-line"/>`).join('')}
    <polyline class="upcoming"/>
    <g clip-path="url(#progress)">
      <polygon fill="url(#trend-fade)"/>
      <polyline class="hotline"/>
    </g>
    <line id="cursor" y2="176" stroke="var(--brand)" stroke-dasharray="3 4" opacity=".6"/>
    ${evoValues.map((v,i)=>`<g class="point">
      <circle class="halo" r="10.5"/><circle class="dot" r="4.1"/><text y="-17"></text>
      <rect x="-35" width="70" height="180" fill="transparent"/></g>`).join('')}
    </svg>`;
  $('#round-names').innerHTML=roundNames.map((name,i)=>`<button aria-label="${name} · Show ${roundKey(i)}">${name}</button>`).join('');
  const R=178, cx=300, cy=248;
  const coords=(i,distance)=>{
    const [x,y]=polar(i,R,distance/R);
    return [cx-R+x,cy-R+y];
  };
  const polygon=values=>values.map((v,i)=>coords(i,R*v/100).map(n=>n.toFixed(2)).join(',')).join(' ');
  radar.innerHTML=`<svg viewBox="0 0 600 508" role="group" aria-label="Choose a condition to plot its success by round">
    <defs><radialGradient id="radar-fill"><stop stop-color="var(--brand)" stop-opacity=".05"/><stop offset="1" stop-color="var(--brand)" stop-opacity=".36"/></radialGradient></defs>
    ${[25,50,75,100].map(v=>`<polygon points="${polygon(conditions.map(()=>v))}" class="radar-grid"/>`).join('')}
    ${conditions.map((_,i)=>`<line x1="${cx}" y1="${cy}" x2="${coords(i,R)[0]}" y2="${coords(i,R)[1]}" class="radar-grid"/>`).join('')}
    <polygon class="initial-shape" points="${polygon(evolution[0].scores)}"/>
    <polygon id="shape" points="${polygon(displayed)}"/>
    ${conditions.map((name,i)=>{
      const [x,y]=coords(i,R+28), side=(x-cx)/R;
      return `<g class="axis" role="button" tabindex="${i===0?0:-1}"><circle r="4"/><text x="${x}" y="${y-5}" text-anchor="${Math.abs(side)<.3?'middle':side>0?'start':'end'}">${name} <tspan x="${x}" dy="19"></tspan></text></g>`;
    }).join('')}
    </svg>`;

  const axes=$$('.axis',radar);
  // The same metric can be chosen with the select, a radar label or arrow keys.
  axes.forEach((axis,i)=>{
    const activate=()=>plotMetric(metric===i+1?0:i+1);
    axis.onclick=activate;
    axis.onkeydown=event=>{
      if(event.key==='Enter'||event.key===' '){
        event.preventDefault();activate();return;
      }
      const step={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[event.key];
      if(!step)return;
      event.preventDefault();
      const next=(i+step+axes.length)%axes.length;
      axis.setAttribute('tabindex',-1);
      axes[next].setAttribute('tabindex',0);
      axes[next].focus({preventScroll:true});
    };
  });
  function plotMetric(n) {
    metric=n;
    selector.selectedIndex=n;
    evoValues=evolution.map(row=>scoreAt(row,n));
    const line=evoValues.map((v,i)=>`${trendX(i)},${trendY(v)}`).join(' ');
    $$('.hotline,.upcoming',trend).forEach(path=>path.setAttribute('points',line));
    $('polygon',trend).setAttribute('points',`0,173 ${line} 450,173`);
    $('svg',trend).setAttribute('aria-label',`${categories[n]}, from initial policy through round five, in percent. ${evoValues.map(dec).join(', ')}`);
    $$('.point',trend).forEach((point,i)=>{
      const y=trendY(evoValues[i]);
      point.setAttribute('transform',`translate(${trendX(i)} ${y})`);
      $('rect',point).setAttribute('y',-y);
      $('text',point).textContent=dec(evoValues[i]);
    });
    axes.forEach((axis,i)=>{
      axis.setAttribute('aria-pressed',n===i+1);
      axis.setAttribute('tabindex',i===Math.max(0,n-1)?0:-1);
    });
    $$('#evolution-table tbody tr').forEach((row,i)=>row.classList.toggle('suite-row',n>0&&i===n-1));
    showRound(round);
  }
  function renderAxes(values) {
    $('#shape').setAttribute('points',polygon(values));
    axes.forEach((axis,i)=>{
      const [x,y]=coords(i,R*values[i]/100);
      $('circle',axis).setAttribute('cx',x);
      $('circle',axis).setAttribute('cy',y);
    });
  }
  function animateRadar(target) {
    cancelAnimationFrame(morph);
    const from=displayed, start=performance.now();
    function draw(now) {
      const f=still()?1:Math.min(1,(now-start)/390);
      displayed=target.map((end,i)=>end+(from[i]-end)*(1-f)**3);
      renderAxes(displayed);
      if(f<1)morph=requestAnimationFrame(draw);
    }
    draw(start);
  }
  function showRound(n) {
    round=n;
    const {scores}=evolution[n], value=evoValues[n], delta=value-evoValues[0];
    rounds.value=n;
    rounds.setAttribute('aria-valuetext',`${roundKey(n)}, ${categories[metric]}, ${pct(value)}`);
    rounds.style.setProperty('--pos',`${20*n}%`);
    $('#round-name').textContent=roundKey(n);
    $('#round-score').innerHTML=dec(value)+'<span>%</span>';
    $('#round-gain').textContent=n?`${delta<0?'−':delta>0?'+':''}${dec(Math.abs(delta))} pts vs. initial`:'Starting policy';
    $('#progress rect').setAttribute('width',10+trendX(n));
    $('#cursor').setAttribute('x1',trendX(n));$('#cursor').setAttribute('x2',trendX(n));
    $('#cursor').setAttribute('y1',trendY(value));
    $$('.point',trend).forEach((dot,i)=>{
      dot.classList.toggle('chosen',i===n);
      dot.classList.toggle('ahead',i>n);
    });
    current($('#round-names'),n);

    axes.forEach((axis,i)=>{
      const score=pct(scores[i],Number.isInteger(scores[i])?0:1);
      $('tspan',axis).textContent=score;
      axis.setAttribute('aria-label',`${conditions[i]} ${score} · ${conditionGroup(i)}`);
    });
    animateRadar(scores);
    $('#radar-key').innerHTML=`<i class="key"></i>${n?roundKey(n):'Selected policy'}`;
    $('#evo-description').textContent=metric?`${categories[metric]} · 80 episodes per round. Choose the same axis again to see overall success.`:'Select a radar label to track one condition across all five rounds.';
    tablePages.get('#evolution-table').reveal(n);
    $$('#evolution-table td').forEach(td=>td.classList.toggle('selected',Number(td.dataset.col)===n));
  }
  const runRounds=$('#play-rounds');
  function stopRounds() {
    clearInterval(timer);timer=0;
    runRounds.innerHTML=icon('play')+'Play rounds';
    runRounds.setAttribute('aria-pressed','false');
  }
  function pickRound(i){stopRounds();showRound(i);}
  runRounds.onclick=()=>{
    if(timer){stopRounds();return;}
    if(round===5)showRound(0);
    runRounds.innerHTML=icon('pause')+'Pause';
    runRounds.setAttribute('aria-pressed','true');
    timer=setInterval(()=>{
      showRound(round+1);
      if(round===5)stopRounds();
    },1500);
  };
  rounds.oninput=()=>pickRound(rounds.valueAsNumber);
  group($('#round-names'),pickRound);
  $$('.point',trend).forEach((p,i)=>p.onclick=()=>pickRound(i));
  $('#open-evo').onclick=()=>{
    const details=$('#evolution-detail');
    details.open=true;
    details.scrollIntoView({behavior:still()?'instant':'smooth',block:'start'});
    $('summary',details).focus({preventScroll:true});
  };
  stopRounds();plotMetric(0);

  // Held-out results. Use the reported group totals, not an unweighted mean.
  const subsets=['Overall','LIBERO-Plus','LIBERO-PRO','Original'];
  const cases=['4,800 episodes','2,600 episodes','2,000 episodes','200 episodes'];
  const suites=$('#bench-suites'), takeaway=$('#takeaway'), ranking=$('#ranking');
  let test=0, subset=0, reference=1;
  function barRows(rows,max=100) {
    return rows.map(({name,value,tag,formatted,style=''})=>`<div class="bar-row ${style}">
      <div class="bar-title">${escape(name)}${tag?`<small>${escape(tag)}</small>`:''}</div>
      <div class="bar-track"><i style="--width:${value/max*100}%"></i></div>
      <span class="bar-value">${formatted||pct(value)}</span>
    </div>`).join('');
  }
  function rank() {
    const modelData=test?sequences:methods;
    const ranked=modelData.map((d,i)=>({name:d.name,value:d.totals[subset],i})).sort((a,b)=>b.value-a.value);
    if(ranking.children.length!==ranked.length) {
      ranking.replaceChildren(...modelData.map((d,i)=>{
        const row=el(i?'button':'div','bar-row'+(i?'':' ours'));
        if(i) {
          row.onclick=()=>compareWith(i);
          row.setAttribute('aria-controls','takeaway');
        }
        row.innerHTML=`<span class="bar-title">${escape(d.name)}</span> <span class="bar-track"><i></i></span> <span class="bar-value"></span>`;
        row.dataset.id=i;
        return row;
      }));
    }
    const previous=[...ranking.children].map(r=>[r,r.getBoundingClientRect().top]);
    ranked.forEach(({i,value})=>{
      const row=$(`[data-id="${i}"]`,ranking);
      $('i',row).style.setProperty('--width',value+'%');
      $('.bar-value',row).textContent=pct(value,test?0:2);
      ranking.append(row);
    });
    if(!still())previous.forEach(([row,top])=>{
      const dy=top-row.getBoundingClientRect().top;
      if(dy)row.animate([{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:360,easing:'cubic-bezier(.2,.8,.2,1)'});
    });
    compareWith(reference);
  }
  function compareWith(i) {
    const models=test?sequences:methods;
    reference=models[i] ? i : 1;
    const model=models[reference], name=escape(model.name);
    const our=models[0].totals[subset], baseline=model.totals[subset], gap=our-baseline;
    const gain=(gap>0?'+':gap<0?'−':'')+Math.abs(gap).toFixed(test?0:2);
    for(const row of $$('button',ranking)) {
      const selected=Number(row.dataset.id)===reference;
      row.classList.toggle('ref',selected);
      row.setAttribute('aria-pressed',selected);
    }
    let primary,copy,secondary;
    if(!test) {
      primary=`${gain}<span> pts</span>`;
      const comparison=`${logo} reaches ${pct(our)}, compared with ${pct(baseline)} for ${name}.`;
      copy=[
        `Across 12 perturbation types and the original setting, ${logo} reaches ${pct(our)}. ${reference===1?'The strongest baseline, '+name+',':name} reaches ${pct(baseline)}.`,
        `Seven types of change test perception, language and robot initialization. ${comparison}`,
        `Under changes to environment, object, position, semantics or task, ${logo} reaches ${pct(our)}. ${name} reaches ${pct(baseline)}.`,
        `Under the original LIBERO conditions, ${logo} reaches ${pct(our)} versus ${pct(baseline)} for ${name}.${reference===2?'':' Cosmos Policy leads this subset at 98.50%.'}`
      ][subset];
      secondary=`Autonomous success vs. ${name}`;
    } else {
      const matched=reference===9;
      const label=matched?'matched goal-only π₀':'fine-tuned '+name;
      primary=subset?`${sequences[0].counts[subset-1]}<span> / 10</span>`:`${our/2}<span> / 50</span>`;
      secondary=subset?escape(data.tasks[subset-1][0]):'Zero-shot sequence completions';
      const premise=matched?'Both systems train on the same action data.':'The eight external baselines each train on the same 125 full-task demonstrations.';
      copy=subset?`Complete every stage in order from one initial state. ${logo} scores ${our}% and ${label} scores ${baseline}%.`:
        `${logo} reaches ${our}% without training on the five full sequences. ${premise} The ${label} policy completes ${baseline/2} of 50 trials (${baseline}%).`;
    }
    takeaway.innerHTML=`<div class="mono">${test?(subset?`Task 0${subset} · 10 trials`:'5 tasks · 50 trials'):cases[subset]}</div>
      <strong>${primary}</strong><h3>${secondary}</h3><p>${copy}</p>
      ${test&&subset?`<ol class="goals">${data.tasks[subset-1].slice(1).map(stage=>`<li>${stage}</li>`).join('')}</ol>`:''}
      ${test?`<button id="ordered-video" class="text-link">${icon('play')}Watch task 4</button>`:''}
      <span class="source">${test?'Tables 2, 4, S9–S10':'Tables 1 &amp; S8'}</span>`;
    if(test)$('#ordered-video').onclick=()=>watch(videoURL('ordered'),'Ordered food collection · Simulation, 3×','./assets/images/ordered.webp');
    if(test) {
      const selected=subset?subset-1:5;
      tablePages.get('#result-table').reveal(selected);
      $$('#result-table tbody th').forEach((th,j)=>th.classList.toggle('compared',j===reference));
      $$('#result-table td').forEach(td=>td.classList.toggle('selected',Number(td.dataset.col)===selected));
    } else {
      tablePages.get('#result-table').reveal(reference);
      $$('#result-table thead th').forEach((th,j)=>th.classList.toggle('compared',j===reference+1));
      $$('#result-table tr').forEach((r,i)=>r.classList.toggle('suite-row',i===14+subset&&subset!==3 || subset===3&&i===1));
    }
  }
  function showTest(i) {
    test=i;subset=0;
    const labels=test?['Overall','Task 1','Task 2','Task 3','Task 4','Task 5']:subsets;
    suites.innerHTML=labels.map((name,j)=>`<button aria-pressed="${!j}">${name}</button>`).join('');
    group(suites,j=>{subset=j;rank();});
    $('#result-detail summary span').textContent=test?'All five tasks and success counts':'All 13 conditions and eight baselines';
    if(test) {
      table('#result-table','Full sequences completed in order · Table S10',
        ['Method',...data.tasks.map(t=>t[0]),'Total'],
        sequences.map(d=>[d.name,...d.counts.map(v=>v+'/10'),d.totals[0]/2+'/50']),false);
    } else {
      table('#result-table','Held-out success (%) · Table S8',['Condition',...methods.map(m=>m.name)],
        [...rowsFor(methods),...subsets.slice(0,3).map((s,j)=>[s,...methods.map(m=>m.totals[j])])]);
    }
    rank();
  }
  group($('#test-types'),showTest);showTest(0);

  // Physical examples are illustrative; the counts below are aggregate study results.
  const tasks=[
    ['cup','Cup placement','Place the red cup on the blue plate.','The cup must come to rest on the plate.',2.5],
    ['stack','Block stacking','Stack red on blue.','The red block must stay on the blue one after the gripper releases it.',2],
    ['fruit','Ordered fruit collection','Collect the fruit in order.','The banana goes in first, followed by the orange and then the apple.',3]
  ];
  const modes=['Nominal','Layout','Lighting'];
  let task=1, condition=0;
  const robot=inlinePlayer('#task-player');
  const duet=[];
  const studio=$('#studio'), composition=$('#composition');
  function renderRobot() {
    if(task===3) {
      studio.hidden=true;composition.hidden=false;
      if(!duet.length)createOrders();
      return;
    }
    composition.hidden=true;studio.hidden=false;
    const [slug,title,goal,criteria,rate]=tasks[task];
    const path=slug+'-'+modes[condition].toLowerCase();
    loadClip(robot.video,path,`${title} · ${modes[condition]}`,condition?null:path);
    robot.intent='auto';
    syncPlayback(robot);
    $('#camera-label').textContent=condition?`${modes[condition]} variation`:`Demonstration · ${rate}× source`;
    const explanation=condition===1?'Object positions vary across the workspace. ':condition===2?'The room lights or added illumination change. ':'';
    $('#task-report').innerHTML=`<h3>${goal}</h3><p>${explanation}${criteria}</p>
      <div class="chart-tag">Successful trials · ${modes[condition].toLowerCase()}</div>
      ${hardware.map((d,i)=>{
        const count=d.counts[task][condition];
        return `<div class="trial${i===0?' primary':''}">
          <span>${escape(d.name)}</span><span class="trial-grid" aria-hidden="true">${Array.from({length:10},(_,j)=>`<i class="${j<count?'fill':''}"></i>`).join('')}</span>
          <strong>${count}/10</strong></div>`;
      }).join('')}`;
  }
  const orders=[
    {slug:'order-a',words:['Cup','Banana','Orange','Apple'],starts:[0,11.7,17.8,23.7]},
    {slug:'order-b',words:['Banana','Orange','Cup','Apple'],starts:[0,7.35,12.5,19.9]}
  ];
  function createOrders() {
    $('.duet').innerHTML=orders.map(({words},i)=>`<div>
      <div class="film" id="order-${i}"><video muted loop playsinline preload="auto"></video><div class="media-controls"></div></div>
      <div class="steps" aria-label="Jump to an operation in recording ${i+1}">${words.map((word,k)=>`${k?icon('right'):''}<button>${word}</button>`).join('')}</div>
    </div>`).join('');
    $('.dual-caption').innerHTML=`<div><h3>Two orders, one instruction per trial.</h3>
      <p>The order is randomized across trials. Every operation must succeed from one initialization. Both videos show ${logo}. The ten nominal trials are separate from the 90 single-task trials.</p>
      <button class="small-play" id="restart-pair">${icon('reset')}Replay both</button></div>
      <div class="dual-scores">${hardware.map(d=>`<span>${escape(d.name)}<strong>${d.composition}/10</strong></span>`).join('')}</div>`;
    orders.forEach(({slug,words,starts},i)=>{
      const player=inlinePlayer('#order-'+i), v=player.video;
      duet.push(player);
      loadClip(v,slug,`${cfg.title} · ${words.join(' then ')}`);
      const labels=$$('.steps')[i];
      const buttons=$$('button',labels);
      group(labels,j=>{
        v.currentTime=starts[j];
        player.intent='play';syncPlayback(player);
      });
      function mark(){
        const stage=starts.reduce((res,t,k)=>v.currentTime>=t?k:res,0);
        buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===stage));
      }
      v.addEventListener('timeupdate',mark);mark();
    });
    $('#restart-pair').onclick=()=>duet.forEach(p=>{
      p.video.currentTime=0;p.intent='play';syncPlayback(p);
    });
  }
  group($('#task-options'),i=>{task=i;renderRobot();});
  group($('#conditions'),i=>{condition=i;renderRobot();});
  renderRobot();
  $('#overall-robot').innerHTML=hardware.map(d=>`<div><span>${escape(d.name)}</span><strong>${pct(100*d.total/90)}</strong><small>${d.total}/90 trials</small><span class="score-sub">Unseen sequence <b>${d.composition}/10</b></span></div>`).join('');
  table('#hardware-table','Successful UR5 trials · Tables 5 and S12',
    ['Task / method',...modes,'Combined','Unseen 4-step'],
    [...tasks.flatMap((t,k)=>hardware.map(d=>[`${t[1]} · ${d.name}`,...d.counts[k].map(n=>n+'/10'),d.counts[k].reduce((a,b)=>a+b)+'/30','—'])),
      ...hardware.map(d=>['All tasks · '+d.name,...d.byCondition.map(n=>n+'/30'),d.total+'/90',d.composition+'/10'])],false);

  // Clip rectangles only. Both sides are from the identical frames of a
  // single split-screen recording and share the same playback clock.
  const wipe=$('#wipe'), divider=$('#wipe-range'), replayButton=$('#replay-toggle');
  const real=$('#real-view'), sim=$('#sim-view');
  loadClip(real,'replay-physical','UR5 demonstration');
  loadClip(sim,'replay-sim','Isaac Sim replay');
  const replays=[register(real),register(sim)];

  const replayPosition=$('#replay-position');
  function replayProgress() {
    if(!real.duration)return;
    const frac=real.currentTime/real.duration;
    replayPosition.value=Math.round(frac*1000);
    replayPosition.style.setProperty('--played',frac*100+'%');
    replayPosition.setAttribute('aria-valuetext',`${real.currentTime.toFixed(1)} of ${real.duration.toFixed(1)} seconds`);
  }
  replayPosition.oninput=()=>{
    if(!real.duration||!sim.duration)return;
    const t=Math.min(real.duration-.04,real.duration*replayPosition.valueAsNumber/1000);
    replays.forEach(p=>{p.intent='pause';syncPlayback(p);p.video.currentTime=t;});
    replayProgress();
  };
  real.addEventListener('loadedmetadata',replayProgress);
  real.addEventListener('timeupdate',replayProgress);
  function alignClocks() {
    if(real.readyState && sim.readyState && Math.abs(sim.currentTime-real.currentTime)>.085)sim.currentTime=real.currentTime;
  }
  function reflectReplay(){
    replayButton.innerHTML=icon(real.paused?'play':'pause')+(real.paused?'Play replay':'Pause replay');
  }
  real.addEventListener('timeupdate',alignClocks);
  real.addEventListener('play',reflectReplay);real.addEventListener('pause',reflectReplay);
  sim.addEventListener('playing',alignClocks);
  replayButton.onclick=()=>{
    const intent=real.paused?'play':'pause';
    replays.forEach(p=>{p.intent=intent;syncPlayback(p);});alignClocks();
  };
  divider.oninput=()=>{
    wipe.style.setProperty('--divide',divider.value+'%');
    const view=divider.valueAsNumber*wipe.clientWidth/100;
    $('.wipe-names span:first-child').style.opacity=view>78?1:0;
    $('.wipe-names span:last-child').style.opacity=wipe.clientWidth-view>119?1:0;
    divider.setAttribute('aria-valuetext',`${divider.value}% real, ${100-divider.valueAsNumber}% simulated`);
  };
  new ResizeObserver(divider.oninput).observe(wipe);
  divider.oninput();reflectReplay();

  // Each ablation has its own denominator and comparison group.
  const insight=$('#analysis-text'), plot=$('#analysis-graph');
  function explain(title,body,sources,number='',unit='') {
    insight.innerHTML=`<h3>${title}</h3>${number?`<strong>${number}<span> ${unit}</span></strong>`:''}<p>${body}</p><span class="source">${sources}</span>`;
  }
  function showAblation(index) {
    plot.className='experiment exp-'+index;
    plot.replaceChildren();
    if(index===0) {
      explain('What if the agent changes its wording?',
        'With the final agent and VLA fixed, removing the shared wording reference drops success from 93.27% to 68.75%. Early versions come from round one. Final versions come from round five.',
        'Table 3 · 1,040 intermediate episodes','−24.52','pts');
      plot.innerHTML=`<div class="align-head"><span>Agent</span><span>VLA</span><span>Wording</span><span>Success</span></div>
        ${data.alignment.map(([agent,vla,wording,rate],i)=>`<div class="align-row ${i===3?'best':''}">
          <span>${agent}</span><span>${vla}</span><span>${wording}</span>
          <div><div class="bar-track"><i style="--width:${rate}%"></i></div><strong>${pct(rate)}</strong></div></div>`).join('')}`;
    } else if(index===1) {

      plot.innerHTML=`<div class="legend"><span><i></i>Adaptive</span><span><i></i>Random</span><span id="curriculum-picker"></span></div>
        <div id="curriculum-rows"></div>`;
      function compareCurricula(n) {
        const rates=random.map((row,i)=>[scoreAt(evolution[i+1],n),scoreAt(row,n)]);
        const [chosen,control]=rates.at(-1);
        const summary=n?`For ${categories[n]}, round five reaches ${pct(chosen)} with adaptive practice and ${pct(control)} with random sampling. The difference is ${dec(chosen-control)} percentage points over the same 80 evaluation episodes.`:
          'With equal training budgets, the adaptive curriculum leads random sampling by 26.73 points at round five. The largest gaps are on PRO position (85.00% vs. 17.50%) and task changes (85.00% vs. 20.00%).';
        explain('Which tasks should come next?',summary,'Fig. 3 · Table S6 · 1,040 intermediate episodes');
        $('#curriculum-rows').innerHTML=rates.map((row,i)=>`<div class="pair-row"><span>R${i+1}</span>
          <div>${row.map((n,j)=>`<div><div class="bar-track"><i style="--width:${n}%"></i></div><span><span class="sr">${j?'Random':'Adaptive'} </span>${pct(n)}</span></div>`).join('')}</div></div>`).join('');
      }
      addSelector($('#curriculum-picker'),'curriculum-choice','Compare curricula by condition',compareCurricula);
      compareCurricula(0);
    } else if(index===2) {
      explain('Same actions, different instructions.',
        `The goal-only policy sees exactly the same training segments, action targets and optimization budget as ${logo}. Adding subtask labels and agent guidance raises held-out success by 28.79 points and unseen composition success from 10% to 84%.`,
        'Table S7 · Table 4');
      plot.innerHTML='<div class="choices" id="matched-options" role="group" aria-label="Matched action data"></div><div id="matched-bars"></div>';
      const groupNode=$('#matched-options');
      groupNode.innerHTML=[...subsets,'Unseen'].map((name,j)=>`<button aria-pressed="${!j}">${name}</button>`).join('');
      function showMatched(j) {
        const long=j===4;
        const rows=long?[sequences[9].totals[0],sequences[0].totals[0]]:[methods[7].totals[j],data.matched[j],methods[0].totals[j]];
        const names=long?['Goal-only π₀',cfg.title]:['Original π₀','Goal-only π₀',cfg.title];
        $('#matched-bars').innerHTML=`<div class="chart-tag">${long?'50 full-task trials':cases[j]} · Success</div>`+barRows(rows.map((value,i)=>({
          name:names[i],value,formatted:pct(value,long?0:2),style:i===rows.length-1?'ours':''
        })));
      }
      group(groupNode,showMatched);showMatched(0);
    } else {
      explain('Can a teacher recover a failed attempt?',
        'The programmatic teacher completes 2,719 of 3,221 failed development rollouts. Successful continuations become training data. The failed prefixes are kept for diagnosis and replay. Teacher completions are excluded from autonomous success.',
        'Table S3 · Development rollouts','84.41','%');
      plot.innerHTML=`<div class="chart-tag">Teacher recoveries / student failures</div>`+
        barRows(recovery.map(([yes,fail,value],i)=>({name:'R'+(i+1),tag:`${yes}/${fail}`,value,style:i===4?'ours':''})));
    }
  }
  group($('#analysis-options'),showAblation);showAblation(0);

  // Clipboard API on secure origins, then a selection fallback for local HTTP.
  let copyTimer;
  const copy=$('#copy');
  copy.onclick=async()=>{
    let copied=false;
    try {
      await navigator.clipboard.writeText(cfg.bibtex);
      copied=true;
    } catch {
      const range=document.createRange(), selection=window.getSelection();
      range.selectNodeContents($('#bibtex'));
      selection.removeAllRanges();selection.addRange(range);
      try{copied=document.execCommand('copy');}catch{}
      if(copied)selection.removeAllRanges();
    }
    const status=copied?'Copied':'Selected · copy manually';
    $('#copy-status').textContent=status;
    copy.innerHTML=icon(copied?'check':'copy')+status;
    clearTimeout(copyTimer);
    copyTimer=setTimeout(()=>{copy.innerHTML=icon('copy')+'Copy BibTeX';$('#copy-status').textContent='';},2300);
  };
})();
