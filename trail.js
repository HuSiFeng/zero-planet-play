/* Chapter navigation only: all progress and grading remain with the lesson engine. */
const Trail=(()=>{
  const step=107;
  const back='<svg viewBox="0 0 24 24" aria-hidden="true" class="icon"><path d="M15 5l-7 7 7 7"/></svg>';
  const bot=`<svg class="trailBot" aria-hidden="true" viewBox="0 0 56 61" shape-rendering="crispEdges">
    <ellipse cx="27" cy="57" rx="16" ry="2" fill="#090f26" opacity=".44"/>
    <g class="flyingBot">
      <path fill="#393350" d="M23 11V6h2v5zm-12 5h4v-4h5v-2h16v2h6v3h3v4h2v3h4v11h-3v3h-5v2h-4v4h4v8h-6v5h-7v-3h-5v3h-7v-5h-6v-8h4v-5h-5v-3H6V23h3v-5h2z"/>
      <path fill="#ffb641" d="M21 3h2V1h3v2h2v3h-2v2h-3V6h-2z"/><path fill="#ffffbe" d="M23 3h2v2h-2z"/>
      <path fill="#cec7fa" d="M11 20h2v-3h3v-3h5v-2h14v2h6v3h3v4h1v12h-3v3h-6v2H20v-2h-6v-3h-3z"/>
      <path fill="#fff6f2" d="M13 20h2v-3h3v-3h5v-2h11v2h-8v2h-6v2h-4v4h-3z"/>
      <path fill="#8d89cc" d="M13 30h3v2h5v2h16v-2h5v-3h3v4h-3v3h-6v2H20v-2h-6v-3h-1z"/>
      <path fill="#ff7b40" d="M8 24h5v9H8zm36-1h5v9h-5z"/><path fill="#ffe478" d="M9 25h2v6H9zm37-1h2v6h-2z"/>
      <path fill="#18203e" d="M15 23h2v-3h4v-2h16v2h3v3h2v7h-2v2h-3v2H21v-2h-4v-2h-2z"/>
      <path fill="#394267" d="M18 23h2v-2h5v2h-5v2h-2z"/>
      <path fill="#72fff4" d="M21 24h3v5h-3zm13 0h3v5h-3zm-8 5h2v1h2v-1h2v2h-2v1h-2v-1h-2z"/>
      <path fill="#f8f6ff" d="M20 42h15v6h-2v2H22v-2h-2zm-6 2h4v4h-4zm23 0h4v4h-4z"/>
      <path fill="#a8a6e8" d="M20 50h5v3h-5zm10 0h5v3h-5zm-6-6h7v4h-7z"/>
      <path fill="#ef5730" d="M17 37h4v1h15v-1h4v4H20v1h-5v2h-5v-2H6v-2h6v-2h5z"/>
      <path fill="#ffad48" d="M19 38h5v1h13v1H20zm-7 2h5v1h-5z"/>
    </g></svg>`;
  function open(index,api){
    const {$,ico,escape,db,count,enterLevel,page,chapter,boss,music,current,openNote}=api;
    const root=$('view'),part=route[index],items=part.units,total=items.length,progress=count(items);
    const record=u=>db.book[u.id]||{};
    const here=current(),end=items.at(-1);
    const active=items.find(u=>u.id===here.id&&!record(u).done) ||
      (db.mode===3&&items.find(u=>u.id===here.id+1&&!record(u).done)) ||
      items.find(u=>!record(u).done);
    const positions=items.map((_,i)=>[38,22,30,56,76,67,41,24,31,58,77,67][i%12]);
    const y=i=>step*i+step/2;
    const levelButtons=items.map((u,i)=>{
      const done=record(u).done,now=u===active,final=u===end;
      const stage=u.stage!=null&&u.stage!==1;
      const name=stage&&u.kind!=='综合项目'?u.topic:u.title;
      const tag=final?'章节首领':u.stage==null?u.topic:u.kind;
      const state=record(u).review?'待重做':done?'已通过':now?'当前关':'';
      const symbol=done?ico('star'):final?ico('crown'):now?ico('play'):String(i+1).padStart(2,'0');
      return `<li class="trailStep ${positions[i]>50?'onRight':''} ${done?'arrived':''} ${final?'lastStop':''} ${now?'atStop':''}" style="--x:${positions[i]}%">
        <button data-stop="${u.id}" ${now?'aria-current="step"':''} aria-label="${escape('第 '+(i+1)+' 关，'+name+'，'+tag+(state?'，'+state:''))}">
          <span class="trailDisc" aria-hidden="true">${symbol}</span>
          <span class="trailCaption"><small>${now&&!final?'第 '+(i+1)+' 关 · ':''}${escape(tag)}</small><strong>${escape(name)}</strong></span>
        </button>
      </li>`
    }).join('');
    const lines=positions.slice(1).map((x,i)=>{
      const x0=positions[i]*10,mid=(i+1)*step;
      const colored=record(items[i]).done&&!!(record(items[i+1]).done||items[i+1]===active);
      return `<path class="${colored?'flown':''}" vector-effect="non-scaling-stroke" d="M${x0},${y(i)} C${x0},${mid+12} ${x*10},${mid-12} ${x*10},${y(i+1)}"/>`
    }).join('');
    const status=progress===total?'全章完成':progress+' / '+total+' 关';
    root.innerHTML=`<div class="trailSky">
      <nav class="trailNav" aria-label="航线导航"><div>
        <button id="trailBack">${back}星图</button><button id="trailHome">${ico('compass')}探索</button>
        <button id="trailList">${ico('grid')}目录</button>
      </div></nav>
      <section class="trailSheet" aria-label="第 ${index+1} 章闯关路线">
        <div class="trailHero">
          <div class="trailHeading">
            <span>第 ${String(index+1).padStart(2,'0')} 章 <i>·</i> ${escape(part.topic)}</span>
            <h1>${escape(part.name)}</h1>
            <div class="trailProgress">${ico('star')}<span>${status}</span><progress max="${total}" value="${progress}" aria-label="本章进度"></progress></div>
          </div>
          ${bot}
        </div>
        <div class="trailControls">
          <button id="trailPrev" ${index===0?'disabled':''}>${back}上一章</button>
          <button id="trailNote">${ico('book')}知识卡</button>
          <button id="trailNext" ${index===route.length-1?'disabled':''}>下一章${back}</button>
        </div>
        <div class="trailRoad" style="--stride:${step}px">
          <svg class="trailLine" aria-hidden="true" viewBox="0 0 1000 ${step*total}" preserveAspectRatio="none">${lines}</svg>
          <ol>${levelButtons}</ol>
        </div>
        <button id="trailBoss">${ico('crown')}首领挑战详情${back}</button>
      </section></div>`;
    const bind=(id,callback)=>{$(id).onclick=callback};
    bind('trailHome',()=>page('home'));bind('trailBack',()=>page('atlas'));
    bind('trailList',()=>chapter(index));
    bind('trailPrev',()=>open(index-1,api));bind('trailNext',()=>open(index+1,api));
    bind('trailNote',()=>openNote(active||end));
    bind('trailBoss',()=>boss(index));
    for(const b of root.querySelectorAll('[data-stop]')){
      b.onclick=()=>{music('select');enterLevel(Number(b.dataset.stop))}
    }
    window.scrollTo({top:0,behavior:'instant'});
    if(active){
      const btn=root.querySelector('[aria-current="step"]');
      if(btn.getBoundingClientRect().bottom>innerHeight-12)btn.scrollIntoView({block:'center',behavior:'instant'})
    }
  }
  return {open}
})();
