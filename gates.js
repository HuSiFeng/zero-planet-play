// Each gate gives two programs, two inconclusive probes and one distinguishing probe.
// Python executes both candidates on the same inputs. The UI never parses Python.
const Gates=(()=>{
  const pick=items=>items[Math.floor(Math.random()*items.length)];
  function shuffle(values){
    const a=values.slice();
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
    return a
  }
  const missions=[
    ['镜像星云',3,'一个把 n 翻倍，另一个算 n 的平方。哪些数的平方恰好是它的两倍？',()=>{
      const [x,y]=shuffle([1,3,4,5]);
      return {code:['n *= 2','n *= n'],tests:[0,2,x],final:y,
        why:(n,k)=>k?n+' × '+n+' = '+n*n:n+' × 2 = '+n*2}
    }],
    ['临界冰层',14,'留意两个比较符号。恰好等于门槛时，哪一段会加能量？',()=>{
      const t=pick([4,5,6,7]),a=pick([2,3,4]);
      return {code:['>','>='].map(op=>'if n '+op+' '+t+':\n    n += '+a),tests:[t-1,t+1,t],final:pick([t-2,t+2]),
        why:(n,k)=>n+' '+(k?'>=':'>')+' '+t+((k?n>=t:n>t)?' 成立，加 '+a+' 得 '+(n+a):' 不成立，保留 '+n)}
    }],
    ['碎星矿带',10,'把星晶分成等大的包裹。完整的包数和剩下的颗数，有时刚好相等。',()=>{
      const d=pick([3,4,5]);
      return {code:['n //= '+d,'n %= '+d],tests:[d+1,2*d+2,pick([d,d-1,2*d])],final:pick([2*d+1,d+2]),
        why:(n,k)=>n+' ÷ '+d+' 商 '+Math.floor(n/d)+' 余 '+n%d+'，'+(k?'% 取余数':'// 取整数商')}
    }],
    ['双重防线',17,'and 要求两边都成立，or 只需一边成立。找一个只满足一边的数。',()=>{
      const t=pick([2,3,4]),u=t+4;
      return {code:['and','or'].map(op=>'if n > '+t+' '+op+' n < '+u+':\n    n *= 2'),tests:[t+1,u-1,pick([t,u])],final:pick([t-1,u+1]),
        why:(n,k)=>'两个条件'+(n>t&&n<u?'都成立':'只满足一个')+'，'+(k?'or 成立，翻倍':n>t&&n<u?'and 成立，翻倍':'and 不成立，保持原值')}
    }],
    ['回声回廊',20,'range(n) 在进入循环时就定好了。把每轮加的数字写下来，注意 i 从 0 开始。',()=>{
      const [x,y]=shuffle([1,2,4,5]);
      return {code:['1','i'].map(op=>'for i in range(n):\n    n += '+op),tests:[0,3,x],final:y,
        why:(n,k)=>n?'循环 '+n+' 次，'+n+' + ('+Array.from({length:n},(_,i)=>k?i:1).join(' + ')+') = '+(k?n+n*(n-1)/2:n*2):'循环零次，n 仍是 0'}
    }],
    ['引力反转',16,'第一个条件成立后，另一个 if 会重新检查更新后的 n。换成 elif 呢？',()=>{
      const t=pick([5,6,7]),[x,y]=shuffle([t-1,t-2,t-3]);
      return {code:['if','elif'].map(op=>'if n < '+t+':\n    n += 3\n'+op+' n >= '+t+':\n    n *= 2'),tests:[t-4,t+1,x],final:y,
        why:(n,k)=>n>=t?'第一项不成立，第二项使 '+n+' 翻倍':n+' 加 3 变成 '+(n+3)+(k?'，跳过 elif':n+3>=t?'，第二个 if 又让它翻倍':'，还没达到 '+t)}
    }]
  ];
  // Inline art also works in the installed offline app.
  function space(step){
    return '<span class="gateSky gStep'+step+'" aria-hidden="true">'+
      '<span class="gRocks"></span><span class="gPath"></span><span class="gRing"></span>'+
      '<span class="gShip"><svg viewBox="0 0 36 22" shape-rendering="crispEdges">'+
      '<path fill="#ff8759" d="M12 8H5v2H0v2h5v2h7z"/><path fill="#fff7af" d="M12 10H6v2h6z"/>'+
      '<path fill="#627df1" d="M20 8V5h-4V3h-4V1H7v4h2v5h12v2H9v5H7v4h5v-2h4v-2h4v-3h6V8z"/>'+
      '<path fill="#a6baff" d="M12 6h13v2h5v2h4v3h-4v2h-5v2H12v-2H9V8h3z"/>'+
      '<path fill="#fff" d="M13 5h14v2h4v2h3v2h-4v2H13z"/><path fill="#0d1f5a" d="M21 6h7v2h3v3H20V8h1z"/>'+
      '<path fill="#57ffe2" d="M22 7h5v2h-5z"/><path fill="#ffd272" d="M10 7h3v8h-3zM32 9h3v4h-3z"/>'+
      '</svg></span></span>'
  }
  function create({$,ico,escape,syntax,units,dialog,music,state,mark,openNote}){
    const topics=units.filter(u=>!u.stage);
    state.gates=missions.map((_,i)=>{const n=state.gates?.[i];return Number.isInteger(n)&&n>=0&&n<=3?n:0});
    const wins=()=>missions.filter((_,i)=>state.gates[i]>0).length;
    const medals=()=>missions.filter((_,i)=>state.gates[i]===3).length;
    const stars=n=>'<span class="gStars" aria-label="'+n+' 星">'+[1,2,3].map(k=>'<span class="'+(k<=n?'':'dim')+'">'+ico('star')+'</span>').join('')+'</span>';
    const banner=()=>'<button id="gates" class="gateBanner">'+space(1)+'<span><b>星门侦探</b><small>推理挑战 · '+wins()+' / '+missions.length+' 道星门</small></span>'+ico('turn')+'</button>';
    function hub(){
      const first=missions.findIndex((_,i)=>!state.gates[i]);
      const medal=missions.findIndex((_,i)=>state.gates[i]!==3);
      const next=first<0?Math.max(0,medal):first;
      dialog('星门侦探','<div class="gateMenu">'+space(0)+
        '<p>星火号被困在星门前。先找出能区分两段程序的数字，再用星门的回传值推断密码。每一步都能原地重选，三步首次选对可得三星。</p>'+
        '<button class="primary" id="gNext">'+ico('launch')+(first<0?(medal<0?'再来一局':'挑战三星'):'出发')+' · '+missions[next][0]+'</button>'+
        '<div class="gTop"><b>航线 '+wins()+' / '+missions.length+'</b><small>首次通关 +20 XP</small></div>'+
        missions.map(([title],i)=>'<button class="stationLink" data-case="'+i+'"><span>0'+(i+1)+'</span>'+title+stars(state.gates[i]||0)+'</button>').join('')+
        '<p class="fine">通关得一星，三步中有两步首次答对得两星，全部首次答对得三星。每道星门首次三星可获得 1 份基地材料。重玩保留最高星数。</p></div>');
      $('gNext').onclick=()=>play(next);
      $('content').querySelectorAll('[data-case]').forEach((b,i)=>b.onclick=()=>play(i))
    }
    function play(index){
      const [name,ref,hint,make]=missions[index],round=make(),inputs=shuffle(round.tests),secret=pick([0,1]);
      const order=shuffle([0,1]),label=k=>'AB'[order.indexOf(k)];
      let step=0,scanned=null,table=null,answers=[],reward='',note='',loading=false;
      const misses=[new Set(),new Set(),new Set()];
      const grade=()=>Math.max(1,misses.filter(set=>!set.size).length);
      function block(k,choose){
        const tag=choose?'button':'div',wrong=choose&&misses[1].has(k);
        return '<'+tag+' class="gCode'+(wrong?' gWrong':'')+'" '+(choose?'data-g="'+k+'" '+(wrong?'disabled':''):'')+'><b>'+label(k)+'</b><code>'+
          round.code[k].split('\n').map(s=>syntax(s)).join('\n')+'</code>'+
          (index===0&&step<3?'<small>'+(k?'自己乘自己 · 平方':'乘以 2 · 翻倍')+'</small>':'')+'</'+tag+'>'
      }
      function sent(){return '探针回传　'+scanned+' → '+table[scanned][secret]}
      function paint(){
        const end=step===3,final=round.final;
        const question=['用哪个 n 测试，A、B 的结果会不同？','根据回传值，星门运行了哪段代码？','输入 n = '+final+'，运行后 n 是多少？','星门已开启'][step];
        const options=step===0?inputs:step===2?answers:[];
        const feedback=note||[index===0?'两个程序都从同一个 n 开始。算出的数字相同，就无法分辨。':'把同一个 n 代入两段代码，比较最后的 n。','点选符合回传结果的程序。','用刚才找出的程序，算出新的 n。',reward][step];
        dialog('星门侦探 · 0'+(index+1),'<div id="gateDesk">'+
          '<div class="gTop"><b>'+name+'</b><button id="gHub">选关</button></div>'+
          space(step)+'<div class="gRail">'+['发探针','找程序','开星门'].map((s,i)=>'<span class="'+(step===i?'current':step>i?'done':'')+'">'+(step>i?'✓ ':i+1+' ')+s+'</span>').join('')+'</div>'+
          (step===1?'<div class="gSignal">'+sent()+'</div>':'')+
          '<h3>'+question+(end?stars(grade()):'')+'</h3>'+
          (step<2?order.map(k=>block(k,step===1)).join(''):block(secret,false))+
          (end?'<div class="gProof"><b>探针 n = '+scanned+'</b><div>'+order.map(k=>label(k)+' 得到 '+table[scanned][k]).join('　·　')+'</div>'+
            '<b>密码 '+final+' → '+table[final][secret]+'</b><div>'+escape(round.why(final,secret))+(index===1?'。新输入不等于门槛，两段代码此时结果相同。':index===3?'。在这个区间中，or 的两项至少有一项成立。':'')+'</div></div>':'')+
          (options.length?'<div class="gKeys">'+options.map(n=>'<button data-g="'+n+'" '+(misses[step].has(n)?'disabled class="gWrong"':'')+'>'+n+'</button>').join('')+'</div>':'')+
          '<div id="gFeedback" role="status">'+escape(feedback)+'</div>'+
          (end?'<button class="primary" id="gContinue">'+(index+1===missions.length?'查看航线':'下一道 · '+missions[index+1][0])+'</button>':'')+
          '<div class="gTools"><button id="gHint">'+ico(end?'retry':'bulb')+(end?'换题重玩':'线索')+'</button><button id="gRef">'+ico('book')+'相关知识</button></div></div>');
        $('gHub').onclick=hub;
        $('gRef').onclick=()=>openNote(topics[index===3&&step>=2&&secret?18:ref],paint);
        $('gHint').onclick=()=>{if(end)return play(index);$('gFeedback').textContent=step===2?round.why(final,secret)+'。':hint};
        if(end)$('gContinue').onclick=()=>index+1===missions.length?hub():play(index+1);
        $('gateDesk').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>choose(+b.dataset.g))
      }
      async function scan(desk){
        const [a,b]=round.code;
        const result=await Lab.run('start = n\n'+a+'\nprint(n)\nn = start\n'+b+'\nprint(n)',[...inputs,round.final].map(n=>({setup:'n = '+n})));
        if(!desk.isConnected||!$('modal').open)return false;
        if(!result?.results||result.results.some(([out,err])=>err||!/^[-\d]+\n[-\d]+$/.test(out))){
          $('gFeedback').textContent=result?.error||'探针暂时离线，再试一次。';return false
        }
        table=Object.fromEntries(result.results.map(([out],i)=>[inputs[i]??round.final,out.split('\n').map(Number)]));
        return true
      }
      async function choose(v){
        const desk=$('gateDesk');
        if(loading||step>=3||misses[step].has(v))return;
        if(!table){
          loading=true;
          $('gFeedback').textContent='正在运行两段 Python 程序…';
          desk.setAttribute('aria-busy','true');
          desk.querySelectorAll('button:not(#gHub)').forEach(b=>b.disabled=true);
          const ok=await scan(desk);
          loading=false;
          if(!desk.isConnected||!$('modal').open)return;
          desk.removeAttribute('aria-busy');
          desk.querySelectorAll('button').forEach(b=>b.disabled=false);
          if(!ok)return
        }
        const correct=step===0?table[v][0]!==table[v][1]:step===1?v===secret:v===table[round.final][secret];
        if(!correct){
          misses[step].add(v);
          note=step===0?(index===0?order.map(k=>label(k)+' '+round.why(v,k)).join('，')+'。':'输入 '+v+' 时，两段都得到 '+table[v][0]+'。')+'结果相同，还分不出差别，选另一个数试试。':
            step===1?label(v)+' 会得到 '+table[scanned][v]+'。'+round.why(scanned,v)+'，与回传值不同。':
            '再算一步。'+round.why(round.final,secret)+'。';
          const key=desk.querySelector('[data-g="'+v+'"]');
          key.disabled=true;key.classList.add('gWrong');$('gFeedback').textContent=note;music('no');return
        }
        note='';
        if(step===0){scanned=v}
        if(step===1){
          const pair=table[round.final],choices=new Set(pair),ans=pair[secret];
          for(const d of shuffle([-1,1,2,-2,3])){if(choices.size===3)break;if(ans+d>=0)choices.add(ans+d)}
          answers=shuffle([...choices]);
          note=label(secret)+' 匹配！'+round.why(scanned,secret)+'。'
        }
        if(step===2){
          const best=state.gates[index]||0,score=grade();
          state.gates[index]=Math.max(best,score);mark('game');
          reward=[!best?'+20 XP':'',score===3&&best<3?'基地材料 +1':''].filter(Boolean).join('　')||'本关最佳 '+state.gates[index]+' 星，航线已保存。'
        }
        step++;paint();music(step===3?'launch':'select')
      }
      paint()
    }
    return {hub,banner,wins,medals}
  }
  return {create,missions}
})();
