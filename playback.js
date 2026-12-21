// Replay only the two instructor-authored examples. No student code is traced.
const Playback=(()=>{
  const $=id=>document.getElementById(id);
  let timer;
  function stop(){clearInterval(timer);timer=null}
  function open(unit,{dialog,listing,ico,escape}){
    const pair=orbitTraces[unit.trace??unit.id];
    let version=0,step=0;
    dialog('逐行回放','<div class="variants"><button id="original">原示例</button><button id="modified">修改后</button></div>'+
      '<div id="traceCode" class="terminal"></div>'+
      '<div class="track"><span id="frameCount"></span><input aria-label="回放进度" id="scrub" type="range" min="0" step="1"></div>'+
      '<div id="traceInfo" aria-live="polite"></div>'+
      '<div class="player"><button id="prevFrame" class="secondary">上一步</button><button id="autoFrame" class="primary"></button><button id="nextFrame" class="secondary">下一步</button></div>',true);
    const scrub=$('scrub'),play=$('autoFrame');
    function render(){
      const frames=pair[version], [line,scope,vars,out]=frames[step];
      const prev=frames[step-1],prior=prev?.[1]===scope?prev[2]:{};
      const last=step===frames.length-1;
      if(last)stop();
      const list=$('traceCode').firstElementChild;
      list.querySelector('.marked')?.classList.remove('marked');
      const row=list.children[line-1];
      row.classList.add('marked');
      list.scrollTop=row.offsetTop-list.offsetTop-(list.clientHeight-row.offsetHeight)/2;
      scrub.value=step;
      $('frameCount').textContent=(step+1)+' / '+frames.length;
      const tags=Object.entries(vars).map(([name,value])=>'<code class="'+(prior[name]!==value?'changed':'')+'">'+escape(name)+' = '+escape(value)+'</code>').join('');
      $('traceInfo').innerHTML='<div class="traceLine">第 '+line+' 行执行后'+(scope?' · '+escape(scope)+'()':'')+'</div>'+
        (tags?'<div class="values">'+tags+'</div>':'')+
        '<div class="traceOutput">输出<code>'+escape(out||'暂时没有输出')+'</code></div>'+
        (last&&version?'<p>'+escape(unit.effect)+'</p>':'');
      $('prevFrame').disabled=!step;$('nextFrame').disabled=last;
      play.innerHTML=timer?ico('pause')+'暂停':last?ico('retry')+'重播':ico('play')+'播放'
    }
    function seek(i){stop();step=i;render()}
    function select(i){
      version=i;
      $('original').setAttribute('aria-pressed',!i);$('modified').setAttribute('aria-pressed',!!i);
      $('traceCode').innerHTML=listing(i?unit.demo.replace(...unit.change):unit.demo);
      scrub.max=pair[i].length-1;seek(0)
    }
    $('original').onclick=()=>select(0);$('modified').onclick=()=>select(1);
    $('prevFrame').onclick=()=>seek(step-1);
    $('nextFrame').onclick=()=>seek(step+1);
    scrub.oninput=()=>seek(+scrub.value);
    play.onclick=()=>{
      if(timer)return seek(step);
      if(step===pair[version].length-1)step=0;
      timer=setInterval(()=>{step++;render()},1450);render()
    };
    select(0)
  }
  return {open,stop}
})();
