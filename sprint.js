// A short practice session lives in the pilot record, separate from graded levels.
const Sprint=(()=>{
  const count=5;
  const dateKey=(offset=0)=>{
    const d=new Date();
    d.setHours(12,0,0,0);d.setDate(d.getDate()+offset);
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
  };
  const learned=d=>!!(d?.game||d?.pass||d?.guess||d?.flash);
  // Entries mirror the two distractors in Drills, before the display order is shuffled.
  const traps = [
    [
      ['引号标出文字的范围，不会出现在屏幕上。','print 是显示指令，英文引号用来标出文字。屏幕只显示引号里的内容，不会显示 print 或这对引号。'],
      ['少了引号，Python 会把这几个字当成变量名。','指令的写法对了，再核对引号里的口令。'],
      null,
      ['左括号已经有了，右边要用反方向的括号收尾。','文字两端的引号已配对，现在缺的是右圆括号。'],
      ['每个 print 默认换行，所以两条消息要分成两行。','代码从上往下执行，第一条消息应在上面。']
    ],
    [
      ['单引号只标明文字的边界。读出里面的地名就好。','单引号不会变成双引号，输出只保留里面的文字。'],
      ['开头是单引号，结尾也要用单引号。','开头是双引号，结尾却用了单引号。引号要成对。'],
      null,
      ['开头用了单引号，双引号关不住这段文字。','这是弯引号。写代码要用英文键盘上的直引号。'],
      ['两次 print 都会执行，相同的文字也会显示两行。','这两种引号都只标出文字范围，输出时都不保留。']
    ],
    [
      ['加号拼接时不会自动插入空格。','加号左边的文字排在前面，右边的接在后面。'],
      ['这句把地名的两个字接反了。先放第一个字。','加号放进引号里就成了普通文字，要把它放在两段文字之间。'],
      null,
      ['左边已经有第一个字，再填整个地名会把它重复一次。','这会重复第一个字。右边只要补上第二个字。'],
      ['两边都带引号，所以要把它们当作文字拼接。','引号里的数字按从左到右的顺序连接，不要交换。']
    ],
    [
      ['这里没有引号，两个整数会相加，不会拼在一起。','先算出加法的结果，print 只显示这个结果。'],
      ['给两个数都加引号会拼成一串文字。去掉引号才能计算总数。','整道算式都在引号里，屏幕会直接显示算式。'],
      null,
      ['右边加了引号就变成文字，不能直接和左边的整数相加。','引号把数字变成了文字。要让两边都是整数。'],
      ['两行的顺序反了。先拼接引号里的文字，再做整数加法。','第一行有引号，要拼接文字。只有第二行算加法。']
    ],
    [
      ['直接写变量名会读出存好的地名。想显示名字本身才要加引号。','引号在赋值时标出文字的边界，存入变量的只有地名。'],
      ['引号会让变量名原样显示。去掉引号才能读出它的值。','这段文字和保存的地名无关。请读等号左边的变量。'],
      null,
      ['保留引号，屏幕仍会显示变量名。去掉引号再读一次。','Python 区分大小写，变量名要与第一行完全相同。'],
      ['第一行输出用了引号，所以先显示变量名，再显示地名。','第一行输出有引号，第二行没有。先读文字，再取值。']
    ],
    [
      ['星号右侧的数字表示次数，不会跟着声音显示。','右边的数就是总次数，不用额外再算一次。'],
      ['加号会把数字文字接在声音后面。重复要用星号和整数。','这个次数少了一次。数一数目标里共有几声。'],
      null,
      ['次数带了引号，就成了文字。星号右边需要一个整数。','这个数会多响一声。每个字只算一次。'],
      ['重复的单位是引号里的整段地名，不是逐字重复。','先读出 n 的值，再把整个地名写这么多次。次数本身不会显示。']
    ],
    [
      ['你读出了原库存，还要把加号右边的数量算进去。','这里保存的是整数，所以加号要做算术加法。'],
      ['只读变量会显示原库存，还要加上新增数量。','两边的引号会使变量名和数字变成文字，不能算出库存。'],
      null,
      ['目标值里已经含有原库存，只需补上它和原库存的差。','右边带了引号，文字不能直接与库存中的整数相加。'],
      ['print 只显示结果，没有重新赋值。第二次仍然读到原库存。','第一句 print 会显示加法结果，只有第二句直接读原库存。']
    ],
    [
      ['crew 没有引号，先用它存的人名替换这四个字母。','人名在加号左边，要先显示人名再接消息。'],
      ['给 crew 加引号会显示四个字母。直接写 crew 才能取出人名。','人名保存在 crew 里，要从变量取值。'],
      null,
      ['这句会先说消息，再说人名。广播要求人名在前。','crew 被包在整段文字里，无法读出存好的人名。'],
      ['这次加号左边是消息，右边才是人名。顺序和上次不同。','crew 没有引号，第二段要换成它保存的人名。']
    ]
  ];
  function explain(u,index,q,pick){
    if(!Array.isArray(pick))return q.why;
    const bank=q.parts||q.options;
    if(pick.length!==(q.parts?.length??1)||pick.some(i=>!Number.isInteger(i)||i<0||i>=bank.length))return q.why;
    if(q.parts){
      const at=pick.findIndex((i,n)=>bank[i]!==bank[n]);
      if(at<0)return q.why;
      return '第 '+(at+1)+' 块应放「'+bank[at].trim()+'」，你放了「'+bank[pick[at]].trim()+'」。'+(u.id<8?q.why:'');
    }
    const wrong=bank[pick[0]];
    const early=traps[u.id]?.[index]?.[pick[0]-1];
    if(early)return early;
    if(index===1&&u.change?.includes(wrong)){
      const result=wrong===u.change[0]?u.base:u.alt;
      return '填入这一项会得到「'+result.replaceAll('\n',' ↵ ')+'」。'+q.why
    }
    if((index===0||index===4)&&(wrong===u.base||wrong===u.alt)){
      const actual=q.correct===u.base?u.change[0]:u.change[1];
      return '这次用的是「'+actual+'」。'+q.why
    }
    return q.why
  }
  function streak(days){
    let n=0,offset=learned(days[dateKey()])?0:-1;
    while(learned(days[dateKey(offset-n)]))n++;
    return n
  }
  function week(days,ico){
    const n=streak(days);
    const cells=Array.from({length:7},(_,i)=>{
      const key=dateKey(i-6),name=i===6?'今天':'周'+'日一二三四五六'[new Date(key+'T12:00:00').getDay()];
      const done=learned(days[key]);
      return '<div class="'+(done?'lit':'')+'" aria-label="'+name+(done?' 已学':' 未学')+'"><i>'+(done?ico('check'):'')+'</i>'+name+'</div>'
    }).join('');
    return '<div class="orbitWeek"><div><b>'+ico('fire')+'连续学习 '+n+' 天</b><small>最近 7 天</small></div><div>'+cells+'</div></div>'
  }
  function attempts(session,index){
    const saved=session.tries?.[index];
    return Number.isSafeInteger(saved)&&saved>0?saved:Number(session.misses.includes(index))
  }
  function item(session,index){
    const misses=attempts(session,index);
    // First retry changes the example. Further retries switch the task as well.
    const kind=misses<2?index:(index+misses-1)%5;
    return {kind,seed:session.seed+misses,misses}
  }
  function create(api){
    const {$,ico,escape,listing,music,units,current,db,state,reviewList,persist,mark,page,resume}=api;
    const topics=units.filter(u=>!u.stage);
    const forTopic=i=>Number.isInteger(i)&&topics[i];
    const progress=state.flashBook;
    if(!progress||typeof progress!=='object'||Array.isArray(progress)||
      Object.entries(progress).some(([i,v])=>!forTopic(+i)||![1,2,3].includes(v)))state.flashBook={};
    const book=state.flashBook;
    // 1 means completed, 2 means completed with a slip, 3 is a slip on a warm-up only.
    const kinds=['预测输出','选一选','拼代码','找错','举一反三'];
    // Store only question coordinates. Never execute or render markup from a save file.
    function valid(s){
      const indexes=a=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(i=>Number.isInteger(i)&&i>=0&&i<count);
      return s?.version===1&&Number.isInteger(s.seed)&&s.seed>=0&&s.seed<1e9&&
        Array.isArray(s.ids)&&s.ids.length===count&&s.ids.every(id=>Number.isInteger(id)&&units[id]&&!units[id].stage)&&
        indexes(s.todo)&&s.todo.length>0&&indexes(s.misses)&&Number.isInteger(s.chain)&&s.chain>=0&&s.chain<=count
    }
    const remaining=()=>valid(state.sprint)?state.sprint.todo.length:0;
    function shuffle(values){
      const a=values.slice();
      for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
      return a
    }
    const topic=u=>u.id-(u.stage||0);
    const number=u=>Cinema.id(units[topic(u)]);
    const cleared=u=>[1,2].includes(book[number(u)]);
    const completed=()=>topics.filter(cleared).length;
    // Each completed set advances one turn. A repeated mistake needs two
    // clean reviews on separate turns. Familiar topics then space out.
    const memory=state.flashMemory??={round:0,items:{}};
    const history=id=>memory.items[number(units[id])]||{};
    function priority(id){
      const m=history(id),key=number(units[id]);
      const debt=m.debt||(book[key]>=2?1:0);
      const due=m.due??memory.round;
      const lag=memory.round-due;
      return (lag>=0?100:0)+debt*12+Math.min(60,lag)-(m.last===memory.round?2:0)
    }
    function nextUnit(){
      const anchor=number(current());
      return topics.slice(anchor).find(u=>!cleared(u))||topics.find(u=>!cleared(u))||
        topics.slice().sort((a,b)=>priority(b.id)-priority(a.id))[0]
    }
    function fresh(){
      const at=nextUnit().id;
      const prior=new Set(units.filter(u=>db.book[u.id]?.done).map(topic));
      const weak=new Set(reviewList().map(topic));
      for(const u of topics){
        if(book[number(u)])prior.add(u.id);
        if(book[number(u)]>=2)weak.add(u.id)
      }
      weak.delete(at);prior.delete(at);
      const pick=arr=>shuffle(arr).sort((a,b)=>priority(b)-priority(a))[0]??at;
      const due=[...weak].filter(id=>(history(id).due??0)<=memory.round);
      const review=pick(due.length?due:[...prior]);
      const rest=[...prior].filter(id=>id!==review);
      const prereq=Connections.before[number(units[at])].map(i=>topics[i].id);
      const related=rest.filter(id=>prereq.includes(id));
      const repeat=rest.filter(id=>weak.has(id)&&priority(id)>=100);
      const drill=pick(repeat.length?repeat:related.length?related:rest);
      return {version:1,seed:Math.floor(Math.random()*1e9),ids:[at,review,at,drill,at],todo:[0,1,2,3,4],misses:[],chain:0,tries:[]}
    }
    function recordSet(session){
      const round=++memory.round;
      for(const id of new Set(session.ids)){
        const key=number(units[id]),old=history(id);
        const errors=session.misses.filter(i=>session.ids[i]===id).reduce((total,i)=>total+attempts(session,i),0);
        const debt=errors?Math.min(2,(old.debt||0)+errors):Math.max(0,(old.debt||(book[key]>=2?1:0))-1);
        const level=errors||debt?0:Math.min(3,(old.level||0)+1);
        memory.items[key]={last:round,debt,level,due:round+[0,1,3,7][level]};
        if(id===session.ids[0]||cleared(units[id]))book[key]=debt?2:1;
        else if(debt)book[key]=3;
        else delete book[key]
      }
    }
    function start(){
      music('select');
      const session=state.sprint=valid(state.sprint)?state.sprint:fresh();
      persist();page('flash');
      const root=$('view');
      const exit=()=>page('home');
      const heading=()=>
        '<div class="flashNav"><button id="quitFlash" aria-label="退出闪练并保存">'+ico('close')+'</button>'+
        '<div class="flashRail" role="progressbar" aria-label="本轮答对" aria-valuemin="0" aria-valuemax="5"><i></i></div>'+
        '<strong id="flashScore"></strong><small id="pendingDrills" hidden></small></div>';
      function score(){
        const n=count-session.todo.length,bar=root.querySelector('.flashRail');
        bar.setAttribute('aria-valuenow',n);bar.firstChild.style.width=n*20+'%';
        $('flashScore').textContent='已过 '+n+' / '+count;
        const pending=session.todo.filter(i=>session.misses.includes(i)).length;
        $('pendingDrills').hidden=!pending;
        $('pendingDrills').textContent='待回练 '+pending
      }
      function focusTitle(){
        window.scrollTo(0,0);
        $('flashTitle').focus({preventScroll:true})
      }
      function reviewSlips(){
        if(!session.misses.length)return '';
        return '<details class="flashSlips"><summary>本轮错题小结 · '+session.misses.length+' 题</summary>'+
          session.misses.map(i=>{
            const u=units[session.ids[i]],original=Drills.make(u,i,session.seed);
            const bank=original.parts||original.options;
            const choice=Array.isArray(session.slips?.[i])?session.slips[i].map(k=>bank[k]).join(''):'';
            return '<article><button data-flash-note="'+i+'"><span>'+escape(u.topic)+' · '+kinds[i]+'</span>'+
              '<small>'+ico('book')+'温习</small></button>'+
              '<details class="flashQuestion"><summary>回看原题 · 错 '+attempts(session,i)+' 次</summary><b>'+escape(original.title)+'</b>'+
              (original.code?'<pre>'+escape(original.code)+'</pre>':'')+(choice?'<div>你的答案 <code>'+escape(choice)+'</code></div>':'')+'</details><p>'+escape(explain(u,i,original,session.slips?.[i]))+'</p>'+
              '<div>原题答案 <code>'+escape(original.correct)+'</code></div></article>'
          }).join('')+'</details>'
      }
      function showLesson(u){
        api.dialog(u.topic,'<p>'+escape(u.intro)+'</p><div id="evidence"></div><button id="backFlash" class="primary">回到闪练</button>',true);
        const clip=Cinema.mount($('evidence'),u,0,{listing,ico,escape});
        $('modal').addEventListener('close',clip.pause,{once:true});
        $('backFlash').onclick=api.close;
        if(!document.body.classList.contains('calm')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)clip.play()
      }
      function finish(bonus){
        const first=count-session.misses.length;
        const extra=session.misses.reduce((sum,i)=>sum+attempts(session,i),0);
        const next=nextUnit(),finished=completed()===topics.length;
        root.innerHTML='<div class="flashWrap recap">'+heading()+
          '<div class="flashMain"><div class="medallion">'+ico('star')+'</div>'+
          '<h1 id="flashTitle" tabindex="-1">'+(finished?'200 组全部完成！':first===count?'全对，漂亮！':'五题全部通过！')+'</h1>'+
          '<p>'+(first===count?'保持手感，把它用在闯关里吧。':'5 道题，共作答 '+(count+extra)+' 次，含 '+extra+' 次回练。')+'</p>'+
          '<div class="statsBand"><div><b>'+first+' / 5</b>首次答对</div><div><b>'+(bonus?'+25':'已领取')+'</b>今日闪练 XP</div><div><b>'+completed()+' / 200</b>闪练进度</div></div>'+
          reviewSlips()+week(state.days,ico)+'</div>'+
          '<div class="flashBottom"><button class="primary" id="moreFlash">'+ico('bolt')+(finished?'再练一组':'下一组 · '+escape(next.topic))+'</button>'+
          '<button id="toLesson">回到主线闯关</button></div></div>';
        $('toLesson').onclick=resume;$('moreFlash').onclick=start;$('quitFlash').onclick=exit;
        root.querySelectorAll('[data-flash-note]').forEach(button=>{
          const u=units[session.ids[+button.dataset.flashNote]];
          button.onclick=()=>api.openNote?api.openNote(u):showLesson(u)
        });
        score();focusTitle()
      }
      function question(){
        const index=session.todo[0],u=units[session.ids[index]],retry=session.misses.includes(index);
        const {kind,seed,misses}=item(session,index);
        const q=Drills.make(u,kind,seed);
        const puzzle=!!q.parts;
        const changed=q.changeLine??q.code?.split('\n').findIndex(s=>s.includes('▢'))??-1;
        const head=(misses>1?'换个问法 · ':retry?'变式回练 · ':'')+kinds[kind];
        const reason=book[number(u)]>=2?'易错回练':Connections.before[number(units[session.ids[0]])].includes(number(u))?'先修回顾':'温习';
        const bank=q.parts||q.options,order=shuffle(bank.map((_,i)=>i));
        if(puzzle&&order.map(i=>bank[i]).join('')===q.correct)order.push(order.shift());
        const values=order.map(i=>bank[i]);
        const lesson=u.sql?'<details class="flashData"><summary>查看数据表</summary><pre>'+escape(u.fixture.setup)+'</pre></details>':'';
        root.innerHTML='<div class="flashWrap">'+heading()+
          '<section class="flashMain"><div class="flashTopic"><span>闪练 '+String(number(u)+1).padStart(2,'0')+' · '+escape(u.topic)+'</span></div>'+
          (index===0&&!retry?'<div class="flashRule">答对一题前进一格，答错会稍后换例回练。</div>':'')+
          '<div class="flashBrief"><img src="icon-180.png" width="68" height="68" alt=""><div><div class="flashType">'+ico(retry?'retry':'bolt')+head+(index!==0&&u.id!==session.ids[0]&&!retry?' · '+reason:'')+'</div>'+
          '<h1 id="flashTitle" tabindex="-1">'+escape(q.title)+'</h1></div></div>'+lesson+
          (q.code?'<div class="terminal">'+listing(q.code,changed)+'</div>':'')+
          (puzzle?'<div class="flashLine" id="assembled" aria-label="已拼代码"></div>':'')+
          '<div id="flashChoices" class="'+(puzzle?'partsBank':'pickBank')+'">'+
          values.map((v,i)=>'<button>'+(puzzle?'':'<b>'+'ABC'[i]+'</b>')+'<code>'+escape(v)+'</code></button>').join('')+'</div>'+
          '</section><div id="flashNote" role="status" aria-live="polite"></div><div class="flashBottom flashActions">'+
          '<button id="flashHelp">'+ico('play')+'看讲解</button>'+
          '<button id="flashCheck" class="primary" disabled>检查答案</button></div></div>';
        $('quitFlash').onclick=exit;score();focusTitle();
        $('flashHelp').onclick=()=>showLesson(u);
        const activeLine=root.querySelector('.listing .marked');
        if(activeLine){
          const list=activeLine.parentElement;
          list.scrollTop=activeLine.offsetTop-list.offsetTop-list.clientHeight*.5
        }
        const choices=Array.from($('flashChoices').children),check=$('flashCheck'),note=$('flashNote');
        let chosen=[],graded=false;
        // Persist indices, not code. Restore partial assemblies even with duplicate tiles.
        const saved=session.pick;
        if(Array.isArray(saved)&&saved.length<=(puzzle?bank.length:1)&&new Set(saved).size===saved.length&&saved.every(v=>order.includes(v))){
          chosen=saved.map(v=>order.indexOf(v))
        }
        const paint=(edited=false)=>{
          if(edited){
            session.pick=chosen.map(i=>order[i]);
            persist()
          }
          for(const [i,b] of choices.entries()){
            b.setAttribute('aria-pressed',chosen.includes(i));
            b.disabled=puzzle&&chosen.includes(i)
          }
          check.disabled=puzzle?chosen.length!==values.length:!chosen.length;
          if(!puzzle)return;
          const line=$('assembled');
          line.innerHTML=chosen.length?chosen.map(i=>'<button title="点按移除"><code>'+escape(values[i])+'</code></button>').join(''):'<span>按顺序点选下方代码块</span>';
          [...line.children].forEach((b,j)=>b.onclick=()=>{
            if(graded||!chosen.length)return;
            chosen.splice(j,1);music();paint(true)
          })
        };
        choices.forEach((b,i)=>b.onclick=()=>{
          if(graded)return;
          if(puzzle)chosen.push(i);else chosen=[i];
          music('select');paint(true)
        });
        paint();
        check.onclick=()=>{
          if(graded||check.disabled)return;
          graded=true;
          const ok=chosen.map(i=>values[i]).join('')===q.correct;
          const pick=chosen.map(i=>order[i]);
          delete session.pick;
          session.todo.shift();
          if(!ok){
            if(!Array.isArray(session.tries))session.tries=[];
            session.tries[index]=misses+1;
            if(!retry){
              session.misses.push(index);
              if(!Array.isArray(session.slips))session.slips=[];
              session.slips[index]=pick
            }
            session.todo.push(index)
          }
          session.chain=ok?session.chain+1:0;
          const done=!session.todo.length;
          const bonus=done&&!state.days[dateKey()]?.flash;
          if(done){
            recordSet(session);
            delete state.sprint;mark('flash')
          }else persist();
          score();
          choices.forEach((b,i)=>{
            b.disabled=true;
            if(!puzzle&&values[i]===q.correct)b.classList.add('right');
            else if(!puzzle&&chosen.includes(i))b.classList.add('wrong')
          });
          if(puzzle)$('assembled').querySelectorAll('button').forEach(b=>{b.disabled=true;b.className=ok?'right':'wrong'});
          music(ok?'yes':'no');
          const heading=ok?(retry?'这次答对了！':session.chain>1?session.chain+' 连对！':'答对了！'):
            retry?'再换个问法试试':session.todo.length>1?'稍后换个例子再练':'换个例子再试';
          note.className=ok?'yes':'no';
          note.innerHTML='<strong>'+ico(ok?'check':'bulb')+heading+'</strong>'+
            (!ok?'<div>正确答案 <code>'+escape(q.correct)+'</code></div>':'')+
            '<p>'+escape(ok?q.why:explain(u,kind,q,pick))+'</p>';
          check.textContent=done?'查看成绩':!ok&&session.todo.length===1?(retry?'换种题型':'换个例子'):'继续';
          check.onclick=()=>done?finish(bonus):question();
          check.focus({preventScroll:true});
          requestAnimationFrame(()=>{if(check.isConnected)note.scrollIntoView({block:'center'})})
        }
      }
      question()
    }
    return {start,remaining,completed}
  }
  return {dateKey,streak,week,create,item}
})();
