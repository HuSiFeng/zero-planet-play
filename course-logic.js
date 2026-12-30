// A lesson describes an input fragment, not a required solution. Only that input
// is varied. The original program and both variants run in separate Python scopes.
const CourseLogic=(()=>{
  const rules={'02':ChecksCore,'03':ChecksFunctions,'04':ChecksOop,'05':ChecksAdvanced};
  function spec(q){
    const [input,left,first,right,second,hint,insight,post]=rules[q.num][q.i];
    return {input,hint,insight,post,cases:[{value:left,want:first},{value:right,want:second}]}
  }
  // Recognise complete tokens for the small literal fragments in the workbooks.
  // Treat strings as a unit. Never search in comments, quoted code or part of a number.
  function tokens(source){
    const re=/#.*|(?:[rubf]{1,2})?(?:'''[\s\S]*?'''|"""[\s\S]*?"""|'(?:\\.|[^'\\\r\n])*'|"(?:\\.|[^"\\\r\n])*")|[\p{L}_][\p{L}\p{N}_]*|0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|==|!=|<=|>=|:=|\*\*|\/\/|[-+*/%&|^]=|\S/gu;
    const result=[];
    for(const m of source.matchAll(re)){
      const s=m[0];
      if(s.startsWith('#'))continue;
      const key=/^(['"])/.test(s)?'"'+s.slice(1,-1):s;
      result.push({key,start:m.index,end:m.index+s.length})
    }
    return result
  }
  function locate(source,fragment){
    const text=tokens(source),needle=tokens(fragment),matches=[];
    for(let i=0;i<=text.length-needle.length;i++){
      if(needle.every((v,j)=>text[i+j].key===v.key)){
        matches.push([text[i].start,text[i+needle.length-1].end])
      }
    }
    if(!matches.length&&fragment==='d = {}')return locate(source,'d = dict()');
    return matches
  }
  function plan(q,source){
    const {input,cases,post}=spec(q),matches=locate(source,input);
    const jobs=[{}];
    if(matches.length!==1)return {jobs,ambiguous:matches.length>1};
    if(post)jobs[0].after='try:\n    _orbit_ok = bool('+post+')\nexcept Exception:\n    _orbit_ok = False\nif not _orbit_ok:\n    raise AssertionError("orbit:state")';
    const [start,end]=matches[0];
    for(const {value} of cases)jobs.push({variant:source.slice(0,start)+value+source.slice(end)});
    return {jobs}
  }
  function diff(want,got){
    if(!got)return '没有输出。看看 print 会在什么条件下执行。';
    const a=want.split('\n'),b=got.split('\n');
    const i=Array.from({length:Math.max(a.length,b.length)},(_,j)=>j).find(j=>a[j]!==b[j]);
    if(i===undefined)return '';
    if(a[i]===undefined)return '从第 '+(i+1)+' 行开始多了输出。检查有没有多余的 print。';
    if(b[i]===undefined)return '少了第 '+(i+1)+' 行。检查换行和分支。';
    if(a[i].replace(/\s/g,'')===b[i].replace(/\s/g,''))return '第 '+(i+1)+' 行的空白不同。检查空格、缩进和 print 的分隔符。';
    return a.length+b.length>2?'从第 '+(i+1)+' 行开始不同。':''
  }
  const tips={
    ZeroDivisionError:'除法前先检查分母是否为 0。',
    NameError:'检查变量拼写、大小写和赋值顺序。',
    IndentationError:'检查冒号后的缩进。同一层的语句要对齐。',
    SyntaxError:'检查英文标点、括号、引号和行尾冒号。',
    TypeError:'检查参与运算的类型和函数收到的参数。',
    IndexError:'检查空列表和最后一个有效下标。',
    KeyError:'这个键还不存在。读取前先考虑缺省值。',
    StopIteration:'迭代器里的元素已经取完了。'
  };
  function assess(q,source,plan,results){
    const {input,cases,hint}=spec(q);
    const rows=results.map(([out,err,detail,line],i)=>{
      const value=i?cases[i-1].value:input,want=i?cases[i-1].want:q.goal;
      const state=err==='AssertionError'&&detail==='orbit:state';
      if(state)out=out.replace(/\n+$/,'');
      const ok=!err&&out===want;
      return {ok,value,want,out,err:state?'':err,state,detail,line}
    });
    const first=rows[0];
    if(!first.err&&first.out===first.want&&rows.length===1){
      first.ok=false;
      first.note=(plan.ambiguous?'输入片段出现了多次。':'没有找到题目约定的输入。')+'请在程序中保留一处 '+input+'，让系统能替换它来验证你的算法。'
    }
    // Some invariants (e.g. aliases after clear) legitimately print the same
    // value for every input. Check both the state and that output reads data.
    if(first.ok&&cases.every(c=>c.want===q.goal)){
      const xs=tokens(source);
      if(xs.some((t,i)=>t.key==='print'&&xs[i+1]?.key==='(')&&
         !xs.some((t,i)=>t.key==='print'&&xs[i+1]?.key==='('&&
           !['True','False','None'].includes(xs[i+2]?.key)&&/^[\p{L}_(]/u.test(xs[i+2]?.key))){
        first.ok=false;first.note='请打印变量或判断式，让程序自己得出结果。'
      }
    }
    const wrong=rows.findIndex(r=>!r.ok);
    if(wrong<0)return {ok:true,rows};
    const r=rows[wrong];
    let note=r.note;
    if(!note){
      if(r.err)note=(r.line?'第 '+r.line+' 行 · ':'')+r.err+'　'+(tips[r.err]||r.detail);
      else if(r.state&&r.want===r.out)note='屏幕上的结果对了，再检查题目要求的对象、变量和操作是否真的生效。请保留原例中的命名。';
      else note=(source.trim()===q.src.trim()?'当前还是原例。先按任务改一处。':diff(r.want,r.out))||'';
    }
    return {ok:false,rows,wrong,note,hint}
  }
  async function run(q,code){
    const p=plan(q,code);
    const result=await Lab.run(code,p.jobs);
    if(!result?.results)return {error:result?.error||'运行暂停，请再试一次。'};
    return assess(q,code,p,result.results)
  }
  // The follow-up uses verified program output, never a text-based guess.
  function transfer(q,index){
    const {cases,input,insight}=spec(q),sample=cases[index];
    const code=plan(q,q.solution).jobs[index+1].variant;
    const choices=[...new Set([sample.want,q.goal,cases[1-index].want,q.out,q.a,q.b])].slice(0,3);
    return {input,code,insight,choices,...sample}
  }
  return {spec,plan,assess,run,transfer}
})();
