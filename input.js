/* Editing helpers shared by the mission console and the free practice notebook.
   Key buttons operate on a selection without asking the OS for a keyboard. */
const OrbitInput=(()=>{
  const pairs={'(':')','[':']','{':'}','"':'"',"'":"'"};
  const chinese={'（':'(', '）':')', '，':',','：':':','。':'.','；':';','＝':'=','＋':'+','－':'-','＊':'*','！':'!','＜':'<','＞':'>','［':'[','］':']','｛':'{','｝':'}','　':' '};
  const quotes={'“':'”','‘':'’','＂':'＂','＇':'＇'};
  const straight=q=>q==='“'||q==='＂'?'"':"'";
  // A repair is always optional. Skip comments and the contents of quoted strings.
  function fixMarks(code){
    let result='',closing='',i=0;
    while(i<code.length){
      const c=code[i];
      if(closing){
        if(c==='\\'){result+=code.slice(i,i+2);i+=2;continue}
        if(code.startsWith(closing,i)){
          result+=closing==='”'||closing==='＂'?'"':closing==='’'||closing==='＇'?"'":closing;
          i+=closing.length;closing='';continue
        }
        if(c==='\n'&&closing.length===1)closing='';
      }else if(c==='#'){
        let end=code.indexOf('\n',i);if(end<0)end=code.length;
        result+=code.slice(i,end);i=end;continue
      }else if(c==='"'||c==="'"){
        closing=code.startsWith(c.repeat(3),i)?c.repeat(3):c;
        result+=closing;i+=closing.length;continue
      }else if(quotes[c]){
        closing=quotes[c];result+=straight(c);i++;continue
      }else if(chinese[c]){result+=chinese[c];i++;continue}
      result+=c;i++
    }
    return result
  }
  function attach(a,{change,run,undoButton,restoreButton,original,initial,restoreSelection,paint}={}){
    const history=[],forward=[];
    const position=()=>({text:a.value,start:a.selectionStart,end:a.selectionEnd});
    const lineAt=pos=>a.value.slice(0,pos).lastIndexOf('\n')+1;
    const range=(s,e=s)=>a.setSelectionRange(s,e);
    if(initial)range(...initial);
    let current=position(),composing=false,internal=false,previousType='',previousTime=0;
    function push(item){
      if(history.length>=80)history.shift();
      history.push(item);forward.length=0
    }
    function update(write=true){
      current=position();
      if(undoButton)undoButton.disabled=!history.length;
      if(restoreButton)restoreButton.disabled=a.value===original;
      if(paint)paint(write);
      if(write)change?.(a.value)
    }
    // Programmatic replace operations need the same hooks as typing.
    function replace(text,start=a.selectionStart,end=a.selectionEnd,s=start+text.length,e=s,record=true){
      if(a.maxLength>0&&a.value.length-(end-start)+text.length>a.maxLength)return;
      if(record&&text!==a.value.slice(start,end))push(position());
      previousType='';
      const y=a.scrollTop,x=a.scrollLeft;
      a.setRangeText(text,start,end,'end');range(s,e);
      a.scrollTop=y;a.scrollLeft=x;
      internal=true;
      try{a.dispatchEvent(new Event('input',{bubbles:true}))}finally{internal=false}
    }
    function undo(redo=false){
      const from=redo?forward:history,to=redo?history:forward;
      if(!from.length)return;
      const snap=from.pop();to.push(position());
      replace(snap.text,0,a.value.length,snap.start,snap.end,false)
    }
    function indent(unindent){
      const {text,start,end}=position();
      const first=lineAt(start),last=text.indexOf('\n',end>start?end-1:end);
      const block=text.slice(first,last<0?text.length:last);
      let delta=0,i=0,firstDelta=0;
      const next=block.split('\n').map(line=>{
        const d=unindent?-(line.match(/^(?:\t| {1,4})/)?.[0].length||0):4;
        if(!i++)firstDelta=d;
        delta+=d;
        return d<0?line.slice(-d):' '.repeat(d)+line
      }).join('\n');
      if(!delta)return;
      const left=Math.max(first,start+firstDelta);
      replace(next,first,first+block.length,left,Math.max(left,end+delta))
    }
    function newline(){
      const left=a.value.slice(lineAt(a.selectionStart),a.selectionStart);
      const extra=/:\s*(?:#.*)?$/.test(left)?'    ':'';
      replace('\n'+left.match(/^[ \t]*/)[0]+extra)
    }
    function move(back){
      let {text,start,end}=position();
      if(start!==end)return range(back?start:end);
      if(back&&start>0)range(start-(/[\uDC00-\uDFFF]/.test(text[start-1])&&start>1?2:1));
      if(!back&&end<text.length)range(end+(text.codePointAt(end)>65535?2:1))
    }
    function key(k){
      const {text,start,end}=position(),sel=text.slice(start,end);
      if(k==='前移'||k==='后移'){move(k==='前移');paint?.(true);return}
      if(k==='空格')return replace(' ');
      if(k==='换行')return newline();
      if(k==='退格'){
        if(sel)return replace('');
        if(!start)return;
        const pad=/^(?:    )+$/.test(text.slice(lineAt(start),start));
        const n=pad?4:/[\uDC00-\uDFFF]/.test(text[start-1])&&start>1?2:1;
        return replace('',start-n,end+(pairs[text[start-1]]===text[end]&&text[end]?1:0))
      }
      if(!sel&&[']',')','}',"'",'"'].includes(k)&&text[start]===k){range(start+1);paint?.(true);return}
      const open=/^(?:[A-Za-z_]+)?\(\)$/.test(k)||['[]','{}','""',"''"].includes(k)?k.slice(0,-1):k;
      const close=pairs[open.slice(-1)];
      if(close&&(/^[a-zA-Z_]*\($/.test(open)||open.length===1)){
        const inner=sel==='pass'?'':sel;
        return replace(open+inner+close,start,end,start+open.length+inner.length+(inner?1:0))
      }
      replace(k)
    }
    a.addEventListener('compositionstart',()=>{composing=true;current=position();previousType=''});
    a.addEventListener('compositionend',()=>{
      composing=false;if(current.text!==a.value)push(current);update()
    });
    a.addEventListener('beforeinput',e=>{
      if(e.isComposing||composing)return;
      current=position();
      if(!e.cancelable)return;
      if(e.inputType==='insertLineBreak'||e.inputType==='insertParagraph'){e.preventDefault();newline()}
      if(e.inputType==='historyUndo'||e.inputType==='historyRedo'){e.preventDefault();undo(e.inputType==='historyRedo')}
    });
    a.addEventListener('input',e=>{
      if(e.isComposing||composing){paint?.(false);return}
      if(!internal&&current.text!==a.value){
        const now=performance.now(),type=e.inputType;
        const group=type==='insertText'||type==='deleteContentBackward';
        if(!group||previousType!==type||current.start!==previousEnd||now-previousTime>700||current.start!==current.end)push(current);
        previousTime=now;previousType=type;previousEnd=a.selectionEnd
      }
      update()
    });
    let previousEnd=-1;
    a.addEventListener('keydown',e=>{
      if(e.isComposing||composing)return;
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo(e.shiftKey)}
      else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run?.()}
      else if(e.key==='Tab'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();indent(e.shiftKey)}
    });
    if(undoButton)undoButton.onclick=()=>undo();
    if(restoreButton)restoreButton.onclick=()=>{
      if(a.value!==original)replace(original,0,a.value.length,...(restoreSelection||initialFor(original)))
    };
    update(false);
    return {key,undo,indent,replace}
  }
  function initialFor(src){
    const slot=/\bpass\b/.exec(src);
    if(slot)return [slot.index,slot.index+4];
    const empty=src.indexOf('print()');
    if(empty!==-1)return [empty+6];
    return [src.length]
  }
  function keys(container,items,onkey){
    container.replaceChildren(...items.map(k=>{
      const b=document.createElement('button');
      b.type='button';b.className='key';
      b.textContent=/^[a-zA-Z_]+\($/.test(k)?k+')':k.trim();
      b.onmousedown=e=>e.preventDefault();
      b.onclick=()=>onkey(k);
      return b
    }))
  }
  return {attach,keys,initialFor,fixMarks}
})();
if(typeof module!=='undefined')module.exports=OrbitInput;
