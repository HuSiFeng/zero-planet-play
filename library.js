const Library=(()=>{
  function create({$,ico,escape,listing,units,db,state,current,reviewList,persist,dialog,navigate,close,music,top,mark,openList}){
    const topics=units.filter(u=>!u.stage),id=Cinema.id;
    const courses=Courses.create({$,ico,listing,escape,dialog,state,persist,music,mark,topics,note,openList,
      refresh:()=>{if($('bookList')&&document.body.dataset.page==='library')list()}});
    const pinned=new Set(Array.isArray(state.pins)?state.pins.filter(n=>Number.isInteger(n)&&topics[n]):[]);
    let tab=0,query='',chapter=0;
    const pin=u=>'<button class="keep" aria-label="收藏'+escape(u.topic)+'" data-pin="'+id(u)+'" aria-pressed="'+pinned.has(id(u))+'">'+ico('pin')+'</button>';
    function bindPins(root){
      root.querySelectorAll('[data-pin]').forEach(b=>b.onclick=()=>{
        const n=+b.dataset.pin;
        if(pinned.has(n))pinned.delete(n);else pinned.add(n);
        state.pins=[...pinned];persist();music('select');
        document.querySelectorAll('[data-pin="'+n+'"]').forEach(el=>el.setAttribute('aria-pressed',pinned.has(n)));
        if(document.body.dataset.page==='library'&&tab===2)list()
      })
    }
    function note(unit,back=null){
      const u=topics[id(unit)],k=Knowledge.get(u);
      const onShelf=document.body.dataset.page==='library';
      const n=id(u),prev=Connections.before[n],after=Connections.after[n];
      const links=(label,ids)=>ids.length?'<div class="kLinks"><b>'+label+'</b><div>'+ids.map(i=>'<button data-link="'+i+'">'+escape(topics[i].topic)+ico('turn')+'</button>').join('')+'</div></div>':'';
      const next=after.length?after.slice(0,3):n<topics.length-1?[n+1]:[];
      dialog(u.topic,'<article class="kNote"><div class="kMeta"><span>第 '+(u.c+1)+' 章 · '+escape(route[u.c].topic)+'</span>'+pin(u)+'</div>'+
        '<p class="kRule">'+escape(k.rule)+'</p>'+
        (u.sql?'<details><summary>示例数据表</summary><pre>'+escape(u.fixture.setup)+'</pre></details>':'')+
        '<div class="terminal">'+listing(k.src)+'<button id="revealOut" aria-expanded="false">'+ico('play')+'想好结果，点此验证</button><pre hidden id="noteOut">'+escape(k.out||'（无输出）')+'</pre></div>'+
        '<p class="kTrap"><b>'+ico('bulb')+' 易错点</b> '+escape(k.trap)+'</p>'+
        '<details class="kRecall"><summary>想一想 · '+escape(k.ask)+'</summary><p>'+escape(k.why)+'</p></details>'+
        links('先修知识',prev)+links(after.length?'后面用在哪':'下一课',next)+
        (prev.length>1?'<button id="connectTry" class="stationLink">'+ico('puzzle')+'组合练习<small>用这几个知识点试一题</small></button>':'')+
        courses.related(n)+
        (back?'<button id="linkBack" class="quiet">返回上一页</button>':'')+
        '<button id="noteGo" class="primary">'+(onShelf?'进入本课':document.body.dataset.page==='flash'?'回到闪练':document.body.dataset.page==='trail'?'回到路线':'回到课程')+'</button></article>');
      bindPins($('content'));courses.bind($('content'));
      const again=()=>note(u,back);
      if(back)$('linkBack').onclick=back;
      $('content').querySelectorAll('[data-link]').forEach(b=>b.onclick=()=>note(topics[+b.dataset.link],again));
      if($('connectTry'))$('connectTry').onclick=()=>{
        const q=Drills.make(u,0,Math.floor(Math.random()*10000)),options=q.options.slice();
        const first=Math.floor(Math.random()*options.length);
        [options[first],options[0]]=[options[0],options[first]];
        dialog('组合练习 · '+u.topic,'<p>'+prev.map(i=>escape(topics[i].topic)).join(' ＋ ')+'</p>'+
          (u.sql?'<details><summary>示例数据表</summary><pre>'+escape(u.fixture.setup)+'</pre></details>':'')+
          '<p>'+escape(q.title)+'</p><div class="terminal">'+listing(q.code)+'</div><div class="kChoices">'+options.map(v=>'<button><code>'+escape(v)+'</code></button>').join('')+'</div><p id="kCheck" role="status"></p><button id="backNote" class="primary">返回知识卡</button>');
        $('backNote').onclick=again;
        $('content').querySelectorAll('.kChoices button').forEach((b,i)=>b.onclick=()=>{
          const ok=options[i]===q.correct;
          b.className=ok?'kYes':'kNo';music(ok?'yes':'no');
          $('kCheck').textContent=(ok?'答对了！':'再想一想。')+q.why;
          if(ok)$('content').querySelectorAll('.kChoices button').forEach(el=>el.disabled=true)
        })
      };
      $('revealOut').onclick=()=>{
        const show=$('noteOut').hidden;
        $('noteOut').hidden=!show;
        $('revealOut').textContent=show?'收起输出':'想好结果，点此验证';
        $('revealOut').setAttribute('aria-expanded',show);
        if(show)$('noteOut').scrollIntoView({block:'nearest'})
      };
      $('noteGo').onclick=()=>onShelf?navigate(u.id,0):close()
    }
    const names=['按章节','全部','收藏','待巩固','课件'];
    function list(){
      const weak=new Set(reviewList().map(id));
      const term=query.trim().toLowerCase();
      const root=$('bookList'),extras=courses.filtered(tab,term);
      $('bookFilters').hidden=!!term;
      $('bookHero').hidden=!!term||tab!==0;
      $('bookCount').hidden=tab===4&&!term;
      $('bookFilters').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
      if(tab===4&&!term){courses.display(root);return}
      const visible=topics.filter(u=>{
        if(term){
          const k=Knowledge.get(u);
          return [u.topic,route[u.c].topic,k.tags,k.src,k.rule].join(' ').toLowerCase().includes(term)
        }
        return [u.c===chapter,true,pinned.has(id(u)),weak.has(id(u))||[2,3].includes(state.flashBook[id(u)])][tab]
      });
      $('bookCount').textContent=(term?'搜索结果':names[tab])+' · '+visible.length+' 个知识点'+(extras.length?' · '+extras.length+' 节课件':'');
      const cards=visible.map(u=>{
        const n=id(u),done=db.book[u.id]?.done;
        return '<div class="kRow"><button data-readtopic="'+n+'"><i class="'+(done?'passed':'')+'">'+(done?ico('check'):String(n+1).padStart(2,'0'))+'</i><span>'+escape(u.topic)+(tab||term?'<small>第 '+(u.c+1)+' 章 · '+escape(route[u.c].topic)+'</small>':'')+'</span></button>'+pin(u)+'</div>'
      }).join('');
      const shorts=extras.map(q=>courses.row(q)).join('');
      root.innerHTML=(term?shorts+cards:cards+shorts)||'<p class="kNone">'+(term?'没有找到，试试「循环」或 print。':tab===2?'点知识点旁的书签，就能在这里找到它。':'暂时没有需要巩固的知识点。')+'</p>';
      root.querySelectorAll('[data-readtopic]').forEach(b=>b.onclick=()=>note(topics[+b.dataset.readtopic]));
      bindPins(root);courses.bind(root)
    }
    function open(){
      const root=$('view');
      tab=0;query='';chapter=current().c;
      root.innerHTML=top('知识库')+'<section class="pane shelf"><label class="bookSearch">'+ico('search')+'<input id="bookQuery" type="search" autocomplete="off" aria-label="搜索知识点" placeholder="搜索知识点和课件，如循环、pop"></label>'+
        '<div id="bookFilters">'+names.map(n=>'<button>'+n+'</button>').join('')+'</div>'+
        '<div id="bookHero"><div class="orb type0"></div><label><span id="chapterNumber"></span><select id="bookChapter" aria-label="选择章节">'+route.map((c,i)=>'<option value="'+i+'">'+(i+1)+' · '+escape(c.topic)+'</option>').join('')+'</select></label><h2 id="bookTitle"></h2></div>'+
        '<div id="bookCount" role="status"></div><div id="bookList"></div></section>';
      $('bookQuery').oninput=e=>{query=e.target.value;list()};
      const change=()=>{
        $('chapterNumber').textContent='第 '+(chapter+1)+' 章  ▾';
        $('bookTitle').textContent=route[chapter].topic;
        $('bookHero').style.setProperty('--h',String((chapter*61+196)%360));
        list()
      };
      $('bookChapter').value=chapter;
      $('bookChapter').onchange=e=>{chapter=Number(e.target.value);change()};
      [...$('bookFilters').children].forEach((b,i)=>b.onclick=()=>{tab=i;if(i===4)return courses.select(null);list()});
      change();window.scrollTo(0,0)
    }
    return {open,note,showCourses:(num,lesson)=>{tab=4;courses.select(num,lesson)}}
  }
  return {create}
})();
