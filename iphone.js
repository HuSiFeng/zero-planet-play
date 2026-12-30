const Phone=(()=>{
  const native=location.protocol==='file:';
  const standalone=()=>native||navigator.standalone||matchMedia('(display-mode: standalone)').matches;
  const keys=['orbit.academy.2','orbit.crystals.1','orbit.pilot.v1'];
  const $=id=>document.getElementById(id);
  function entry(row){
    return (!standalone()?row('iphoneGuide','launch','添加到 iPhone 主屏幕'):'')+row('backup','base','迁移学习进度','导出 / 导入')
  }
  function snapshot(live){
    return {format:'orbit-save-1',date:new Date().toISOString(),records:live??keys.map(k=>JSON.parse(localStorage.getItem(k)))}
  }
  const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  const integer=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
  const invalid=()=>{throw Error('存档不完整或版本不匹配。请选择零号星球导出的 JSON 文件。')};
  function parse(text){
    const data=JSON.parse(text,(k,v)=>{
      if(['__proto__','constructor','prototype'].includes(k))invalid();
      return v
    });
    if(data?.format!=='orbit-save-1'||!Array.isArray(data.records)||data.records.length!==3)invalid();
    const [db,gems,base]=data.records;
    if(!object(db)||!integer(db.at,499)||!integer(db.mode,3)||!object(db.book))invalid();
    function indexed(o,max,fn){
      if(!object(o))invalid();
      for(const [k,v] of Object.entries(o)){
        if(!integer(+k,max)||String(+k)!==k||!fn(v))invalid()
      }
    }
    function validUnit(v){
      return object(v)&&['solution','src','lab','labResult'].every(k=>v[k]==null||typeof v[k]==='string')&&
        ['step','frame','level','misses'].every(k=>v[k]==null||integer(v[k],1000000))&&
        (v.choice==null||v.choice===-1||integer(v.choice,50))&&
        (!v.lastError||object(v.lastError)&&typeof v.lastError.why==='string')
    }
    indexed(db.book,499,validUnit);
    if(!db.book[db.at]||typeof db.lab!=='string'||typeof db.stdin!=='string')invalid();
    if(db.trip&&(!integer(db.trip.at,499)||db.trip.id!==db.at||!integer(db.trip.mode,3)||!validUnit(db.trip.work)))invalid();
    if(gems!==null){
      if(!object(gems)||!integer(gems.chain,1e8)||!integer(gems.best,1e8))invalid();
      indexed(gems.topics,199,object)
    }
    if(!object(base)||!integer(base.gear,3)||!Array.isArray(base.upgrades)||base.upgrades.length!==4||!base.upgrades.every(v=>integer(v,3))||!object(base.days)||!Object.values(base.days).every(object))invalid();
    indexed(base.trips,4,v=>typeof v==='string');indexed(base.drafts,4,v=>typeof v==='string');
    indexed(base.clean,499,v=>typeof v==='boolean');indexed(base.puzzles,199,v=>typeof v==='boolean');
    // Optional sections keep older exports readable. Validate them before
    // replacing the local save so an incomplete file cannot break the next launch.
    if(base.courses!=null){
      if(!object(base.courses))invalid();
      for(const [key,c] of Object.entries(base.courses)){
        if(!/^0[2-5]-\d+$/.test(key)||!object(c))invalid();
        if(c.draft!=null&&typeof c.draft!=='string')invalid();
        if(!['weak','done','pin','bonus','stage'].every(k=>c[k]==null||typeof c[k]==='boolean'))invalid()
      }
    }
    if(base.flashMemory!=null){
      const m=base.flashMemory;
      if(!object(m)||!integer(m.round,1e9))invalid();
      indexed(m.items,199,t=>object(t)&&integer(t.level,3)&&integer(t.debt,2)&&integer(t.due,1e9)&&integer(t.last,1e9))
    }
    if(base.gates!=null&&(!Array.isArray(base.gates)||base.gates.some(n=>n!==null&&!integer(n,3))))invalid();
    if(base.factory!=null&&(!Array.isArray(base.factory)||base.factory.some(w=>w!==null&&typeof w!=='boolean')))invalid();
    return data.records
  }
  function replace(records){
    const old=keys.map(k=>localStorage.getItem(k));
    try{
      keys.forEach((k,i)=>{if(records[i]==null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(records[i]))})
    }catch(e){
      keys.forEach((k,i)=>{if(old[i]===null)localStorage.removeItem(k);else localStorage.setItem(k,old[i])});
      throw e
    }
  }
  function bind({dialog,bind,save,persist,settings,live,openBackup}){
    bind('iphoneGuide',()=>{
      dialog('安装零号星球','<div id="phoneCard"><img alt="" src="icon-180.png" width="68" height="68"><div><b>零号星球</b><small>iPhone · 主屏幕网页 App</small></div></div>'+
        '<ol class="phoneSteps"><li>在 iPhone 上用 <b>Safari</b> 打开本站，无需登录。</li><li>点页面菜单中的 <b>共享</b>，选择 <b>添加到主屏幕</b>。</li><li>如有 <b>作为网页 App 打开</b> 选项，请保持开启，再点 <b>添加</b>。</li></ol>'+
        '<p class="fine">首次请联网打开。安装后从桌面启动，在设置中确认“可离线学习”。已有进度请先导出，安装后再导入。</p><button class="primary" id="transferNow">迁移学习进度</button>');
      bind('transferNow',backup)
    });
    bind('backup',backup);
    if(openBackup)backup();
    function backup(){
      dialog('迁移学习进度','<p>导出闯关、课件、代码草稿和小游戏进度。请将文件存到 iPhone 的“文件”中。</p>'+
        '<button class="primary" id="exportNow">导出存档</button><p class="fine">在新设备上，从这里选择导出的文件。</p>'+
        '<input type="file" id="backupChoice" accept=".json,application/json" aria-label="导入存档"><div id="backupStatus" role="status"></div>'+
        '<div id="backupPreview" hidden><p>导入会替换本机当前进度。建议先导出本机存档。</p><button class="primary" id="applyNow">确认替换并重新打开</button></div><button class="quiet" id="goSettings">返回设置</button>');
      bind('goSettings',settings);
      const status=$('backupStatus'),file=$('backupChoice'),preview=$('backupPreview');
      bind('exportNow',async()=>{
        try{
          save();persist();
          const json=JSON.stringify(snapshot(live?.()));parse(json);
          if(native&&window.webkit?.messageHandlers?.shareSave){
            window.webkit.messageHandlers.shareSave.postMessage(json);return
          }
          const f=new File([json],'ZeroPlanet-'+new Date().toISOString().slice(0,10)+'.json',{type:'application/json'});
          if(navigator.canShare?.({files:[f]})){
            try{await navigator.share({files:[f]});status.textContent='请确认已存储到“文件”。';return}
            catch(err){if(err.name==='AbortError')return}
          }
          const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();
          setTimeout(()=>URL.revokeObjectURL(a.href),60000);
          status.textContent='请在下载列表或“文件”中查看存档。'
        }catch{status.textContent='无法导出，请确认本机存储可用。'}
      });
      file.onchange=async()=>{
        preview.hidden=true;const chosen=file.files[0];if(!chosen)return;
        try{
          if(chosen.size>12*1024*1024)invalid();
          const records=parse(await chosen.text());
          if(file.files[0]!==chosen)return;
          const [course,,pilot]=records;
          const passed=Object.values(course.book).filter(z=>z.done).length;
          const lessons=Object.values(pilot.courses||{}).filter(c=>c.done).length;
          const gates=(pilot.gates||[]).filter(n=>n>0).length;
          const plants=(pilot.factory||[]).filter(Boolean).length;
          status.textContent='即将导入 · 主线 '+passed+' 关，课件 '+lessons+' 节，星门 '+gates+' 道，星能工厂 '+plants+' 关。';
          preview.hidden=false;
          bind('applyNow',()=>{
            try{replace(records);location.reload()}catch{status.textContent='导入失败，请检查本机存储空间。'}
          })
        }catch{status.textContent='无法读取该存档。请使用本应用导出的 JSON 文件。'}
      }
    }
  }
  return {entry,bind,parse,snapshot,replace}
})();
