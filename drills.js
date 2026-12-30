// Flash practice reads teaching examples only. It never uses a level's solution or user code.
const Drills = (() => {
  'use strict';
  const choose = (title, code, correct, others, why) => ({
    title, code, correct, options:[correct, ...others], why
  });
  const puzzle = (title, code, parts, why) => ({
    title, code, parts, correct:parts.join(''), options:[], why
  });
  const output = (code, right, wrong, why) => choose('屏幕上会显示什么？', code, right, wrong, why);
  const fill = (goal, code, right, wrong, why) => choose('要显示「'+goal+'」，空位里填什么？', code, right, wrong, why);
  const quote = s => '"'+s+'"';
  const say = s => 'print('+s+')';
  const print = text => say(quote(text));
  const names = ['小鹿','阿青','小羽','可可','小舟','安安'];
  const signals = ['就绪','启程','靠岸','返航','抵达','着陆'];
  const sounds = ['叮','咚','嗖','哒','嘟','咔'];
  const places = ['云港','月湾','灯塔','星河','风谷','雾岛'];

  function start(id, kind, seed) {
    const pick = (list, step = 0) => list[(seed + kind + step) % list.length];
    const word = pick(signals), other = pick(signals, 1), who = pick(names);
    const spot = pick(places), [left,right] = spot;
    const a = 4 + (seed+kind)%4, b = 2 + (seed+kind)%2;
    const sound = pick(sounds), count = 2 + (seed+kind)%3;
    const tag = pick(['tag','port','zone','stop']);
    const stock = pick(['ore','food','water','power']);
    const store = tag+' = '+quote(spot)+'\n';
    const keep = stock+' = '+a+'\n';
    const crew = 'crew = '+quote(who)+'\n';
    const label = who+word;
    switch (id) {
      case 0:
        switch (kind) {
          case 0: return output(print(word),word,[quote(word),'print'],
            'print 把括号里的内容显示出来。引号标出文字的范围，屏幕上只会出现「'+word+'」。');
          case 1: return choose('要显示「'+word+'」，选哪条指令？','',print(word),[say(word),print(other)],
            '把「'+word+'」放进一对英文引号里，再用 print 显示。');
          case 2: return puzzle('拼出显示「'+word+'」的指令','',['print','(',quote(word),')'],
            '先放 print，再用一对圆括号包住带引号的文字。');
          case 3: return choose('右边漏了一个符号，补上它。','print('+quote(word)+'▢',')',['(','"'],
            '引号已经成对，最后还缺一个英文右括号，和 print 后面的左括号配对。');
          case 4: return output(print(word)+'\n'+print(other),word+'\n'+other,[word+other,other+'\n'+word],
            '先执行上面的 print，再执行下面的。每条指令默认显示一行。');
        }
        break;
      case 1:
        switch (kind) {
          case 0: return output("print('"+spot+"')",spot,["'"+spot+"'",quote(spot)],'单引号也能标记文字的范围，输出只有里面的字。');
          case 1: return choose('要显示「'+who+'」，哪句的引号能配成一对？','',"print('"+who+"')",["print('"+who+'")','print("'+who+"')"],
            '开头用英文单引号，结尾也要用英文单引号。');
          case 2: return puzzle('用双引号拼出显示「'+spot+'」的指令','',['print(', '"'+spot, '"', ')'],
            '文字前后的两个英文双引号属于同一对。');
          case 3: return choose('补上与开头相配的引号。',"print('"+who+"▢)","'",['"','’'],
            '左边是英文单引号。右边也要用相同的直引号，弯引号会让程序报错。');
          case 4: return output(print(word)+"\nprint('"+word+"')",word+'\n'+word,[word,quote(word)+"\n'"+word+"'"],
            '两条指令使用的引号不同，但包住的是相同的文字，所以两行内容一样。');
        }
        break;
      case 2:
        switch (kind) {
          case 0: return output(say(quote(left)+' + '+quote(right)),spot,[left+' '+right,right+left],
            '加号把两边的文字按从左到右的顺序接在一起，中间不会多出空格。');
          case 1: return choose('哪行会显示「'+spot+'」？','',say(quote(left)+' + '+quote(right)),
            [say(quote(right)+' + '+quote(left)),print(left+'+'+right)],'加号放在两段文字中间才表示拼接。写在引号里，它会直接显示。');
          case 2: return puzzle('先写「'+left+'」，再接「'+right+'」','',['print(',quote(left),'+',quote(right),')'],
            '分别用引号包住两段文字，再用 + 把它们连起来。');
          case 3: return fill(spot,say(quote(left)+' + ▢'),quote(right),[quote(spot),quote(left)],
            '前半段已经写好了，只需要接上「'+right+'」。');
          case 4: return output(say(quote(a)+' + '+quote(b)),''+a+b,[String(a+b),''+b+a],
            '两边都有引号，数字在这里也是文字。把 '+a+' 和 '+b+' 接在一起就得到 '+a+b+'。');
        }
        break;
      case 3:
        switch (kind) {
          case 0: return output(say(a+' + '+b),String(a+b),[''+a+b,a+' + '+b],
            '两个整数直接相加，算出 '+(a+b)+' 后才交给 print。');
          case 1: return choose('要算出 '+a+' 加 '+b+' 的总数，选哪句？','', say(a+' + '+b),
            [say(quote(a)+' + '+quote(b)),print(a+' + '+b)],'做加法时两个数都不要加引号，才能算出总数。');
          case 2: return puzzle('按 '+a+' 加 '+b+' 的顺序拼算式并显示结果','',['print(',String(a),'+',String(b),')'],
            '括号里先算 '+a+' + '+b+'，再把结果 '+(a+b)+' 显示出来。');
          case 3: return choose('让两个整数相加，空位里填什么？',say(a+' + ▢'),String(b),[quote(b),quote(a)],
            '加号左边已经是整数，右边也要填不带引号的整数。');
          case 4: return output(say(quote(a)+' + '+quote(b))+'\n'+say(a+' + '+b),a+''+b+'\n'+(a+b),
            [(a+b)+'\n'+a+b,(a+b)+'\n'+(a+b)],'第一行的数字在引号里，按文字拼接。第二行直接写数字，做加法。');
        }
        break;
      case 4:
        switch (kind) {
          case 0: return output(store+say(tag),spot,[tag,quote(spot)],'等号把「'+spot+'」存进 '+tag+'。显示变量时会取出它保存的值。');
          case 1: return fill(spot,store+'print(▢)',tag,[quote(tag),quote(other)],
            '变量名要直接写。加上引号就只会显示名字本身。');
          case 2: return puzzle('拼一行，显示变量里的地名',store+'▢',['print','(',tag,')'],
            '上面已经保存了地名，print 需要的是变量名 '+tag+'。');
          case 3: return choose('想显示地名，哪行能修好最后一句？',store+print(tag),say(tag),[print(tag),say(tag.toUpperCase())],
            '去掉变量名两边的引号，并保持原来的大小写。');
          case 4: return output(store+print(tag)+'\n'+say(tag),tag+'\n'+spot,[spot+'\n'+spot,spot+'\n'+tag],
            '第一次有引号，直接显示 '+tag+'。第二次读取变量，显示「'+spot+'」。');
        }
        break;
      case 5: {
        const wave = sound.repeat(count);
        switch (kind) {
          case 0: return output(say(quote(sound)+' * '+count),wave,[sound+count,sound.repeat(count+1)],
            '星号让左边的文字连续出现 '+count+' 次。');
          case 1: return choose('哪行能连续显示「'+wave+'」？','',say(quote(sound)+' * '+count),
            [say(quote(sound)+' + '+quote(count)),say(quote(sound)+' * '+(count-1))],'用 * 重复文字，右边的整数就是重复次数。');
          case 2: return puzzle('先放声音，再乘次数，显示「'+wave+'」','',['print(',quote(sound),'*',String(count),')'],
            '左边写声音，右边写次数，星号把它们连起来。');
          case 3: return fill(wave,say(quote(sound)+' * ▢'),String(count),[quote(count),String(count+1)],
            '重复次数要写成整数。加上引号就成了文字，两个字符串不能相乘。');
          case 4: return output('n = '+count+'\n'+say(quote(spot)+' * n'),spot.repeat(count),
            [left.repeat(count)+right.repeat(count),spot+count],'每次重复的是整个「'+spot+'」，一共重复 '+count+' 次。');
        }
        break;
      }
      case 6:
        switch (kind) {
          case 0: return output(keep+say(stock+' + '+b),String(a+b),[String(a),''+a+b],
            '先取出 '+stock+' 的值 '+a+'，再加 '+b+'，得到 '+(a+b)+'。');
          case 1: return choose('要显示增加 '+b+' 后的数量，选哪句？',keep+'▢',say(stock+' + '+b),
            [say(stock),say(quote(stock)+' + '+quote(b))],'直接写变量名才能读到库存，再加上新增的数量。');
          case 2: return puzzle('先取出库存，再加 '+b+' 并显示',keep+'▢',['print(',stock,'+',String(b),')'],
            '用变量保存原来的数量，算式里的加号连接两个整数。');
          case 3: return fill(String(a+b),keep+say(stock+' + ▢'),String(b),[String(a+b),quote(b)],
            '还差 '+b+'，所以加 '+b+'。把总数再加上去会多算原有库存。');
          case 4: return output(keep+say(stock+' + '+b)+'\n'+say(stock),(a+b)+'\n'+a,[(a+b)+'\n'+(a+b),a+'\n'+a],
            '第一个 print 只显示加法结果。没有给 '+stock+' 重新赋值，它仍然是 '+a+'。');
        }
        break;
      case 7:
        switch (kind) {
          case 0: return output(crew+say('crew + '+quote(word)),label,['crew'+word,word+who],
            'crew 先取出「'+who+'」，再把固定文字「'+word+'」接到后面。');
          case 1: return fill(label,crew+say('▢ + '+quote(word)),'crew',[quote('crew'),quote(spot)],
            '这里要用变量读取人名，换了人名也不用改第二行。');
          case 2: return puzzle('拼出广播「'+label+'」',crew+'▢',['print(','crew','+',quote(word),')'],
            '先读 crew，再用加号接上引号里的消息。');
          case 3: return choose('最后一行该怎么改才能显示「'+label+'」？',crew+say('"crew" + '+quote(word)),
            say('crew + '+quote(word)),[say(quote(word)+' + crew'),print('crew'+word)],
            'crew 需要取值，所以去掉它的引号。固定消息仍要保留引号。');
          case 4: return output(crew+'msg = '+quote(word)+' + crew\nprint(msg)',word+who,[label,word+'crew'],
            '加号左边的「'+word+'」在前，crew 里的人名接在后面。msg 保存了整条广播。');
        }
    }
  }

  // Use one code line per puzzle. The indentation belongs to the gap, not to a tile.
  function splitLine(line) {
    const assignment = line.match(/^(.+?)( (?:\+?=) )(.+)$/);
    if (assignment) {
      const [,name,sign,value] = assignment;
      const group = value.match(/^(\[|\{)(.+)(\]|\})$/);
      if (group) return [name,sign,...group.slice(1)];
      return [name,sign,value];
    }
    const condition = line.match(/^(if )(.+?)( (?:in|<=|<|>=|>|==|is|!=) )(.+)(:)$/);
    if (condition) return condition.slice(1);
    const loop = line.match(/^(for )(.+?)( in )(.+)(:)$/);
    if (loop) return loop.slice(1);
    const call = line.match(/^(.+?\()(.+)(\):?)$/);
    if (call) {
      const [,fn,args,end] = call;
      const nested = args.match(/^(\w+\.?\w*[\[(])(.+)([\])])$/);
      return nested ? [fn,...nested.slice(1),end] : [fn,args,end];
    }
    const ret = line.match(/^(return |yield )(.+)$/);
    if (ret) return ret.slice(1);
    const first = line.indexOf(' ') + 1;
    return [line.slice(0,first),line.slice(first)];
  }
  function sqlParts(id, alt) {
    switch (id) {
      case 180: return ['SELECT ', alt?'val':'id','\nFROM ','readings'];
      case 184: return ['WHERE ','val ',alt?'>=':'>',' 5'];
      case 188: return ['ORDER BY ','val DESC, ','id ASC','\nLIMIT ',alt?'2':'1'];
      case 192: return ['SELECT site, ',alt?'COUNT':'SUM','(',alt?'*':'val',') FROM readings'];
      case 196: return ['SELECT ','r.id, ','c.',alt?'site':'name'];
      case 200: return ['WHERE val = (','SELECT ',alt?'MIN':'MAX','(val) ','FROM readings',')'];
    }
  }
  // Match only real language constructs present in the example. Specify the
  // intended operation, so two functions that happen to agree on this input
  // (for instance max and min) never count as interchangeable answers.
  const repairs = [
    ['nonlocal','global','local','修改外层函数的变量','nonlocal 让赋值作用于外层函数中已有的变量。'],
    ['yield','return','break','交出一个值并暂停函数','yield 会保留执行位置，下次继续。return 则会结束这次调用。'],
    ['finally','else','except','不论成功或异常都执行清理','finally 中的代码在离开 try 时执行，包括遇到 return 时。'],
    ['except','else','finally','捕获指定的异常','except 后面跟要捕获的异常类型，比如 ValueError。'],
    ['assert','raise','print','断言条件必须成立','assert 在条件为假时触发 AssertionError，帮助你发现回归。'],
    ['classmethod','property','staticmethod','把类本身作为第一个参数传入','classmethod 自动把调用这个方法的类传给 cls。'],
    ['property','classmethod','staticmethod','让读取属性时自动调用方法','property 让我们能像读取属性一样获得方法的返回值。'],
    ['__len__','__init__','__str__','让 len 识别这个对象','len 会调用类的 __len__ 方法来获得长度。'],
    ['__init__','__len__','__repr__','创建实例时初始化它的属性','__init__ 会在创建实例时收到新对象 self。'],
    ['with','try','while','离开代码块时自动完成清理','with 在退出时调用上下文管理器的退出方法，适合管理文件。'],
    ['break','continue','pass','立即退出这一层循环','break 结束当前循环，continue 只跳到下一轮。'],
    ['continue','break','pass','跳过当前轮的剩余操作','continue 直接进入下一轮，不会提前结束整个循环。'],
    ['Counter','set','list','按元素分别统计出现次数','Counter 记录每个元素的出现次数，查不到时返回 0。'],
    ['appendleft','append','pop','把新元素放到队首','appendleft 放在最左侧，append 则放在最右侧。'],
    ['bisect_left','bisect_right','index','找到相同值最左边的插入位置','bisect_left 返回的下标在所有相等元素之前。'],
    ['bisect_right','bisect_left','index','找到相同值最右边的插入位置','bisect_right 返回的下标在所有相等元素之后。'],
    ['bool','int','str','把一个值转换为布尔值','bool 会按真假规则把当前值转换为 True 或 False。'],
    ['sqrt','ceil','floor','计算正平方根','math.sqrt 会得到非负数的平方根。'],
    ['ceil','round','floor','向上取整','ceil 返回大于或等于原数的最小整数。'],
    ['floor','round','ceil','向下取整','floor 返回小于或等于原数的最大整数。'],
    ['or','and','not','让两项至少满足一项','两个布尔值中只要有一个是 True，or 的结果就是 True。'],
    ['and','or','not','要求两个条件同时成立','两个条件都为 True 时，and 才会得到 True。'],
    ['enumerate','zip','range','同时取出序号和元素','enumerate 把每个元素配上序号，第二个参数指定起始值。'],
    ['zip','enumerate','range','把多列数据按位置配对','zip 取出各列同一位置的值，默认在最短的一列结束时停下。'],
    ['lambda','def','return','在 key 参数里写一个匿名函数','lambda 后面列出参数，冒号后给出计算排序依据的表达式。'],
    ['isinstance','type','len','判断一个值是否属于指定类型','isinstance 同时接收要检查的值和目标类型。'],
    ['findall','search','match','找出所有匹配的片段','findall 收集全部不重叠的匹配结果。'],
    ['loads','dumps','load','把 JSON 字符串解析为对象','json.loads 读取一段 JSON 文字，json.load 则读取文件对象。'],
    ['rsplit','split','strip','从右侧开始拆分文件名','rsplit 从最右边的分隔符开始，最多分一次就能取出最后的扩展名。'],
    ['splitlines','strip','join','按行拆开一段文字','splitlines 返回各行组成的列表，默认去掉换行符。'],
    ['split','join','replace','把一段文字拆成多段','split 按指定分隔符切开文字，省略参数时按连续空白拆分。'],
    ['join','split','strip','用分隔符把多段文字连起来','分隔符写在 join 前面的引号里，括号里放要连接的文字序列。'],
    ['replace','strip','split','用新文字替换旧文字','replace 的第一个参数是要找的内容，第二个是替换后的内容。'],
    ['strip','lower','split','删除字符串两端的空白','strip 处理两端的空白，保留中间的空格。'],
    ['index','count','remove','查找第一次出现的位置','index 从 0 开始计算位置，返回首个匹配项的下标。'],
    ['heapify','heappop','heappush','把已有列表原地整理为最小堆','heapify 调整原列表，让最小元素排在堆顶。'],
    ['tell','read','seek','取得文件当前的读写位置','tell 返回当前位置。把它交给 seek 就能回到这里。'],
    ['setdefault','get','pop','缺键时先存入默认值再返回它','setdefault 会把缺少的键写进字典。get 不会新增键。'],
    ['items','keys','values','同时读取每个键和对应的值','items 每次提供一个键值对，便于拆成两个变量。'],
    ['get','pop','items','按键安全取值且保留原记录','get 查到键就返回对应值，查不到时返回默认值。它不会删除记录。'],
    ['pop','append','index','取出并移除列表中的一项','pop 返回被取出的元素。省略下标时默认取出最后一个。'],
    ['append','extend','pop','把一个元素追加到末尾','append 把参数作为单独的一项加在末尾。'],
    ['add','append','remove','把元素加入集合','集合用 add 加入一个元素，重复加入也只保留一份。'],
    ['sorted','sort','reversed','得到排好序的新列表','sorted 返回新列表，保留原来的数据。'],
    ['set','list','tuple','构建自动去重的集合','set 只保留不同的元素，适合记录已经见过的内容。'],
    ['all','any','sum','判断所有条件是否都成立','all 遇到任意一个假值就返回 False。'],
    ['any','all','sum','判断是否至少有一项成立','any 只要遇到一个真值就返回 True。'],
    ['round','int','abs','按指定的小数位数舍入','round 的第二个参数决定保留到哪一位。'],
    ['int','str','float','把数字文字转换为整数','int 产生整数。对数字文字直接做乘法会重复原来的文字。'],
    ['max','min','sum','取候选值中最大的一个','max 选出最大值，也常用来给计算结果设置下限。'],
    ['min','max','sum','取候选值中最小的一个','min 选出最小值，可用于比较多条路线的费用。'],
    ['sum','len','max','求一组数字的总和','sum 把各项逐一相加，len 则返回元素个数。'],
    ['len','sum','list','取得元素个数','len 返回长度，序列的最后一个下标比长度小 1。'],
    ['range','list','enumerate','按步长依次生成整数','range 可以指定起点、终点和步长，终点本身不包含在内。'],
    ['elif','else','while','前一个条件失败后继续判断','elif 只在前面的分支都没有命中时再检查条件。'],
    ['while','for','if','只要条件成立就反复执行','while 每轮都检查条件，条件不成立时退出。'],
    ['return','print','yield','把结果返回给调用者并结束函数','return 交出结果并结束本次调用。print 只负责显示。'],
    ['for','if','with','逐项遍历数据','for 把 in 后面的数据依次交给循环变量。'],
    ['if','while','for','按条件决定是否执行','if 判断当前条件，条件成立时执行对应的语句或保留对应的数据。']
  ].map(([right,b,c,goal,why])=>({pattern:new RegExp('\\b'+right+'\\b'+(['index','int','add','items','Counter','bisect_left','bisect_right'].includes(right)?'(?=\\()':'')),right,others:[b,c],goal,why}));

  function repair(u, src, seed) {
    if (u.sql) {
      const [word,goal,why] = {
        180:['FROM','指定数据表','FROM 后面跟数据来源，这里是 readings 表。'],
        184:['WHERE','筛选符合条件的记录','WHERE 后面写条件，只保留满足条件的行。'],
        188:['LIMIT','限制返回的行数','ORDER BY 排好顺序后，LIMIT 决定要取前几条。'],
        192:['GROUP BY','按站点分组','GROUP BY site 把同一站点的数据分在一起，分别汇总。'],
        196:['ON','指定两张表的关联条件','JOIN 把两张表连起来，ON 说明哪些行可以匹配。'],
        200:['ORDER BY','让编号从小到大排列','ORDER BY id 默认按编号升序排列。']
      }[u.id];
      return choose('要'+goal+'，缺了哪个关键词？',src.replace(word,'▢'),word,
        ['SELECT','FROM','WHERE'].filter(w=>w!==word).slice(0,2),why);
    }
    const matches = repairs.filter(rule=>rule.pattern.test(src) && !(rule.right==='add' && src.includes('def add(')));
    if (matches.length) {
      const rule = matches[seed%Math.min(2,matches.length)];
      return choose('要'+rule.goal+'，缺了什么？', src.replace(rule.pattern,'▢'),
        rule.right,[...rule.others],rule.why);
    }
    if (src.includes('//')) return choose('要做整除，少了哪个运算符？',
      src.replace('//','▢'),'//',['/','%'],'// 取向下舍入的商，% 则取余数。');
    if (src.includes('>=')) return choose('条件需要包含相等的情形，补全“大于等于”。',
      src.replace('>=','▢'),'>=',['>','=='],'先写大于号，再写等号。刚好等于边界的值也能通过。');
    const [i,mode] = (() => {
      const blocks = [...src.matchAll(/:\n/g)];
      if (blocks.length && seed%2===0) return [blocks[seed%blocks.length].index,'block'];
      const calls = [...src.matchAll(/^\s*print\(.*\)$/gm)];
      const match = calls[seed%calls.length];
      return [match.index+match[0].length-1,'call'];
    })();
    const gap = src.slice(0,i)+'▢'+src.slice(i+1);
    return mode==='block'
      ? choose('修好代码块，行尾缺了什么？',gap,':',[',',';'],'引出缩进代码块的这一行要以英文冒号结尾。')
      : choose('补齐 print 语句末尾的符号。',gap,')',[']','}'],'从内往外配对，最外层 print 的左圆括号需要一个右圆括号。');
  }

  function make(u,kind,seed=0) {
    if (u.id<8) return start(u.id,kind,seed%24);
    const [before,after] = u.change;
    const alt = (kind===0 || kind===3) ? seed%2===1 : seed%2===0;
    const src = alt ? u.demo.replace(before,after) : u.demo;
    const right = alt ? u.alt : u.base;
    const wrong = alt ? u.base : u.alt;
    const why = alt ? u.effect : u.steps.at(-1)[1];
    const comment = u.sql ? '-- ' : '# ';
    const target = comment+'目标'+(u.sql?'结果':'输出')+'：'+right.replaceAll('\n','\n'+comment)+'\n';
    if (kind===1) {
      return choose('选出能得到目标结果的片段',target+u.demo.replace(before,'▢'),
        alt?after:before,[alt?before:after],why);
    }
    if (kind===2) {
      const rows = src.split('\n');
      const index = u.id===188 ? 1 : u.demo.slice(0,u.demo.indexOf(before)).split('\n').length-1;
      const indent = rows[index].match(/^\s*/)[0];
      const parts = u.sql ? sqlParts(u.id,alt) : splitLine(rows[index].trimStart());
      const complete = parts.join('');
      const offset = rows.slice(0,index).reduce((n,row)=>n+row.length+1,0)+indent.length;
      const code = src.slice(0,offset)+'▢'+src.slice(offset+complete.length);
      return puzzle('拼好缺失的代码，得到目标结果',target+code,parts,why);
    }
    if (kind===3) return repair(u,src,seed);
    const changes = alt ? [before,after] : [after,before];
    // For a counterfactual show the original program, never the result of the edit.
    let code=src,changeLine=-1;
    if(kind===4){
      const at=u.demo.indexOf(before);
      const prefix=u.demo.slice(0,at),suffix=u.demo.slice(at+before.length);
      const line=prefix.split('\n').length,part=prefix.split('\n').at(-1);
      const occurrence=part.split(changes[0]).length;
      const position=occurrence>1?'第 '+occurrence+' 处':'';
      code=comment+'第 '+(line+1)+' 行'+position+'  '+changes[0]+' → '+changes[1]+'\n'+prefix+changes[0]+suffix;
      changeLine=line
    }
    const title = u.sql ? '查询会返回什么？' : '屏幕上会显示什么？';
    const choices = [wrong];
    if (/^-?\d+$/.test(right) && /^-?\d+$/.test(wrong)) {
      const nearby = String(+right+1);
      choices.push(nearby===wrong ? String(+right-1) : nearby);
    }
    const question=choose(kind===4?'按注释修改下方原代码，结果是什么？':title,code,right,choices,why);
    if(kind===4)question.changeLine=changeLine;
    return question;
  }
  return {make};
})();
