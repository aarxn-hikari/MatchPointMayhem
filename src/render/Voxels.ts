/// <reference path="../core/Engine.ts" />
namespace Voxels {
  type V=[number,number,number];
  type P={x:number;y:number;s:number};
  type Camera=(x:number,y:number,z:number)=>P;
  type Cube={p:V;w:number;d:number;h:number;color:number;a:number};
  type Ctx=CanvasRenderingContext2D;
  const ink=0x182241,white=0xfff9ea,mint=0x4ce5c4,gold=0xffcb48,rose=0xff5879;
  const {sin,cos,PI,abs,max,min}=Math;
  const css=(v:number)=>'#'+v.toString(16).padStart(6,'0');
  function shade(c:number,f:number){
    return (min(255,Math.round((c>>16)*f))<<16)+(min(255,Math.round((c>>8&255)*f))<<8)+min(255,Math.round((c&255)*f));
  }
  // Perspective projection from behind the near baseline. World z points up.
  const project:Camera=(x,y,z)=>{
    const k=1/(1-.0205*y-.008*z);
    return {x:640+46*x*k,y:201+(9*y-38*z)*k,s:46*k};
  };
  function studio(cx:number,cy:number,scale:number):Camera{
    return (x,y,z)=>({x:cx+x*scale,y:cy+(y*.33-z*.94)*scale,s:scale});
  }
  function oval(g:Ctx,x:number,y:number,rx:number,ry:number,c:string,line=0){
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,PI*2);
    if(line){g.strokeStyle=c;g.lineWidth=line;g.stroke()}else{g.fillStyle=c;g.fill()}
  }
  function poly(g:Ctx,p:P[],color:number){
    g.fillStyle=css(color);g.beginPath();g.moveTo(p[0].x,p[0].y);
    for(let i=1;i<p.length;i++)g.lineTo(p[i].x,p[i].y);
    g.closePath();g.fill();
  }
  // Rotate all eight corners about the model origin before projecting the visible faces.
  class Model{
    cubes:Cube[]=[];
    constructor(public g:Ctx,public camera:Camera,public x=0,public y=0,public z=0,public a=0,public scale=1){}
    box(x:number,y:number,z:number,w:number,d:number,h:number,color:number,angle=0){
      const k=this.scale,a=this.a;
      this.cubes.push({p:[this.x+(x*cos(a)-y*sin(a))*k,this.y+(x*sin(a)+y*cos(a))*k,this.z+z*k],w:w*k,d:d*k,h:h*k,color,a:a+angle});
    }
    rod(from:V,to:V,width:number,color:number){
      const n=Math.ceil(Math.hypot(...from.map((v,i)=>v-to[i]))/(width*.97))||1;
      for(let i=0;i<=n;i++){
        const t=i/n;
        this.box(from[0]*(1-t)+to[0]*t,from[1]*(1-t)+to[1]*t,from[2]*(1-t)+to[2]*t,width,width,width,color);
      }
    }
    paint(){
      this.cubes.sort((a,b)=>a.p[1]-b.p[1]+.42*(a.p[2]-b.p[2]));
      for(const {p:[x,y,z],w,d,h,color,a} of this.cubes){
        const u=cos(a),v=sin(a),points:P[]=[];
        for(const dz of [-h/2,h/2])for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          points.push(this.camera(x+(i*w*u-j*d*v)/2,y+(i*w*v+j*d*u)/2,z+dz));
        }
        for(let n=0;n<4;n++){
          const k=(n+1)%4,A=points[n],B=points[k],C=points[k+4];
          if((B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x)>0)
            poly(this.g,[A,B,C,points[n+4]],shade(color,.82+.15*sin(a+n*PI/2)));
        }
        poly(this.g,points.slice(4),shade(color,1.13));
      }
      this.cubes.length=0;
    }
  }
  function athlete(m:Model,c:MPM.CharacterDef,t:number,f?:MPM.Fighter,toss=0,win=false){
    const {id,color}=c,titan=id==='titan',hair=id==='professor'?0xe1e7ff:c.hair;
    const skin=titan?0xb76c49:id==='lucky'?0x925238:0xffb57c;
    const accent=id==='mimi'?gold:id==='coco'?0xffe4eb:id==='rex'?gold:white;
    const pace=[11,16,9,13,10,14][MPM.CHARACTERS.indexOf(c)]||12;
    const speed=f?min(1,Math.hypot(f.vx,f.vy)/5):0;
    const run=sin(t*pace)*speed;
    const age=f?.motion?f.animTime-(f.motionAt??-10):10;
    const special=f?.motion==='ultimate',duration=special?.56:.31;
    const swing=age<duration?sin(PI*(.28+.72*age/duration)):0;
    const smash=f?.motion==='serve'||f?.contactKind==='smash',slice=f?.motion==='slice';
    const prep=min(1,(f?.charge||0)*4),up=win?1:min(1,toss*5);
    const bounce=.035*sin(t*3.5)+.09*abs(run);
    const b=m.box.bind(m),hip=.73+bounce;
    for(const i of [-1,1]){
      const x=i*(titan?.27:.21),stride=i*run,foot:V=[x+i*.07,.09+stride*.31,.17+max(0,-stride)*.23];
      const knee:V=[x+i*.05,.12+stride*.16,hip-.28+max(0,-stride)*.14];
      m.rod([x,0,hip],knee,.205,skin);m.rod(knee,foot,.17,white);
      b(foot[0],foot[1],foot[2],.29,.43,.19,color);
      b(foot[0],foot[1],foot[2]-.085,.31,.45,.09,white);
      b(foot[0],foot[1]+.15,foot[2]+.07,.24,.11,.065,accent);
    }
    b(0,0,hip,titan?.78:.67,.44,.32,white);
    b(0,0,hip+.35,titan?.82:.63,.43,.54,color);
    b(0,0,hip+.19,titan?.84:.65,.445,.06,accent);
    for(const side of [-1,1])for(let j=0;j<3;j++)b(.07-j*.055,side*.23,hip+.48-j*.07,.13,.04,.085,accent);
    const z=hip+1.02;
    b(0,0,z,.82,.69,.69,skin);
    for(const i of [-1,1]){
      b(.413*i,0,z-.08,.1,.17,.2,skin);
      b(.19*i,.355,z-.045,.083,.044,.145,ink);
      b(.19*i,.36,z+.08,.145,.05,.035,hair);
      if(id==='professor'){b(.19*i,.39,z-.04,.27,.053,.21,ink);b(.19*i,.424,z-.034,.19,.031,.14,0x9ae9f3)}
    }
    b(0,.36,z-.21,.12,.04,.035,0x9c4840);
    b(0,-.25,z+.05,.9,.31,.66,hair);b(0,0,z+.31,.94,.81,.33,hair);
    for(const i of [-1,1])b(i*.41,.09,z+.12,.13,.51,.35,hair);
    if(id==='rex'||titan||id==='professor'){
      b(0,0,z+.16,.97,.84,.105,titan?ink:accent);
      for(let i=-2;i<=2;i++)b(i*.17,.03,z+.49,.2,.59,.15+.13*(i%2===0?1:0),hair);
      if(id==='rex'){b(.42,-.5,z+.15,.14,.36,.12,gold);b(.52,-.63,z+.08,.17,.27,.11,gold)}
      if(id==='professor')b(0,.38,z-.16,.32,.1,.085,white);
    }else if(id==='lucky'){
      b(0,0,z+.41,.98,.86,.31,color);b(0,.42,z+.27,.96,.42,.08,color);b(0,.45,z+.43,.19,.04,.13,white);
    }else{
      b(-.18,.364,z+.13,.3,.11,.17,hair);
      if(id==='coco'){
        b(0,-.45,z+.42,.23,.25,.26,gold);b(run*.09,-.68,z+.41,.46,.49,.47,hair);b(run*.14,-.89,z+.18,.32,.25,.36,hair);
      }else for(const i of [-1,1]){b(i*.46,-.19,z+.4,.24,.32,.3,gold);b(i*.53,-.21,z+.51,.35,.38,.36,hair)}
    }
    // Shoulder, elbow and hand positions drive the racket in local 3D space.
    const lift=up*.94+(smash?1.06:slice?-.21:f?.motion==='lob'?.67:.36)*swing;
    const hand:V=[-.72+.69*swing-.13*prep,.24+run*.17+.54*swing-.4*prep,hip+.27+lift+.17*prep];
    for(const i of [-1,1]){
      const shoulder:V=[i*(titan?.49:.39),0,hip+.5];
      const end:V=i<0?hand:[.69,.24-run*.22-.18*swing,hip+.21+up*1.16+.12*sin(t*4)*speed];
      const elbow:V=[i*.59,(end[1]-.15)*.55,(shoulder[2]+end[2])*.5-.06];
      m.rod(shoulder,elbow,titan?.24:.19,color);m.rod(elbow,end,.165,skin);
      b(end[0],end[1],end[2],.22,.225,.22,skin);
    }
    const angle=-.76+1.64*swing-.44*prep+.46*up,dx=sin(angle),dz=cos(angle);
    const point=(u:number,v:number):V=>[hand[0]+dx*v+dz*u,hand[1]+v*.12,hand[2]+dz*v-dx*u];
    m.rod(point(0,.09),point(0,.41),.09,ink);
    for(let i=0;i<20;i++){
      const a=i*PI/10,p=point(.245*cos(a),.71+.335*sin(a));
      b(...p,.099,.09,.105,i<10?accent:ink);
    }
    for(const i of [-1,0,1]){

      const p=point(i*.105,.71);
      // Short string segments keep the mesh open when projected edge-on.
      for(let j=-2;j<=2;j++)m.box(p[0]+dx*j*.094,p[1],p[2]+dz*j*.094,.043,.026,.096,white);
    }
    m.paint();
  }
  const palettes:Record<string,number[]>={
    hard:[0x487fe1,0x3272cc,0x70cfcc,0x235077],
    clay:[0xf18c61,0xe97950,0xffcc94,0x974c56],
    grass:[0x50bc8b,0x42ae7e,0xb3de93,0x246456],
    volcano:[0x684e91,0x594183,0xda6c66,0x352750]
  };
  function arena(g:Ctx,c:MPM.CourtDef,night:boolean){
    const [a,b,edge,wall]=palettes[c.id];
    const sky=g.createLinearGradient(0,0,0,227);
    sky.addColorStop(0,night?'#18214e':'#63c6ee');sky.addColorStop(1,night?'#815d96':'#fff3bb');
    g.fillStyle=sky;g.fillRect(0,0,1280,720);
    g.fillStyle=night?'#fcf9da':'#ffe9a1';g.fillRect(839,34,76,76);
    for(const x of [95,357,728,1076]){
      const y=28+x%51;g.fillStyle='#ffffff85';g.fillRect(x,y,114,14);g.fillRect(x+22,y-12,56,18);
    }
    for(let i=0;i<40;i++){
      const height=24+37*(1+sin(i*7.6));
      g.fillStyle=night?'#37336b':i%2?'#73bbcf':'#82c8d4';g.fillRect(i*36,177-height,38,height+25);
    }
    const m=new Model(g,project),box=m.box.bind(m);
    function floor(x:number,y:number,w:number,d:number,color:number){
      poly(g,[[x,y],[x+w,y],[x+w,y+d],[x,y+d]].map(([X,Y])=>project(X,Y,0)),color);
    }
    floor(-23,-3,46,32,edge);
    for(let i=0;i<12;i++)floor(-4.8,i*2,9.6,2,i%2?a:b);
    for(const x of [-4.8,-4,4,4.8])floor(x-.038,0,.076,24,white);
    for(const y of [0,1,6,18,23,24])floor(y===6||y===18?-4:-4.8,y-.067,y===6||y===18?8:9.6,.134,white);
    floor(-.03,6,.06,12,white);
    for(const y of [1,22.6])floor(-.055,y,.11,.4,white);
    for(const side of [-1,1]){
      for(let i=0;i<16;i++){
        const y=i*1.85-2;
        box(side*7.3,y,.51,.48,1.85,1.02,wall);
        box(side*7.3,y,1.05,.52,1.85,.08,white);
        if(i%3===0)box(side*7.03,y,.58,.04,1,.18,gold);
        for(let j=0;j<3;j++)box(side*(8+j*.9),y,.39+j*.25,.94,1.84,.8+j*.5,0xe4ded6);
      }
    }
    for(let i=-8;i<=8;i++){
      box(i*1.9,-1.9,.48,1.89,.65,.98,wall);
      box(i*1.9,-1.9,1,1.9,.75,.09,white);
      if(i%2===0)for(let j=-1;j<=1;j++)box(i*1.9+j*.17,-1.55,.5,.15,.06,j?.22:.35,gold);
    }
    m.paint();
    for(const side of [-1,1]){
      for(const [x,y,k] of [[6,-1,1],[7.96,8,.84],[8,16,1.05]]){
        const palm=new Model(g,project,side*x,y,0,0,k);
        for(let i=0;i<6;i++)palm.box(i*.035,0,.25+i*.5,.27,.3,.53,0xa5694f);
        for(let i=0;i<7;i++)for(let j=1;j<=4;j++){
          const a=i*PI*2/7;
          palm.box(.2+cos(a)*j*.34,sin(a)*j*.34,3.12-.08*(j-1)**2,.54,.42,.23,i%2?0x219d73:0x64c66c,a);
        }
        palm.paint();
      }
    }
  }
  function stands(g:Ctx,t:number,cheer:boolean){
    const m=new Model(g,project),colors=[rose,white,0x59decb,gold,0x9182ef];
    function fan(x:number,y:number,z:number,n:number){
      const wave=cheer?max(0,sin(t*10+n))*.23:sin(t*2+n)*.05;
      const c=colors[n%5],skin=[0xffbf82,0xc37e52,0xf39b72][n%3];
      m.box(x,y,z+wave,.45,.37,.44,c);m.box(x,y,z+.36+wave,.43,.39,.37,skin);
      m.box(x,y,z+.57+wave,.48,.42,.16,n%4?ink:c);
      for(const i of [-1,1]){
        if(abs(x)>7)m.box(x-Math.sign(x)*.23,y+i*.083,z+.38+wave,.04,.055,.072,ink);
        else m.box(x+i*.092,y+.21,z+.38+wave,.05,.03,.065,ink);
        if(cheer)m.box(x+i*.32,y,z+.35+wave*2,.13,.16,.18,skin);
      }
    }
    for(let i=0;i<17;i++)fan((i-8)*.61,-2.52,1.09,i);
    for(const side of [-1,1])for(let i=0;i<21;i++)for(let j=0;j<2;j++)
      fan(side*(7.96+j*1.02),i*.87-.5,1.1+j*.52,i+j*3+(side+1));
    m.paint();
    for(const side of [-1,1]){
      const y=side<0?11.8:5;
      const chair=new Model(g,project,side*6,y,0,.3*side);
      const h=side<0?1.36:.39;
      for(const i of [-1,1])chair.box(i*.29,0,h/2,.09,.5,h,white);
      chair.box(0,0,h,.8,.6,.11,ink);
      chair.box(0,0,h+.3,.49,.43,.55,0x273762);
      chair.box(0,0,h+.79,.52,.51,.46,0xf5ab76);
      chair.box(0,.04,h+1.05,.59,.67,.14,white);
      for(const i of [-1,1])chair.box(i*.125,.265,h+.82,.065,.04,.1,ink);
      chair.rod([-.24*side,0,h+.45],[-.55*side,.1,h+(cheer?.98:.28)],.13,0xf5ab76);
      chair.paint();
    }
  }
  function net(g:Ctx){
    const m=new Model(g,project);
    const left=project(-4.95,12,0),right=project(4.95,12,0),top=project(0,12,1.03);
    g.strokeStyle='#142445ae';g.lineWidth=1.65;g.beginPath();
    for(let i=0;i<=52;i++){
      const x=left.x+(right.x-left.x)*i/52;g.moveTo(x,top.y);g.lineTo(x,left.y);
    }
    for(let i=1;i<=5;i++){const y=top.y+(left.y-top.y)*i/5;g.moveTo(left.x,y);g.lineTo(right.x,y)}
    g.stroke();
    m.box(0,12,1,9.94,.06,.085,white);
    for(const i of [-1,1]){
      m.box(i*5,12,.56,.23,.26,1.13,ink);m.box(i*5,12,1.14,.24,.27,.1,gold);
    }
    m.paint();
  }
  function obstacle(g:Ctx,o:MPM.EngineState['objects'][number],t:number){
    const p=project(o.x,o.y,0),r=o.radius*p.s;
    oval(g,p.x,p.y,r,r*.32,'#15244e4d');oval(g,p.x,p.y,r,r*.32,'#fffbd0',2);
    const m=new Model(g,project,o.x,o.y,0,.38);
    if(o.kind==='crate'){
      m.box(0,0,.39,.76,.76,.78,0xb86a34);
      for(const i of [-1,1]){
        m.box(i*.25,0,.4,.09,.79,.83,gold);m.box(0,i*.25,.4,.79,.09,.83,gold);
      }
    }else if(o.kind==='lava'){
      for(let i=-2;i<=2;i++)m.box(.19*i,0,.18,.18,.55,.58+.3*sin(i*2+t*6),i%2?0xff632f:gold);
    }else if(o.kind==='trampoline'){
      m.box(0,0,.12,1,1,.21,rose);m.box(0,0,.245,.79,.79,.06,ink);m.box(0,0,.3,.4,.4,.05,mint);
    }else{
      m.box(0,0,.4,.78,.78,.69,0x8c54da);
      for(const i of [-1,1])for(const j of [-1,1])m.box(i*.29,j*.29,.8,.14,.14,.23,white);
    }
    m.paint();
  }
  function ball(g:Ctx,s:MPM.EngineState,b:MPM.BallState,reduced:boolean){
    const actor=s[b.lastHitter],serving=s.phase==='serve';
    const t=min(1,s.serveCharge/.55),x=serving?actor.x+(actor.strokeSide??actor.facing)*(-.65+t*1.15):b.x;
    const z=serving?b.z+.45:b.z,p=project(x,b.y,z),q=project(x,b.y,0);
    oval(g,q.x,q.y,10,4,'#121d48aa');
    const hot=b.fire||b.shot==='ultimate';
    if(!serving&&!reduced)for(let i=0;i<b.trail.length;i++){
      const v=b.trail[i],a=project(v.x,v.y,v.z),w=(i+1)/b.trail.length;
      g.globalAlpha=w*.65;g.fillStyle=hot?'#ff7132':'#fff9a5';g.fillRect(a.x-6*w,a.y-6*w,12*w,12*w);
    }
    g.globalAlpha=1;
    const k=max(11,p.s*.18);
    g.fillStyle=css(ink);g.fillRect(p.x-k-2,p.y-k-2,k*2+4,k*2+4);
    g.fillStyle=hot?'#ff6735':'#b0d625';g.fillRect(p.x-k,p.y-k,2*k,2*k);
    g.fillStyle=hot?'#ffbb39':'#f5ff49';g.fillRect(p.x-k,p.y-k,1.68*k,1.53*k);
    g.fillStyle='white';g.fillRect(p.x-k*.76,p.y-k*.74,.63*k,.56*k);
  }
  function fighter(g:Ctx,s:MPM.EngineState,f:MPM.Fighter,c:MPM.CharacterDef,t:number,reduced:boolean){
    const near=f.side==='player',p=project(f.x,f.y,0),r=p.s*.76;
    const color=near?'#85fff0':'#ffabb1';
    const toss=s.phase==='serve'&&s.serveTossed&&s.score.server===f.side?s.serveCharge:0;
    const win=s.phase==='pointPause'&&s.pointWinner===f.side;
    const elapsed=f.animTime-(f.motionAt??-10),superShot=f.motion==='ultimate'&&elapsed<.56;
    const leap=reduced?0:superShot?sin(elapsed*PI/.56)*.62:win?max(0,sin(t*10))*.34:f.contactKind==='smash'&&elapsed<.31?.43*(1-elapsed/.31):0;
    oval(g,p.x,p.y,r,r*.37,'#15234659');
    oval(g,p.x,p.y,r,r*.37,f.hype>=100?'#ffd852':color,3);
    const sign=f.charge||elapsed<.31||toss?f.strokeSide??f.facing:f.facing;
    const turn=sign*(near?.28:-.28)+.12*f.vx/6;
    const m=new Model(g,project,f.x,f.y,leap,(near?PI:0)+turn,c.id==='titan'?1.11:1);
    if(sign!==(near?1:-1)){
      // Mirror local right and left around the body axis, preserving the camera.
      const box=m.box.bind(m);m.box=(x,y,z,w,d,h,color,a=0)=>box(-x,y,z,w,d,h,color,-a);
    }
    athlete(m,c,reduced?0:t,f,toss,win);
    if(superShot||f.abilityTime||f.frozen>0)oval(g,p.x,p.y,r+7,r*.43,superShot?'#ffbe42':'#9cecff',4);
    if(f.charge||toss){
      const k=min(1,toss||f.charge/.85);
      g.fillStyle=css(ink);g.fillRect(p.x-47,p.y+r*.46,94,11);
      g.fillStyle=color;g.fillRect(p.x-44,p.y+r*.46+3,88*k,5);
      if(toss){g.fillStyle=css(gold);g.fillRect(p.x-10,p.y+r*.46+2,28,7)}
    }
  }
  export class Scene{
    cache?:HTMLCanvasElement;
    private audience:HTMLCanvasElement[]=[];
    key='';
    time=0;
    constructor(public canvas:HTMLCanvasElement){
      canvas.width=1920;canvas.height=1080;
    }
    draw(s:MPM.EngineState,paused:boolean,menu:boolean){
      const g=this.canvas.getContext('2d')!;
      if(!paused)this.time=performance.now()/1000;
      const reduced=document.documentElement.dataset.motion==='reduced';
      const t=reduced?0:this.time,night=s.modifier==='NIGHT MATCH';
      const key=s.court.id+night;
      if(!this.cache||this.key!==key){
        this.cache=document.createElement('canvas');this.cache.width=1920;this.cache.height=1080;
        const bg=this.cache.getContext('2d')!;bg.scale(1.5,1.5);
        arena(bg,s.court,night);this.key=key;
        this.audience=[];
      }
      const cheer=s.phase==='pointPause'&&!menu;
      const frame=cheer?2+Math.floor(t*6)%3:Math.floor(t*2)%2;
      let layer=this.audience[frame];
      if(!layer){
        layer=this.audience[frame]=document.createElement('canvas');
        layer.width=1920;layer.height=1080;
        const ctx=layer.getContext('2d')!;
        ctx.drawImage(this.cache,0,0);ctx.scale(1.5,1.5);
        stands(ctx,cheer?(frame-2)*.21:frame*1.57,cheer);
      }
      g.setTransform(1,0,0,1,0,0);g.drawImage(layer,0,0);
      g.setTransform(1.5,0,0,1.5,0,0);

      if(menu){
        net(g);
        for(const i of [1,0]){
          const x=i?1057:786,y=i?486:550,k=i?119:142;
          const cam=studio(x,y,k);
          const m=new Model(g,cam,0,0,0,i?.52:-.52);
          m.box(0,0,-.16,1.77,1.77,.28,i?rose:mint);m.box(0,0,-.03,1.78,1.78,.07,white);m.paint();
          oval(g,x,y,k*.6,k*.18,'#15234644');
          athlete(m,MPM.CHARACTERS[i],t); 
        }
        return;
      }
      if(s.phase==='rally'||s.phase==='training'){
        const hit=MPM.predictLanding(s);
        if(hit){
          const p=project(hit.x,hit.y,0);
          oval(g,p.x,p.y,22,9,'#1a2643',6);oval(g,p.x,p.y,22,9,'#ffea69',3);
        }
      }
      const layers:{y:number;paint:()=>void}[]=[
        {y:12,paint:()=>net(g)},
        {y:s.rival.y,paint:()=>fighter(g,s,s.rival,s.rivalCharacter,t,reduced)},
        {y:s.player.y,paint:()=>fighter(g,s,s.player,s.playerCharacter,t,reduced)}
      ];
      for(const o of s.objects)if(o.active)layers.push({y:o.y,paint:()=>obstacle(g,o,t)});
      layers.sort((a,b)=>a.y-b.y).forEach(l=>l.paint());
      if(!reduced)for(const part of s.particles){
        const p=project(part.x,part.y,part.z);
        g.fillStyle=css(part.color);g.globalAlpha=max(0,part.life/part.maxLife);
        g.fillRect(p.x,p.y,part.size,part.size);
      }
      g.globalAlpha=1;
      if(s.secondBall)ball(g,s,s.secondBall,reduced);
      ball(g,s,s.ball,reduced);
    }
  }
  export function preview(canvas:HTMLCanvasElement,c:MPM.CharacterDef,clip:string,t:number,angle:number){
    const g=canvas.getContext('2d')!,phase=t%1.6;
    g.clearRect(0,0,canvas.width,canvas.height);
    const cam=studio(260,453,128);
    const f={charge:0,vy:0} as MPM.Fighter;
    f.animTime=t;f.vx=clip==='walk'?2:clip==='run'?5:0;
    const shot=['drive','slice','lob','serve','ultimate'].includes(clip);
    if(shot){
      f.motion=clip as MPM.Fighter['motion'];f.motionAt=t-phase+.8;
      if(phase<.8){f.motion=undefined;f.charge=clip==='serve'?0:phase}
    }
    const up=clip==='ultimate'&&phase>.8?max(0,sin((phase-.8)*PI/.56))*.48:0;
    oval(g,260,453,109,31,'#92c7c8');
    athlete(new Model(g,cam,0,0,up,angle),c,t,f,clip==='serve'&&phase<.8?phase:0);
  }
  const icons=new Map<string,string>();
  export function icon(id:string){
    if(!icons.has(id)){
      const cv=document.createElement('canvas');cv.width=cv.height=320;
      const g=cv.getContext('2d')!,c=MPM.CHARACTERS.find(c=>c.id===id);
      const m=new Model(g,studio(164,c?278:237,c?100:135),0,0,0,-.51);
      if(c)athlete(m,c,0);
      else{
        const i='racket power electric shoe rocket headband hype cap coin fans ball fire ice magnet gold gel soda wave curse crown bumper crate trampoline target'.split(' ').indexOf(id);
        const color=[mint,rose,gold,0x8a87fa,0xff7c3a][max(0,i)%5];
        if(i>=0&&i<3){
          m.rod([-.57,0,-.25],[.05,0,.44],.14,ink);
          for(let k=0;k<20;k++)m.box(.17+.46*sin(k*PI/10),0,.71+.46*cos(k*PI/10),.17,.15,.17,color);
        }else if(i===3||i===4){
          m.box(0,0,.18,1.31,.62,.42,color);m.box(-.37,0,.52,.57,.61,.36,color);m.box(0,0,-.04,1.36,.65,.14,white);
        }else{
          m.box(0,0,.47,.92,.87,.95,color);
          m.box(0,.45,.47,.7,.05,.22,white);m.box(0,.46,.47,.22,.05,.68,white);
          m.box(0,0,1,.7,.67,.12,ink);
        }
        m.paint();
      }
      icons.set(id,cv.toDataURL());
    }
    return '<img alt="" style="height:100%;max-width:100%;object-fit:contain" src="'+icons.get(id)+'">';
  }
}
