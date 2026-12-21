// Each attempt runs in a disposable Worker, each fixture in a fresh SQLite database.
async function runSQL({source,tests}){
  const load=typeof module==='object'?require('./vendor/sql-asm.js'):initSqlJs;
  const SQL=await load();
  return {results:tests.map(t=>{
    const db=new SQL.Database();
    try{
      db.run(t.sql);
      db.run('PRAGMA query_only = ON');
      if(!/^\s*(SELECT|WITH)\b/i.test(source))throw Error('请用 SELECT 或 WITH 开始一条查询。');
      let output=null;
      for(const statement of db.iterateStatements(source)){
        if(output!==null)throw Error('每次请只提交一条查询。');
        output=[];
        while(statement.step()){
          const line=statement.get().map(x=>x===null?'NULL':String(x)).join(' | ');
          if(output.length>=250||line.length>2048)throw Error('结果过大，请检查关联条件或使用 LIMIT。');
          output.push(line)
        }
      }
      return [(output||[]).join('\n'),'','','']
    }catch(e){return ['','SQLite',e.message.slice(0,300),'']}
    finally{db.close()}
  })}
}
if(typeof module==='object')module.exports=runSQL;
else{
  importScripts('vendor/sql-asm.js');
  onmessage=async e=>postMessage(await runSQL(e.data))
}
