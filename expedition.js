const Expedition=(()=>{
  const levels=[
    ['初次着陆',['.....','S..*G','.....'],'向右走 3 格采集星晶，再走 1 格到旗帜。','move()\nmove()\n','move()\nmove()\nmove()\ncollect()\nmove()'],
    ['回声矿道',['#####','S***G','#####'],'连续采集 3 颗星晶，再走到旗帜。试试 for 循环。','for i in range(2):\n    move()\n    collect()\nmove()','for i in range(3):\n    move()\n    collect()\nmove()'],
    ['冰川转角',['S.*##','##.##','##*.G'],'采集两颗星晶。第一个转角向右转，第二个向左转。','move()\nmove()\ncollect()\nright()\n','for i in range(2):\n    move()\ncollect()\nright()\nfor i in range(2):\n    move()\ncollect()\nleft()\nmove()\nmove()'],
    ['深谷寻宝',['S.*.#','###*#','###.G'],'用 on_gem() 判断脚下有没有星晶，沿小路找齐两颗。','for i in range(3):\n    move()\n    if on_gem():\n        collect()\n','for i in range(3):\n    move()\n    if on_gem():\n        collect()\nright()\nfor i in range(2):\n    move()\n    if on_gem():\n        collect()\nleft()\nmove()'],
    ['终点信标',['S*..*','####.','G.*..'],'穿过峡谷，沿 U 形通道返回下层。尝试定义能重复使用的函数。','def walk(n):\n    for i in range(n):\n        move()\n        if on_gem():\n            collect()\n\nwalk(4)\n','def walk(n):\n    for i in range(n):\n        move()\n        if on_gem():\n            collect()\nwalk(4)\nright()\nwalk(2)\nright()\nwalk(4)']
  ];
  function setup(rows){
    return `_terrain = ${JSON.stringify(rows)}
_x, _y, _face = 0, next(i for i, row in enumerate(_terrain) if "S" in row), 0
_steps = []
_taken = set()
def _emit(op):
    if len(_steps) >= 60:
        raise ValueError("一次最多执行 60 条动作")
    _steps.append(op)
    print("@" + op)
def move():
    global _x, _y
    dx, dy = [(1,0),(0,1),(-1,0),(0,-1)][_face]
    _emit("move")
    _x, _y = _x + dx, _y + dy
    if not (0 <= _x < 5 and 0 <= _y < 3) or _terrain[_y][_x] == "#":
        raise ValueError("前方没有路，检查步数和方向。")
def left():
    global _face
    _face = (_face - 1) % 4
    _emit("left")
def right():
    global _face
    _face = (_face + 1) % 4
    _emit("right")
def on_gem():
    return _terrain[_y][_x] == "*" and (_x,_y) not in _taken
def collect():
    _emit("collect")
    if not on_gem():
        raise ValueError("脚下没有星晶，走到星晶上再采集。")
    _taken.add((_x, _y))`
  }
  function create({$,ico,escape,syntax,dialog,music,state,persist,mark,colors}){
    let job=0;
    const stop=()=>{job++};
    const button=(id,label)=>'<button class="stationLink" id="'+id+'">'+label+'</button>';
    function puzzle(u){
      const key=Cinema.id(u),lines=u.demo.split('\n').filter(s=>s.trim()),order=lines.map((_,i)=>i);
      for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
      if(order.every((x,i)=>lines[x]===lines[i]))order.reverse();
      dialog('代码拼图 · '+u.topic,'<p>还原讲解里的示例，保留原有缩进。点两行交换位置，也可以拖动排序。</p><div class="puzzleTarget">目标输出<code>'+escape(u.base)+'</code></div><div id="pieces"></div><div id="puzzleNote" role="status"></div><button id="assemble" class="primary">检查拼图</button>'+button('tip',ico('bulb')+'提示'),true);
      let pick=-1,miss=0;
      const first=()=>order.findIndex((x,i)=>lines[x]!==lines[i]);
      function paint(){
        const host=$('pieces');
        host.innerHTML=order.map((x,i)=>'<button draggable="true" aria-pressed="'+(i===pick)+'"><small>'+(i+1)+'</small><code>'+syntax(lines[x])+'</code><span>⠿</span></button>').join('');
        [...host.children].forEach((b,i)=>{
          b.onclick=()=>{
            if(pick<0)pick=i;
            else{[order[pick],order[i]]=[order[i],order[pick]];pick=-1}
            music();paint();host.children[i].focus({preventScroll:true})
          };
          b.ondragstart=e=>{e.dataTransfer.setData('text/plain',String(i));pick=i};
          b.ondragover=e=>e.preventDefault();
          b.ondrop=e=>{e.preventDefault();if(pick>=0){order.splice(i,0,order.splice(pick,1)[0]);pick=-1;paint()}}
        })
      }
      paint();
      $('tip').onclick=()=>{const f=first();$('puzzleNote').textContent=f<0?'顺序已就位，点检查试试。':'第 '+(f+1)+' 行应该是 '+lines[f].trim()};
      $('assemble').onclick=()=>{
        const f=first();
        if(f>=0){music('no');$('puzzleNote').textContent='从第 '+(f+1)+' 行开始和示例不同。'+(++miss>1?'点提示查看这一行。':'再看看上下文。');return}
        const old=state.puzzles[key];state.puzzles[key]=true;mark('game');music('yes');
        $('pieces').querySelectorAll('button').forEach(b=>{b.disabled=true;b.draggable=false});
        $('tip').hidden=true;$('puzzleNote').textContent=old?'拼图完成！':'拼图完成！获得 10 XP 和 1 份材料。';
        $('assemble').textContent='完成';$('assemble').onclick=()=>$('modal').close()
      }
    }
    function trips(){
      dialog('豆包探险','<p>用 Python 带豆包收集全部星晶，最后停在旗帜上。首次通过每关可获得 50 XP 和 2 份材料。</p>'+levels.map(([name],i)=>button('walk'+i,ico(state.trips[i]?'check':'launch')+name+'<small>'+['顺序执行','循环','方向','条件','函数'][i]+'</small>')).join(''));
      levels.forEach((_,i)=>$('walk'+i).onclick=()=>mission(i))
    }
    function mission(index){
      stop();
      const [title,rows,desc,initial,answer]=levels[index],grid=rows.join(''),start=grid.indexOf('S');
      dialog('豆包探险 · '+title,'<p>'+desc+'</p><div class="board">'+[...grid].map(c=>'<div class="'+(c==='#'?'rock':'')+'">'+(c==='*'?ico('crystal'):c==='G'?'<span>⚑</span>':'')+'</div>').join('')+
        '<div id="droid" aria-label="豆包"><i></i><b></b></div></div><div id="log" role="status"></div>'+
        '<textarea id="program" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="探险代码" rows="5" maxlength="3000"></textarea>'+
        '<div class="calls">'+['move','collect','left','right'].map((s,i)=>'<button data-call="'+s+'">'+['前进','采集','左转','右转'][i]+'<code>'+s+'()</code></button>').join('')+'</div>'+
        '<button class="primary" id="sendBot">'+ico('play')+'运行程序</button><div class="underLinks"><button id="backTrips">全部任务</button><button id="resetTrip">还原代码</button></div>'+
        '<details><summary>指令说明和参考程序</summary><p>起点朝右，三角指示朝向。move() 前进一格，left()、right() 原地转 90 度，collect() 采集脚下星晶，on_gem() 返回脚下是否有星晶。这些函数由游戏提供。</p><pre>'+escape(answer)+'</pre></details>',true);
      const input=$('program'),board=$('droid').parentNode,bot=$('droid'),log=$('log'),send=$('sendBot');
      const runLabel=send.innerHTML;
      input.value=state.drafts[index]??initial;
      let pos,dir,remaining,won=false,running=false,tries=0;
      function position(){
        bot.style.left=(pos%5)*20+'%';bot.style.top=Math.floor(pos/5)*100/3+'%';
        bot.style.setProperty('--angle',dir*90+'deg');bot.style.setProperty('--eyes',colors[state.gear])
      }
      function reset(){
        pos=start;dir=0;remaining=new Set();
        [...grid].forEach((v,i)=>{if(v==='*'){remaining.add(i);board.children[i].classList.remove('gone')}});
        position();log.textContent='豆包朝右 · 还需采集 '+remaining.size+' 颗'
      }
      reset();
      input.oninput=()=>{state.drafts[index]=input.value;persist();won=false;send.innerHTML=runLabel};
      input.onkeydown=e=>{
        if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();input.setRangeText('    ',input.selectionStart,input.selectionEnd,'end');input.oninput()}
      };
      document.querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>{
        if(running)return;
        const s=input.selectionStart,part=input.value.slice(0,s).split('\n').pop();
        input.setRangeText((part.trim()?'\n':'')+b.dataset.call+'()\n',s,input.selectionEnd,'end');
        input.scrollTop=input.scrollHeight;input.oninput()
      });
      $('backTrips').onclick=trips;
      $('resetTrip').onclick=()=>{if(running)return;input.value=initial;input.oninput();reset()};
      function lock(value){
        running=value;input.readOnly=value;$('resetTrip').disabled=value;
        document.querySelectorAll('[data-call]').forEach(b=>b.disabled=value);
        send.textContent=value?'停止运行':'运行程序'
      }
      send.onclick=async()=>{
        if(won)return index===levels.length-1?trips():mission(index+1);
        if(running){stop();Lab.cancel();lock(false);log.textContent='已停止，可以修改代码。';return}
        const active=++job,valid=()=>active===job&&input.isConnected&&$('modal').open;
        reset();lock(true);$('modal').scrollTop=0;log.textContent='正在读取指令…';
        const ret=await Lab.run(input.value,[{setup:setup(rows)}]);
        if(!valid())return;
        const [out,err,msg,line]=ret?.results?.[0]||['','', '', ''];
        let problem=ret?.error||(!ret?'运行中断':'');
        const commands=out.split('\n').filter(s=>/^@(move|left|right|collect)$/.test(s)).slice(0,60);
        for(const [i,op] of commands.entries()){
          if(!valid())return;
          if(op==='@move'){
            const next=pos+[1,5,-1,-5][dir];
            if(!grid[next]||grid[next]==='#'||Math.abs(next%5-pos%5)>1){problem='前方没有路，检查步数和朝向。';break}
            pos=next
          }else if(op==='@collect'){
            if(!remaining.delete(pos)){problem='脚下没有星晶，先走到星晶上。';break}
            board.children[pos].classList.add('gone');music('select')
          }else dir=(dir+(op==='@left'?3:1))%4;
          position();
          log.textContent='第 '+(i+1)+' 条 · '+op.slice(1)+'() · 还剩 '+remaining.size+' 颗';
          await new Promise(r=>setTimeout(r,state.calm?60:400))
        }
        if(!valid())return;
        lock(false);
        if(!problem&&err)problem=(line?'第 '+line+' 行 · ':'')+(err==='IndentationError'?'请检查缩进。':err==='SyntaxError'?'检查括号、冒号和英文标点。':err==='NameError'?'检查指令名称是否拼写正确。':msg||err);
        if(!problem&&remaining.size)problem='还差 '+remaining.size+' 颗。走到星晶上，再调用 collect()。';
        if(!problem&&grid[pos]!=='G')problem='星晶收齐了，再走到旗帜上！';
        if(problem){log.textContent=problem+(++tries>=2?' 可展开下方参考程序。':'');music('no');return}
        const old=state.trips[index];
        state.trips[index]=input.value;won=true;mark('game');music('yes');
        log.textContent=old?'任务完成！':'任务完成！+50 XP　+2 材料';
        send.textContent=index===levels.length-1?'回到任务列表':'下一个任务'
      }
    }
    return {mission,puzzle,trips,stop}
  }
  return {create,levels,setup}
})();
