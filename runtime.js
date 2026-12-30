// All Python stays in an isolated, offline, short-lived worker. Reuse the downloaded engine.
const Lab=(()=>{
  let assets, frame, ready, active, seq=0;
  const originMessage='orbit-runner-2';
  function isolated(){
    let boot, w, timer, epoch=0;
    const stop=()=>{clearTimeout(timer);if(w)w.terminate();w=null};
    addEventListener('message',e=>{
      if(e.source!==parent || !e.data)return;
      const {id,scripts,job}=e.data;
      if(scripts&&!boot){
        boot=URL.createObjectURL(new Blob(scripts,{type:'text/javascript'}));
        parent.postMessage({tag:'orbit-runner-2',init:true},'*');
        return
      }
      stop();epoch++;
      if(!job||!boot)return;
      const generation=epoch;
      function finish(payload){
        if(generation!==epoch)return;
        stop();parent.postMessage({tag:'orbit-runner-2',id,payload},'*')
      }
      try{
        w=new Worker(boot);
        w.onmessage=ev=>finish(ev.data);
        w.onerror=ev=>finish({engine:String(ev.message||'启动失败').slice(0,160)});
        w.postMessage(job);
        timer=setTimeout(()=>finish({timeout:true}),8500)
      }catch(e){finish({engine:String(e)})}
    });
    parent.postMessage({tag:'orbit-runner-2',loaded:true},'*')
  }
  async function load(){
    if(!assets)assets=Promise.all(['vendor/brython.js','vendor/brython_stdlib.js','runner.js'].map(async f=>{
      const r=await fetch(f);if(!r.ok)throw Error('网络中断');const text=await r.text();
      if(text.trim().startsWith('<'))throw Error('资源没有加载');return text+'\n;\n';
    })).catch(e=>{assets=null;throw e});
    const scripts=await assets;
    if(!ready)ready=new Promise((ok,no)=>{
      let frameNode=frame=document.createElement('iframe');
      frame.hidden=true;frame.title='本机 Python 运行环境';frame.setAttribute('sandbox','allow-scripts');
      const timeout=setTimeout(()=>{frameNode.remove();ready=null;no(Error('初始化超时'))},10000);
      window.addEventListener('message',e=>{
        if(e.source!==frameNode.contentWindow||e.data?.tag!==originMessage)return;
        const m=e.data;
        if(m.loaded){
          const init='try{Object.defineProperty(self,"indexedDB",{value:undefined})}catch{};self.__BRYTHON__={brython_path:"https://orbit.invalid/"};\n';
          frameNode.contentWindow.postMessage({scripts:[init,...scripts]},'*')
        }else if(m.init){clearTimeout(timeout);ok()}
        else if(active&&m.id===active.id)active.resolve(m.payload)
      });
      frame.srcdoc='<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\' blob:; worker-src blob:; connect-src \'none\'"><script>('+isolated.toString()+')()<\/script>';
      document.body.append(frame);
    });
    return ready
  }
  let cancelSQL;
  function sql(source,tests){
    cancel();
    return new Promise(resolve=>{
      const w=new Worker('sql-runner.js');
      const timer=setTimeout(()=>finish({error:'查询超时，请检查关联条件。'}),12000);
      function finish(value){clearTimeout(timer);w.terminate();cancelSQL=null;resolve(value)}
      cancelSQL=()=>finish(null);
      w.onmessage=e=>finish(e.data);
      w.onerror=()=>finish({error:'SQLite 未能载入，请刷新重试。'});
      w.postMessage({source,tests})
    })
  }
  function cancel(){
    cancelSQL?.();
    if(active){
      active.resolve({cancel:true});frame?.contentWindow?.postMessage({stop:true},'*');
    }
  }
  async function run(source,tests){
    cancel();
    const id=++seq;
    const ret=await new Promise(resolve=>{
      // The first download can be slow. Only the worker can time out learner code.
      const earlyExit=()=>{if(active?.id===id)active.resolve({loading:true})};
      let timer=setTimeout(earlyExit,20000);
      active={id,resolve(value){clearTimeout(timer);if(active?.id===id)active=null;resolve(value)}};
      load().then(()=>{
        if(active?.id!==id)return;
        clearTimeout(timer);
        timer=setTimeout(earlyExit,12000);
        frame.contentWindow.postMessage({job:{source,tests},id},'*')
      }).catch(earlyExit)
    });
    if(ret?.cancel)return null;
    if(ret?.loading)return {error:'Python 环境还没准备好，暂时无法检查答案。请确认网络连接，稍后再试。'};
    if(ret?.timeout)return {error:'运行超时，已经停止。检查 while 的条件是否会变成 False，或把输入规模减小。'};
    if(!Array.isArray(ret?.results)||ret.results.length!==tests.length||ret.results.some(r=>!Array.isArray(r)||r.length!==4||!r.every(v=>typeof v==='string'))){
       console.warn('Python environment',ret?.engine);
       return {error:'Python 环境没有成功启动。草稿已保留，请刷新页面再试。'}
    }
    return ret
  }
  return {run,sql,cancel,warm:()=>load().catch(()=>{})}
})();
