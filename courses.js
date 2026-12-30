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
  function create({$,ico,listing,escape,dialog,state,persist,music,mark,topics,note,refresh,openList}){
    if(!state.courses||typeof state.courses!=='object')state.courses={};
    const db=state.courses,get=q=>db[q.id]??{},byKey=key=>all.find(q=>q.id===key);
    let selected=null;
    const progress=items=>items.filter(q=>get(q).done).length;
    const selectedGroup=()=>groups.find(g=>g.num===selected);
    const filtered=(tab,term)=>term?all.filter(q=>hits(q,term)):tab===2?all.filter(q=>get(q).pin):tab===3?all.filter(q=>get(q).weak):tab===1?all:[];
    const pin=q=>'<button class="keep" aria-label="收藏'+escape(q.name)+'" aria-pressed="'+!!get(q).pin+'" data-cpin="'+q.id+'">'+ico('pin')+'</button>';
    const refs=q=>escape(q.book)+' · 第 '+q.p+' 页';
    const row=(q,brief=false)=>'<div class="kRow workbookRow"><button data-short="'+q.id+'"><i class="'+(get(q).done?'passed':'')+'">'+(get(q).done?ico('check'):String(q.i+1).padStart(2,'0'))+'</i><span>'+escape(q.name)+'<small>'+(brief?refs(q):'课件 '+q.num+' · '+refs(q))+(get(q).weak?' · 待巩固':get(q).stage?' · 继续练习':'')+'</small></span></button>'+pin(q)+'</div>';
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
          '<span>先猜输出，再亲手改一处代码。</span></section>'+
          (next&&!get(next).done?'<button class="resumeShort" data-short="'+next.id+'">'+ico('play')+'继续 · '+escape(next.name)+'</button>':'')+
          groups.map(g=>'<button data-series="'+g.num+'" class="series color'+g.num+'"><span class="bookCover">'+g.num+'</span><span><b>'+g.title+'</b><small>'+g.subtitle+'</small><span class="seriesMeter"><i style="width:'+progress(g.items)*100/g.items.length+'%"></i></span></span><small>'+progress(g.items)+' / '+g.items.length+'</small>'+ico('turn')+'</button>').join('');
        root.querySelectorAll('[data-series]').forEach(b=>b.onclick=()=>select(b.dataset.series))
      }
      bind(root)
    }
    function select(num){
      selected=num;refresh();window.scrollTo(0,0)
    }
    function related(n){
      const qs=all.filter(q=>q.topic===n);
      return qs.length?'<div class="kLinks workbookLinks"><b>课件练习</b><div>'+qs.map(q=>'<button data-short="'+q.id+'">'+escape(q.name)+ico('turn')+'</button>').join('')+'</div></div>':''
    }
    function study(q){
      const s=db[q.id]??={};
      state.lastCourse=q.id;change();
      let code=s.draft??q.src,mode=s.stage?'edit':'guess',feedback='',busy=false;
      const options=[q.out,q.a,q.b];
      for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]]}
      const next=all[all.indexOf(q)+1];
      function change(){persist();refresh()}
      function paint(){
        const guess=mode==='guess',edit=mode==='edit';
        dialog(q.name,'<article id="shortLesson">'+
          '<div class="kMeta"><button id="courseBack">'+ico('book')+refs(q)+'</button>'+pin(q)+'</div>'+
          '<div class="shortRail">'+['猜输出','改代码','复盘'].map((t,i)=>'<span class="'+(i===(guess?0:edit?1:2)?'active':'')+'">'+(i+1)+' '+t+'</span>').join('')+'</div>'+
          (guess?'<p>'+escape(q.rule)+'</p><div class="terminal">'+listing(q.src)+'</div>'+
            '<h3>运行后，屏幕会显示什么？</h3><div class="predictKeys">'+options.map((v,i)=>'<button data-pick="'+i+'"><code>'+escape(v)+'</code></button>').join('')+'</div>':
          edit?'<p class="shortTask">'+escape(q.task)+'</p>'+
            '<div class="editGoal"><b>目标输出</b><code>'+escape(q.goal)+'</code></div>'+
            '<textarea id="shortCode" rows="'+Math.max(4,Math.min(11,code.split('\n').length+1))+'" aria-label="修改 Python 代码" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" wrap="off"></textarea>'+
            '<div class="editBar"><button id="shortIndent">缩进</button><button id="shortReset">'+ico('undo')+'还原</button><button id="shortDemo">看参考</button></div>':
            '<div class="shortWon">'+ico('star')+'输出正确'+escape(feedback)+'</div><div class="terminal">'+listing(code)+'</div><div class="editGoal"><b>运行结果</b><code>'+escape(q.goal)+'</code></div><p><b>原例中</b>　'+escape(q.why)+'</p><p><b>这次修改</b>　'+escape(q.task)+'</p>')+
          '<div role="status" id="shortResult"></div>'+
          (guess?'':edit?'<button class="primary" id="shortRun">'+ico('play')+'运行并检查</button><button id="backPredict" class="quiet">回看原例</button>':
            '<button class="primary" id="shortNext">'+(next?'下一节 · '+escape(next.name):'查看全部课件')+'</button>')+
          '<button class="stationLink" id="shortKnowledge">'+ico('book')+'关联知识<small>'+escape(topics[q.topic].topic)+'</small></button></article>');
        const host=$('shortLesson'),msg=$('shortResult');bind(host);
        $('courseBack').onclick=()=>openList(q.num);
        $('shortKnowledge').onclick=()=>note(topics[q.topic],paint);
        if(guess){
          host.querySelectorAll('[data-pick]').forEach((b,i)=>b.onclick=()=>{
            const ok=options[i]===q.out;music(ok?'yes':'no');b.className=ok?'shortYes':'shortNo';b.disabled=true;
            msg.textContent=(ok?'答对了！':'再试一次。')+q.why;
            if(!ok){s.weak=true;change();msg.scrollIntoView({block:'nearest'});return}
            s.stage=true;mark('guess');refresh();
            host.querySelectorAll('[data-pick]').forEach(el=>el.disabled=true);
            const to=document.createElement('button');to.className='primary';to.id='shortEdit';to.textContent='动手改一改';
            to.onclick=()=>{mode='edit';paint()};msg.after(to);to.scrollIntoView({block:'nearest'})
          });
          return
        }
        if(!edit){
          $('shortNext').onclick=()=>next?study(next):openList(null);return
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
          if(panel){panel.remove();return}
          const section=document.createElement('section');section.id='shortSample';
          section.innerHTML='<div class="terminal">'+listing(q.solution)+'</div><button class="quiet" id="useSample">放入编辑器</button>';
          msg.before(section);
          $('useSample').onclick=()=>{field.value=q.solution;save();section.remove();run.scrollIntoView({block:'nearest'})};
          section.scrollIntoView({block:'nearest'})
        };
        run.onclick=async()=>{
          if(busy)return;
          if(!field.value.trim()){msg.textContent='先写一段代码。';return}
          save();busy=true;field.readOnly=true;
          host.querySelectorAll('button').forEach(b=>b.disabled=true);
          run.textContent='正在运行…';
          const result=await Lab.run(code,[{}]);
          busy=false;
          if(!host.isConnected||!$('modal').open)return;
          field.readOnly=false;host.querySelectorAll('button').forEach(b=>b.disabled=false);run.textContent='重新运行';
          if(!result?.results){msg.textContent=result?.error||'运行暂停，请再试一次。';return}
          const [out,err,detail,line]=result.results[0];
          if(!err&&out===q.goal){
            feedback=s.done?'':' · +10 XP';s.done=true;
            s.weak=false;delete s.draft;delete s.stage;state.lastCourse=next?.id;
            mark('pass');refresh();mode='done';music('yes');paint();return
          }
          s.weak=true;change();music('no');
          msg.className='shortNotice';
          msg.textContent=err?(line?'第 '+line+' 行 · ':'')+err+'\n'+detail:
            '这次输出\n'+(out||'（没有输出）')+'\n'+(code===q.src?'还在运行原例。按题目要求改一处再试。':'对照目标检查数值、空格和换行。');
          msg.scrollIntoView({block:'nearest'})
        }
      }
      paint()
    }
    return {bind,row,related,filtered,display,groups,select,total:all.length}
  }
  return {create,earned,all,groups}
})();
