// Supplementary courses have their own stable IDs. Existing lessons and saves keep their numbers.
const Courses=(()=>{
  const groups=[
    ['02','Python 核心','变量、容器与函数',CourseCore],
    ['03','常用函数','字符串、列表与字典',CourseFunctions],
    ['04','面向对象','从第一个类到多态',CourseOop],
    ['05','Python 高级','从模块到装饰器链',CourseAdvanced]
  ].map(([num,title,subtitle,rows],g)=>({num,title,subtitle,items:rows.map((row,i)=>{
    const [p,name,topic,rule,src,out,a,b,why,task,solution,goal]=row;
    const book=g===1?['字符串','列表','字典'][i<8?0:i<13?1:2]+'方法':title;
    return {id:num+'-'+i,num,i,title,book,p,name,topic,rule,src,out,a,b,why,task,solution,goal}
  })}));
  const all=groups.flatMap(g=>g.items);
  const clean=s=>s.trim().toLowerCase().replace(/\s+/g,'');
  const hits=(q,term)=>clean([q.title,q.book,q.name,q.rule,q.src,q.task,q.solution].join(' ')).includes(clean(term));
  const earned=state=>all.filter(q=>state.courses?.[q.id]?.done===true).length;
  const xp=state=>earned(state)*10+all.filter(q=>state.courses?.[q.id]?.done===true&&state.courses[q.id].bonus===true).length*5;
  function create({$,ico,listing,escape,dialog,state,persist,music,mark,topics,note,refresh,openList}){
    if(!state.courses||typeof state.courses!=='object')state.courses={};
    const db=state.courses,get=q=>db[q.id]??{},byKey=key=>all.find(q=>q.id===key);
    let selected=null;
    const progress=items=>items.filter(q=>get(q).done).length;
    const selectedGroup=()=>groups.find(g=>g.num===selected);
    const filtered=(tab,term)=>term?all.filter(q=>hits(q,term)):tab===2?all.filter(q=>get(q).pin):tab===3?all.filter(q=>get(q).weak):tab===1?all:[];
    const pin=q=>'<button class="keep" aria-label="收藏'+escape(q.name)+'" aria-pressed="'+!!get(q).pin+'" data-cpin="'+q.id+'">'+ico('pin')+'</button>';
    const refs=q=>escape(q.book)+' · 第 '+q.p+' 页';
    const row=(q,brief=false)=>'<div class="kRow workbookRow"><button data-short="'+q.id+'"><i class="'+(get(q).done?'passed':'')+'">'+(get(q).done?ico('check'):String(q.i+1).padStart(2,'0'))+'</i><span>'+escape(q.name)+'<small>'+(brief?refs(q):'课件 '+q.num+' · '+refs(q))+(get(q).weak?' · 待巩固':get(q).stage?' · 继续练习':get(q).bonus?' · 推理通过':'')+'</small></span></button>'+pin(q)+'</div>';
    function bind(root){
      root.querySelectorAll('[data-cpin]').forEach(b=>b.onclick=()=>{
        const q=byKey(b.dataset.cpin);
        const saved=db[q.id]??={};saved.pin=!saved.pin;persist();music('select');
        b.setAttribute('aria-pressed',get(q).pin);refresh()
      });
      root.querySelectorAll('[data-short]').forEach(b=>b.onclick=()=>study(byKey(b.dataset.short)))
    }
    function display(root){
      const group=selectedGroup(),done=earned(state);
      if(group){
        const {items,num,title}=group;
        const next=items.find(q=>get(q).stage&&!get(q).done)||items.find(q=>!get(q).done);
        root.innerHTML='<div class="courseBar"><button id="allCourses">'+ico('undo')+'全部课件</button><span>'+progress(items)+' / '+items.length+' 节</span></div>'+
          '<div class="textbook color'+num+'"><small>课件 '+num+'</small><b>'+title+'</b>'+
          (next?'<button data-short="'+next.id+'">'+ico('play')+'继续学习 · '+(next.i+1)+'</button>':'<span>全部完成</span>')+'</div>'+
          items.map(q=>row(q,true)).join('');
        $('allCourses').onclick=()=>select(null);
      }else{
        const next=byKey(state.lastCourse);
        root.innerHTML='<section class="courseIntro"><b>课件精练</b><small>'+done+' / '+all.length+' 节</small>'+
          '<span>先预测，再写代码，最后换组数据试试。</span></section>'+
          (next&&!get(next).done?'<button class="resumeShort" data-short="'+next.id+'">'+ico('play')+'继续 · '+escape(next.name)+'</button>':'')+
          groups.map(g=>'<button data-series="'+g.num+'" class="series color'+g.num+'"><span class="bookCover">'+g.num+'</span><span><b>'+g.title+'</b><small>'+g.subtitle+'</small><span class="seriesMeter"><i style="width:'+progress(g.items)*100/g.items.length+'%"></i></span></span><small>'+progress(g.items)+' / '+g.items.length+'</small>'+ico('turn')+'</button>').join('');
        root.querySelectorAll('[data-series]').forEach(b=>b.onclick=()=>select(b.dataset.series))
      }
      bind(root)
    }
    function select(num,lesson){
      selected=num;refresh();window.scrollTo(0,0);
      const target=selectedGroup()?.items[lesson-1];
      if(target)study(target)
    }
    function related(n){
      const qs=all.filter(q=>q.topic===n);
      return qs.length?'<div class="kLinks workbookLinks"><b>课件练习</b><div>'+qs.map(q=>'<button data-short="'+q.id+'">'+escape(q.name)+ico('turn')+'</button>').join('')+'</div></div>':''
    }
    function study(q){
      const s=db[q.id]??={};
      state.lastCourse=q.id;change();
      const spec=CourseLogic.spec(q);
      const revisiting=s.done&&s.weak&&!s.stage;
      let code=s.draft??q.src,mode=s.stage?'edit':revisiting?'done':'guess',feedback='',busy=false;
      let report=null,quizOK=false,bonus=false,firstTry=true;
      const wrongPicks=new Set(),wrongTransfer=new Set();
      function shuffled(values){
        const a=values.slice();
        for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
        return a
      }
      const options=shuffled([q.out,q.a,q.b]);
      let variant=CourseLogic.transfer(q,s.lastProbe===1?0:s.lastProbe===0?1:Math.floor(Math.random()*2));
      let choices=shuffled(variant.choices);
      const next=all[all.indexOf(q)+1];
      function change(){persist();refresh()}
      function errorReport(result){
        const {rows,wrong,note,hint}=result,r=rows[wrong];
        const title=wrong===0?(r.state&&r.out===r.want?'检查程序状态':r.note?'换例检查':'原题'):'换例 '+wrong;
        const difference=!r.err&&r.out!==r.want;
        return '<div class="proofTitle"><b>'+title+'</b><span>'+rows.filter(row=>row.ok).length+' / 3 通过</span></div>'+
          (wrong>0?'<div class="probeChange"><code>'+escape(spec.input)+'</code> → <code>'+escape(r.value)+'</code></div>':'')+
          (difference?'<div class="shortCompare"><div>实际<code>'+escape(r.out||'（无输出）')+'</code></div><div>预期<code>'+escape(r.want)+'</code></div></div>':'')+
          (note?'<div>'+escape(note)+'</div>':'')+
          (r.err&&r.detail?'<details><summary>查看错误详情</summary><code>'+escape(r.detail)+'</code></details>':'')+
          '<div class="probeHint">'+ico('bulb')+escape(hint)+'</div>'
      }
      function review(){
        const sample=variant.value;
        return '<div class="shortWon">'+ico('star')+(report?'3 组验证通过'+escape(feedback):'再练一次')+'</div>'+
          '<div class="proofTitle"><b>换个条件，会输出什么？</b><span id="probeBadge">'+(s.bonus?'再挑战':'首次 +5 XP')+'</span></div>'+
          '<div class="probeChange"><code>'+escape(spec.input)+'</code> → <code>'+escape(sample)+'</code></div>'+
          '<div class="terminal">'+listing(variant.code)+'</div>'+
          '<div class="predictKeys">'+choices.map((v,i)=>'<button data-probe="'+i+'"><code>'+escape(v)+'</code></button>').join('')+'</div>'+
          (s.weak&&!quizOK?'<div class="probeWeak">已加入待巩固。答对本题即可移出。</div>':'')
      }
      function paint(){
        const guess=mode==='guess',edit=mode==='edit';
        dialog(q.name,'<article id="shortLesson">'+
          '<div class="kMeta"><button id="courseBack">'+ico('book')+refs(q)+'</button>'+pin(q)+'</div>'+
          '<div class="shortRail">'+['猜输出','改代码','换例推理'].map((t,i)=>'<span class="'+(i===(guess?0:edit?1:2)?'active':'')+'">'+(i+1)+' '+t+'</span>').join('')+'</div>'+
          (guess?'<p>'+escape(q.rule)+'</p><div class="terminal">'+listing(q.src)+'</div>'+
            '<h3>运行后，屏幕会显示什么？</h3><div class="predictKeys">'+options.map((v,i)=>'<button data-pick="'+i+'"><code>'+escape(v)+'</code></button>').join('')+'</div>':
          edit?'<p class="shortTask">'+escape(q.task)+'</p>'+
            '<div class="editGoal"><b>目标输出</b><code>'+escape(q.goal)+'</code></div>'+
            '<details class="proofHelp"><summary>原题 + 2 组换例 · 怎么判？</summary>保留原例的命名。程序会替换其中一处 <code>'+escape(spec.input)+'</code>，验证换数据后是否仍能正确计算。'+(spec.post?'原题还会检查变量或对象状态。':'')+'</details>'+
            '<textarea id="shortCode" rows="'+Math.max(4,Math.min(11,code.split('\n').length+1))+'" aria-label="修改 Python 代码" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" wrap="off"></textarea>'+
            '<div class="editBar"><button id="shortIndent">缩进</button><button id="shortReset">'+ico('undo')+'还原</button><button id="shortDemo">看提示</button></div>':
            review())+
          '<div role="status" id="shortResult"></div>'+
          (guess?'':edit?'<button class="primary" id="shortRun">'+ico('play')+'运行并检查</button><button id="backPredict" class="quiet">回看原例</button>':
            '<button class="primary" id="shortNext">'+(next?'下一节 · '+escape(next.name):'查看全部课件')+'</button>'+
            '<button class="quiet" id="againShort">从原题重练</button>')+
          '<button class="stationLink" id="shortKnowledge">'+ico('book')+'关联知识<small>'+escape(topics[q.topic].topic)+'</small></button></article>');
        const host=$('shortLesson'),msg=$('shortResult');bind(host);
        $('courseBack').onclick=()=>openList(q.num);
        $('shortKnowledge').onclick=()=>note(topics[q.topic],paint);
        if(guess){
          function nextStep(){
            msg.textContent='答对了！'+q.why;
            host.querySelectorAll('[data-pick]').forEach((el,i)=>{el.disabled=true;if(options[i]===q.out)el.className='shortYes'});
            const to=document.createElement('button');to.className='primary';to.id='shortEdit';to.textContent='动手改一改';
            to.onclick=()=>{mode='edit';paint()};msg.after(to)
          }
          host.querySelectorAll('[data-pick]').forEach((b,i)=>{
            if(wrongPicks.has(i)){b.className='shortNo';b.disabled=true}
            b.onclick=()=>{
              const ok=options[i]===q.out;music(ok?'yes':'no');b.disabled=true;
              if(!ok){
                b.className='shortNo';wrongPicks.add(i);s.weak=true;change();
                msg.textContent=wrongPicks.size===1?'再想想。'+spec.hint:'看看原例。'+q.why;
                msg.scrollIntoView({block:'nearest'});return
              }
              firstTry=false;s.stage=true;mark('guess');refresh();nextStep();$('shortEdit').scrollIntoView({block:'nearest'})
            }
          });
          if(!firstTry)nextStep();
          return
        }
        if(!edit){
          const buttons=host.querySelectorAll('[data-probe]');
          function showResult(){
            buttons.forEach((b,i)=>{b.disabled=true;if(choices[i]===variant.want)b.className='shortYes'});
            host.querySelector('.probeWeak')?.remove();$('probeBadge').textContent='已答对';
            msg.textContent=(bonus?'推理正确，+5 XP！':'推理正确！')+variant.insight;
            const details=document.createElement('details');
            details.className='proofHelp';
            details.innerHTML='<summary>查看三组结果</summary>'+[{value:spec.input,want:q.goal},...spec.cases].map(r=>'<div class="probeCase"><code>'+escape(r.value)+'</code><code>'+escape(r.want)+'</code></div>').join('');
            msg.append(details)
          }
          buttons.forEach((b,i)=>{
            if(wrongTransfer.has(i)){b.disabled=true;b.className='shortNo'}
            b.onclick=()=>{
              if(choices[i]!==variant.want){
                b.disabled=true;b.className='shortNo';wrongTransfer.add(i);s.weak=true;change();music('no');
                msg.textContent=wrongTransfer.size===1?(choices[i]===q.goal?'这是原题的结果。换了输入，再算一次。':'再看变化的那一处。')+spec.hint:variant.insight;
              }else{
                bonus=!s.bonus;s.bonus=true;quizOK=true;s.weak=false;change();music('yes');showResult()
              }
              msg.scrollIntoView({block:'nearest'})
            }
          });
          if(quizOK)showResult();
          $('shortNext').onclick=()=>next?study(next):openList(null);
          $('againShort').onclick=()=>{
            variant=CourseLogic.transfer(q,Number(variant.value===spec.cases[0].value));
            choices=shuffled(variant.choices);mode='guess';firstTry=true;code=q.src;
            wrongPicks.clear();wrongTransfer.clear();quizOK=false;paint()
          };
          return
        }
        const field=$('shortCode'),run=$('shortRun');
        field.value=code;
        function save(){
          code=field.value;s.draft=code;persist();msg.textContent='';msg.className=''
        }
        field.oninput=save;
        $('shortIndent').onclick=()=>{field.setRangeText('    ',field.selectionStart,field.selectionStart,'end');field.focus();save()};
        $('shortReset').onclick=()=>{field.value=q.src;save()};
        $('backPredict').onclick=()=>{mode='guess';paint()};
        $('shortDemo').onclick=()=>{
          const panel=$('shortSample');
          if(panel){panel.remove();$('shortDemo').textContent='看提示';return}
          const section=document.createElement('section');section.id='shortSample';
          $('shortDemo').textContent='收起提示';
          section.innerHTML='<div class="probeHint">'+ico('bulb')+escape(spec.hint)+'</div><details class="proofHelp"><summary>查看参考写法</summary><div class="terminal">'+listing(q.solution)+'</div><button class="quiet" id="useSample">放入编辑器</button></details>';
          msg.before(section);
          const details=section.querySelector('details');
          details.ontoggle=()=>{if(details.open&&section.isConnected){s.weak=true;change();details.scrollIntoView({block:'nearest'})}};
          $('useSample').onclick=()=>{s.weak=true;field.value=q.solution;save();section.remove();$('shortDemo').textContent='看提示';run.scrollIntoView({block:'nearest'})};
          section.scrollIntoView({block:'nearest'})
        };
        run.onclick=async()=>{
          if(busy)return;
          if(!field.value.trim()){msg.textContent='先写一段代码。';return}
          save();busy=true;field.readOnly=true;
          host.querySelectorAll('button').forEach(b=>b.disabled=true);
          run.textContent='检查三组数据…';
          const result=await CourseLogic.run(q,code);
          busy=false;
          if(!host.isConnected||!$('modal').open)return;
          field.readOnly=false;host.querySelectorAll('button').forEach(b=>b.disabled=false);run.textContent='重新运行';
          if(result.error){msg.textContent=result.error;return}
          if(result.ok){
            feedback=s.done?'':' · +10 XP';s.done=true;
            s.lastProbe=Number(variant.value===spec.cases[1].value);
            delete s.draft;delete s.stage;state.lastCourse=next?.id;
            mark('pass');refresh();mode='done';report=result;music('yes');paint();return
          }
          s.weak=true;change();music('no');
          msg.className='shortNotice';msg.innerHTML=errorReport(result);
          msg.scrollIntoView({block:'nearest'})
        }
      }
      paint()
    }
    return {bind,row,related,filtered,display,groups,select,total:all.length}
  }
  return {create,earned,xp,all,groups}
})();
