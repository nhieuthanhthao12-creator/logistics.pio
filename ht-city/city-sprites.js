// Native-resolution, shaded pixel sprites. The shadows and all parts move together;
// no stretched icons, repeated whole-body recolouring or flat rectangle vehicles.
const CITY_SPRITES = (() => {
  const head={
    front:[
      '......ooooooo.......','....oohhhHhhhoo.....','...ohHHHHhhhhho.....','..ohHHhhhhhhhHho....','..ohHhhhhHHhhhhho...','.ohHhhHHhhhhhhHho...','.ohhhHhhshhhhhhho...','.ohhhhsSSshhhsHho...','.ohhhsSSSSSshsHho...','.ohhsSSSSSSSshhho...','.ohsSewSSweSshhho...','.ohsSeeSSeeSshhho...','.ohsSmSSSSmSshhho...','..ohsSSrrSSshhho....','..ohhsSSSSshhhho....','...oohsssshhhoo.....','....oohhoohhoo......'],
    side:[
      '......ooooooo.......','....oohhhhHhhoo.....','...ohHHHHhhhhho.....','..ohHHhhhhhhHHho....','..ohHhhhhhhhHhhho...','.ohHhhHHhhhhhuuho...','.ohhhhHHhhhhusuho...','.ohhhhhhhhhhsSSso...','.ohhhHhhhhhsSSSso...','.ohhhHhhhhhsSweso...','.ohhhHhhhhhsSeeso...','.ohhhhHHhhhsSmSSso..','.ohhhhhhhhhsSSrso...','..ohhhhhhhhssSSo....','..ohhhhhhhssooo.....','...oohhhohhoo.......','.....oo.oo..........'],
    back:[
      '......ooooooo.......','....oohhhHhhhoo.....','...ohHHHHhhhhho.....','..ohHHhhhhhhhHho....','..ohHhhhHHhhhhhho...','.ohHhhhhhhHhhhHho...','.ohhhhHHhhhhhhhho...','.ohhhhhhhHhhhhhho...','.ohhHHhhhhhhhHhho...','.ohhhhHhhhhhhhhho...','.ohhhhhhhhhhhhHho...','.ohhhhHhhhhhhHhho...','.ohhhhhhHhhhhhhho...','..ohhhhhhHhhhhho....','..ohhhhhhhhhhho.....','...oohhhhhhoo.......','.....oooooo.........']
  };
  const cache=new Map();
  const palette={o:'#34252e',h:'#6b4235',H:'#aa7354',u:'#885641',s:'#d99477',S:'#ffe0bd',w:'#fffafa',e:'#292332',m:'#f19792',r:'#a54f55'};
  const fill=(g,color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);};
  const make=(direction, frame, kind)=>{
    const k=direction+':'+frame+':'+kind;if(cache.has(k))return cache.get(k);
    const c=document.createElement('canvas');c.width=26;c.height=35;const g=c.getContext('2d');
    const side=direction==='side',back=direction==='back',p={...palette};
    if(kind===1)Object.assign(p,{h:'#3e3030',H:'#6d5350',u:'#55403c'});
    if(kind===2)Object.assign(p,{h:'#84533b',H:'#bf8953',u:'#9d6947'});
    if(kind===3)Object.assign(p,{h:'#343447',H:'#646682',u:'#49495d'});
    const shirt=['#e8f5ff','#f5bc75','#74b8ba','#dc8eb8','#d9e4c3'][kind%5];
    const shade=['#7eadd1','#c28659','#438f9c','#ad628c','#8ca67b'][kind%5];
    const pants=kind===0?'#354969':'#465369';
    const row=(s,x,y)=>[...s].forEach((v,i)=>{if(p[v])fill(g,p[v],x+i,y,1,1);});
    // Hair gathered at the back; outlined ponytail moves one pixel as the body bobs.
    if(kind===0||kind===3){
      const xx=side?1:back?4:2;
      fill(g,p.o,xx+2,7,7,16);fill(g,p.o,xx,11,10,10);fill(g,p.h,xx+1,11,8,9);fill(g,p.H,xx+2,9,3,9);
      fill(g,p.h,xx+4,17,5,7);fill(g,'#577baf',xx+3,8,5,2);
    }
    const stride=frame===1?1:frame===3?-1:0;
    const leg=((x,y)=>{fill(g,p.o,x,y,5,7);fill(g,pants,x+1,y,3,5);fill(g,'#1f334b',x,y+5,5,2);fill(g,'#677e93',x+1,y+5,2,1);});
    if(side){leg(9,27+Math.max(0,stride));leg(14,27+Math.max(0,-stride));}
    else{leg(7,27+Math.max(0,stride));leg(14,27+Math.max(0,-stride));}
    // Outfit / sleeve shading and smart-casual ID lanyard.
    fill(g,p.o,8,16,11,13);fill(g,p.o,6,19,15,7);fill(g,shirt,8,18,11,7);fill(g,shirt,10,17,7,1);fill(g,shade,8,24,11,3);fill(g,pants,8,27,11,2);
    fill(g,p.o,side?7:4,20+(side?stride:0),5,8);fill(g,shirt,side?8:5,20+(side?stride:0),3,5);fill(g,p.S,side?8:5,25+(side?stride:0),3,2);
    if(!side){fill(g,p.o,18,20-stride,5,8);fill(g,shirt,19,20-stride,3,5);fill(g,p.S,19,25-stride,3,2);}
    if(!back){fill(g,shade,10,18,1,5);fill(g,shade,16,18,1,5);fill(g,'#365d99',12,21,2,6);fill(g,'#f8f6e7',11,23,4,4);fill(g,'#5486b9',12,24,2,2);}
    else{fill(g,shade,10,22,7,2);}
    (head[direction]||head.front).forEach((s,y)=>row(s,3,y));
    cache.set(k,c);return c;
  };
  const person=(g,x,y,direction,time,moving,kind=0,scale=1)=>{
    const side=direction==='trai'||direction==='phai',dir=side?'side':direction==='len'?'back':'front';
    const f=moving?Math.floor(time/115)%4:0;
    const bob=moving?(f%2):Math.floor(time/620)%2;
    g.save();g.translate(Math.round(x),Math.round(y));g.fillStyle='#27384755';g.beginPath();g.ellipse(0,0,9*scale,2.8*scale,0,0,Math.PI*2);g.fill();
    g.scale((direction==='trai'?-1:1)*scale,scale);
    // Side sprite looks right; reverse only for westward walking.
    g.imageSmoothingEnabled=false;g.drawImage(make(dir,f,kind),-13,-34-bob);g.restore();
  };

  const vehicle=(g,x,y,type,color,right,scale=1,t=0)=>{
    g.save();g.translate(Math.round(x),Math.round(y));g.scale((right?1:-1)*scale,scale);
    const p=(c,x,y,w,h)=>fill(g,c,x,y,w,h);
    const stroke='#25303d',glass='#a8d9f4',glassTop='#e2f6ff',glassDark='#567d9e',bumper='#8797a4';
    const span=type==='xemay'?11:type==='oto'?20:33;
    g.fillStyle='#1729374d';g.beginPath();g.ellipse(0,1,span+2,4,0,0,Math.PI*2);g.fill();
    const wheel=(x,y,r=4)=>{
      p(stroke,x-r,y-r+1,r*2,2*r-2);p(stroke,x-r+1,y-r,r*2-2,2*r);p('#141e29',x-r+1,y-r+2,r*2-2,2*r-4);
      p('#a7b3c0',x-2,y-2,4,4);p('#727f8c',x-1,y-1,2,2);
      p('#dce3e6',x+(Math.floor(t/90)%2?0:-1),y-1,1,1);
    };
    const body=(xx,yy,w,h)=>{
      p(stroke,xx,yy+2,w,h-2);p(stroke,xx+2,yy,w-4,h);
      p(color,xx+1,yy+3,w-2,h-5);p('#fff3df55',xx+3,yy+2,w-6,2);
      p('#18253744',xx+1,yy+h-5,w-2,3);p('#121c2a',xx+2,yy+h-2,w-4,1);
    };
    const window=(xx,yy,w,h)=>{p(stroke,xx,yy,w,h);p(glass,xx+1,yy+1,w-2,h-2);p(glassTop,xx+1,yy+1,w-2,1);p(glassDark,xx+1,yy+h-2,w-2,1);};
    if(type==='cont'){
      body(-35,-25,46,20);p('#d8f4ff55',-33,-24,43,2);p('#16385188',-33,-7,43,2);
      for(let i=-31;i<9;i+=5){p('#0d365b66',i,-22,1,14);p('#d4efff44',i+1,-21,1,13);}
      p('#303b48',-33,-5,64,2);
      p(stroke,13,-21,14,16);p(stroke,26,-15,8,10);p('#bf493d',14,-20,13,14);p('#d96550',26,-14,7,8);
      p('#f2a98a',15,-19,10,2);window(18,-18,8,7);p('#a1342b',27,-12,6,4);p(bumper,30,-7,5,3);p('#fff2ac',31,-12,3,2);p('#e94b49',-35,-10,2,4);
      g.save();if(!right)g.scale(-1,1);g.fillStyle='#eef5ff';g.font='bold 7px system-ui,sans-serif';g.textAlign='center';g.fillText('PIO',right?-12:12,-12);g.restore();
      [-27,-17,6,25].forEach(i=>wheel(i,-3));
    }else if(type==='buyt'){
      body(-32,-24,64,20);p('#f8e8af',-29,-23,58,3);p('#c07835',-30,-8,60,2);
      for(let i=-27;i<=17;i+=10)window(i,-19,9,10);window(24,-19,7,13);
      p(stroke,18,-9,1,5);p('#f6e9c1',-29,-14,2,4);p('#f4f2b5',30,-8,3,2);p(bumper,28,-5,5,2);wheel(-19,-3);wheel(20,-3);
    }else if(type==='oto'){
      p(stroke,-13,-18,22,10);p(stroke,9,-15,6,7);p(color,-12,-17,21,8);p(color,9,-14,5,6);p('#ffffff55',-11,-17,20,2);
      window(-10,-15,9,6);window(0,-15,9,6);p(glassDark,10,-13,3,4);
      body(-21,-10,42,7);p('#e85f54',-20,-9,3,3);p('#fff3a0',17,-9,3,3);p(bumper,18,-5,4,2);p(bumper,-21,-4,4,1);p('#edf5f5',2,-8,3,1);wheel(-12,-3,4);wheel(12,-3,4);
    }else{
      wheel(-8,-2,3);wheel(8,-2,3);p(stroke,-9,-8,18,4);p(color,-8,-9,12,5);p('#fff2bf',7,-10,3,2);p('#b6c0c8',3,-12,2,8);p('#283344',-4,-10,7,2);
      p('#344a62',-5,-17,9,8);p('#7da4bb',-4,-20,7,8);p('#f4cba8',2,-18,5,2);p(stroke,6,-17,2,4);
      p(stroke,-5,-27,9,8);p(color,-4,-28,8,7);p('#ffffff55',-3,-27,6,2);p('#ffe0bb',2,-23,3,3);p('#4e677c',3,-22,2,2);
    }
    g.restore();
  };
  const portrait=()=>{
    const c=document.createElement('canvas');c.width=104;c.height=140;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(make('front',0,0),0,0,104,140);c.className='city-avatar';c.setAttribute('aria-hidden','true');return c;
  };
  return {person,vehicle,portrait};
})();
