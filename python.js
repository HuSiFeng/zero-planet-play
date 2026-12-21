/* A small, bounded teaching interpreter for this chapter's Python 3 expressions.
   No evaluation of source by the JS runtime. */
const Py = (() => {
  const name=/^[\p{ID_Start}_][\p{ID_Continue}_]*/u;
  const reserved=new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
  const say=(txt)=>{throw new Error(txt)};
  const isStr=a=>typeof a==='string';
  function scan(line){
    let s=line.trim(),tokens=[];
    while(s){
      s=s.trimStart();if(!s||s[0]==='#')break;
      const ch=s[0];
      if('()+*=,-'.includes(ch)){
        tokens.push({k:ch});s=s.slice(1);continue
      }
      if(ch==='"'||ch==="'"){
        s=s.slice(1);let v='';
        while(s&&s[0]!==ch){
          if(s[0]==='\\'){
            s=s.slice(1);
            if(!s)break;
            v+=({n:'\n',t:'\t',"'":"'",'"':'"','\\':'\\'})[s[0]]??('\\'+s[0])
          }else v+=s[0];
          s=s.slice(1)
        }
        if(!s)say('这段文字少了另一半引号。开头和结尾要用相同的英文引号。');
        tokens.push({k:'str',v});s=s.slice(1);continue;
      }
      const num=s.match(/^\d+/);
      if(num){
        if(/^0+\d*[1-9]/.test(num[0]))say('整数前面不用补 0。要保留开头的 0，请把它放进引号。');
        if(num[0].length>12)say('这一章先试试小一点的整数。');
        tokens.push({k:'int',v:Number(num[0])});s=s.slice(num[0].length);continue;
      }
      const id=s.match(name);
      if(id){tokens.push({k:'id',v:id[0]});s=s.slice(id[0].length);continue}
      if('（），‘’“”'.includes(ch))say('换成英文的括号和引号试试。可以点下方的符号键。');
      say('这一章暂时读不懂「'+ch+'」。试试整数、文字、变量、+ 和 *。');
    }
    tokens.push({k:'end'});return tokens
  }
  function combine(a,op,b){
    let x;
    if(op==='+'){
      if(isStr(a)!==isStr(b))say('文字和整数不能直接用 + 相加。要拼文字，两边都加引号。要算加法，两边都去掉引号。');
      x=a+b;
    }else if(op==='-'){
      if(isStr(a)||isStr(b))say('减法用的是数字。先把数字两侧的引号去掉。');
      x=a-b;
    }else if(isStr(a)&&isStr(b)){
      say('重复几次要用整数。把次数两边的引号去掉试试。');
    }else if(isStr(a)||isStr(b)){
      const [s,n]=isStr(a)?[a,b]:[b,a];
      if(n*s.length>500)say('信号太长了。把重复次数调小一点。');
      x=s?s.repeat(Math.max(0,n)):'';
    }else x=a*b;
    if(isStr(x)?x.length>500:!Number.isSafeInteger(x))say('结果太大了，换一组小一点的数字试试。');
    return x;
  }
  function run(src){
    const vars=Object.create(null),out=[],ops=[],refs=[],printed=[];
    let line=0;
    try{
      if(src.length>800||src.split('\n').length>12)say('练习区一次可以运行 12 行、800 个字符。');
      for(const raw of src.split('\n')){
        line++;
        if(!raw.trim()||raw.trim().startsWith('#'))continue;
        if(/^\s/.test(raw))say('这行开头多了空格。先从最左边开始写。');
        const tokens=scan(raw);let p=0;
        const cur=()=>tokens[p],take=k=>cur().k===k&&tokens[p++];
        function atom(){
          if(take('(')){
            const a=expr();
            if(!take(')'))say('括号还没合上，末尾补一个 ) 试试。');
            return a;
          }
          if(take('-')){const a=atom();if(isStr(a))say('文字前面不能加负号。');return -a}
          const lit=take('int')||take('str');
          if(lit){
            let v=lit.v;
            while(lit.k==='str'&&cur().k==='str')v+=tokens[p++].v;
            return v
          }
          const id=take('id');
          if(id){
            if(!(id.v in vars))say('没有找到叫「'+id.v+'」的变量。如果想显示这段文字，请给它加上英文引号。');
            refs.push(id.v);return vars[id.v];
          }
          say('这里还缺一个值。试着填入文字、数字或定义好的变量名。')
        }
        function term(){
          let a=atom();
          while(take('*')){
            if(cur().k==='*')say('这里先用一个 * 做乘法或重复文字。');
            const b=atom();ops.push([a,'*',b]);a=combine(a,'*',b)
          }
          return a;
        }
        function expr(){
          let a=term(),op;
          while((op=take('+')||take('-'))){const b=term();ops.push([a,op.k,b]);a=combine(a,op.k,b)}
          return a
        }
        if(cur().k==='id'&&tokens[1].k==='='){
          const id=tokens[p++].v;p++;
          if(reserved.has(id)||id==='print')say('请换个变量名。这个名字在练习区有特殊用途。');
          vars[id]=expr();
        }else if(cur().v==='print'){
          p++;
          if(!take('('))say('在 print 后面加一对英文括号，把要显示的内容放到里面。');
          const args=[];
          if(cur().k!==')'){
            args.push(expr());
            while(take(',')&&cur().k!==')')args.push(expr())
          }
          if(!take(')'))say('检查一下 print 的括号。括号里的两段内容可以用 + 连接。');
          out.push(args.join(' '));printed.push(args);
        }else if(cur().k==='id'&&cur().v.toLowerCase()==='print')say('Python 区分大小写。请用全小写的 print。');
        else expr();
        if(cur().k!=='end')say('这一行还有多余的符号。看看括号和引号是否都成对。');
      }
      return {out,ops,refs,vars,printed}
    }catch(e){return {error:(line?'第 '+line+' 行 · ':'')+e.message}}
  }
  return {run};
})();
if(typeof module!=='undefined')module.exports=Py;
