/* Pixel landscape and articulated sprites. All geometry uses the stage's logical pixels. */
const World = (() => {
  const $=id=>document.getElementById(id), canvas=$('sky'), cast=$('cast'), stage=canvas.parentElement;
  const sky=canvas.getContext('2d'), live=cast.getContext('2d');
  const sprite=document.createElement('canvas'),pen=sprite.getContext('2d');
  sprite.width=86;sprite.height=108;
  function paintSprite(){
    c=pen;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,86,108);
    c.save();c.translate(43,74);live.imageSmoothingEnabled=false;
  }
  function placeSprite(x,y,s){
    c.restore();c=live;c.drawImage(sprite,x-r(43*s),y-r(74*s),r(86*s),r(108*s));
  }
  let planet=0,departure=false;
  let c=sky,W,H,ground,px,py,rx,ry,scale,shipScale,compact,seed,stars=[],t=0,last=-1,
      level=0,state='idle',since=0,flash=-100;
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const ir=(n)=>Math.floor(rnd()*n);
  const r=Math.round;
  function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(r(x),r(y),r(w),r(h))}
  function pix(x,y,k){box(x,y,1,1,k)}
  function oval(x,y,w,h,k){
    for(let j=-r(h);j<=r(h);j++){
      const l=r(w*Math.sqrt(Math.max(0,1-j*j/(h*h))));
      box(x-l,y+j,2*l+1,1,k);
    }
  }
  function glow(x,y,d,col){
    const g=c.createRadialGradient(x,y,0,x,y,d);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');box(x-d,y-d,d*2,d*2,g)
  }
  function sparkle(x,y,s,k){box(x-s,y,1+s*2,1,k);box(x,y-s,1,1+2*s,k);pix(x,y,'#fffbe8')}
  function saturn(cx,cy,a){
    glow(cx,cy,a*2.15,'#ff9d8a46');
    let dx,dy;
    const band=(side,d,k,width=1)=>{
      for(let q=0;q<=3.145;q+=.005){
        const x=Math.cos(q)*a*d,y=side*Math.sin(q)*a*d*.155;
        dx=.935*x+.35*y;dy=-.35*x+.935*y;
        box(cx+dx,cy+dy,1,width,k);
      }
    }
    for(const s of [1.48,1.55,1.65,1.76])band(-1,s,'#bb7797',2);
    band(-1,1.91,'#f6a798');
    const palette=['#ffeab3','#ffdb9d','#ffc38a','#ffa47b','#f98279','#e6697c','#af5386','#875394'];
    for(let y=-a;y<=a;y++)for(let x=-a;x<=a;x++){
      const dist=Math.hypot(x,y)/a;
      if(dist>1)continue;
      const u=(.35*x+.935*y)/a,b=(.935*x-.35*y)/a, lat=u+.21*b*b;
      let z=(u+.36*b+1)*2.75+Math.pow(dist,4)*.85;
      if(lat<-.65||lat>-.39&&lat<-.28||lat>.1&&lat<.15)z-=.78;
      if(lat>.35&&lat<.5||lat>-.13&&lat<-.04)z+=.8;
      if(dist>.92&&u<-.25)z=0;
      if(dist>.95&&u>.18)z=4;
      pix(cx+x,cy+y,palette[Math.max(0,Math.min(7,Math.floor(z+rnd()*.36)))]);
    }
    band(1,1.44,'#bd6379');band(1,1.55,'#ffcc91',2);
    band(1,1.65,'#fff1bf',2);band(1,1.75,'#ffe6ab');band(1,1.93,'#ffa982');
    sparkle(cx-r(a*1.08),cy+r(a*.62),2,'#fffccc');
  }
  function ridge(start,amp,step,palette,facets){
    let ht=[],n=Math.ceil(W/step)+1;
    let ys=Array.from({length:n},(_,i)=>start-amp*(.26+rnd()*.74)*(.32+1.35*Math.abs(i/n-.5)));
    for(let i=0;i<n-1;i++){
      const a=ys[i],b=ys[i+1];
      for(let j=0;j<step;j++){
        const x=i*step+j;
        const h=r(a+(b-a)*j/step+Math.sin(x*.39)*.95+rnd()*.85);
        ht.push(h);box(x,h,1,H-h,palette[0]);
        if(facets && b>a){
          const lum=r((.8*(1-j/step)+.2)*(b-a)*(.4+.1*Math.cos(x*1.9)));
          box(x,h,1,lum,palette[1]);
          if(x%4===0)box(x,h+lum,1,ir(4),palette[1]);
        }
        if(j%4===1 && rnd()>.45)box(x,h+2+ir(3),ir(4)+1,1,palette[2]);
      }
    }
    return ht;
  }
  function cloud(x,y,w,h,k,k2){
    for(let i=0;i<11;i++){
      const dx=ir(w)-w/2;
      const height=Math.max(1,r((h+ir(h/1.7))*(.9-Math.abs(dx)/w)));
      const length=2+ir(w/3);
      for(let j=0;j<height;j+=2)box(x+dx-r(j*.8),y-height+j,length+r(j*1.6),2,j===0?k2:k);
    }
    box(x-w*.55,y,w*1.1,1,k);
  }
  function crystal(x,y,h,blue){
    const pal=blue?['#116497','#28abd2','#52f9ed','#c2ffff']:['#503fa5','#8657ea','#bf8eff','#f0baff'];
    glow(x,y-h*.65,h*1.35,blue?'#19efff44':'#a566ff44');
    const tilt=(rnd()-.5)*.7;
    for(let i=0;i<h;i++){
      const xx=x+r(tilt*i),w=r(Math.min(h*.21,(h-i)*.49));
      box(xx-w-1,y-i,2*w+3,1,'#161939');
      box(xx-w,y-i,w+1,1,i>h*.64?pal[2]:pal[1]);box(xx+1,y-i,w,1,i>h*.64?pal[1]:pal[0]);
      if(i>h*.22)pix(xx-w,y-i,pal[i>h*.65?3:2]);
      if(i>h*.5)pix(xx,y-i,pal[2]);
    }
  }
  function rock(x,y,w){
    const h=r(w*(.28+rnd()*.38));
    for(let j=0;j<h;j++){
      const d=r(j*(.11+.24*j/h)),l=x-w*.5+d;
      box(l,y-j,w-d*2,1,j===h-1?'#7567ae':j>h*.68?'#3f4078':'#192040');
      box(l,y-j,Math.max(1,(h-j)*.78),1,'#2c2d5e');
    }
  }
  function landscape(){
    if(!W||!H)return;
    c=sky;seed=31544+planet*21589;stars=[];
    const g=c.createLinearGradient(0,0,0,ground);
    ['#0c1236','#1c2059','#3b3281','#7250a5','#e98aa6'].forEach((x,i)=>g.addColorStop([0,.23,.51,.77,1][i],x));
    box(0,0,W,H,g);
    glow(W*.58,H*.8,H*.82,'#fa888846');
    glow(W*.12,H*.3,H*.8,'#5546ba38');
    for(let i=0;i<W*H/125;i++){
      const x=ir(W),y=ir(H*.72),v=rnd();
      pix(x,y,['#bbacfe80','#bbc1ffbf','#ffdbef96','#7063bb','#fff5d8'][ir(5)]);
      if(v>.963){sparkle(x,y,ir(2)+1,rnd()>.55?'#a2eeff':'#ffdeb2');glow(x,y,5,'#ffdae638');stars.push([x,y,rnd()*6])}
    }
    for(let i=0;i<(compact?1:4);i++){
      const x=r(i===0?W*.72:W*rnd()),y=r(i===0?H*.235:H*(.18+rnd()*.25));
      for(let j=0;j<21;j++){c.globalAlpha=(21-j)/24;pix(x+j,y-Math.floor(j*.45),'#c8c7ff')}
      c.globalAlpha=1;glow(x,y,4,'#9fc5ff55');box(x,y,2,1,'#fff8fd')
    }
    saturn(r(W*(compact?.19:.208)),r(H*(compact?.226:.29)),r(Math.min(W*.083,H*.142)));
    for(let i=0;i<Math.ceil(W/48);i++){
      const x=ir(W),y=r(H*(.42+rnd()*.21));
      cloud(x,y,ir(64)+18,ir(8)+2,'#8362bf53','#c086d454')
    }
    for(let i=0;i<Math.ceil(W/63);i++)cloud(ir(W),r(H*(.56+rnd()*.13)),ir(44)+29,ir(8)+4,'#9d71cc','#ed9ec1');
    for(let i=0;i<W/5;i++)box(ir(W),r(H*(.57+rnd()*.18)),ir(18)+1,1,'#ffc7ce70');
    ridge(H*.74,H*.21,r(H*.16),['#635299','#9674bc','#816cb1'],true);
    ridge(H*.79,H*.22,r(H*.17),['#3f397b','#6554a2','#574d90'],true);
    for(let i=0;i<46;i++){
      const x=ir(W),w=3+ir(11),y=ground-12-ir(14);
      box(x,y,w,38,'#3a336f');box(x,y,w,1,'#8770b4');
      if(rnd()>.64){box(x+2,y-6,1,6,'#453872');pix(x+2,y-7,'#ffbbae')}
      for(let j=0;j<w;j+=3)if(rnd()>.5)pix(x+j,y+3,'#ef9baf')
    }
    ridge(H*.834,H*.195,r(H*.13),['#252856','#45417f','#565392'],true);
    // Dark basalt spires framing the valley.
    for(const dir of [-1,1]){
      const n=compact?5:8;
      for(let i=0;i<n;i++){
        const edge=(i+rnd())*.15/n;
        const x=r(dir<0?W*edge:W*(1-edge)),h=r(H*((1-i/n)*.32+.035+rnd()*.07)),w=ir(9)+6;
        const y=ground-h;
        box(x-w*.5,y,w,h+10,'#191d45');box(x-w*.5,y,w,2,'#443775');box(x+(dir<0?w*.5-2:-w*.5),y,2,h,'#37316b');
        for(let j=0;j<6;j++)box(x+ir(w)-w*.5,y+ir(h),1,ir(9)+2,'#292959')
      }
    }
    // Landing platform, signal tower and guide lights.
    const base=ry+2,half=r(28*shipScale);
    box(rx-half,base,half*2,10,'#161936');box(rx-half+2,base-2,half*2-4,2,'#726496');
    box(rx-half,base,half*2,1,'#aea2c6');
    for(let j=-half+3;j<half;j+=6)box(rx+j,base+2,3,1,'#ffac74');
    const ax=rx+half-4,top=ry-r(44*shipScale);
    box(ax,top,2,ry-top,'#171b3e');box(ax+1,top,1,ry-top,'#464172');
    box(ax-2,top+6,6,2,'#1a2046');box(ax-1,top+8,1,6,'#1a2046');
    for(let j=1;j<8;j+=2)box(ax,top+j*3,2,1,'#d27993')
    glow(ax,top,6,'#ff565aab');box(ax,top,2,2,'#ffe1ae');
    for(let i=0;i<6;i++){
      const x=r(W*.32)-i*7;
      if(x<W*.12)break;
      const h=ir(6)+3;
      box(x,ground-h-4,5,h+8,'#161b40');box(x,ground-h-4,5,1,'#72659a');box(x+1,ground-h-2,2,1,'#ffb885')
    }
    const floor=c.createLinearGradient(0,ground-3,0,H);
    floor.addColorStop(0,'#59538c');floor.addColorStop(.19,'#383865');floor.addColorStop(.59,'#1c2143');floor.addColorStop(1,'#0b0f22');
    box(0,ground-3,W,H-ground+4,floor);
    for(let i=0;i<W*1.3;i++){
      const x=ir(W),y=ground-3+ir((H-ground)*.63);
      box(x,y,1+ir(8),1,['#a685cf50','#d39bd248','#10133488','#1e214b88'][ir(4)])
    }
    for(let i=0;i<W/3;i++){
      const x=ir(W);if(Math.abs(x-px)<.14*W)continue;
      if(Math.abs(x-rx)<half && rnd()>.45)continue;
      const y=ground+ir(12)-2;
      rock(x,y,3+ir(11));
    }
    for(const side of [0,1]){
      for(let i=0;i<(compact?4:8);i++){
        const x=r(Math.abs(side-(.035+rnd()*.245))*W),y=ground+ir(14);
        const h=ir(12)+6;
        crystal(x,y,h,i%3===0);crystal(x+4,y+1,h*.62,i%3===0);
        rock(x-2,y+3,ir(9)+5)
      }
      for(let i=0;i<21;i++){
        const x=r(Math.abs(side-rnd()*.29)*W),y=ground+ir(19)+10;
        rock(x,y,7+ir(18));
      }
    }
    for(let i=0;i<W/7;i++){
      const x=ir(W),y=ground+ir(11)-ir(10);
      if(Math.abs(x-px)<.11*W)continue;
      const k=rnd()>.5?'#73fff5':'#ffd7a6';glow(x,y,3,k+'77');pix(x,y,k)
    }
    const fade=c.createLinearGradient(0,H*.82,0,H);
    fade.addColorStop(0,'#0b0f2200');fade.addColorStop(1,'#0b0f22');box(0,r(H*.82),W,H,fade)
  }
  const ink='#10152e',shadow='#505781',mid='#a4aad1',white='#fff9dd',light='#e2e3f5',orange='#ffab35',amber='#c86231',cyan='#64fff2';
  function cut(x,y,w,h,d,col){
    for(let j=0;j<h;j++){const a=Math.max(0,d-j,d-(h-1-j));box(x+a,y+j,w-2*a,1,col)}
  }
  function rocket(dy,ready){
    paintSprite();
    const red='#ec5362',shade='#98395a',hi='#ff9673';
    if(dy>0){
      for(let i=0;i<22;i++){
        const l=r((1-i/22)*5+Math.sin(i+t*45)*.8);
        box(-l,i,2*l,1,i>13?'#ff7548':i>6?'#ffd23e':'#ffffc8')
      }
      glow(0,6,20,'#ffad46bb')
    }
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      for(let j=0;j<19;j++){
        const l=Math.min(9,r(j*.62));
        box(7,-19+j,l+2,1,ink);if(j>1&&j<17)box(8,-19+j,l-1,1,j<13?red:shade);
        if(j>2&&j<13)pix(7+l,-19+j,hi);
        if(j>12)box(7,-19+j,(j-12),1,ink)
      }
      c.restore()
    }
    box(-6,-7,13,6,ink);box(-5,-6,11,4,shadow);box(-4,-5,2,3,mid);
    for(let i=0;i<39;i++){
      const l=r(i<12?1+i*.59:Math.min(10,9+(i-12)*.2,8+(38-i)*.24));
      const y=-44+i;
      box(-l-1,y,l*2+3,1,ink);
      if(!i||i===38)continue;
      const band=i<=11||i>=33&&i<36;
      box(-l,y,l*2+1,1,band?red:light);
      box(-l,y,Math.min(3,l),1,band?hi:white);
      box(l-Math.min(l,3),y,Math.min(4,l+1),1,band?shade:mid);
      pix(l,y,band?'#732d54':shadow)
    }
    oval(-1,-23,7,7,shadow);oval(-1,-23,6,6,ink);oval(-1,-23,5,5,ready?cyan:'#384982');
    oval(-1,-23,4,4,ready?'#059ab2':'#243059');box(-4,-25,2,2,ready?'#fff9e3':'#9ab8ee');box(-3,-26,3,1,'#d2e7ff');
    if(ready)glow(-1,-23,12,'#45fff849');
    for(let i=0;i<4;i++)box(-5+i*3,-13,2,1,i<level-2?cyan:shadow);
    placeSprite(rx,r(ry-dy),shipScale);
  }
  function robot(asleep,el){
    const cyan=document.body.style.getPropertyValue('--visor')||'#64fff2';
    const happy=state==='win',upset=state==='miss',poke=t-flash<.56;
    const bounce=reduce.matches?0:happy&&el<.85?Math.abs(Math.sin(el*7.4))*(1-el)*13:poke?Math.sin((t-flash)*5.65)*4:0;
    const y=py-r(bounce*scale);
    oval(px,py+1,scale*24,scale*3,'#14153199');oval(px,py,scale*17,scale*2,'#12142e');
    paintSprite();
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      cut(3,-10,8,9,1,ink);box(5,-8,4,6,shadow);box(6,-7,3,2,mid);
      cut(2,-6,13,7,2,ink);box(4,-4,9,3,mid);box(5,-4,6,2,white);box(4,-2,9,1,shadow);
      c.restore()
    }
    const breath=reduce.matches?0:Math.sin(t*(asleep?2.1:3.2));
    c.translate(0,asleep?2+r(breath):r(breath*.6));
    // Torso, joints and battery gauge.
    cut(-12,-22,24,16,3,ink);cut(-10,-20,20,12,2,mid);box(-8,-17,14,7,light);
    box(-7,-18,12,7,white);cut(-6,-15,12,6,1,ink);
    for(let j=0;j<3;j++)box(-4+j*3,-14,2,3,j===0&&asleep?orange:j<=Math.floor((level+(happy?1:0))/2)&&!asleep?cyan:'#465075');
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      if((happy||poke)&&d>0){c.translate(12,-16);c.rotate(-1.85+.28*Math.sin(t*12));c.translate(-12,16)}
      cut(10,-19,8,12,2,ink);box(12,-17,4,7,shadow);box(12,-15,4,1,mid);
      cut(10,-20,9,7,2,ink);cut(12,-19,5,5,1,orange);box(13,-18,2,1,'#ffe490');
      cut(11,-12,8,8,2,ink);cut(12,-11,6,5,1,mid);box(13,-10,4,2,white);box(14,-7,3,2,ink);c.restore()
    }
    c.translate(0,asleep?2:0);
    if(upset&&!asleep&&el<.44&&!reduce.matches)c.translate(1.8*Math.sin(el*40),0);
    // Telescoping radio aerial.
    const tip=asleep?-54:-59;
    box(-2,tip,4,-42-tip,ink);box(-1,tip,2,-44-tip,mid);cut(-5,-49,10,5,1,ink);box(-3,-48,6,2,amber);
    glow(0,tip,10,asleep?'#ffaa394c':'#33fff978');cut(-4,tip-3,8,7,2,ink);cut(-3,tip-2,6,5,1,asleep?orange:cyan);
    box(-2,tip-1,2,1,white);box(-2,tip+2,4,1,asleep?amber:'#17abb1');
    // Head shell.
    cut(-22,-47,44,31,6,ink);cut(-20,-45,40,27,5,shadow);cut(-20,-45,39,25,5,mid);
    cut(-19,-45,36,24,5,light);cut(-17,-45,30,21,4,white);
    box(-14,-44,17,1,'#fff');box(8,-44,3,1,'#fff');box(-13,-20,22,1,light);
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      cut(19,-39,7,16,2,ink);cut(20,-37,5,12,1,amber);box(20,-35,4,9,orange);box(21,-36,2,2,'#fff397');box(21,-30,2,4,'#f6811d');
      c.restore()
    }
    cut(-18,-41,36,21,5,shadow);cut(-18,-40,36,20,5,ink);cut(-16,-38,32,16,4,'#14233e');cut(-15,-38,29,7,3,'#213054');
    box(-11,-38,10,1,'#435682');box(-13,-37,3,1,'#58678b');pix(-14,-36,'#7581a4');
    // The eyes are separate pixels for blinking, smiling and dozing.
    for(const d of [-1,1]){
      c.save();c.scale(d,1);glow(8,-30,8,'#20fff73a');
      if(asleep||(!happy&&!reduce.matches&&t%4.35<.15)){
        box(5,-29,6,1,cyan);box(4,-30,2,1,cyan);box(10,-30,2,1,cyan)
      }else if(happy||poke){
        box(5,-32,6,2,cyan);box(4,-31,2,3,cyan);box(10,-31,2,3,cyan);
      }else{
        cut(6,-34,5,8,1,cyan);box(7,-33,2,3,'#f1ffff');if(upset)box(6,-33,3,2,'#14233e')
      }
      box(10,-26,3,1,asleep?'#b9718c':'#ff8b86');
      c.restore()
    }
    if(asleep)cut(-2,-28,4,breath<0?3:4,1,'#45babb');
    else if(upset){box(-2,-27,4,1,cyan);pix(-3,-26,cyan);pix(2,-26,cyan)}
    else{box(-2,-26,4,1,cyan);pix(-3,-27,cyan);pix(2,-27,cyan)}
    if(level>=5){box(13,-44,3,2,orange);box(14,-45,1,4,'#ffcf41')}
    placeSprite(px,y,scale)
  }
  function draw(){
    if(!W||!H)return;
    c=live;c.clearRect(0,0,W,H);
    const el=reduce.matches?10:t-since,end=departure&&state==='win';
    const asleep=level===0&&state!=='win';
    for(const [x,y,p] of stars)if(Math.sin(p+t*2)>.5)glow(x,y,6,'#faf1ff50');
    const dy=end?Math.min(H*1.4,Math.max(el-.35,0)**2*H*.34):0;
    rocket(dy,level>=4||level===3&&state==='win');
    if(end&&dy>0&&dy<H){
      for(let j=0;j<30;j++){
        const a=(el*2+j/30)%1;
        oval(rx+Math.sin(j*33)*a*18,ry-a*7,a*5,a*4,j%2?'#e39bb2':'#ffcfb2')
      }
    }
    robot(asleep,el);
    for(let i=0;i<24;i++){
      const x=r(W*((i*.477)%1)+Math.sin(t*.42+i)*6),y=r(ground-(i*13.33+t*3)%(H*.25));
      if(Math.abs(x-px)<scale*26)continue;
      const k=i%2?'#58fff5':'#ffe9ab';glow(x,y,3,k+'65');pix(x,y,k)
    }
    if(state==='win'&&el<1.6){
      for(let i=0;i<38;i++){
        const a=i*9.77,v=(i%13+18)*scale;
        const x=r(px+Math.cos(a)*el*v*2),y=r(py-scale*27+Math.sin(a)*el*v*1.4-(el-el*el)*scale*38);
        const k=['#fff29d','#ffae81','#5afada','#bfb4ff'][i%4];
        if(i%3)sparkle(x,y,1,k);else box(x,y,2,3,k)
      }
    }
  }
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
    compact=w<=700;
    const unit=Math.max(1,Math.min(w/260,h/176,3.1));
    W=r(w/unit);H=r(h/unit);canvas.width=cast.width=W;canvas.height=cast.height=H;
    ground=r(H*.796);px=r(W*.5);py=ground+2;rx=r(W*(compact?.81:.757));ry=ground-6;
    scale=Math.min(H*(compact?.369:.423)/60,W*.30/52);
    shipScale=Math.min(H*(compact?.297:.342)/44,W*.205/36);
    landscape();draw();
    const s=scale*unit,head=h-py*unit;
    stage.style.setProperty('--bubbleX',r(s*20)+'px');
    stage.style.setProperty('--zzzX',r(s*22)+'px');
    $('bubble').style.bottom=r(head+s*(compact?59:48))+'px';
    $('zzz').style.bottom=r(head+s*(compact?51:47))+'px';
    Object.assign($('bot').style,{width:r(54*s)+'px',height:r(62*s)+'px',bottom:r(head-4)+'px'})
  }
  // Avoid spending frame time on a covered or off-screen landscape while typing.
  let onScreen=true;
  if('IntersectionObserver' in window){
    new IntersectionObserver(([item])=>{onScreen=item.isIntersecting}).observe(stage)
  }
  function frame(ms){
    if(last<0)last=ms-60;
    if(onScreen&&!document.hidden&&!document.documentElement.classList.contains('orbit-focus')&&!$('modal').open&&ms-last>48){t+=Math.min(240,ms-last)/1000;last=ms;if(!reduce.matches&&!document.body.classList.contains('calm'))draw()}
    requestAnimationFrame(frame)
  }
  new ResizeObserver(resize).observe(stage);resize();requestAnimationFrame(frame);
  return {
    show(i,status,line,chapter=0,launch=i===7){
      if(chapter!==planet){planet=chapter;canvas.style.filter='hue-rotate('+route[chapter].color+'deg)';landscape()}
      departure=launch;
      stage.classList.toggle('launching',launch&&status==='win');level=i;state=status;since=t;$('bubble').textContent=line;$('zzz').hidden=i!==0||status==='win';draw()},
    tap(line){$('bubble').textContent=line;flash=t;draw()}
  }
})();
