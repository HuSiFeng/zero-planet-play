(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const ico=k=>'<svg aria-hidden="true" class="icon"><use href="#i-'+k+'"/></svg>';
  const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const fmt=s=>escape(s).replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');

  const direct=/^#chapter-/.test(location.hash);
  const units=[];
  route.forEach((part,c)=>{part.first=units.length;
    part.units.forEach((u,n)=>{
      Object.assign(u,{c,n,id:units.length});
      if(!c){const old=lessons[n];Object.assign(u,{...old,topic:u.topic,kind:'入门',answerCode:old.template.replace('▢',old.choices[old.answer])})}
      units.push(u)
    })
  });
  const key='orbit.academy.2',legacy='orbit.m7.chapter1.v1';
  let db={at:0,mode:0,book:{},sound:true,lab:'print("星火号")',stdin:''};
  let durable=true,ctx,timer,talk=0,busy=false,serial=0,beforeRun='';
  const get=i=>db.book[i]??={choice:-1,step:0,edit:!!units[i].write};
  try{
    const stored=JSON.parse(localStorage.getItem(key));
    const old=JSON.parse(localStorage.getItem(legacy));
    if(stored?.book&&units[stored.at]&&Number.isInteger(stored.mode)&&stored.mode>=0&&stored.mode<=3)db=stored;
    else if(old&&Number.isInteger(old.n)&&old.n>=0&&old.n<=8){
      db.sound=old.sound!==false;db.at=old.n===8?8:Math.max(0,Math.min(old.n,old.i||0));
      for(let i=0;i<old.n;i++){get(i).done=true;get(i).solution=units[i].answerCode}
      if(old.n<8&&old.i===db.at&&typeof old.src==='string')Object.assign(get(db.at),{choice:old.choice,edit:old.edit,src:old.src});
    }
    const chapterLink=/^#chapter-([1-9]\d?)$/.exec(location.hash);
    const jump=chapterLink&&route[Number(chapterLink[1])-1];
    if(jump){
      if(!jump.units.some(u=>u.id===db.at)){
        db.at=jump.units.find(u=>!db.book[u.id]?.done)?.id??jump.first;db.mode=0;delete db.trip
      }
      history.replaceState(null,'',location.pathname+location.search)
    }
  }catch{durable=false}
  let L=units[db.at],C=route[L.c],S=get(db.at);
  const count=arr=>arr.filter(l=>db.book[l.id]?.done).length;
  const due=z=>z?.due&&z.due<=Date.now();
  const reviewList=()=>units.filter(l=>db.book[l.id]?.review||due(db.book[l.id]));
  const mastered=z=>!!z?.done&&!z.review&&z.level>=3;
  const stages=['填空','独立编程','修错','变式'];
  const lessonName=l=>l.kind==='综合项目'?'实战':stages[l.stage];
  const enterLevel=i=>navigate(i,units[i].stage?2:0);
  const indexLabel=u=>u.stage==null?(u.c+1)+'-'+(u.n+1):String(u.id+1);
  const isEnd=()=>L.n===C.units.length-1;
  const win=()=>db.mode===3;
  
  const fun=(id,fn)=>{if($(id))$(id).onclick=fn};
  const bind=(selector,fn)=>document.querySelectorAll(selector).forEach((b,i)=>b.onclick=()=>fn(b,i));
  const answer=u=>u.quiz?u.target:u.c?u.answer:u.answerCode;
  
  const getInput=t=>t.setup||t.after||t.stdin.join('\n');
  const sampleTitle=t=>t.sql?'本组数据表':t.setup?'已给变量，直接使用':t.after?'系统调用，无需抄写':'输入，逐行用 input() 读取';
  function save(){
    if(db.trip){
      // A review has its own draft. Only learning results belong in the main book.
      const record=get(db.at);
      for(const k of ['review','lastError','done','solution','level','due'])record[k]=S[k]
    }
    try{
      const prior=JSON.parse(localStorage.getItem(key));
      if(prior?.book){
        for(const [id,z] of Object.entries(prior.book)){
          if(!units[id]||!z)continue;
          if(+id!==db.at)db.book[id]=z;
          else if(z.done&&!S.done){S.done=true;S.solution=z.solution}
        }
      }
      localStorage.setItem(key,JSON.stringify(db));durable=true
    }catch{durable=false}
    if($('save').dataset.saved!==String(durable)){
      $('save').dataset.saved=durable;$('save').innerHTML=durable?ico('check')+'已存到本机':'本次未保存'
    }
    const n=reviewList().length,label='复习本'+(n?' · '+n:'');
    if($('review').textContent!==label)$('review').textContent=label
  }
  function soundUI(){
    $('sound').innerHTML=ico(db.sound?'sound':'mute');
    $('sound').setAttribute('aria-label',db.sound?'关闭音效':'开启音效');
    $('sound').setAttribute('aria-pressed',db.sound)
  }
  function music(name='tap'){
    if(!db.sound)return;
    try{
      ctx??=new (window.AudioContext||window.webkitAudioContext)();
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
      const seq=({tap:[560],select:[440,660],yes:[523,659,784,1046],no:[329,247],sleep:[294,220,165],launch:[392,523,659,784,988,1047,1318,1568]})[name];
      seq.forEach((freq,i)=>{
        const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*(name==='select'?.045:.105),d=name==='tap'?.08:.19;
        osc.type='triangle';osc.frequency.value=freq;g.gain.setValueAtTime(.001,t);
        g.gain.exponentialRampToValueAtTime(.115,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
        osc.connect(g).connect(ctx.destination);osc.start(t);osc.stop(t+d+.02)
      })
    }catch{}
  }

  function syntax(s){
    const fragments=s.match(/#[^\n]*|f?"(?:\\.|[^"])*"?|f?'(?:\\.|[^'])*'?|[\p{L}_][\p{L}\d_]*|\d+\.?\d*|./gu)||[];
    return fragments.map(t=>{
      const c=/^(print|input|int|return|while|break|if|elif|else|class|for|from|import|def|yield|with|in|and|or|not|continue|assert|try|except|finally|lambda|range|str|len|list|sorted|set|sum|zip|enumerate|True|False|None|pass|is|nonlocal)$/.test(t)?'fn':/^f?["']/.test(t)?'str':/^\d/.test(t)?'num':/^[a-zA-Z_]/.test(t)?'var':t.startsWith('#')?'comment':'sym';
      return '<span class="'+c+'">'+escape(t)+'</span>'
    }).join('')
  }
  const pre=s=>'<pre>'+escape(s)+'</pre>';
  const listing=(s,highlight=-1)=>'<div class="listing">'+s.split('\n').map((line,n)=>'<div class="srcLine '+(n===highlight?'marked':'')+'"><small aria-hidden="true">'+(n+1)+'</small><code>'+syntax(line)+'</code></div>').join('')+'</div>';
  const outLine=(text,label='输出')=>'<div class="output"><span>'+label+'</span><code>'+escape(text||'（没有输出）')+'</code></div>';
  function phrase(){
    if(win())return L.yay||(isEnd()?'这一站，完成！':['漂亮，全部通过！','搞定！下一站见。','任务完成，船长！'][L.n%3]);
    if(db.mode===1)return '试着改一处！';
    if(db.mode===0)return !L.c&&!L.n?'呼…再睡五分钟…':L.n===0?C.voice:['我来拆开讲。','一起看个例子。','先看这一步。'][L.n%3];
    return L.scene||(L.kind==='修错'?'有个小问题…':isEnd()?'靠你了，船长！':'这次交给你啦！')
  }
  function face(mood=win()?'win':'idle',msg=phrase()){
    clearTimeout(timer);World.show(L.id,mood,msg,L.c,isEnd()&&win())
  }
  function halt(){
    ++serial;Lab.cancel();if(busy)$('run').innerHTML=beforeRun;busy=false;$('run').disabled=false
  }
  function leaveEditor(){
    window.OrbitFocus?.leave();
    if(document.activeElement===$('entry'))$('entry')?.blur()
  }
  function dialog(name,html,wide=false){
    leaveEditor();endLab();Playback.stop();Crystals.stop();movie?.pause();
    music();$('modalTitle').textContent=name;$('content').innerHTML=html;
    $('modal').classList.toggle('wide',wide);
    if(!$('modal').open)$('modal').showModal();
    $('modal').scrollTop=0
  }
  function close(){if($('modal').open)$('modal').close()}
  let movie;
  function practiceNow(){S.studied=true;navigate(db.at,1,false)}
  const gems=Crystals.create({
    stats:()=>units.map(u=>db.book[u.id]?.firstPass).filter(Boolean),
    dialog,listing,ico,escape,music,close,practice:practiceNow,units
  });
  fun('crystalHub',()=>gems.hub(L));
  function navigate(index=db.at,mode=0,scroll=true){
    if(!units[index])return;
    document.body.dataset.page='study';
    movie?.pause();movie=null;halt();close();db.at=index;db.mode=mode;
    if(db.trip?.id!==index)delete db.trip;
    L=units[index];C=route[L.c];S=db.trip?.work||get(index);
    if(win()&&!S.done)db.mode=0;
    display();
    if(scroll)window.scrollTo({top:0,behavior:'instant'});
    else if($('path').getBoundingClientRect().top<0)$('path').scrollIntoView({block:'start',behavior:'instant'});
  }
  function actions(a,af,b,bf){
    $('hint').innerHTML=a;fun('hint',()=>{leaveEditor();af()});$('run').innerHTML=b;fun('run',()=>{leaveEditor();bf()});
    $('hint').classList.toggle('review',db.mode!==2)
  }
  function display(){
    leaveEditor();
    const m=db.mode,part=C.units,progress=count(part);
    document.body.classList.toggle('advanced',L.stage!=null);
    $('training').hidden=L.stage==null;
    if(L.stage!=null){
      const start=L.id-L.stage;
      $('training').innerHTML=units.slice(start,start+4).map(u=>'<button data-activity="'+u.id+'" aria-pressed="'+(L.id===u.id)+'">'+(db.book[u.id]?.done?ico('check'):'')+lessonName(u)+'</button>').join('');
      bind('[data-activity]',b=>{const i=+b.dataset.activity;if(i!==L.id||m!==2)navigate(i,2,false)})
    }
    $('stars').textContent=count(units);
    $('goHome').title='返回星球主页';
    document.body.classList.toggle('bossRound',isEnd());
    $('progress').setAttribute('aria-label','学习进度，已获得 '+count(units)+' 颗星');
    $('reviewBar').hidden=!db.trip;
    if(db.trip){
      const origin=units[db.trip.at];
      $('reviewBar').innerHTML='<span>复习中 · '+(L.c+1)+'-'+(L.n+1)+'</span><button id="returnTrip">返回第 '+(origin.c+1)+' 章第 '+(origin.n+1)+' 关</button>';
      fun('returnTrip',returnTrip)
    }
    document.body.dataset.step=m;
    document.querySelector('.panel').classList.toggle('success',win());
    $('courseTrail').innerHTML=ico('map')+'第 '+(L.c+1)+' 章 · '+(L.n+1)+' / '+part.length;
    $('badge').innerHTML=ico('cards')+'知识卡';
    $('steps').innerHTML=part.map((u,n)=>'<i class="'+(n===L.n&&!win()?'current':db.book[u.id]?.done?'done':'')+'"></i>').join('');
    $('steps').setAttribute('aria-valuemax',part.length);$('steps').setAttribute('aria-valuenow',progress);
    $('steps').setAttribute('title','本章第 '+(L.n+1)+' 关，共 '+part.length+' 关');
    $('path').innerHTML=['看讲解','改代码',win()?'已过关':'独立做'].map((label,i)=>'<button data-tab="'+i+'" aria-pressed="'+(i===Math.min(m,2))+'">'+'<span class="stepNum">'+(i<m?ico('check'):i+1)+'</span>'+label+'</button>').join('');
    bind('[data-tab]',(b,i)=>{if(i===db.mode)return;music();navigate(db.at,i,false)});
    $('mission').textContent=m<2?L.topic:L.title;
    $('goal').innerHTML='';$('work').className='';$('feedback').innerHTML='';
    $('feedback').className='';$('work').onkeydown=null;$('work').innerHTML='';face();
    if(m===0)teach();else if(m===1)practice();else if(m===2)challenge();else victory();
    save()
  }
  function teach(){
    const seq=Cinema.frames(L);
    const start=Math.min(S.frame??(S.step?Math.max(0,seq.findIndex(([line])=>line===L.steps[S.step]?.[0]+1)):0),seq.length-1);
    $('goal').textContent=Knowledge.get(L).rule;
    if(L.c>=20&&L.c<=28){
      $('goal').insertAdjacentHTML('beforeend',' <button id="labPack">电脑实操</button>');
      fun('labPack',labPack)
    }
    const more='<button id="playDemo">'+ico('trace')+(L.sql?'数据表':'逐行回放')+'</button>';
    movie=Cinema.mount($('work'),L,0,{listing,ico,escape,more,onPlay:()=>{S.played=true;save()},onEnd:(at,last)=>{
      S.frame=at;
      actions(at?'上一步':ico('book')+'查词',at?()=>{movie.back();save()}:dictionary,
        last?(gems.has(L)?'动手试试':ico('crystal')+'预测输出'):'下一步',()=>{
          if(last)return gems.has(L)?practiceNow():gems.ask(L);
          music('select');movie.next();save();reveal($('run'))
        });
      if(last)save()
    }},start);
    const visual=Concepts.has(L.c);
    fun('playDemo',()=>L.sql?tables():Playback.open(L,{dialog,listing,ico,escape}));
    $('work').insertAdjacentHTML('beforeend','<details class="scriptNotes"><summary>讲解笔记</summary>'+L.steps.map(([line,note])=>'<p><b>第 '+(line+1)+' 行</b> '+escape(note)+'</p>').join('')+'</details>');
    $('work').querySelector('.scriptNotes').insertAdjacentHTML('beforebegin','<button id="learnPlay">'+ico(visual?'trace':'puzzle')+(visual?L.c?'互动演示':'动手实验':'代码拼图')+'</button>');
    fun('learnPlay',()=>visual?Concepts.open(L.c,{dialog,listing,escape,u:L}):port.side.puzzle(L))
  }
  function reveal(el){
    requestAnimationFrame(()=>{
      if(!el?.isConnected||$('modal').open||document.documentElement.classList.contains('orbit-focus'))return;
      const feedback=$('feedback'),showFeedback=el===$('run')&&!!feedback.textContent;
      const target=showFeedback?feedback:el;
      const rect=target.getBoundingClientRect(),move=matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
      let bottom=el===$('run')?Math.max(rect.bottom+16,$('run').getBoundingClientRect().bottom+16):rect.bottom+14;
      if(el.id==='quickPad'){
        // Include the actions if they fit without pushing the task offscreen.
        const end=$('run').getBoundingClientRect().bottom+14;
        if(end-$('goal').getBoundingClientRect().top<innerHeight-12)bottom=end
      }
      if(showFeedback&&(rect.top<8||rect.height+90>innerHeight))feedback.scrollIntoView({block:'start',behavior:move});
      else if(bottom>innerHeight)window.scrollBy({top:bottom-innerHeight,behavior:move})
    })
  }
  function clear(){
    if(busy)halt();
    if($('feedback').textContent){$('feedback').innerHTML='';$('feedback').className='';face()}
  }
  function tables(){dialog('示例数据表','<p>readings 记录编号、站点和读数。crew 保存站点和负责人。</p>'+pre(L.fixture.setup))}
  function shortcutSets(independent){
    if(L.sql)return [L.keys.concat(['*',',','()','=',"''"]),L.keys];
    const task=L.tests?.[0];
    const src=independent?L.start||'':L.demo;
    const labels=(task?.setup?.match(/^[a-zA-Z_]\w*(?=\s*=)/gm)||[]);
    const args=src.match(/def \w+\(([^)]*)\)/)?.[1].split(',').map(x=>x.trim().split(/[=:]/)[0].trim()).filter(Boolean)||[];
    const names=independent&&L.c?[...labels,...args]:[...src.matchAll(/^ *([a-zA-Z_]\w*) *=/gm)].map(m=>m[1]);
    const common=['()','""',':','=',',','+','-','*','/','%','//','==','[]','_','<','>','>=','<=','!=','.','{}',"''",')',']'];
    const primary=independent&&L.keys?.length?L.keys:
      !L.c?['print(','""','+','*',...names]:
      L.c===1?['print(','int(','input(',...names,'()','/','*']:
      L.c===2?['if ','else:',':','==','print(',...names]:
      L.c===3?['for ',' in ','range(','while ',':','print(',...names]:
      L.c<=6?['print(','[]','""','.',...names,'for ',' in ',':']:
      ['return ','if ',':','for ',' in ',...names,'def ','()','[]'];
    const unique=arr=>[...new Set(arr)];
    const extras=!L.c?['print(','""','()','+','*','=']:
      L.c===1?['print(','input(','int(','round(','()','*','/','//','%','+','-','=',',']:
      ['print(','int(','len(','str(','range(','input(','return ','if ','else:','for ',' in ','and ','or '];
    const label=k=>k.endsWith('(')?k+')':k;
    return [unique([...primary,...common].map(label)),unique([...names,...primary,...extras].map(label))];
  }
  function editor(src,change,tools=true){
    const el=$('work'),[keys,words]=shortcutSets(tools);
    el.insertAdjacentHTML('beforeend',
      '<div class="editor"><div class="eTop"><span>Python</span><button id="undoEdit" aria-label="撤销一步" title="撤销一步">'+ico('undo')+'</button><button id="indent">缩进</button><button id="outdent">减缩进</button><button id="undo" aria-label="还原初始代码">还原</button></div>'+
      '<div class="eCode"><pre id="gutter" aria-hidden="true"></pre><textarea id="entry" rows="3" wrap="off" autocorrect="off" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="8000" placeholder="在这里写代码" aria-label="输入 Python 代码"></textarea><span id="entryCue" aria-hidden="true" hidden></span><span id="measure" aria-hidden="true"></span></div></div>'+
      '<div class="keybar" role="group" aria-label="代码快捷键"><button id="padToggle" aria-label="展开点按键盘" aria-expanded="false" aria-controls="quickPad">'+ico('keyboard')+'<span>点按</span></button><div id="shortcuts"></div><div id="padTabs" hidden><button>常用</button><button>符号</button><button>数字</button></div></div>'+
      '<section id="quickPad" aria-label="点按键盘" hidden><div id="padGrid"></div><div id="padMoves"></div></section>');
    const a=$('entry'),gutter=$('gutter'),pad=$('quickPad'),toggle=$('padToggle'),cue=$('entryCue'),measure=$('measure');
    a.value=src;
    if(L.sql){
      a.setAttribute('aria-label','输入 SQL 查询');
      el.querySelector('.eTop>span').textContent='SQL'
    }
    const original=db.mode===1?L.demo:L.start??L.template?.replace('▢','')??'';
    let restoreSelection=OrbitInput.initialFor(original);
    if(!L.c&&tools&&original.endsWith(')'))restoreSelection=[original.length-1];
    if(!tools){
      const p=original.indexOf(L.change[0]);if(p>=0)restoreSelection=[p,p+L.change[0].length]
    }
    const initial=src===original?restoreSelection:OrbitInput.initialFor(src);
    let cursorVisible=false,prevRows=0;
    // With the system keyboard closed, show the insertion point for the tap keys.
    function showCursor(ensure=false){
      cue.hidden=!cursorVisible||document.activeElement===a;
      if(cue.hidden)return;
      const before=a.value.slice(0,a.selectionStart),current=before.slice(before.lastIndexOf('\n')+1);
      measure.textContent=current;
      const x=measure.getBoundingClientRect().width;
      const y=(before.split('\n').length-1)*parseFloat(getComputedStyle(a).lineHeight);
      const segment=a.value.slice(a.selectionStart,a.selectionEnd).split('\n')[0];
      measure.textContent=current+segment;
      const width=Math.max(2,measure.getBoundingClientRect().width-x);
      cue.classList.toggle('selection',!!segment);
      cue.style.width=width+'px';
      if(ensure){
        const h=parseFloat(getComputedStyle(a).lineHeight);
        if(y<a.scrollTop)a.scrollTop=y;
        if(y+h>a.scrollTop+a.clientHeight)a.scrollTop=y+h-a.clientHeight;
        if(x<a.scrollLeft)a.scrollLeft=Math.max(0,x-14);
        if(x+14>a.scrollLeft+a.clientWidth)a.scrollLeft=x+22-a.clientWidth
      }
      cue.style.left=a.offsetLeft+x-a.scrollLeft+'px';
      cue.style.top=a.offsetTop+y-a.scrollTop+'px';
      cue.style.visibility=x<a.scrollLeft||x-a.scrollLeft>a.clientWidth?'hidden':'visible'
    }
    function paint(ensure){
      const n=a.value.split('\n').length;
      if(n!==prevRows){
        a.rows=Math.min(13,Math.max(tools?3:2,n+(tools?1:0)));
        gutter.textContent=Array.from({length:n},(_,i)=>i+1).join('\n');
        prevRows=n
      }
      gutter.style.transform='translateY(-'+a.scrollTop+'px)';
      showCursor(ensure)
    }
    const api=a.orbitEditor=OrbitInput.attach(a,{initial,original,restoreSelection,undoButton:$('undoEdit'),restoreButton:$('undo'),
      run:()=>$('run').click(),paint,change:value=>{clear();change(value);save()}});
    a.onscroll=()=>paint(false);
    fun('indent',()=>api.indent(false));fun('outdent',()=>api.indent(true));
    function press(k){music();cursorVisible=true;api.key(k);showCursor(true)}
    OrbitInput.keys($('shortcuts'),keys,press);
    OrbitInput.keys($('padMoves'),['前移','后移','空格','换行','退格'],press);
    const groups=[words.slice(0,12),['()','""',"''",'[]','{}',',','.',':','_','=', '==','!=','<','>','<=','>=','+','-','*','/','//','%','**','#'],['1','2','3','+','4','5','6','-','7','8','9','*','.','0','%','/']];
    function showGroup(i){
      [...$('padTabs').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
      $('padGrid').dataset.group=i;
      OrbitInput.keys($('padGrid'),groups[i],press);
      if(!pad.hidden)reveal(pad)
    }
    bind('#padTabs button',(b,i)=>showGroup(i));showGroup(0);
    function setPad(open){
      pad.hidden=!open;
      $('shortcuts').hidden=open;$('padTabs').hidden=!open;
      toggle.closest('.keybar').scrollLeft=0;
      toggle.setAttribute('aria-expanded',String(open));
      a.readOnly=open;
      if(open)a.setAttribute('inputmode','none');
      else a.removeAttribute('inputmode');
      el.querySelector('.eTop>span').textContent=open?'双点选词':L.sql?'SQL':'Python';
      toggle.setAttribute('aria-label',open?'收起点按键盘':'展开点按键盘');
      toggle.querySelector('span').textContent=open?'收起':'点按';
      cursorVisible=open;showCursor(open)
    }
    fun('padToggle',()=>{setPad(pad.hidden);if(!pad.hidden)reveal(pad)});
    pad.parentNode.onkeydown=e=>{
      if(e.key==='Escape'&&!pad.hidden){e.preventDefault();setPad(false);toggle.focus({preventScroll:true})}
    };
    // A read-only textarea still supports native scrolling without opening an IME.
    // Convert a tap to a text offset using the editor's own font and tab stops.
    let lastWord=-1,lastTap=0;
    a.addEventListener('mousedown',e=>{if(!pad.hidden)e.preventDefault()});
    a.addEventListener('click',e=>{
      if(pad.hidden)return;
      const rect=a.getBoundingClientRect(),lines=a.value.split('\n');
      const y=Math.max(0,e.clientY-rect.top+a.scrollTop);
      const row=Math.min(lines.length-1,Math.floor(y/parseFloat(getComputedStyle(a).lineHeight)));
      const x=e.clientX-rect.left+a.scrollLeft;
      const start=lines.slice(0,row).reduce((n,line)=>n+line.length+1,0);
      const letters=Array.from(lines[row]);
      const width=n=>{measure.textContent=letters.slice(0,n).join('');return measure.getBoundingClientRect().width};
      let low=0,high=letters.length;
      while(low<high){
        const mid=(low+high)>>1;
        if(width(mid)<x)low=mid+1;else high=mid
      }
      if(low&&x<(width(low)+width(low-1))/2)low--;
      const col=letters.slice(0,low).join('').length;
      let left=start+col,right=left;
      const word=[...lines[row].matchAll(/[\p{L}\p{N}_]+/gu)].find(m=>m.index<=col&&m.index+m[0].length>=col);
      const now=performance.now(),id=word?start+word.index:-1;
      if(word&&(word[0]==='pass'||(id===lastWord&&now-lastTap<480))){
        left=id;right=id+word[0].length
      }
      lastTap=now;lastWord=id;
      a.blur();a.setSelectionRange(left,right);showCursor(true)
    });
    a.addEventListener('focus',()=>{if(pad.hidden){cursorVisible=false;cue.hidden=true}});
    el.querySelector('.eTop').addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault()});
    return api
  }
  function practice(){
    if(!L.sql&&document.body.dataset.page==='study')Lab.warm();
    const [from,to]=L.change;
    const modified=L.demo.replace(from,to);
    $('goal').innerHTML=Crystals.prompt(L,escape)+'，运行后对比两次输出。';
    if(L.sql){$('goal').insertAdjacentHTML('beforeend',' <button id="exampleTables">查看数据表</button>');fun('exampleTables',tables)}
    const editing=editor(S.lab??L.demo,v=>{S.lab=v;S.tested=false;buttons()},false);
    $('work').insertAdjacentHTML('beforeend','<div class="compare">'+outLine(L.base,'原来输出')+'<button id="swap">一键修改</button></div>');
    function buttons(){
      const original=($('entry').value.trim()===L.demo.trim());
      const applied=$('entry').value===modified;
      $('swap').textContent=applied?'撤回修改':'一键修改';
      const next=S.tested&&!original;
      actions('回看讲解',()=>navigate(db.at,0,false),
        next?(L.stage===0?'开始填空':'独立闯关'):S.tested?'修改并运行':ico('play')+'运行看看',()=>{
          if(next)return navigate(db.at,2,false);
          if(S.tested)$('swap').click();
          tryIt()
        });
    }
    fun('swap',()=>{
      leaveEditor();const a=$('entry');
      const i=L.demo.indexOf(from);
      if(a.value===modified)editing.replace(from,i,i+to.length);
      else if(a.value.slice(i,i+from.length)===from&&a.value.slice(0,i)===L.demo.slice(0,i))editing.replace(to,i,i+from.length);
      else if(a.value!==L.demo&&a.value.trim()!==L.demo.trim()){
        message('保留了你的改动。可以直接运行，或先点「还原」再用一键修改。');return
      }else editing.replace(modified,0,a.value.length);
      music('select')
    });
    if(S.tested)showTry();
    buttons();
    function showTry(){
      $('feedback').className='good';
      const original=(S.lab??L.demo).trim()===L.demo.trim();
      const same=S.labResult===L.base;
      const before=L.base.split('\n');
      const output=(S.labResult||'（没有输出）').split('\n').map((line,i)=>
        line===before[i]?escape(line):'<mark>'+escape(line)+'</mark>').join('\n');
      const note=original?'原例运行成功。点「修改并运行」，观察输出哪里变了。':S.lab===modified?L.effect:same?'代码变了，输出没变。试着换一个值再运行。':'标亮的是有变化的输出。想一想，是哪一行代码改变了它？';
      $('feedback').innerHTML='<div class="output"><span>现在输出</span><code>'+output+'</code></div><p>'+escape(note)+'</p>'
    }
    async function tryIt(){
      const src=$('entry').value;
      if(!src.trim())return message('先写一段代码，或点还原找回例子。');
      const result=await execute(src,[{}]);if(!result)return;
      const [out,err,msg,where]=result[0];
      if(err){message(diagnose(err,msg,where));repair(err,where);return}
      S.lab=src;S.tested=true;S.labResult=out;showTry();buttons();save();face('idle','发现变化了吗？');music('yes');reveal($('run'))
    }
  }


  function diagnose(err,msg,where){
    const tips={
      SQLite:'检查表名、列名、关键字顺序和引号。',
      SyntaxError:'检查成对的英文引号、括号，以及 if、for、def 等语句末尾的英文冒号。',
      IndentationError:'代码块通常缩进四个空格。检查冒号后的第一行，以及对齐的 else。',
      TabError:'同一层的缩进请统一用空格。',
      ZeroDivisionError:'除数等于 0。先检查它，再做除法、整除或取余。',
      KeyError:'字典里没有这个键。检查拼写，或用 get 设置备用值。',
      ValueError:'值的格式不对。检查转换的文字、拆分的份数或参数范围。',
      EOFError:'输入已经读完。每次 input() 会消耗一行，检查调用次数。',
      NameError:'这个名字还没有定义。检查大小写、赋值顺序，或者给要显示的文字加英文引号。',
      TypeError:'数据类型或参数数量不匹配。检查文字和数字是否混用，以及有没有遗漏 return。',
      IndexError:'访问了不存在的位置。列表从 0 编号，最后一个位置是长度减 1。',
      RecursionError:'递归太深了。检查每次调用有没有靠近停止条件。',
      AttributeError:'这个对象没有对应的属性或方法，检查变量的类型和拼写。',
      AssertionError:'有一条断言没有通过。把两边的实际值分别显示出来看看。',
      ImportError:'网页练习环境不提供这个模块或名称，试试本章例子中的导入方式。',
      ModuleNotFoundError:'当前网页没有这个模块。请检查拼写或改用随课程提供的模块。',
      OverflowError:'计算或输出量太大。先缩小数据量，检查循环会不会停止。'
    };
    let reason=tips[err]||'看下方错误信息，检查这一行的输入和上一步结果。';
    if(err==='SyntaxError'&&msg.includes("expected ':'"))reason='这一行末尾少了英文冒号 :。下一行的代码还需要缩进。';
    if(err==='SyntaxError'&&/invalid character/.test(msg))reason='检查中文标点。代码中的冒号、引号和括号要切换成英文半角。';
    if(err==='TypeError'&&/str/.test(msg)&&/int/.test(msg))reason='文字和整数混在一起了。做算术先用 int 转成整数，拼接文字先用 str 转成字符串。';
    return (where?'第 '+where+' 行 · ':'')+err+'\n'+reason+(msg?'\n'+msg:'')
  }
  function repair(err,where){
    const a=$('entry');if(!a||!err)return;
    const fixed=OrbitInput.fixMarks(a.value),line=Number(where);
    const controls=document.createElement('div');controls.className='repair';
    function action(label,fn){
      const button=document.createElement('button');button.textContent=label;
      button.onclick=fn;controls.append(button)
    }
    if(fixed!==a.value&&err==='SyntaxError'){
      action('改用英文标点',()=>{
        const original=a.value;
        a.orbitEditor.replace(fixed,0,original.length);
        $('feedback').className='good';
        $('feedback').textContent='标点已改好，重新运行看看。也可以点编辑框上方的撤销键。';
        a.scrollIntoView({block:'center'})
      })
    }
    if(line>=1&&line<=a.value.split('\n').length){
      action('定位到第 '+line+' 行',()=>{
        const lines=a.value.split('\n');
        const start=lines.slice(0,line-1).reduce((v,s)=>v+s.length+1,0);
        if(a.readOnly)$('padToggle').click();
        a.focus({preventScroll:true});
        a.setSelectionRange(start+lines[line-1].length,start+lines[line-1].length);
        a.scrollTop=(line-1)*parseFloat(getComputedStyle(a).lineHeight)-a.clientHeight*.4;
        if(!document.documentElement.classList.contains('orbit-focus'))a.scrollIntoView({block:'center'})
      })
    }
    if(controls.childElementCount)$('feedback').append(controls)
  }
  function message(s){
    $('feedback').className='';$('feedback').textContent=s;music('no');reveal($('run'))
  }
  function red(src,why,actual,expected){
    if(L.kind==='修错'&&src.trim()===L.start.trim()){
      $('feedback').insertAdjacentHTML('beforeend','<span class="observed">这是题目自带的错误，本次不计入错题。</span>');
      face('idle','找到问题了吗？');reveal($('run'));return
    }
    recordFirst(false);
    S.lastError={src:src.slice(0,3000),why:why.slice(0,800),actual:actual?.slice(0,500),expected:expected?.slice(0,500)};
    S.review=true;S.level=0;S.due=null;S.misses=(S.misses||0)+1;save();
    music('no');face('miss','找到线索啦！');reveal($('run'))
  }
  async function execute(source,tests){
    if(busy){halt();return null}
    $('entry')?.blur();
    const epoch=++serial,original=$('run').innerHTML;
    beforeRun=original;busy=true;
    $('run').textContent='运行中 · 点此停止';
    const result=await (L.sql?Lab.sql(source,tests.map(t=>t.sql?t:L.fixture)):Lab.run(source,tests));
    if(epoch!==serial)return null;
    busy=false;$('run').innerHTML=original;
    if(!result)return null;
    if(result.error){message(result.error);return null}
    return result.results
  }
  function challenge(){
    $('goal').innerHTML=(isEnd()?'<b class="bossMark">'+ico('crown')+' 首领挑战</b> ':'')+fmt(L.task);
    if(!L.c){classic();return}
    if(L.slot){fillBlank();return}
    const t=L.tests[0];
    if(getInput(t).length>29||t.want.length>14)$('work').classList.add('wideCase');
    $('work').innerHTML='<div class="example"><div><span>'+sampleTitle(t)+'</span>'+pre(getInput(t))+'</div><div><span>预期输出</span>'+pre(t.want)+'</div></div>';
    editor(S.src??L.start,v=>S.src=v);
    $('work').insertAdjacentHTML('beforeend','<div class="micro"><span>'+L.kind+' · '+L.tests.length+' 组测试</span><button id="seeTests">查看测试</button></div>');
    fun('seeTests',()=>testsDialog());
    actions(ico('bulb')+'提示',hint,ico('play')+'运行代码',grade)
  }
  function testsDialog(rows){
    dialog('本关测试','<p>每一组都单独运行你的代码。换了输入也要符合规则。</p>'+L.tests.map((t,i)=>{
      const row=rows?.[i],ok=row&&!row[1]&&row[0]===t.want;
      return '<details '+(i===0||row&&!ok?'open':'')+'><summary>测试 '+(i+1)+(row?(ok?' · 通过':' · 再看看'):'')+'</summary>'+sampleTitle(t)+pre(getInput(t))+'预期输出'+pre(t.want)+(row?'运行结果'+pre(row[1]?diagnose(row[1],row[2],row[3]):row[0]||'（无输出）'):'')+'</details>'
    }).join(''))
  }
  async function grade(){
    if(busy){halt();return}
    const code=$('entry').value;
    if(!code.trim()){message('先写一点代码。需要思路时，可以点提示或回看动画讲解。');return}
    const rows=await execute(code,L.tests);if(!rows)return;
    const passed=rows.map(([out,err],j)=>!err&&out===L.tests[j].want);
    const first=passed.indexOf(false);
    if(first===-1){award(code);return}
    const [out,err,msg,where]=rows[first],t=L.tests[first],n=passed.filter(Boolean).length;
    const reason=err?diagnose(err,msg,where):L.sql?'查询结果与预期不同，请核对筛选条件、列顺序和排序规则。':out==='None'?'函数返回了 None。检查 return 有没有执行，pass 只是一个占位词。':out.endsWith('\nNone')?'你在函数里打印了值，调用者还需要函数返回值。把相应的 print 改成 return 试试。':!out?'没有收到输出。需要显示结果时，记得用 print。':L.hint;
    $('feedback').className='diagnosis';
    $('feedback').innerHTML='<div class="micro"><b>通过 '+n+' / '+rows.length+' 组</b><button id="allTests">查看详情</button></div><p>'+escape(reason)+'</p>'+
      '<details '+(!err?'open':'')+'><summary>测试 '+(first+1)+' · '+sampleTitle(t)+'</summary>'+pre(getInput(t))+'<div class="example"><div>预期'+pre(t.want)+'</div><div>实际'+pre(out||'（无输出）')+'</div></div></details>';
    fun('allTests',()=>testsDialog(rows));repair(err,where);red(code,reason,err?undefined:out,t.want)
  }
  function fillBlank(){
    const [a,b]=L.slot.split('▢');
    $('work').innerHTML='<div class="terminal">'+listing(L.slot).replace('▢','<button class="slot" id="choiceSlot"></button>')+outLine(L.base,'预期输出')+'</div>'+
      '<div class="options">'+L.options.map(v=>'<button class="chip">'+escape(v)+'</button>').join('')+'</div>';
    function paint(){
      $('choiceSlot').textContent=L.options[S.choice]||'点选填空';
      document.querySelectorAll('.chip').forEach((el,i)=>{el.setAttribute('aria-pressed',i===S.choice);el.classList.toggle('selected',i===S.choice)})
    }
    const select=i=>{clear();S.choice=i;paint();music('select');save()};
    bind('.chip',(b,i)=>select(i===S.choice?-1:i));
    fun('choiceSlot',()=>S.choice<0?message('点下方选项填空。'):select(-1));paint();
    actions(ico('bulb')+'提示',hint,'提交答案',()=>{
      const v=L.options[S.choice];
      if(!v)return message('先选择一个答案。');
      if(v===L.correct)return award(L.demo);
      const why='这个选项会改变示例的含义。'+L.steps.at(-1)[1];
      $('feedback').textContent=why;red(a+v+b,why)
    })
  }
  function classic(){
    const current=()=>L.choices[S.choice];
    const code=()=>L.template.replace('▢',current()??'');
    const action=L.quiz?'提交答案':ico('play')+'运行代码';
    actions(ico('bulb')+'提示',hint,action,runBasic);
    $('work').classList.toggle('long',[2,5,6,7].includes(L.n));
    if(S.edit&&!L.quiz){
      editor(S.src??L.start??code(),v=>S.src=v);
      $('work').insertAdjacentHTML('beforeend','<button id="mode" class="mode">'+ico('grid')+'切换到选项</button>');
    }else{
      const lines=L.template.split('\n').map((txt,i)=>{
        const [a,b]=txt.split('▢');
        return '<div class="line"><span class="n">'+(i+1)+'</span><span class="tokens">'+syntax(a)+(b!=null?'<button id="slot" class="slot"></button>'+syntax(b):'')+'</span></div>'
      }).join('');
      $('work').innerHTML='<div class="terminal">'+(!L.quiz?'<div class="terminalBar"><button id="mode" class="mode" aria-label="手写代码">'+ico('edit')+'<span>手写</span></button></div>':'')+'<div class="code">'+lines+'</div></div><div class="options">'+L.choices.map((s,i)=>'<button class="chip"><b aria-hidden="true">'+'ABC'[i]+'</b><span>'+(L.quiz?escape(s):syntax(s))+'</span></button>').join('')+'</div>';
      function paint(){
        document.querySelectorAll('.chip').forEach((b,i)=>{b.setAttribute('aria-pressed',S.choice===i);b.classList.toggle('selected',S.choice===i)});
        if($('slot')){
          $('slot').classList.toggle('empty',!current());$('slot').innerHTML=current()?syntax(current()):'点选填空';
          $('slot').setAttribute('aria-label',current()?'移除已选代码':'填入代码')
        }
      }
      bind('.chip',(b,i)=>{music('select');clear();S.choice=S.choice===i?-1:i;paint();save()});
      fun('slot',()=>{clear();if(current()){S.choice=-1;paint();save()}else message('点下方的选项就能填进来。')});
      paint();
    }
    fun('mode',()=>{
      if(!S.edit&&current()&&S.src==null)S.src=code();

      S.edit=!S.edit;navigate(db.at,2,false)
    });
    async function runBasic(){
      if(!S.edit&&!current())return message('先点一个选项，再试试看。');
      const src=S.edit?$('entry').value:code();
      if(!src.trim())return message('先输入代码。');
      const q=Py.run(src);
      function fail(why){
        $('feedback').textContent=why;repair(q.error?'SyntaxError':'',q.error?.match(/^第 (\d+) 行/)?.[1]);
        red(src,why,L.quiz?current():q.out?.join('\n'),L.target);
      }
      if(q.error)return fail(q.error);
      if(L.quiz&&current()!==q.out[0])return fail(L.miss);
      if(q.out[0]==='再睡五分钟'&&!L.n){fail('这句代码能运行，但豆包又睡着了！试试另一句带引号的唤醒口令。');face('miss','好嘞…呼噜噜…');return}
      if(q.out.length!==1||q.out[0]!==L.target)return fail((q.out.length?'你输出了「'+q.out.join(' ')+'」。':'没有输出。')+L.miss);
      if(L.check&&!L.check(q))return fail('结果对了！再练一下指定写法。'+L.miss);
      award(src)
    }
  }
  function award(src){
    port.award(L,!S.help&&!S.misses,!!db.trip);
    recordFirst(true);
    const previous=!!S.done;
    S.done=true;S.solution=src;S.previous=previous;
    if(!S.help&&!S.misses){
      if(S.retry){S.review=false;delete S.lastError}
      if(!S.review&&(!previous||!S.due||due(S))&&!mastered(S)){
        const days=[1,3,7];
        S.level=due(S)?Math.min(3,(S.level||0)+1):0;
        S.due=S.level===3?null:Date.now()+days[S.level]*86400000
      }
    }
    S.retry=false;music(isEnd()?'launch':'yes');navigate(db.at,3)
  }
  function recordFirst(ok){
    // Only new first submissions on the same tasks that introduce the concept.
    if(S.firstPass||S.done||S.misses||S.help||S.retry||db.trip||L.stage>0)return;
    S.firstPass={played:!!S.played,ok}
  }
  function victory(){
    const total=count(units),full=count(C.units)===C.units.length;
    $('goal').innerHTML='<span class="reward">'+ico('star')+(total===units.length?'500 关全部通过！':L.id===99&&count(units.slice(0,100))===100?'第一阶段 · 100 关通关':full?C.name+' · 全章通关':C.name+' · '+count(C.units)+' / '+C.units.length+' 关')+'</span>';
    const got=L.c?L.tests[0].want:L.target;
    $('work').innerHTML='<div class="terminal teach">'+listing(S.solution||answer(L))+outLine(got,L.c?'样例输出':'输出')+'</div><div class="note">'+(L.c&&!L.slot?'<b class="str">'+L.tests.length+' 组测试全部通过</b><br>':'')+escape(L.learn)+'</div>';
    port.settle(L,S,db.trip);
    if(db.trip){
      $('work').insertAdjacentHTML('beforeend','<div class="reviewResult">'+(S.review?'本关仍在复习本中，独立重做一次通过即可移出。':mastered(S)?'连续三次复测通过，已掌握。':'本次独立通过，下次复测在 '+new Date(S.due).toLocaleDateString('zh-CN')+'。')+'</div>');
      const next=reviewList().find(u=>u.id!==L.id);
      actions(next?'下一道复习':'再练一次',()=>startReview(next?.id??L.id),'返回原进度',returnTrip);
      return
    }
    const pending=reviewList().find(u=>u.id<db.at&&u.id!==L.id);
    if(pending&&L.n%3===2)$('work').insertAdjacentHTML('beforeend','<button class="reviewNow" id="revisit">'+ico('retry')+'回顾前面的难点 · '+escape(pending.topic)+'</button>');
    fun('revisit',()=>startReview(pending.id));
    const nextTitle=units[db.at+1]?.title;
    actions(ico('retry')+'再练一次',()=>retry(db.at),total===units.length?'查看毕业记录':db.at===units.length-1?'查看学习进度':isEnd()?'进入第 '+(L.c+2)+' 章':units[db.at+1]?.stage?'下一关 · '+lessonName(units[db.at+1]):nextTitle?.length<=5?'下一关 · '+escape(nextTitle):'下一关',()=>{
      if(total===units.length||db.at===units.length-1)return summary();
      music();enterLevel(db.at+1)
    })
  }
  function retry(i){
    if(db.trip)return startReview(i);
    const z=get(i);Object.assign(z,{choice:-1,edit:!!units[i].write,src:undefined,misses:0,help:false,retry:true});
    navigate(i,2)
  }
  function startReview(id,mode=2){
    const {at,mode:originMode}=db.trip||db;
    const {done,solution,review,lastError,level,due}=get(id);
    db.trip={at,mode:originMode,id,work:{done,solution,review,lastError,level,due,step:0,choice:-1,edit:!!units[id].write,retry:true}};
    navigate(id,mode)
  }
  function returnTrip(){
    const {at,mode}=db.trip;
    delete db.trip;navigate(at,mode)
  }


  const sections=[['基础',0,16],['进阶',16,21],['应用',21,29],['实战',29,40]];
  const area=c=>sections.findIndex(([name,from,to])=>c>=from&&c<to);
  function map(section=area(L.c)){
    if(typeof section!=='number')section=area(L.c);
    const [title,from,to]=sections[section];
    const tasks=route.slice(from,to).flatMap(c=>c.units);
    const target=tasks.find(l=>!db.book[l.id]?.done);
    dialog('关卡地图','<div class="mapTop"><span>'+route.length+' 章 · '+units.length+' 关</span><button id="record">'+ico('star')+' '+count(units)+' 颗星 · 学习进度</button></div>'+
      '<div class="sectors">'+sections.map(([name,a,b],i)=>'<button data-sector="'+i+'" aria-pressed="'+(i===section)+'">'+name+'<small>'+ (a+1)+'–'+b+' 章</small></button>').join('')+'</div>'+
      '<div class="mapTop"><span>第 '+(tasks[0].id+1)+'–'+(tasks.at(-1).id+1)+' 关</span><button id="sectionStart">'+(target?'继续'+title+' · 第 '+(target.id+1)+' 关':'回顾'+title)+'</button></div>'+
      '<div class="atlas">'+route.slice(from,to).map((part,j)=>{
        const c=from+j;
        return '<button class="planetTile '+(c===L.c?'here':'')+'" data-chapter="'+c+'"><img alt="" src="orbit.svg" style="filter:hue-rotate('+part.color+'deg)"><span><small>第 '+(c+1)+' 章　'+count(part.units)+' / '+part.units.length+'</small><strong>'+part.name+'</strong><span>'+part.topic+'</span></span></button>'
      }).join('')+'</div>',true);
    bind('[data-sector]',b=>map(+b.dataset.sector));
    bind('[data-chapter]',b=>chapter(+b.dataset.chapter));fun('record',summary);
    fun('sectionStart',()=>enterLevel((target||tasks[0]).id))
  }
  function row(l,mode='normal'){
    const z=db.book[l.id],label=z?.review?'待重做':due(z)?'到期复测':mastered(z)?'已掌握':'';
    return '<button class="lessonRow '+(l.id===db.at?'here':'')+'" data-level="'+l.id+'"><small>'+(mode==='normal'?String(l.n+1).padStart(2,'0'):indexLabel(l))+'</small><div><b>'+escape(l.topic)+'</b><span>'+escape(l.stage==null?l.title:l.kind)+(label?' · '+label:'')+'</span></div>'+ico(z?.done?'star':'book')+'</button>'
  }
  function chapter(index){
    const part=route[index],items=part.units,done=count(items);
    const list=index<16?items.map(l=>row(l)).join(''):items.filter(l=>l.stage===0).map(l=>{
      const group=items.slice(l.n,l.n+4);
      const start=group.find(u=>!db.book[u.id]?.done)||l;
      return '<div class="topicGroup"><button data-level="'+start.id+'"><span>'+escape(l.topic)+'</span><small>'+count(group)+' / 4</small></button><div>'+group.map(u=>'<button class="'+(db.book[u.id]?.done?'passed':'')+'" data-level="'+u.id+'">'+(u.id+1)+' '+lessonName(u)+'</button>').join('')+'</div></div>'
    }).join('');
    dialog('第 '+(index+1)+' 章 · '+part.name,'<div class="mapTop"><button id="atlas">'+ico('map')+'全部章节</button><span>'+done+' / '+items.length+' 关</span></div><p>'+part.topic+'</p>'+list+'<button class="primary" id="chapterStart">'+(done===items.length?'回顾本章':done?'继续本章':'开始本章')+'</button>');
    $('chapterStart').insertAdjacentHTML('afterend','<button class="stationLink" id="endChallenge">'+ico('crown')+'章节首领<small>'+escape(items.at(-1).title)+'</small></button>');
    fun('endChallenge',()=>port.boss(index));
    bind('[data-level]',b=>enterLevel(+b.dataset.level));
    fun('atlas',()=>map(area(index)));fun('chapterStart',()=>enterLevel(items.find(l=>!db.book[l.id]?.done)?.id??part.first))
  }
  function review(){
    const items=reviewList(),pending=items.filter(u=>db.book[u.id].review),scheduled=items.length-pending.length;
    const upcoming=units.filter(u=>db.book[u.id]?.due>Date.now()).sort((a,b)=>db.book[a.id].due-db.book[b.id].due);
    const next=upcoming[0];
    dialog('复习本','<div class="mapTop"><span>待重做 '+pending.length+' · 到期复测 '+scheduled+'</span><button id="reviewProgress">掌握度</button></div>'+
      '<p>答错或查看答案后，独立重做一次通过即可移出。之后间隔 1、3、7 天复测，三次都独立通过即为已掌握。</p>'+
      (items.length?items.map(u=>row(u,'review')).join(''):'<div class="note">今天没有待复习的题。</div>')+
      (next?'<details><summary>下次复测 · '+new Date(db.book[next.id].due).toLocaleDateString('zh-CN')+'</summary>'+upcoming.slice(0,10).map(u=>row(u,'review')).join('')+'</details>':'')+
      '<button id="atlas" class="primary">浏览关卡地图</button>');
    fun('reviewProgress',summary);
    bind('[data-level]',b=>{
      const i=+b.dataset.level,l=units[i];
      const err=get(i).lastError;
      const history=err?'<section class="lastError"><b>上次出错时</b>'+pre(err.src)+
        (err.actual!==undefined?'<div class="example"><div>预期'+pre(err.expected)+'</div><div>实际'+pre(err.actual||'（无输出）')+'</div></div>':'')+
        '<p>'+escape(err.why)+'</p></section>':'';
      dialog(l.topic,'<div class="mapTop"><button id="reviewList">全部复习题</button><span>'+escape(l.title)+'</span></div><p>'+fmt(l.task)+'</p>'+history+
        '<details><summary>知识点与示例</summary><p>'+escape(l.intro)+'</p><div class="terminal">'+listing(l.demo)+outLine(l.base)+'</div></details><button class="lessonRow" id="study">回看动画讲解</button><button class="primary" id="retry">独立重做</button>');
      fun('reviewList',review);fun('study',()=>startReview(i,0));fun('retry',()=>startReview(i))
    });
    fun('atlas',map)
  }
  function summary(){
    const n=count(units),full=route.filter(c=>count(c.units)===c.units.length).length;
    const scored=units.filter(l=>mastered(db.book[l.id])).length;
    const projects=count(units.filter(u=>u.kind==='综合项目'));
    const target=units.find(u=>!db.book[u.id]?.done);
    dialog(target?'学习进度':'星火号 · 毕业记录','<div class="honor">'+ico('star')+'<b>'+n+' / '+units.length+'</b> 关</div>'+
      '<p>完成 '+full+' 章 · 通过 '+projects+' 个综合项目 · 已掌握 '+scored+' 关</p>'+
      sections.map(([name,a,b],i)=>{
        const tasks=route.slice(a,b).flatMap(c=>c.units),value=count(tasks);
        return '<button class="stageMeter" data-section="'+i+'"><span>'+name+'</span><progress value="'+value+'" max="'+tasks.length+'"></progress><span>'+value+' / '+tasks.length+'</span></button>'
      }).join('')+
      '<p class="masterNote">每关首次通过获得一颗星。间隔 1、3、7 天独立复测，连续三次通过记为掌握。进度和草稿保存在本机浏览器。</p>'+
      '<button class="primary" id="resume">'+(target?'继续第 '+(target.id+1)+' 关':'回顾实战项目')+'</button><button class="lessonRow" id="openReview">复习本 · '+reviewList().length+'</button>');
    bind('[data-section]',(b,i)=>map(i));
    fun('resume',()=>target?enterLevel(target.id):map(3));fun('openReview',review)
  }
  function hint(){
    dialog('提示 · '+L.topic,'<p>'+escape(L.hint)+'</p><button class="lessonRow" id="rewind">'+ico('book')+'回看动画讲解</button><details id="solution"><summary>查看参考答案</summary><p>看过答案的题会收入复习本。</p>'+pre(answer(L))+'<p>'+escape(L.learn)+'</p></details><button id="back" class="primary">继续自己写</button>');
    $('solution').ontoggle=()=>{if($('solution')?.open){S.review=true;S.level=0;S.due=null;S.help=true;save()}};
    fun('back',close);fun('rewind',()=>{S.frame=0;S.step=0;navigate(db.at,0)})
  }
  const words=[
    ['print() · 输出','把括号里的东西显示出来。print("你好") 会显示你好。英文括号告诉电脑，要交给 print 的内容放在哪里。'],
    ['字符串 · str','一段文字。用一对英文引号包住，比如 "7"。str(7) 可以把数字 7 变成文字。'],
    ['整数 · int','像 7、0、-2 这样没有小数部分的数。int("7") 可以把数字文字转成整数。'],
    ['变量和赋值 · =','变量用来给一个值起名字。先算等号右边，把结果交给左边的名字。例如 x = 4。'],
    ['变量名、英文和标点','名字可以自己起，但同一个名字要保持拼写和大小写一致。示例里的 raw 是原始文字，n 常用来表示数量。标点符号请用英文半角。'],
    ['函数、调用、参数','把一段常用操作装进有名字的函数。写名字加括号就是调用。括号里交给它的数据叫参数。'],
    ['代码缩进和冒号','冒号后面换行，向右空四格表示这一行属于上面的条件、循环或函数。可以点编辑区的缩进键。pass 是临时占位，写自己的代码时替换掉它。'],
    ['输入和测试','已给变量会在你的代码前面自动赋值。写有 input() 的题会依次提供输入。函数题自动调用你的函数并显示返回值。所有测试都通过就能过关。'],
    ['运算和比较','+ 加，- 减，* 乘，/ 除，// 向下整除，% 取余，** 乘方。== 相等，!= 不相等，>= 大于等于，<= 小于等于。'],
    ['索引、切片、列表','a[0] 是第一项，a[-1] 是最后一项。a[1:3] 取第 1 和第 2 号元素。列表可以按顺序存多个值。'],
    ['布尔值与空值','True 表示真，False 表示假。None 表示没有值。if 可以依据真假决定是否执行。'],
    ['错误怎么读','先看第几行，再看错误类型。SyntaxError 常见于引号、括号或冒号缺失。NameError 表示名字没有定义。TypeError 表示操作与数据类型不匹配。']
  ];
  function dictionary(){
    dialog('代码词典','<p>不认识的词，点开看例子。</p>'+words.map(([t,v])=>'<details><summary>'+escape(t)+'</summary><p>'+escape(v)+'</p></details>').join('')+'<button class="primary" id="back">回到当前步骤</button>');
    fun('back',close)
  }
  function labPack(){
    dialog('电脑实操 · 极光日报','<p>配合第 21–29 章，在电脑上从一张 CSV 表做出可访问的本地网站。</p>'+
      '<div class="note">在浏览器中练习核心逻辑。下载后可以真正运行线程、进程和协程，调用本机 API，生成 Excel 图表，再做一次本机部署。</div>'+
      '<p>需要 Python 3.10 或更高版本。只有导出 Excel 时需要安装 openpyxl。AI 加练使用本地意图分类器。</p>'+
      '<p>解压后打开「开始练习.md」，按章节操作。先在该目录运行下面的测试。</p>'+pre('python observatory.py test')+
      '<a class="downloadPack" href="orbit-lab.zip" download>下载实操包 · ZIP</a>')
  }
  function guide(){
    dialog('Python 手册','<div class="mapTop"><button id="dict">'+ico('book')+'代码词典</button><button id="lab">'+ico('edit')+'自由练习</button></div><p>第 '+(L.c+1)+' 章 · '+C.topic+'</p>'+C.units.filter(u=>!u.stage).map(u=>'<details '+(u.id===L.id-(L.stage||0)?'open':'')+'><summary>'+escape(u.topic)+'</summary><p>'+escape(u.intro)+'</p>'+pre(u.demo)+outLine(u.base)+'<button class="lessonRow" data-read="'+u.id+'">打开动画讲解</button></details>').join('')+'<button id="atlas" class="lessonRow">其他章节</button>');
    $('content').querySelector('.mapTop').insertAdjacentHTML('afterend','<button id="manualPack">'+ico('edit')+'电脑实操 · 第 21–29 章</button>');
    fun('manualPack',labPack);fun('dict',dictionary);fun('lab',lab);fun('atlas',map);
    bind('[data-read]',b=>{get(+b.dataset.read).frame=0;navigate(+b.dataset.read)})
  }
  let endLab=()=>{};
  function lab(){
    halt();
    dialog('自由练习','<p>用浏览器里的 Python 试代码。可填多行输入，文件请用内存文本模拟。第三方库和网络访问不可用。</p>'+
      '<textarea id="draft" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" maxlength="8000" rows="6" aria-label="练习代码"></textarea>'+
      '<div class="keybar" id="labKeys" role="group" aria-label="练习快捷键"></div>'+
      '<label for="stdin">输入数据，每行一个值</label><textarea id="stdin" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" maxlength="2000" rows="2"></textarea>'+
      '<div id="result" role="status">点运行代码查看输出。</div><div class="labActions"><button class="secondary" id="labDone">完成</button><button class="primary" id="try">'+ico('play')+'运行代码</button></div><button class="lessonRow" id="manual">回到手册</button>',true);
    const modal=$('modal'),draft=$('draft'),stdin=$('stdin'),run=$('try'),result=$('result'),vv=window.visualViewport;
    const small=matchMedia('(max-width:700px), (pointer:coarse) and (max-width:1180px)');
    const controller=new AbortController(),options={signal:controller.signal};
    let timer,waiting=false,job=0;
    draft.value=db.lab;stdin.value=db.stdin;
    function stop(){
      if(waiting){++job;Lab.cancel();waiting=false;run.innerHTML=ico('play')+'运行代码'}
    }
    function leave(){
      clearTimeout(timer);
      delete modal.dataset.writing;delete modal.dataset.short;
      if(document.activeElement===draft||document.activeElement===stdin)document.activeElement.blur()
    }
    function size(){
      if(!small.matches){leave();return}
      if(!modal.dataset.writing)return;
      const h=Math.floor(vv?.height||innerHeight);
      modal.style.setProperty('--lab-y',Math.round(vv?.offsetTop||0)+'px');
      modal.style.setProperty('--lab-h',h+'px');
      modal.dataset.short=h<355?'yes':'no';
      modal.scrollTop=0
    }
    function edit(){
      clearTimeout(timer);
      if(small.matches){modal.dataset.writing=this.id;size()}
    }
    function blur(){
      if(modal.dataset.writing)timer=setTimeout(()=>{if(document.activeElement!==draft&&document.activeElement!==stdin)leave()},170)
    }
    modal.addEventListener('mousedown',e=>{if(modal.dataset.writing&&e.target.closest('button'))e.preventDefault()},options);
    for(const field of [draft,stdin]){
      field.addEventListener('focus',edit,options);
      field.addEventListener('blur',blur,options)
    }
    window.addEventListener('resize',size,options);
    vv?.addEventListener('resize',size,options);vv?.addEventListener('scroll',size,options);
    endLab=()=>{
      stop();controller.abort();leave();modal.style.removeProperty('--lab-h');modal.style.removeProperty('--lab-y');endLab=()=>{}
    };
    function changed(){
      stop();db.lab=draft.value;db.stdin=stdin.value;
      result.textContent='点运行代码查看输出。';save()
    }
    const api=OrbitInput.attach(draft,{change:changed,run:()=>run.click(),paint:write=>{
      if(!write||document.activeElement!==draft)return;
      const h=parseFloat(getComputedStyle(draft).lineHeight);
      const y=(draft.value.slice(0,draft.selectionEnd).split('\n').length-1)*h;
      if(y<draft.scrollTop)draft.scrollTop=y;
      else if(y+h>draft.scrollTop+draft.clientHeight-24)draft.scrollTop=y+h-draft.clientHeight+24
    }});
    OrbitInput.keys($('labKeys'),['print(','input(','""','()',':','=','+','[]','_','*','/','%','==','换行','退格'],k=>{
      draft.focus({preventScroll:true});api.key(k)
    });
    stdin.oninput=changed;
    fun('labDone',leave);
    fun('try',async()=>{
      if(waiting){stop();result.textContent='已停止，代码保留在上方。';return}
      leave();
      waiting=true;const ticket=++job;run.textContent='运行中 · 点此停止';
      result.textContent='正在运行…';
      const res=await Lab.run(db.lab,[{stdin:db.stdin?db.stdin.split('\n'):[]}]);
      if(ticket!==job||!run.isConnected)return;
      waiting=false;run.innerHTML=ico('play')+'运行代码';
      if(!res||res.error)result.textContent=res?.error||'已停止。';
      else{
        const [out,e,msg,line]=res.results[0];result.textContent=e?diagnose(e,msg,line):out||'没有输出。可以用 print 显示结果。'
      }
      result.scrollTop=0;
      if(!modal.dataset.writing&&result.getBoundingClientRect().bottom>modal.getBoundingClientRect().bottom-54)modal.scrollTop=run.offsetTop+run.offsetHeight-modal.clientHeight+16
    });fun('manual',guide)
  }
  $('modal').addEventListener('close',()=>{if(!$('modal').open){endLab();Playback.stop();Crystals.stop();movie?.pause();if(!busy)Lab.cancel()}});
  fun('progress',summary);

  fun('moreCourses',()=>port.page('library'));fun('map',map); fun('guide',guide);fun('review',review);
  fun('sound',()=>{db.sound=!db.sound;soundUI();music('select');save()});
  fun('bot',()=>{
    music('select');clearTimeout(timer);
    World.tap((L.id===0&&!win()?['唔…谁在戳我？','梦里有鸡腿…','再眯一会儿。']:['到！船长！','试试换个数？','嘀嘀，收到！'])[talk++%3]);
    timer=setTimeout(()=>World.tap(phrase()),2100)
  });
  fun('close',close);$('modal').onclick=e=>{if(e.target===$('modal')){
    const b=$('modal').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()
  }};
  document.addEventListener('keydown',e=>{
    if(document.body.dataset.page!=='study'||$('modal').open||e.target.tagName==='TEXTAREA'||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
    if((!L.c||L.slot)&&db.mode===2&&!S.edit&&/^[abc123]$/i.test(e.key)){e.preventDefault();document.querySelectorAll('.chip')['abc123'.indexOf(e.key.toLowerCase())%3]?.click()}
    if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('run').click()}
  });
  const port=Port.create({$,ico,escape,dialog,close,save,music,db,units,count,reviewList,mastered,map,chapter,summary,review,lab,guide,gems,enterLevel,navigate,listing,syntax,sections,area,startReview,halt,leaveEditor,pause:()=>movie?.pause(),current:()=>L});
  soundUI();navigate(db.at,db.mode,false);
  if(!direct){
    const params=new URLSearchParams(location.search);
    if(params.get('transfer')==='1'){
      history.replaceState(null,'',location.pathname);
      port.transfer()
    }
    else if(params.has('course'))port.openList(params.get('course'),Number(params.get('lesson')));
    else if(params.get('play')==='flash')port.playFlash();
    else if(params.get('play')==='gates')port.playGates();
    else port.page('home')
  }
})();
