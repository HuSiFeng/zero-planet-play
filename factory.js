const Factory=(()=>{
  // Each stage uses the same program on three independent inputs.
  const ops=['n += 1','n *= 2','n -= 1','n //= 2','n %= 3','if n < 5:\n    n += 2','if n % 2 == 0:\n    n *= 2','for i in range(3):\n    n += 1','n *= 3'];
  const levels=[
    ['初次充能',[1,3,5],[2,4,6],1,[1,0,2],[4,6],'每颗都差 1。n += 1 就是 n = n + 1。'],
    ['双倍增幅',[1,3,6],[2,6,12],1,[0,2,1],[3,6],'三颗的目标都是原来的两倍。'],
    ['先后有别',[1,2,4],[4,6,10],2,[1,2,0],[6,9],'试试先加一再翻倍。换个顺序结果会不同。'],
    ['半格补给',[3,6,9],[2,4,5],2,[3,2,0],[9,10],'先向下整除，再补一格。比如 3 // 2 得到 1。'],
    ['余数分流',[4,6,8],[2,1,3],2,[1,0,4],[10,6],'先取除以 3 的余数，再把结果加 1。'],
    ['低电保护',[2,4,5],[8,12,10],2,[1,5,0],[14,15],'先判断哪些小于 5。只有它们先补 2，再让全部翻倍。'],
    ['偶数增幅',[1,2,5],[4,3,12],2,[6,1,0],[10,15],'先加一，新的 n 是偶数时才翻倍。'],
    ['发射倒计时',[1,3,6],[7,11,17],3,[2,1,7,8],[20,6,9],'先循环加 3，再翻倍，最后减 1。']
  ];
  function create({$,ico,escape,units,dialog,music,state,mark,openNote}){
    const topics=units.filter(u=>!u.stage);
    if(!Array.isArray(state.factory))state.factory=[];
    const wins=()=>levels.filter((_,i)=>state.factory[i]===true).length;
    function hub(){
      dialog('星能工厂','<p>拼一段程序，同时给三颗星晶充能。全部达到目标即可过关，每关首次通过 +15 XP。</p>'+
        levels.map(([name],i)=>'<button class="stationLink" data-level-f="'+i+'">'+ico(state.factory[i]?'star':'bolt')+(i+1)+' · '+name+'<small>'+(state.factory[i]?'已完成':'开始')+'</small></button>').join(''));
      $('content').querySelectorAll('[data-level-f]').forEach((b,i)=>b.onclick=()=>play(i))
    }
    function play(i,plan=[]){
      const [name,input,goal,limit,options,refs,hint]=levels[i];
      dialog('星能工厂 · '+(i+1)+' / 8','<div id="factoryDesk"><div class="fTitle"><b>'+name+'</b><button id="fHub">选关</button></div>'+
        '<div id="reactor">'+input.map((v,j)=>'<div><small>输入 '+v+'</small>'+ico('crystal')+'<b>'+v+'</b><span>目标 '+goal[j]+'</span></div>').join('')+'</div>'+
        '<div class="fTitle">按顺序选 '+limit+' 条指令<button id="fClear">清空</button></div><div id="program"></div>'+
        '<div id="opBank">'+options.map(k=>'<button><code>'+escape(ops[k])+'</code></button>').join('')+'</div>'+
        '<p id="fMessage" role="status"></p><button id="ignite" class="primary"></button>'+
        '<details id="fHelp"><summary>提示与知识卡</summary><p>'+hint+'</p>'+refs.map(n=>'<button class="stationLink" data-ref="'+n+'">'+ico('book')+escape(topics[n].topic)+ico('turn')+'</button>').join('')+'</details></div>');
      const desk=$('factoryDesk'),btn=$('ignite'),msg=$('fMessage'),cells=[...$('reactor').children],bank=[...$('opBank').children];
      let busy=false,won=false;
      $('fHub').onclick=hub;
      desk.querySelectorAll('[data-ref]').forEach(b=>b.onclick=()=>openNote(topics[+b.dataset.ref],()=>play(i,plan)));
      function light(values){
        cells.forEach((cell,j)=>{
          const b=cell.querySelector('b');b.textContent=values[j];
          cell.classList.toggle('fMatch',values[j]===goal[j]);
          if(b.animate&&!document.body.classList.contains('calm')&&!matchMedia('(prefers-reduced-motion:reduce)').matches)b.animate([{transform:'scale(1.32)'},{transform:'scale(1)'}],{duration:340})
        })
      }
      function render(){
        light(input);msg.textContent='同一段代码，分别以三个输入作为 n 的初值。';
        $('program').innerHTML=Array.from({length:limit},(_,j)=>'<button '+(plan[j]==null?'disabled':'')+'><span>'+(j+1)+'</span><code>'+escape(ops[plan[j]]??'等待指令')+'</code>'+(plan[j]!=null?ico('close'):'')+'</button>').join('');
        [...$('program').children].forEach((b,j)=>b.onclick=()=>{if(!busy&&!won){plan.splice(j,1);render()}});
        bank.forEach(b=>b.disabled=plan.length===limit);
        btn.innerHTML=ico('play')+'运行程序';btn.disabled=plan.length!==limit
      }
      bank.forEach((b,j)=>b.onclick=()=>{if(!busy&&!won&&plan.length<limit){music('select');plan.push(options[j]);render()}});
      $('fClear').onclick=()=>{if(!busy){won=false;plan=[];render()}};
      btn.onclick=async()=>{
        if(won)return i===levels.length-1?hub():play(i+1);
        if(busy)return;
        busy=true;btn.disabled=true;btn.textContent='正在运行…';msg.textContent='正在读取星晶能量…';light(input);
        const result=await Lab.run(plan.map(k=>ops[k]+'\nprint(n)').join('\n'),input.map(v=>({setup:'n = '+v})));
        if(!desk.isConnected)return;
        const frames=result?.results?.map(([out,err])=>err?[]:out.split('\n').map(Number));
        if(!frames||frames.some(a=>a.length!==limit)){
          msg.textContent=result?.error||'运行中断，请重新试试。';busy=false;btn.disabled=false;btn.textContent='重试';return
        }
        for(let j=0;j<limit;j++){
          if(!desk.isConnected)return;
          const row=$('program').children[j];row.classList.add('executing');
          light(frames.map(a=>a[j]));music('tap');msg.textContent='第 '+(j+1)+' 步，当前能量为 '+frames.map(a=>a[j]).join('、')+'。';
          await new Promise(r=>setTimeout(r,650));row.classList.remove('executing')
        }
        if(!desk.isConnected)return;
        busy=false;btn.disabled=false;
        const miss=frames.findIndex((a,j)=>a.at(-1)!==goal[j]);
        if(miss>=0){
          music('no');msg.textContent='第 '+(miss+1)+' 颗得到 '+frames[miss].at(-1)+'，目标是 '+goal[miss]+'。点已选指令可移除，再试试。';btn.textContent='再运行一次';return
        }
        const old=state.factory[i];won=true;state.factory[i]=true;mark('game');music('yes');
        msg.textContent=old?'三颗全部达标！':'三颗全部达标！获得 15 XP。';
        btn.textContent=i===levels.length-1?'查看通关记录':'下一关 · '+levels[i+1][0]
      };
      render()
    }
    return {hub,wins}
  }
  return {create,levels,ops}
})();
