// Each run gets fresh module state. Tests never share the learner's namespace.
function runLesson(B,job){
  const exercise=job.source, plans=job.tests.map(t=>[t.setup||'',t.after||'',t.stdin||[]]);
  const harness=`
import sys
class Capture:
    def __init__(self):
        self.text = ""
    def write(self, s):
        if len(self.text) + len(s) > 8000:
            raise OverflowError("too much output")
        self.text += s
        return len(s)
    def flush(self):
        pass

def execute_one(setup, after, stdin):
    old = sys.stdout
    log = Capture()
    sys.stdout = log
    def read_line(prompt=""):
        if len(stdin) == 0:
            raise EOFError("no more input")
        return stdin.pop(0)
    scope = {"__name__":"__main__", "input":read_line}
    phase = "setup"
    try:
        if setup:
            exec(setup, scope)
        phase = "work"
        exec(compile(${JSON.stringify(exercise)}, "<learner>", "exec"), scope)
        phase = "test"
        if after:
            exec(after, scope)
        return [log.text.rstrip("\\n"), "", "", ""]
    except BaseException as e:
        where = getattr(e, "lineno", 0) if phase == "work" else 0
        if not where:
            try:
                tb = e.__traceback__
                while tb:
                    if tb.tb_frame.f_code.co_filename == "<learner>":
                        where = tb.tb_lineno
                    tb = tb.tb_next
            except BaseException:
                pass
        return [log.text[:1000], type(e).__name__, str(e)[:500], str(where) if where else ""]
    finally:
        sys.stdout = old
records = []
for params in ${JSON.stringify(plans)}:
    records.append(execute_one(*params))
`
  const id="orbit_"+B.UUID();
  B.run_script(new B.fakeScript(),harness,id,'https://orbit.invalid/main.py',true);
  const result=B.imported[id].records;
  if(!result||result.length!==plans.length)throw new Error('No results');
  return Array.from(result,x=>Array.from(x,v=>String(v)));
}
if(typeof module!=='undefined' && module.exports)module.exports=runLesson;
else{
  self.onmessage=ev=>{
    try{
      const B=self.__BRYTHON__;
      B.brython({indexeddb:false,debug:1,cache:false});
      const results=runLesson(B,ev.data);
      self.postMessage({results});
    }catch(e){
      self.postMessage({engine:String(e?.message||e?.args||e).slice(0,170)})
    }
  };
}
