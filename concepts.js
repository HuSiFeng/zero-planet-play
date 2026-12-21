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
  function open(c,{dialog,listing,escape}){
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
