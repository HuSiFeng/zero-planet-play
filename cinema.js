// Instructor examples only. Python frames come from trace_examples.py.
// SQL uses clause-by-clause explanations, not a simulated query plan.
const Cinema=(()=>{
  const id=u=>u.trace??u.id;
  function frames(u,v=0){
    if(!u.sql)return orbitTraces[id(u)][v];
    return u.steps.map(([line],i)=>[line+1,'',{},i===u.steps.length-1?(v?u.alt:u.base):''])
  }
  function describe(u,v,seq,i){
    const [line,scope,vars,out]=seq[i],prev=seq[i-1];
    const note=u.steps.find(([l])=>l===line-1)?.[1];
    const code=(v?u.demo.replace(...u.change):u.demo).split('\n')[line-1].trim();
    if(u.sql){
      if(!v)return note;
      const changeLine=u.demo.slice(0,u.demo.indexOf(u.change[0])).split('\n').length;
      return line===changeLine?u.effect:note
    }
    if(v&&id(u)<8)return [
      ['引号圈出的两个字是“你好”。print 只显示这两个字。','第二行没有改，仍然在下一行显示“出发”。'],
      ['第一对引号里的内容换成了“星星”。','单引号也标记文字的边界，屏幕上只留下“月亮”。'],
      ['把“北”和“极”拼在一起，得到“北极”。','“1”和“0”都是文字，拼在一起得到“10”。'],
      ['引号让 1 和 4 变成文字，拼起来显示 14。','10 和 4 是整数，相加也得到 14。两行的计算方式不同。'],
      ['把“晨星”存进名为 ship 的变量。','不加引号就去变量里取值，所以显示“晨星”。','加上引号，显示的就是 ship 这四个字母。'],
      ['现在 n 的值为 4。','把“嗨”重复 4 次，一次显示在同一行。'],
      ['电池有 7 格。','临时加上 2，显示 9。','没有重新赋值，battery 里仍然是 7。'],
      ['把“小夏”交给 pilot。','取出“小夏”，接上“收到”，把结果交给 msg。','取出 msg 的内容，显示“小夏收到”。']
    ][id(u)][line-1];
    const next=seq[i+1]?.[0];
    const prior=scope===prev?.[1]?prev[2]:{};
    if(/^for /.test(code)&&next){
      const round=seq.slice(0,i+1).filter(row=>row[0]===line&&row[1]===scope).length;
      if(next===line+1&&seq[i+1][1]===scope)return '第 '+round+' 轮，取出这一轮的值，执行缩进的代码。';
      if(next>line+1&&seq[i+1][1]===scope)return '循环结束，接着执行第 '+next+' 行。'
    }
    if(/^(if|elif|while) /.test(code)&&next&&next>line+1&&seq[i+1][1]===scope)
      return '条件不成立，跳过下面的缩进块，转到第 '+next+' 行。';
    const accum=/^(\w+) \+= (\w+)$/.exec(code);
    if(accum&&vars[accum[1]]!=null&&prior[accum[1]]!=null&&prior[accum[2]]!=null)
      return accum[1]+' 原来是 '+prior[accum[1]]+'，加上 '+prior[accum[2]]+'，现在是 '+vars[accum[1]]+'。';
    if(!v&&note)return note;
    if(out!==(prev?.[3]||''))return '屏幕新增了输出。看看它和第 '+line+' 行有什么关系。';
    const changed=Object.keys(vars).filter(k=>vars[k]!==prior[k]);
    if(changed.length)return (scope?'在 '+scope+'() 里，':'')+changed.join('、')+' 有了新值。';
    if(next)return '第 '+line+' 行执行完，接下来读第 '+next+' 行。';
    return '运行结束，检查屏幕上留下的内容。'
  }
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Move a copy from the expression to the exact cell that received the value.
  function transfer(root,source,cell,delay){
    if(reduced()||document.body.classList.contains("calm")||!source||!cell.animate)return;
    const a=source.getBoundingClientRect(),b=cell.getBoundingClientRect(),box=root.getBoundingClientRect();
    if(!b.width||a.top<box.top||a.bottom>box.bottom)return;
    const token=document.createElement('b');
    token.className='parcel';token.ariaHidden='true';token.textContent=cell.textContent;
    root.append(token);
    const x=Math.min(box.width-token.offsetWidth-6,Math.max(4,a.left-box.left+(a.width-token.offsetWidth)/2));
    const y=a.top-box.top;
    const endX=Math.min(box.width-token.offsetWidth-4,b.left-box.left);
    const endY=b.top-box.top;
    token.animate([
      {transform:'translate('+x+'px,'+y+'px) scale(.72)',opacity:0},
      {transform:'translate('+x+'px,'+y+'px)',opacity:1,offset:.26},
      {transform:'translate('+endX+'px,'+endY+'px)',opacity:1,offset:.85},
      {transform:'translate('+endX+'px,'+endY+'px)',opacity:0}
    ],{duration:860,delay,easing:'ease-in-out',fill:'backwards'}).finished.then(()=>token.remove(),()=>token.remove());
    cell.animate([{opacity:0},{opacity:1,backgroundColor:'#3a8079'},{opacity:1}],{duration:540,delay:delay+680,fill:'backwards'})
  }
  function mount(host,u,v,{listing,ico,escape,onEnd,onPlay,more},initial=0){
    const seq=frames(u,v),src=v?u.demo.replace(...u.change):u.demo;
    const short=src.split('\n').every(s=>s.replace(/[^\x00-\x7f]/g,'xx').length<=15);
    host.innerHTML='<div class="terminal cinema"><div class="demoBar"><button class="roll"></button><button class="rate" aria-label="切换动画速度">1×</button>'+(more||'')+'</div>'+
      '<div class="studio '+(short?'short':'')+'">'+listing(src)+'<div class="monitor"><div class="screenHead"><i aria-hidden="true"></i>'+(u.sql?'查询结果':'屏幕输出')+'</div><div class="screen"></div></div></div>'+
      '<div class="pockets"></div><div class="filmTrack"><i></i></div></div>'+
      '<section class="explain" aria-live="polite"><div class="stepCount"></div><p></p></section>';
    const $=s=>host.querySelector(s),list=$('.listing'),roll=$('.roll'),speed=$('.rate');
    let at=initial,timer=null,running=false,rate=1,started=false;
    const last=()=>at===seq.length-1;
    function controls(){
      roll.innerHTML=running?ico('pause')+'暂停动画':started&&last()?ico('retry')+'重播动画':ico('play')+(started?'继续播放':'播放动画');
    }
    function pause(){clearTimeout(timer);running=false;controls()}
    function schedule(){
      clearTimeout(timer);
      const delay=Math.min(5400,Math.max(2450,$('.explain p').textContent.length*125));
      timer=setTimeout(()=>{
        if(!host.isConnected||document.hidden)return pause();
        at++;paint(true);
        if(!last())schedule()
      },delay/rate)
    }
    function paint(animate){
      host.querySelectorAll('.parcel').forEach(n=>n.remove());
      const [line,scope,vars,out]=seq[at],previous=seq[at-1],prior=previous?.[1]===scope?previous[2]:{};
      const row=list.children[line-1];
      list.querySelector('.marked')?.classList.remove('marked');
      row.classList.add('marked');list.scrollTop=row.offsetTop-list.offsetTop-(list.clientHeight-row.offsetHeight)/2;
      const pockets=$('.pockets'),screen=$('.screen');
      const items=Object.entries(vars).sort(([a],[b])=>Number(prior[a]===vars[a])-Number(prior[b]===vars[b]));
      pockets.innerHTML=items.length?'<span>'+escape(scope?scope+'()':'变量')+'</span>'+items.map(([k,val])=>'<code class="'+(val===prior[k]?'':'lit')+'">'+escape(k)+' = <b>'+escape(val)+'</b></code>').join(''):'';
      const before=previous?.[3]||'';
      const fresh=out!==before;
      const prefix=fresh?before:out;
      screen.innerHTML=out?escape(prefix)+(fresh?'<b>'+escape(out.slice(prefix.length))+'</b>':''):'<span>暂无输出</span>';
      screen.scrollTop=screen.scrollHeight;
      $('.filmTrack i').style.width=((at+1)*100/seq.length)+'%';
      $('.stepCount').textContent=(at+1)+' / '+seq.length;
      $('.explain p').textContent=describe(u,v,seq,at);
      if(animate){
        const terms=row.querySelectorAll('.str,.num,.var');
        const source=terms.length===1?terms[0]:row.querySelector('code');
        if(fresh)transfer($('.cinema'),source,screen.querySelector('b'),0);
        else if(pockets.querySelector('.lit'))transfer($('.cinema'),source,pockets.querySelector('.lit b'),0)
      }
      if(last())pause();
      controls();onEnd?.(at,last())
    }
    function seek(n){pause();started=true;at=Math.max(0,Math.min(n,seq.length-1));paint(true)}
    function play(){
      if(running)return pause();
      running=true;onPlay?.();
      if(!started||last()){at=0;started=true;paint(true)}
      controls();if(!last())schedule()
    }
    roll.onclick=play;
    speed.onclick=()=>{rate=rate===1?1.5:rate===1.5?.75:1;speed.textContent=rate+'×';if(running)schedule()};
    paint(initial===0);
    return {pause,play,back:()=>seek(at-1),next:()=>seek(at+1)}
  }
  return {mount,frames,id,describe}
})();
