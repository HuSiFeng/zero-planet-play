// Small manipulable examples that complement the current lesson.
const Concepts=(()=>{
  const lessons={
    0:['给电池充电','增加的电量',0,7,3,n=>['energy = 3\nenergy = energy + '+n+'\nprint(energy)',3+n,'先取出原来的 3 格，再把计算结果存回 energy。']],
    1:['分配物资','矿石数量',1,12,7,n=>['ore = '+n+'\nprint(ore // 3)\nprint(ore % 3)',Math.floor(n/3)+'\n'+n%3,'每箱装 3 块，装满 '+Math.floor(n/3)+' 箱，还剩 '+n%3+' 块。']],
    2:['电量岔路口','当前电量',0,10,3,n=>['energy = '+n+'\nif energy >= 5:\n    print("出发")\nelse:\n    print("充电")',n>=5?'出发':'充电',n===5?'刚好等于 5，也满足大于等于的条件。':n>5?'电量足够，执行 if 下面的代码。':'电量不足，跳到 else 分支。']],
    3:['数一数轨道','循环次数',0,6,3,n=>['for i in range('+n+'):\n    print(i)',Array.from({length:n},(_,i)=>i).join('\n'),n?'从 0 开始，到 '+(n-1)+' 停止，正好 '+n+' 次。':'没有任何一轮，所以 print 不会执行。']],
    4:['读取信号','结束位置',0,5,2,n=>['signal = "ORBIT"\nprint(signal[:'+n+'])','ORBIT'.slice(0,n),'切片不包含结束位置，取到 '+n+' 个字符。']],
    5:['背包索引','物品索引',0,3,1,n=>['bag = ["矿石", "电池", "芯片", "天线"]\nprint(bag['+n+'])',['矿石','电池','芯片','天线'][n],'索引从 0 开始，编号 '+n+' 对应第 '+(n+1)+' 件物品。']],
    7:['能量倍增器','传入的数',1,5,2,n=>['def double(x):\n    return x * 2\n\nprint(double('+n+'))',2*n,'把 '+n+' 交给参数 x，返回 '+(2*n)+'，最后由 print 显示。']]
  };
  // Each experiment runs its own small program in the same interpreter as
  // chapter 1. The options only select constants, never arbitrary source.
  const first=[
    {
      name:'轨道广播',task:'调换两行代码，先广播「着陆」，再广播「平安」。',
      picks:[['第一句','平安','着陆']],
      source:a=>a?'print("着陆")\nprint("平安")':'print("平安")\nprint("着陆")',
      target:'着陆\n平安',
      note:a=>a?'两句调换了顺序。每个 print 默认输出一行。':'程序从上往下运行。先改第一句，观察两行的顺序。'
    },
    {
      name:'引号配对',task:'换成一对英文单引号，看看「流星」的显示会不会变。',
      picks:[['引号','双引号','单引号','混用']],
      source:a=>['print("流星")',"print('流星')",`print("流星')`][a],
      target:'流星',check:a=>a===1,error:'引号不匹配',
      note:a=>a===2?'开头和结尾的引号不匹配。换成成对的引号试试。':
        a?'显示的文字没变。单引号和双引号都能标记一段文字。':'这里的双引号标出文字的边界，屏幕只显示里面的字。'
    },
    {
      name:'拼出星名',task:'用两段文字拼出「北极星」，中间不留空格。',
      picks:[['左边','北','北极'],['右边','星','空格＋星']],
      source:(a,b)=>'print("'+(a?'北极':'北')+'" + "'+(b?' ':'')+'星")',
      target:'北极星',
      note:(a,b)=>b?'「星」前的空格也在引号里，会保留在结果中。':'加号把两段文字按顺序接起来，不会自动加空格。'
    },
    {
      name:'合并电量',task:'把 4 格和 6 格电量加起来，得到数字 10。',
      picks:[['写法','都加引号','只加一边','都不加']],
      source:a=>['print("4" + "6")','print("4" + 6)','print(4 + 6)'][a],
      target:'10',error:'类型不匹配',
      note:a=>['加号两边都是文字，所以只是把 4 和 6 拼成了 46。','文字和整数不能直接相加。去掉两边的引号再试。','两个整数相加得到 10。加号的作用取决于两边的类型。'][a]
    },
    {
      name:'呼叫飞船',task:'把飞船改名为「飞鱼」，让屏幕显示新船名。',
      picks:[['船名','极光','飞鱼'],['显示','"ship"','ship']],
      source:(a,b)=>'ship = "'+(a?'飞鱼':'极光')+'"\nprint('+(b?'ship':'"ship"')+')',
      target:'飞鱼',
      note:(a,b)=>b?'不加引号，Python 会读取 ship 存放的船名。':'加上引号，ship 就成了四个固定的字母。'
    },
    {
      name:'节拍信号',task:'每组是「咚咚」两声，试着一共发出四声。',
      picks:[['组数','0','1','2','3']],initial:[1],
      source:a=>'print("咚咚" * '+a+')',
      target:'咚咚咚咚',
      note:a=>a===0?'重复零次得到空字符串。print 仍然会换行。':'重复的是整段「咚咚」。'+a+' 组一共响 '+(a*2)+' 声。'
    },
    {
      name:'电量预估',task:'让第一行预估电量达到 9 格。第二行的原值会变吗？',
      picks:[['加电','1','3','5','6']],
      source:a=>'power = 4\nprint(power + '+[1,3,5,6][a]+')\nprint(power)',
      target:'9\n4',
      note:()=> '只显示结果，没有存回 power，原值仍是 4。'
    },
    {
      name:'着陆报告',task:'切换目的地，再调整顺序，发出「抵达月面」。',
      picks:[['目的地','火星','月面'],['顺序','地点在前','动作在前']],
      source:(a,b)=>'site = "'+(a?'月面':'火星')+'"\nprint('+(b?'"抵达" + site':'site + "抵达"')+')',
      target:'抵达月面',
      note:(a,b)=>b?'site 取出目的地，接在「抵达」后面。改变变量就能复用这句报告。':'加号左侧的内容会先出现。试试把「抵达」移到前面。'
    }
  ];
  function experiment(item,{dialog,listing,escape}){
    const picked=item.picks.map((_,i)=>item.initial?.[i]??0);
    const switches=item.picks.map(([name,...options],row)=>
      '<div class="expRow" role="group" aria-label="'+name+'"><span>'+name+'</span>'+
      options.map((text,i)=>'<button data-row="'+row+'" data-pick="'+i+'" aria-pressed="'+(i===picked[row])+'">'+
        escape(text)+'</button>').join('')+'</div>').join('');
    dialog('实验 · '+item.name,'<section class="firstExp"><p>'+escape(item.task)+'</p>'+
      '<div class="terminal"><div class="expCode"></div>'+
      '<div class="expScreen"><span></span><code></code></div></div>'+
      '<div class="expSwitches">'+switches+'</div>'+
      '<div class="expExplain"><strong></strong><span></span></div>'+
      '<div class="expLive" role="status" aria-atomic="true"></div>'+
      '<button class="expReturn">回到课程</button></section>');
    const box=document.querySelector('#content .firstExp');
    const find=selector=>box.querySelector(selector);
    const code=find('.expCode'),screen=find('.expScreen');
    let prev;
    function update(){
      const src=item.source(...picked),result=Py.run(src);
      const out=result.error?(item.error||result.error):result.out.join('\n');
      const ok=!result.error&&out===item.target&&(!item.check||item.check(...picked));
      const note=item.note(...picked);
      box.dataset.state=result.error?'error':ok?'done':'try';
      const changed=prev?src.split('\n').findIndex((line,i)=>prev[i]!==line):-1;
      code.innerHTML=listing(src,changed);
      prev=src.split('\n');
      const label=result.error?'代码报错':'屏幕输出';
      find('.expScreen span').textContent=label;
      // An empty string printed by print() leaves a blank line.
      const value=out||'（空行）';
      const shown=document.createElement('code');
      shown.textContent=value;
      screen.querySelector('code').replaceWith(shown);
      const feedback=ok?'目标达成':result.error?'再调一调':'观察变化';
      find('.expExplain strong').textContent=feedback;
      find('.expExplain span').textContent=note;
      find('.expLive').textContent=label+'，'+value+'。'+feedback+'。'+note;
    }
    box.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>{
      const row=Number(btn.dataset.row),i=Number(btn.dataset.pick);
      if(picked[row]===i)return;
      picked[row]=i;
      btn.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn));
      update()
    });
    find('.expReturn').onclick=()=>box.closest('dialog').close();
    update()
  }
  function open(c,api){
    const {dialog,listing,escape,u}=api;
    if(c===0&&first[u?.n])return experiment(first[u.n],api);
    const [name,label,min,max,initial,run]=lessons[c];
    dialog('互动演示 · '+name,'<div id="vizCode" class="terminal"></div><div id="vizTrack"></div><label for="knob">'+label+' <b id="knobVal"></b></label><input type="range" id="knob" min="'+min+'" max="'+max+'" value="'+initial+'"><div id="vizNote" aria-live="polite"></div>',true);
    const $=id=>document.getElementById(id);
    function show(){
      const n=+$('knob').value,[code,out,note]=run(n);
      $('knobVal').textContent=n;
      $('vizCode').innerHTML=listing(code,c===2?n>=5?2:4:c===0?1:-1);
      let [items,lit]=[Array.from({length:10},()=>''),(i)=>i<+out];
      if(c===1){items=Array.from({length:12},(_,i)=>Math.floor(i/3)+1);lit=i=>i<n}
      if(c===2){items=['出发','充电'];lit=i=>items[i]===out}
      if(c===3){items=[0,1,2,3,4,5];lit=i=>i<n}
      if(c===4){items=[...'ORBIT'];lit=i=>i<n}
      if(c===5){items=['矿石','电池','芯片','天线'];lit=i=>i===n}
      if(c===7){items=[n,'× 2',out];lit=i=>i===2}
      $('vizTrack').innerHTML=items.map((item,i)=>'<span class="'+(lit(i)?'on':'')+'" style="animation-delay:'+i*.04+'s">'+(c===5?i+' · ':'')+item+'</span>').join('');
      $('vizNote').innerHTML='<div class="output">输出<code>'+escape(out===''?(c===3?'无输出':'空行'):out)+'</code></div><p>'+escape(note)+'</p>'
    }
    $('knob').oninput=show;show()
  }
  return {has:c=>!!lessons[c],open}
})();
