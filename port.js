const Port=(()=>{
  const pages=['home','atlas','library','base','pilot'],names=['探索','星图','知识','基地','我的'],icons=['compass','galaxy','book','base','person'];
  const zones=['起源','深空','应用','远征'];
  const colors=['#64fff2','#ffe297','#fbacf5','#92c6ff'];
  function create(api){
    const {$,ico,escape,dialog,close,save,music,db,units,count,reviewList,mastered,map,chapter,summary,review,lab,guide,gems,enterLevel,navigate,sections,area,halt,leaveEditor,pause,current}=api;
    const root=$('view'),dock=$('dock'),body=document.body;
    const key='orbit.pilot.v1',state={puzzles:{},trips:{},gear:0,clean:{},upgrades:[0,0,0,0],days:{},drafts:{}};
    try{Object.assign(state,JSON.parse(localStorage.getItem(key))||{})}catch{}
    const persist=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{toast('浏览器无法保存本次记录')}};
    const completed=()=>count(units);
    const crystals=()=>Number($('crystalCount').textContent);
    const today=()=>state.days[Sprint.dateKey()]??={};
    const mark=k=>{const day=today();day[k]=true;if(k==='flash')day.game=true;persist()};
    const experience=()=>Courses.xp(state)+gates.wins()*20+factory.wins()*15+Object.values(state.days).filter(d=>d.flash).length*25+completed()*30+Object.keys(state.puzzles).length*10+Object.keys(state.trips).length*50+Object.values(state.days).filter(d=>d.claimed).length*30;
    const level=()=>1+Math.floor(experience()/120);
    const materials=()=>1+gates.medals()+completed()+Object.keys(state.puzzles).length+Object.keys(state.trips).length*2+Object.values(state.days).filter(d=>d.claimed).length*2-state.upgrades.reduce((n,v)=>n+v*(v+1)/2,0);
    const bind=(id,f)=>{const b=$(id);if(b)b.onclick=f};
    const row=(id,icon,text,detail='')=>'<button class="stationLink" id="'+id+'">'+ico(icon)+text+'<small>'+detail+'</small></button>';
    const action=(id,text)=>'<button class="primary" id="'+id+'">'+text+'</button>';
    let zone=area(current().c),selected=current().c,toastTimer;
    function toast(text){
      let el=$('portToast');
      if(!el){el=document.createElement('div');el.id='portToast';el.setAttribute('role','status');body.append(el)}
      clearTimeout(toastTimer);el.textContent=text;el.hidden=false;toastTimer=setTimeout(()=>el.hidden=true,2600)
    }
    function preferences(){
      body.style.setProperty('--visor',colors[state.gear]);
      body.classList.toggle('calm',!!state.calm)
    }
    preferences();
    function settings(start){
      dialog('设置',row('cacheInfo','check','离线课程','<span data-orbit-offline></span>')+Phone.entry(row)+row('sharePlanet','share','分享零号星球','免登录链接')+row('audioToggle',db.sound?'sound':'mute','游戏音效',db.sound?'开启':'关闭')+row('motionToggle','galaxy','减少动态效果',state.calm?'开启':'关闭')+
        '<p class="fine">学习记录保存在本机，换设备前请导出存档。'+($('save').dataset.saved==='false'?'当前存储空间不足或不可用。':'')+'</p>');
      Phone.bind({dialog,bind,save,persist,settings,live:()=>[db,Crystals.forBackup(),state],openBackup:start==='transfer'});
      bind('cacheInfo',()=>{
        const info=window.OrbitOffline;
        const detail={ready:'课程和运行环境已存到这个浏览器。断网时也能在这里打开游戏。清理网站数据后需重新下载。',error:'有些资源没有下载完整，请联网后点重试。',loading:'正在保存课程和运行环境。你可以继续学习，等状态变为“可离线学习”后再断网。',updating:'新版已经下载，关闭本站所有页面后再打开即可使用。',unsupported:'当前环境不支持离线缓存，请用 Safari 或 Chrome 访问本站。'};
        dialog('离线课程','<p>'+detail[info?.state||'unsupported']+'</p><button class="primary" id="cacheBack">'+(info?.state==='error'?'重试下载':'返回设置')+'</button>');
        bind('cacheBack',()=>{info?.retry();settings()})
      });
      bind('sharePlanet',async()=>{
        const url=new URL('./',location.href).href;
        try{
          if(navigator.share)await navigator.share({title:'零号星球 · Python 闯关',url});
          else{await navigator.clipboard.writeText(url);$('sharePlanet').querySelector('small').textContent='已复制链接'}
        }catch(e){
          if(e.name!=='AbortError')dialog('分享零号星球','<p>复制下面的链接，无需登录即可打开。</p><pre>'+escape(url)+'</pre>')
        }
      });
      bind('audioToggle',()=>{$('sound').click();settings()});
      bind('motionToggle',()=>{state.calm=!state.calm;preferences();persist();settings()})
    }
    const side=Expedition.create({...api,state,persist,mark,colors});
    function tools(){
      const u=current();
      dialog('学习工具',row('sortCode','puzzle','代码拼图',state.puzzles[Cinema.id(u)]?'已完成':'本关示例')+
        row('factory','bolt','星能工厂',factory.wins()+' / '+Factory.levels.length)+row('gateTool','launch','星门侦探',gates.wins()+' / '+Gates.missions.length)+row('rover','launch','豆包探险','编程迷宫')+row('gQuiz','crystal','星晶挑战',crystals()+' / 200')+
        row('manualLink','book','Python 手册')+row('reviewLink','retry','复习本',reviewList().length+' 关')+row('sectorLink','galaxy','关卡地图')+row('pref','settings','设置'));
      bind('factory',factory.hub);bind('gateTool',gates.hub);bind('sortCode',()=>side.puzzle(u));bind('manualLink',guide);bind('reviewLink',review);bind('sectorLink',()=>page('atlas'));bind('pref',settings);
      bind('gQuiz',()=>gems.hub(u));bind('rover',side.trips)
    }
    bind('extras',tools);bind('goHome',()=>page('home'));
    dock.innerHTML=pages.map((p,i)=>'<button data-page-id="'+p+'">'+ico(icons[i])+'<span>'+names[i]+'</span></button>').join('');
    for(const b of dock.children)b.onclick=()=>{if(b.dataset.pageId!==body.dataset.page){music();page(b.dataset.pageId)}};
    const starfield='<div class="stardust" aria-hidden="true">'+Array.from({length:41},(_,i)=>'<i style="left:'+((i*53.21)%100)+'%;top:'+((i*i*3.7)%83)+'%;animation-delay:-'+i*.38+'s"></i>').join('')+'</div>';
    function dayButton(){
      const n=Sprint.streak(state.days);
      return '<button id="streak" aria-label="今日任务，连续学习 '+n+' 天" class="'+(today().pass&&today().game&&today().guess&&!today().claimed?'claimable':'')+'">'+ico('fire')+'<b>'+n+'</b></button>'
    }
    const top=title=>'<div class="topline"><div class="wordmark">'+(title||'<img src="orbit.svg" alt="">零号星球')+'</div><div>'+(!title?dayButton():'')+'<button id="gemTotal" aria-label="星晶挑战">'+ico('crystal')+'<b>'+crystals()+'</b></button><button id="set" aria-label="设置">'+ico('settings')+'</button></div></div>';
    function page(p){
      halt();pause();leaveEditor();close();save();body.dataset.page=p;
      for(const b of dock.children)b.setAttribute('aria-current',p===b.dataset.pageId?'page':'false');
      if(p==='atlas'){selected=current().c;zone=area(selected)}
      if(p==='library')library.open();
      render(p);window.scrollTo(0,0)
    }
    function render(p=body.dataset.page){
      ({home,atlas,base,pilot})[p]?.();
      bind('streak',daily);
      bind('gemTotal',()=>gems.hub(current()));bind('set',settings)
    }
    const resumeUnit=()=>db.mode===3&&!db.trip&&db.at+1<units.length?units[db.at+1]:current();
    function goStudy(){
      music('select');
      const resume=resumeUnit();
      if(completed()===units.length){page('home');return summary()}
      if(resume!==current())return enterLevel(resume.id);
      navigate(db.at,db.mode)
    }
    const openList=(num,lesson)=>{page('library');library.showCourses(num,lesson)};
    const library=Library.create({...api,state,persist,top,starfield,mark,openList});
    const openNote=library.note;
    function trail(index){
      page('trail');
      Trail.open(index,{...api,page,boss,openNote})
    }
    bind('courseTrail',()=>trail(current().c));
    bind('badge',()=>openNote(current()));
    const gates=Gates.create({...api,state,mark,openNote});
    const factory=Factory.create({...api,state,persist,mark,openNote});
    const sprint=Sprint.create({...api,state,persist,page,mark,openNote,resume:goStudy});
    function home(){
      const resume=resumeUnit();
      const c=route[resume.c],n=count(c.units),complete=completed()===units.length;
      const episode=String(resume.c+1).padStart(2,'0');
      root.innerHTML='<div class="landscape"><div class="vista"></div>'+starfield+'<button id="greet" aria-label="和豆包说话"></button></div>'+top()+
        '<div class="landingInfo"><button id="homeTrail" class="eyebrow" title="查看本章路线"><i></i>第 '+episode+' 章<span></span>'+escape(c.topic)+ico('turn')+'</button>'+
        '<h1>'+escape(c.name)+'</h1>'+
        '<div class="nextLabel"><span>'+(db.trip?'复习中':'第 '+(resume.n+1)+' 关')+' · '+escape(resume.title||resume.topic)+'</span><b>'+n+' <em>/ '+c.units.length+'</em></b></div>'+
        '<div class="ticks" aria-label="本章已完成 '+n+' 关">'+c.units.map(u=>'<i class="'+(db.book[u.id]?.done?'ok':u===resume?'now':'')+'"></i>').join('')+'</div>'+
        '<div class="launchPair">'+action('continue',ico('launch')+(complete?'查看毕业记录':db.trip?'继续复习':!completed()&&!db.at&&!db.mode&&!db.book[0]?.played?'开始探索':'继续探索'))+
        '<button id="goFlash">'+ico('bolt')+(sprint.remaining()?'继续闪练':'5 题闪练')+'</button></div></div>';
      bind('homeTrail',()=>trail(resume.c));bind('continue',goStudy);bind('goFlash',sprint.start);
      bind('greet',()=>{music('select');toast(['船长，今天想去哪颗星球？','点开基地的天线，和我去采矿吧！','我叫豆包，星火号的领航员。'][Math.floor(Math.random()*3)])})
    }
    function atlas(){
      const [,from,to]=sections[zone],part=route[selected],start=from+Math.floor((selected-from)/4)*4;
      const nodes=route.slice(start,Math.min(start+4,to)),links=[[15,63],[38,27],[62,62],[85,25]];
      const menu=zones.map((n,i)=>'<button data-region="'+i+'" aria-pressed="'+(zone===i)+'">'+n+'</button>').join('');
      const planets=nodes.map((c,i)=>{
        const idx=start+i,[x,y]=links[i],ok=count(c.units)===c.units.length;
        return '<button data-node="'+idx+'" aria-pressed="'+(idx===selected)+'" style="left:'+x+'%;top:'+y+'%;--h:'+((idx*81+177)%360)+';--size:'+[1,.85,1.14,.77][i]+'"><i class="orb type'+idx%4+'"></i><span>'+(ok?ico('check'):'')+'第 '+(idx+1)+' 章</span></button>'
      }).join('');
      root.innerHTML=top('星际航图')+'<div class="chart pane"><div class="regions">'+menu+'</div>'+
        '<div class="spaceMap">'+starfield+'<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M15 63 '+['C23 63 23 27 38 27','C53 27 49 62 62 62','C76 62 74 25 85 25'].slice(0,nodes.length-1).join(' ')+'"/></svg>'+planets+'</div>'+
        '<div class="folios">'+Array.from({length:Math.ceil((to-from)/4)},(_,i)=>'<button data-folio="'+(from+i*4)+'" aria-pressed="'+(start===from+i*4)+'">'+(from+i*4+1)+'–'+Math.min(to,from+i*4+4)+'</button>').join('')+'</div>'+
        '<div class="mapCaption"><span>第 '+(selected+1)+' 章 · '+count(part.units)+' / '+part.units.length+' 关</span><button id="allLevels">'+ico('grid')+'全部章节</button></div>'+
        '<h2>'+escape(part.name)+'</h2><p>'+escape(part.topic)+'</p>'+action('land',ico('map')+'查看学习路线')+
        '<div class="underLinks"><button id="gate">'+ico('crown')+'章节首领</button><button id="puzz">'+ico('puzzle')+'代码拼图</button></div></div>';
      const pick=n=>{selected=n;zone=area(n);music();render()};
      root.querySelectorAll('[data-node]').forEach(b=>b.onclick=()=>pick(+b.dataset.node));
      root.querySelectorAll('[data-region]').forEach(b=>b.onclick=()=>pick(sections[+b.dataset.region][1]));
      root.querySelectorAll('[data-folio]').forEach(b=>b.onclick=()=>pick(+b.dataset.folio));
      bind('land',()=>trail(selected));bind('allLevels',()=>map(zone));bind('gate',()=>boss(selected));
      bind('puzz',()=>side.puzzle(part.units.find(u=>!state.puzzles[Cinema.id(u)])||part.units[0]))
    }
    function boss(c){
      const end=route[c].units.at(-1);
      dialog('章节首领 · '+route[c].name,'<div class="medal">'+ico('crown')+'</div><h3>'+escape(end.title)+'</h3><p>'+escape(end.task.replace(/[*`]/g,''))+'</p>'+
        [['完成本章最后一关',db.book[end.id]?.done],['独立通过首领关，不看答案且无失误',state.clean[end.id]],['完成首领关的代码拼图',state.puzzles[Cinema.id(end)]]].map(([txt,ok])=>'<div class="rank '+(ok?'lit':'')+'">'+ico('star')+txt+'</div>').join('')+
        action('fight',db.book[end.id]?.done?'重新挑战':'挑战首领')+row('bossPuzzle','puzzle','首领拼图'));
      bind('fight',()=>db.book[end.id]?.done?api.startReview(end.id):navigate(end.id,2));
      bind('bossPuzzle',()=>side.puzzle(end))
    }
    const buildings=['通讯塔','实验室','机械车间','发射台'];
    function base(){
      root.innerHTML=top('星球基地')+'<div class="basePane pane"><div class="outpost">'+buildings.map((name,i)=>'<button data-place="'+i+'"><span>'+name+'</span></button>').join('')+'</div>'+
        '<div class="mapCaption"><b>基地等级 '+(1+state.upgrades.reduce((a,b)=>a+b,0))+'</b><button id="upgrade">'+ico('base')+'升级设施 · '+materials()+' 材料</button></div>'+
        '<div class="factoryPair">'+action('factory',ico('bolt')+'星能工厂')+action('rover',ico('launch')+'豆包探险')+'</div>'+gates.banner()+'<div class="underLinks"><button id="tasks">今日任务</button><button id="gallery">作品陈列室</button></div></div>';
      root.querySelectorAll('[data-place]').forEach((b,i)=>b.onclick=[daily,lab,garage,()=>page('atlas')][i]);
      bind('gates',gates.hub);bind('factory',factory.hub);bind('rover',side.trips);bind('tasks',daily);bind('upgrade',upgrade);bind('gallery',gallery)
    }
    function upgrade(){
      dialog('升级设施','<p>可用材料 '+materials()+' 份。首次通过一关或拼好一组代码可得 1 份，探险通关可得 2 份，每道星门首次三星可得 1 份。每座设施最多升级三次。</p>'+
        buildings.map((n,i)=>row('build'+i,['galaxy','trace','settings','launch'][i],n+' · Lv.'+(state.upgrades[i]+1),state.upgrades[i]===3?'已满级':'消耗 '+(1+state.upgrades[i])+' 份')).join('')+
        '<p class="fine">每次升级会提高基地等级，前三级升级依次解锁新的豆包眼灯颜色。</p>');
      buildings.forEach((n,i)=>{
        const b=$('build'+i);b.disabled=state.upgrades[i]>=3||materials()<state.upgrades[i]+1;
        b.onclick=()=>{state.upgrades[i]++;persist();baseRefresh();upgrade();music('yes')}
      })
    }
    function baseRefresh(){if(body.dataset.page!=='study')render()}
    function garage(){
      const n=state.upgrades.reduce((a,b)=>a+b,0);
      dialog('机械车间','<p>更换豆包在学习场景和编程迷宫中的眼灯颜色。</p>'+
        colors.map((color,i)=>row('gear'+i,'settings',['极光青','日光金','星云粉','冰川蓝'][i],i>n?'升级设施 '+i+' 次':state.gear===i?'使用中':'换装')).join('')+row('up','base','升级设施'));
      colors.forEach((c,i)=>{const b=$('gear'+i);b.style.color=c;b.disabled=i>n;b.onclick=()=>{state.gear=i;persist();preferences();garage()}});
      bind('up',upgrade)
    }
    function daily(){
      const d=today(),ready=d.pass&&d.guess&&d.game;
      const weak=reviewList().find(u=>db.book[u.id]?.review)||reviewList()[0];
      dialog('今日任务',Sprint.week(state.days,ico)+
        '<p class="fine">完成任一项即可记录今天的学习。集齐三项，再领 30 XP 和 2 份材料。</p>'+
        row('dailyPass','star','通过一关',d.pass?'完成':'去闯关')+row('dailyGuess','crystal','答对星晶预测',d.guess?'完成':'去预测')+
        row('dailyGame','bolt','闪练或小游戏',d.game?'完成':'去闪练')+action('claim',d.claimed?'今日已领取':ready?'领取补给':'已完成 '+[d.pass,d.guess,d.game].filter(Boolean).length+' / 3')+
        (weak?row('dailyRecall','retry','复习一关',escape(weak.topic)):''));
      bind('dailyRecall',()=>api.startReview(weak.id));
      bind('dailyPass',()=>completed()===units.length?api.startReview(current().id):goStudy());
      bind('dailyGuess',()=>gems.ask(current()));bind('dailyGame',sprint.start);
      $('claim').disabled=!ready||!!d.claimed;
      bind('claim',()=>{mark('claimed');music('yes');baseRefresh();daily()})
    }
    function gallery(){
      const work=units.filter(l=>db.book[l.id]?.solution&&(l.kind==='综合项目'||l.n===route[l.c].units.length-1));
      dialog('作品陈列室','<p>章节末关和综合项目通过后，会自动收录你的解法。</p>'+
        work.map(u=>row('project'+u.id,'trace',escape(u.title),'第 '+(u.c+1)+' 章')).join('')+
        Object.keys(state.trips).map(i=>row('mission'+i,'launch','豆包探险 · '+(+i+1),'查看程序')).join('')+row('free','edit','自由编程'));
      work.forEach(u=>bind('project'+u.id,()=>show(u.title,db.book[u.id].solution,u)));
      Object.keys(state.trips).forEach(i=>bind('mission'+i,()=>show('豆包探险',state.trips[i],null,+i)));
      bind('free',lab);
      function show(title,src,u,i){
        dialog(title,'<div class="terminal">'+api.listing(src)+'</div>'+action('againWork','重新练习')+row('backList','book','返回陈列室'),true);
        bind('againWork',()=>u?api.startReview(u.id):side.mission(i));bind('backList',gallery)
      }
    }
    function pilot(){
      const n=experience(),done=completed(),r=reviewList();
      root.innerHTML=top('我的航行')+'<div class="pane statsPane"><div class="profile"><div class="portrait"></div><div><small>Lv.'+level()+' · '+(level()>20?'星际工程师':level()>5?'领航员':'见习船长')+'</small><h2>'+done+' / 500 关</h2></div></div>'+
        '<div class="xp"><i style="width:'+n%120/1.2+'%"></i></div><div class="xpText">'+n+' XP · 距升级还差 '+(120-n%120)+' XP</div>'+
        row('daily','fire','连续学习 '+Sprint.streak(state.days)+' 天','今日任务 '+['pass','game','guess'].filter(k=>today()[k]).length+' / 3')+row('pilotFlash','bolt','5 题闪练',sprint.remaining()?'剩 '+sprint.remaining()+' 题':today().flash?sprint.completed()+' / 200 组':'首轮 +25 XP')+row('tree','galaxy','技能树',units.filter(u=>mastered(db.book[u.id])).length+' 关已掌握')+
        row('weak','retry','复习本',r.length?'待复习 '+r.length+' 关':'暂无待复习')+
        row('awards','star','学习进度',done+' 颗星')+row('myGems','crystal','星晶挑战',crystals()+' / 200')+
        row('gallery','book','作品陈列室')+row('handbook','trace','Python 手册')+'</div>';
      bind('pilotFlash',sprint.start);bind('daily',daily);bind('tree',tree);bind('weak',review);bind('awards',summary);bind('myGems',()=>gems.hub(current()));bind('gallery',gallery);bind('handbook',guide)
    }
    function tree(){
      const stats=route.map((c,i)=>({c,i,d:count(c.units),miss:c.units.filter(u=>db.book[u.id]?.review).length,m:c.units.filter(u=>mastered(db.book[u.id])).length}));
      const weak=stats.filter(s=>s.miss).sort((a,b)=>b.miss-a.miss)[0];
      dialog('技能树','<p>'+(weak?'建议先练「'+escape(weak.c.topic)+'」，还有 '+weak.miss+' 关待重做。':'点选分支，查看每章关卡。按间隔复测三次通过，即记为已掌握。')+'</p>'+
        (weak?row('train','retry','专项复习'):'')+sections.map(([name,a,b],j)=>'<details '+(area(current().c)===j?'open':'')+'><summary>'+zones[j]+'星系 · '+name+'</summary>'+stats.slice(a,b).map(s=>row('learn'+s.i,s.d===s.c.units.length?'check':'book',s.c.topic,s.d+'/'+s.c.units.length+' · 掌握 '+s.m)).join('')+'</details>').join(''),true);
      bind('train',()=>api.startReview(weak.c.units.find(u=>db.book[u.id]?.review).id));
      stats.forEach(s=>bind('learn'+s.i,()=>chapter(s.i)))
    }
    document.addEventListener('prediction',e=>{if(e.detail)mark('guess');if($('gemTotal'))$('gemTotal').querySelector('b').textContent=crystals()});
    $('modal').addEventListener('close',()=>{if(!$('modal').open){side.stop();baseRefresh()}});
    function award(u,clean){
      if(clean)state.clean[u.id]=true;
      mark('pass')
    }
    function settle(u,s,trip){
      if(trip)return;
      const end=u.n===route[u.c].units.length-1;
      const list=$('work').querySelector('.terminal');
      if(u.c){const detail=document.createElement('details');detail.innerHTML='<summary>查看我的代码</summary>';list.replaceWith(detail);detail.append(list)}
      const earned=1+Number(!!state.clean[u.id])+Number(!!state.puzzles[Cinema.id(u)]);
      $('goal').insertAdjacentHTML('beforeend','<div class="prize">'+(end?Array.from({length:3},(_,i)=>'<i class="'+(i<earned?'lit':'')+'">'+ico('star')+'</i>').join(''):'')+
        (s.previous?'已完成练习':'+30 XP　+1 材料')+'</div>');
      if(end){$('work').insertAdjacentHTML('beforeend',row('endGate','crown','章节首领',earned+' / 3 星'));bind('endGate',()=>boss(u.c))}
    }
    let shownDate=Sprint.dateKey();
    document.addEventListener('visibilitychange',()=>{
      if(!document.hidden&&shownDate!==Sprint.dateKey()){
        shownDate=Sprint.dateKey();
        if($('claim')&&$('modal').open)daily();
        baseRefresh()
      }
    });
    const transfer=()=>{page('home');settings('transfer')};
    return {page,award,settle,boss,side,openNote,trail,openList,transfer,playFlash:sprint.start,playGates:()=>{page('base');gates.hub()}}
  }
  return {create}
})();
