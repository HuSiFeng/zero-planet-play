// A short practice session lives in the pilot record, separate from graded levels.
const Sprint=(()=>{
  const count=5;
  const dateKey=(offset=0)=>{
    const d=new Date();
    d.setHours(12,0,0,0);d.setDate(d.getDate()+offset);
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
  };
  const learned=d=>!!(d?.game||d?.pass||d?.guess||d?.flash);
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
    function nextUnit(){
      const anchor=number(current());
      return topics.slice(anchor).find(u=>!cleared(u))||topics.find(u=>!cleared(u))||topics[anchor]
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
      const pick=arr=>arr[Math.floor(Math.random()*arr.length)]??at;
      const review=pick([...(weak.size?weak:prior)]);
      // First visit to a topic: keep 3 activities together, mix one or two familiar examples in.
      const drill=pick([...prior].filter(id=>id!==review));
      return {version:1,seed:Math.floor(Math.random()*1e9),ids:[at,review,at,drill,at],todo:[0,1,2,3,4],misses:[],chain:0}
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
        '<strong id="flashScore"></strong></div>';
      function score(){
        const n=count-session.todo.length,bar=root.querySelector('.flashRail');
        bar.setAttribute('aria-valuenow',n);bar.firstChild.style.width=n*20+'%';
        $('flashScore').textContent=n+' / '+count
      }
      function focusTitle(){
        window.scrollTo(0,0);
        $('flashTitle').focus({preventScroll:true})
      }
      function finish(bonus){
        const first=count-session.misses.length;
        const next=nextUnit(),finished=completed()===topics.length;
        root.innerHTML='<div class="flashWrap recap">'+heading()+
          '<div class="flashMain"><div class="medallion">'+ico('star')+'</div>'+
          '<h1 id="flashTitle" tabindex="-1">'+(finished?'200 组全部完成！':first===count?'全对，漂亮！':'五题全部通过！')+'</h1>'+
          '<p>'+(first===count?'保持手感，把它用在闯关里吧。':'重新答对了 '+session.misses.length+' 道错题，下次再巩固一下。')+'</p>'+
          '<div class="statsBand"><div><b>'+first+' / 5</b>首次答对</div><div><b>'+(bonus?'+25':'已领取')+'</b>今日闪练 XP</div><div><b>'+completed()+' / 200</b>闪练进度</div></div>'+
          week(state.days,ico)+'</div>'+
          '<div class="flashBottom"><button class="primary" id="moreFlash">'+ico('bolt')+(finished?'再练一组':'下一组 · '+escape(next.topic))+'</button>'+
          '<button id="toLesson">回到主线闯关</button></div></div>';
        $('toLesson').onclick=resume;$('moreFlash').onclick=start;$('quitFlash').onclick=exit;
        score();focusTitle()
      }
      function question(){
        const index=session.todo[0],u=units[session.ids[index]],retry=session.misses.includes(index);
        const q=Drills.make(u,index,session.seed);
        const puzzle=!!q.parts;
        const changed=q.code?.split('\n').findIndex(s=>s.includes('▢'))??-1;
        const head=retry?'错题回练':kinds[index];
        const values=shuffle(puzzle?q.parts:q.options);
        if(puzzle&&values.join('')===q.correct)values.push(values.shift());
        const lesson=u.sql?'<details class="flashData"><summary>查看数据表</summary><pre>'+escape(u.fixture.setup)+'</pre></details>':'';
        root.innerHTML='<div class="flashWrap">'+heading()+
          '<section class="flashMain"><div class="flashTopic"><span>闪练 '+String(number(u)+1).padStart(2,'0')+' · '+escape(u.topic)+'</span><button id="flashHelp">'+ico('play')+'看讲解</button></div><div class="flashBrief"><img src="icon-180.png" width="68" height="68" alt=""><div><div class="flashType">'+ico(retry?'retry':'bolt')+head+(index!==0&&u.id!==session.ids[0]&&!retry?' · 温习':'')+'</div>'+
          '<h1 id="flashTitle" tabindex="-1">'+escape(q.title)+'</h1></div></div>'+lesson+
          (q.code?'<div class="terminal">'+listing(q.code,changed)+'</div>':'')+
          (puzzle?'<div class="flashLine" id="assembled" aria-label="已拼代码"></div>':'')+
          '<div id="flashChoices" class="'+(puzzle?'partsBank':'pickBank')+'">'+
          values.map((v,i)=>'<button>'+(puzzle?'':'<b>'+'ABC'[i]+'</b>')+'<code>'+escape(v)+'</code></button>').join('')+'</div>'+
          '</section><div class="flashBottom"><div id="flashNote" role="status" aria-live="polite"></div>'+
          '<button id="flashCheck" class="primary" disabled>检查答案</button></div></div>';
        $('quitFlash').onclick=exit;score();focusTitle();
        $('flashHelp').onclick=()=>{
          api.dialog(u.topic,'<p>'+escape(u.intro)+'</p><div id="evidence"></div><button id="backFlash" class="primary">回到闪练</button>',true);
          const clip=Cinema.mount($('evidence'),u,0,{listing,ico,escape});
          $('modal').addEventListener('close',clip.pause,{once:true});
          $('backFlash').onclick=api.close;
          if(!document.body.classList.contains('calm')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)clip.play()
        };
        const activeLine=root.querySelector('.listing .marked');
        if(activeLine){
          const list=activeLine.parentElement;
          list.scrollTop=activeLine.offsetTop-list.offsetTop-list.clientHeight*.5
        }
        const choices=Array.from($('flashChoices').children),check=$('flashCheck'),note=$('flashNote');
        let chosen=[],graded=false;
        const paint=()=>{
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
            chosen.splice(j,1);music();paint()
          })
        };
        choices.forEach((b,i)=>b.onclick=()=>{
          if(graded)return;
          if(puzzle)chosen.push(i);else chosen=[i];
          music('select');paint()
        });
        paint();
        check.onclick=()=>{
          if(graded||check.disabled)return;
          graded=true;
          const ok=chosen.map(i=>values[i]).join('')===q.correct;
          session.todo.shift();
          if(!ok){
            if(!retry)session.misses.push(index);
            session.todo.push(index)
          }
          session.chain=ok?session.chain+1:0;
          const done=!session.todo.length;
          const bonus=done&&!state.days[dateKey()]?.flash;
          if(done){
            for(const id of new Set(session.ids)){
              const missed=session.misses.some(j=>session.ids[j]===id);
              const key=number(units[id]);
              if(id===session.ids[0]||cleared(units[id]))book[key]=missed?2:1;
              else if(missed)book[key]=3;
              else delete book[key]
            }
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
            session.todo.length>1?'先看原因，稍后再试':'再试一次就好';
          note.className=ok?'yes':'no';
          note.innerHTML='<strong>'+ico(ok?'check':'bulb')+heading+'</strong>'+
            (!ok?'<div>正确答案 <code>'+escape(q.correct)+'</code></div>':'')+
            '<p>'+escape(q.why)+'</p>';
          check.textContent=done?'查看成绩':!ok&&session.todo.length===1?'再试一次':'继续';
          check.onclick=()=>done?finish(bonus):question();
          check.focus({preventScroll:true});
          requestAnimationFrame(()=>{if(check.isConnected)check.scrollIntoView({block:'nearest'})})
        }
      }
      question()
    }
    return {start,remaining,completed}
  }
  return {dateKey,streak,week,create}
})();
