// Prediction results are separate from stars, review scheduling and editor drafts.
const Crystals=(()=>{
  const key='orbit.crystals.1';
  const $=id=>document.getElementById(id);
  const empty=()=>({topics:{},chain:0,best:0});
  function read(){
    try{
      const data=JSON.parse(localStorage.getItem(key));
      if(data?.topics)return data
    }catch{}
    return empty()
  }
  let data=read(),durable=true,film;
  const concepts=arr=>arr.filter(u=>!u.stage);
  const score=()=>Object.values(data.topics).filter(t=>t.won).length;
  function record(u,correct){
    if(durable)data=read();
    const k=Cinema.id(u),result=data.topics[k]??={first:correct};
    const gained=correct&&!result.won;
    result.won=!!(result.won||correct);
    result.missed=!correct;
    data.chain=correct?data.chain+1:0;
    data.best=Math.max(data.chain,data.best);
    try{localStorage.setItem(key,JSON.stringify(data));durable=true}catch{durable=false}
    update();
    document.dispatchEvent(new CustomEvent('prediction',{detail:correct}));
    return gained
  }
  function update(){
    $('crystalCount').textContent=score();
    $('crystalHub').setAttribute('aria-label','星晶挑战，已收集 '+score()+' 颗星晶')
  }
  function stop(){film?.pause();film=null}
  function shuffle(arr){
    const a=arr.slice();
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
    return a
  }
  function choices(u,v){
    const correct=v?u.alt:u.base;
    // The third option targets common misconceptions where a useful one exists.
    const distractors=['"你好"\n"出发"','"星星"\n\'月亮\'','北极\n1','14\n10','晨星\n晨星','嗨 4','9\n9','pilot收到','55','20\n20','2\n0','4','201','3.5',
      'True\nFalse','停\n走','快\n中',null,null,'无效\n偶','1\n完','6\n5\n4\n3\n2\n1\n0','15','1.125','1\n2\n3\n4\n5'];
    const other=v?distractors[Cinema.id(u)]:['"早安"\n"出发"','"月亮"\n\'月亮\'','北极\n8','5\n5','极光\n极光','嗨 2','6\n6','pilot收到'][Cinema.id(u)];
    return shuffle([...new Set([correct,v?u.base:u.alt,...(other?[other]:[])])])
  }
  function prompt(u,escape){
    const [from,to]=u.change;
    const at=u.demo.indexOf(from);
    const line=u.demo.slice(0,at).split('\n').length;
    const repeat=u.demo.indexOf(from,at+from.length)!==-1;
    return (repeat?'只把第 '+line+' 行的第一个 ':'把 ')+'<code>'+escape(from)+'</code> 换成 <code>'+escape(to)+'</code>'
  }
  function create({stats,dialog,listing,ico,escape,music,close,practice,units}){
    const all=concepts(units),gem=ico('crystal');
    function comparison(){
      const rows=stats();
      const group=played=>{
        const sample=rows.filter(r=>r.played===played);
        const passed=sample.filter(r=>r.ok).length;
        return sample.length?passed+' / '+sample.length+' 关 · '+Math.round(100*passed/sample.length)+'%':'暂无记录'
      };
      return '<details id="compareStudy"><summary>动画与首次闯关表现</summary>'+
        '<div class="gemReport">点过播放动画<span>'+group(true)+'</span></div>'+
        '<div class="gemReport">未点播放动画<span>'+group(false)+'</span></div>'+
        '<p class="gemFine">只统计更新后每个知识点首关第一次提交的通过率。复习、重做、查看参考答案的关卡不计入。手动逐步阅读算未点播放。题目难度和学习习惯也会影响结果。</p></details>'
    }
    function hub(u){
      const chapter=all.filter(t=>t.c===u.c),missed=all.filter(t=>data.topics[Cinema.id(t)]?.missed);
      const stats=Object.values(data.topics),first=stats.filter(r=>r.first).length;
      const collected=chapter.filter(t=>data.topics[Cinema.id(t)]?.won).length;
      dialog('星晶挑战','<div class="crystalBanner">'+gem+'<strong>'+score()+' / '+all.length+'</strong><span>星晶收藏</span></div>'+
        '<p>读代码，预测屏幕上的完整输出。每个知识点首次答对可收集一颗星晶，答错可以回看动画再练。</p>'+
        '<div class="gemStats"><span>首次答对 <b>'+first+' / '+stats.length+'</b></span><span>最高连对 <b>'+data.best+'</b></span></div>'+
        '<button class="primary" id="trio">本章三连挑战</button>'+
        '<div class="gemSub">第 '+(u.c+1)+' 章 · 已收集 '+collected+' / '+chapter.length+'</div>'+
        (missed.length?'<button class="lessonRow" id="rematch">'+ico('retry')+'重练错题<span>'+missed.length+' 题</span></button>':'')+
        '<button class="lessonRow" id="currentGem">'+gem+'本关预测<span>'+escape(u.topic)+'</span></button>'+
        comparison()+'<p class="gemFine">星晶单独计分，不影响通关和复习进度。'+(durable?'记录保存在本机。':'当前浏览器未能保存记录。')+'</p>');
      $('trio').onclick=()=>{
        const set=shuffle(chapter).sort((a,b)=>Number(!!data.topics[Cinema.id(a)]?.won)-Number(!!data.topics[Cinema.id(b)]?.won));
        run(u,set.slice(0,3))
      };
      if(missed.length)$('rematch').onclick=()=>run(u,shuffle(missed).slice(0,3));
      $('currentGem').onclick=()=>run(u,[u],true)
    }
    function run(origin,set,single=false){
      let index=0,hits=0,earned=0;
      const results=[];
      function trail(){
        return set.map((_,i)=>'<span class="'+(i>=results.length?i===index?'up':'':results[i]?'lit':'lost')+'">'+(results[i]===false?ico('retry'):gem)+'</span>').join('')
      }
      function finish(){
        dialog(hits===set.length?'全对！航线畅通':'挑战完成','<div class="crystalBanner">'+gem+'<strong>'+hits+' / '+set.length+'</strong><span>答对题数</span></div>'+
          '<p>本轮获得 '+earned+' 颗新星晶，累计收集 '+score()+' 颗。</p>'+
          '<div class="trail" aria-hidden="true">'+trail()+'</div>'+results.map((ok,i)=>'<div class="gemReport">'+escape(set[i].topic)+'<span>'+(ok?'答对了':'待重练')+'</span></div>').join('')+
          '<button class="primary" id="again">'+(hits===set.length?'返回星晶挑战':'重练本轮错题')+'</button><button class="quiet" id="resumeLesson">回到课程</button>');
        $('again').onclick=()=>hits===set.length?hub(origin):run(origin,set.filter((_,i)=>!results[i]));
        $('resumeLesson').onclick=close
      }
      function question(){
        const u=set[index],v=single?1:Number(Math.random()<.5);
        const src=v?u.demo.replace(...u.change):u.demo,correct=v?u.alt:u.base;
        const opts=choices(u,v);
        const changed=u.demo.slice(0,u.demo.indexOf(u.change[0])).split('\n').length-1;
        const lead=single?prompt(u,escape)+'，':'';
        dialog(single?'预测输出':'星晶挑战 · '+(index+1)+' / '+set.length,
          (single?'':'<div class="trail" aria-hidden="true">'+trail()+'</div>')+
          '<div class="gemHeader"><strong>'+escape(u.topic)+'</strong><span>'+gem+' '+data.chain+' 连对</span></div>'+
          '<p>'+lead+(u.sql?'查询结果是什么？':'屏幕会显示什么？')+'</p>'+
          (u.sql?'<details class="queryData"><summary>查看数据表</summary><pre>'+escape(u.fixture.setup)+'</pre></details>':'')+
          '<div class="terminal questionCode">'+listing(src,single?changed:-1)+'</div>'+
          '<div class="answers">'+opts.map((s,i)=>'<button><small>'+'ABC'[i]+'</small><code>'+escape(s)+'</code></button>').join('')+'</div>'+
          '<div id="verdict" role="status"></div><div id="evidence"></div><div id="afterGuess"></div>',true);
        const list=document.querySelector('.questionCode .listing'),line=list.querySelector('.marked');
        if(line)list.scrollTop=line.offsetTop-list.offsetTop-list.clientHeight*.35;
        const buttons=[...document.querySelectorAll('.answers button')];
        buttons.forEach((button,i)=>button.onclick=()=>{
          if(button.disabled)return;
          const ok=opts[i]===correct,gained=record(u,ok);
          hits+=Number(ok);earned+=Number(gained);results.push(ok);
          if(!single)document.querySelector('.trail').innerHTML=trail();
          buttons.forEach((b,j)=>{
            b.disabled=true;
            if(opts[j]===correct)b.className='right';
            else if(j===i)b.className='wrong'
          });
          const title=ok?(gained?'答对了，获得 1 颗星晶！':'答对了！这颗星晶已收集'):'再看一下，正确答案是 '+'ABC'[opts.indexOf(correct)]+'。';
          let reason=v?u.effect:u.steps.at(-1)[1];
          if(!ok&&Cinema.id(u)<8){
            const slip=[
              '引号用来标出文字的起点和终点，print 只显示里面的字。','单引号和双引号都不会出现在这两行输出里。',
              '引号里的数字是文字，加号会把它们拼在一起。','第一行是文字拼接，第二行没有引号，要算加法。',
              '第二个 print 给 ship 加了引号，所以它会原样显示这四个字母。','星号表示重复，n 决定要重复几次。',
              'print 只显示计算结果。没有重新赋值，battery 就没有变化。','pilot 没加引号，所以要取出它保存的人名。'
            ][Cinema.id(u)];
            reason=slip+(v&&Cinema.id(u)===0?' '+u.effect:'')
          }
          $('verdict').className=ok?'won':'missed';
          $('verdict').innerHTML='<strong>'+(ok?gem:'')+title+'</strong>'+escape(reason)+(!durable?'<br>本次记录未保存。':'');
          document.querySelector('.gemHeader span').innerHTML=gem+' '+data.chain+' 连对';
          music(ok?'yes':'no');
          $('afterGuess').innerHTML='<button class="quiet" id="proof">'+ico('play')+'看动画验证</button><button class="primary" id="onward">'+(single?'动手试试':index===set.length-1?'查看战报':'下一题')+'</button>';
          $('proof').onclick=()=>{
            document.querySelector('.questionCode').hidden=true;
            $('proof').hidden=true;
            film=Cinema.mount($('evidence'),u,v,{listing,ico,escape});
            film.play();
            $('evidence').scrollIntoView({block:'center'})
          };
          $('onward').onclick=()=>{
            if(single)return practice();
            if(++index===set.length)finish();else question()
          };
          $('afterGuess').scrollIntoView({block:'nearest'})
        })
      }
      question()
    }
    update();
    return {hub,ask:u=>run(u,[u],true),has:u=>data.topics[Cinema.id(u)]?.won}
  }
  return {create,stop,choices,prompt,forBackup:()=>durable?read():data}
})();
