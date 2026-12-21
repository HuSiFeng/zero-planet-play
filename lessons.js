// The story and learning goals live here, independently of the game controls.
const lessons = [
  {
    title:'叫醒豆包',topic:'输出文字',scene:'呼…再睡五分钟…',yay:'我醒啦，船长！',
    task:'用 `print()` 显示 **起床啦**，叫醒豆包。文字两边要有英文引号。',
    template:'print(▢)',choices:['"再睡五分钟"','"起床啦"','起床啦'],answer:1,target:'起床啦',
    hint:'print 的意思是把内容显示在屏幕上。先找到要说的那句话，再找两边都有英文引号的选项。',
    learn:'用引号包起来的一段文字叫“字符串”。print("起床啦") 会显示引号里面的三个字。',
    sample:'print("你好")',result:'你好',
    miss:'豆包只听得懂唤醒口令。要把「起床啦」三个字原样显示出来。'
  },
  {
    title:'接收信号',topic:'引号',scene:'你听到我了吗？',yay:'收到！信号很清楚。',
    task:'飞船发来一行代码。猜一猜，屏幕上会显示什么？',
    template:'print("豆包")',quiz:true,choices:['"豆包"','print','豆包'],answer:2,target:'豆包',
    hint:'引号是写给 Python 看的标记。看看两个引号之间有哪些字。',
    learn:'引号在这里用来标记文字的起点和终点。print 只会显示里面的「豆包」。',
    sample:"print('月球')",result:'月球',
    miss:'想象把引号之间的字取出来。print 是指令，引号是边界，它们都不会显示。'
  },
  {
    title:'打开舱门',topic:'拼接字符串',scene:'舱门密码是 23！',yay:'咔哒！舱门开了。',
    task:'用 `+` 把两段文字拼成舱门密码 **23**。',
    template:'print("2" + ▢)',choices:['3','"23"','"3"'],answer:2,target:'23',
    hint:'引号里的数字也是文字。给 2 和 3 都加上引号，再用 + 把它们首尾相连。',
    learn:'"2" + "3" 会拼成字符串 "23"。这里的 + 像胶水，把两段文字接在一起。',
    sample:'print("飞" + "船")',result:'飞船',
    check:q=>q.ops.some(([a,o,b])=>a==='2'&&o==='+'&&b==='3')&&q.printed[0][0]==='23',
    miss:'前面已经有了 "2"，后面只要接上 "3"。试试用 + 拼出密码。'
  },
  {
    title:'给飞船充电',topic:'整数加法',scene:'还差 5 格电！',yay:'通电！舷窗亮了。',
    task:'用数字 **2** 和 **3** 做加法，让飞船充上 **5** 格电。',
    template:'print(▢)',choices:['2 + 3','"2" + "3"','"2" + 3'],answer:0,target:'5',
    hint:'不带引号的 2 和 3 是整数。把两边的引号都去掉，加号就会做算术。',
    learn:'有引号时，"2" + "3" 拼出 23。去掉引号，2 + 3 算出的就是数字 5。',
    sample:'print(4 + 2)',result:'6',
    check:q=>q.ops.some(([a,o,b])=>o==='+'&&((a===2&&b===3)||(a===3&&b===2)))&&q.printed[0][0]===5,
    miss:'要用 2 和 3 算出电量。把它们都写成没有引号的数字，再相加。'
  },
  {
    title:'点亮船名',topic:'变量',scene:'叫它星火号吧！',yay:'星火号，报到！',
    task:'第一行把船名存进了 `name`。请用这个变量显示 **星火**。',
    template:'name = "星火"\nprint(▢)',choices:['"name"','name','星火'],answer:1,target:'星火',
    hint:'把变量想成一个贴着标签的盒子。= 把右边的值存到左边的名字里。直接写标签 name 就能取出船名。',
    learn:'name 会取出之前存好的值「星火」。如果写成 "name"，屏幕就会显示四个英文字母。',
    sample:'pilot = "豆包"\nprint(pilot)',result:'豆包',
    check:q=>q.refs.includes('name')&&q.vars.name==='星火',
    miss:'把第一行的名字 name 放进括号，Python 就会去找它存着的船名。'
  },
  {
    title:'三声短鸣',topic:'重复字符串',scene:'请发三声短鸣。',yay:'滴滴滴！航道畅通。',
    task:'用 `*` 让一声「滴」重复三次，发出 **滴滴滴**。',
    template:'print("滴" * ▢)',choices:['"3"','2','3'],answer:2,target:'滴滴滴',
    hint:'星号左边是要重复的文字，右边是次数。次数要用不带引号的整数。',
    learn:'字符串乘整数会重复那段文字。比如 "滴" * 3 就是三声连在一起的「滴」。',
    sample:'print("哈" * 2)',result:'哈哈',
    check:q=>q.ops.some(([a,o,b])=>o==='*'&&(a==='滴'&&b===3||a===3&&b==='滴')),
    miss:'这一关要让一个「滴」响三次。用一个星号和数字 3 来指定次数。'
  },
  {
    title:'补足燃料',topic:'变量运算',scene:'满 8 格就能飞！',yay:'燃料加满了！',
    task:'已有 **5** 格燃料。点下方数字补全加法，让 `fuel` 加上它后得到 **8**。',
    template:'fuel = 5\nprint(fuel + ▢)',choices:['3','"3"','8'],answer:0,target:'8',write:true,
    start:'fuel = 5\nprint(fuel + )',keys:['2','3','5','8','+'],
    hint:'先把 fuel 换成它存的 5。想一想 5 加多少等于 8，把这个数填在加号后面。',
    learn:'Python 会先查到 fuel 的值是 5，再算 5 + 3，最后由 print 把结果 8 显示出来。',
    sample:'power = 4\nprint(power + 1)',result:'5',
    check:q=>q.refs.includes('fuel')&&q.vars.fuel===5&&q.ops.some(([a,o,b])=>o==='+'&&(a===5&&b===3||a===3&&b===5))&&q.printed[0][0]===8,
    miss:'要保留 fuel = 5，用 fuel 加上缺的格数。目标是 8 格。'
  },
  {
    title:'点火升空',topic:'综合挑战',scene:'船长，下令吧！',yay:'我们升空啦！',
    task:'用下方按键或键盘，把 `name` 和文字 **升空** 拼起来，输出 **星火升空**。',
    template:'name = "星火"\nprint(▢)',choices:['"name" + "升空"','name + "升空"','name * 2'],answer:1,target:'星火升空',
    write:true,start:'name = "星火"\nprint()',keys:['name','+','"升空"','(',')'],
    hint:'在括号里先写变量名 name，再写加号，最后写带引号的 "升空"。下方的快捷键可以帮你输入。',
    learn:'你已经能把变量、字符串拼接和输出放在一起用了。试着在手册的练习区里换个船名，发一条自己的起飞广播！',
    sample:'word = "准备"\nprint(word + "完毕")',result:'准备完毕',
    check:q=>q.vars.name==='星火'&&q.refs.includes('name')&&q.ops.some(([a,o,b])=>o==='+'&&a==='星火'&&b==='升空'),
    miss:'保留第一行的船名。第二行用 + 把 name 存的内容和 "升空" 接在一起。'
  }
];
if(typeof module!=='undefined')module.exports=lessons;
