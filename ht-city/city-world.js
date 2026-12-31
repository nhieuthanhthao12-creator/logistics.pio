// HT City atlas: independently illustrated, full-scene maps at the original 512×288 scale.
// The original downtown and rental room maps remain unchanged.
const CITY_WORLD=(()=>{
  const image=new Image();
  image.src=typeof HT_WORLD_MAP==='string'?HT_WORLD_MAP:'';
  const imgs={
    coastal:typeof HT_SCENE_COASTAL==='string'?HT_SCENE_COASTAL:'',
    residential:typeof HT_SCENE_RESIDENTIAL==='string'?HT_SCENE_RESIDENTIAL:'',
    port:typeof HT_SCENE_PORT==='string'?HT_SCENE_PORT:'',
    forest:typeof HT_SCENE_FOREST==='string'?HT_SCENE_FOREST:'',
    beach:typeof HT_SCENE_BEACH==='string'?HT_SCENE_BEACH:'',
    fun:typeof HT_SCENE_FUN==='string'?HT_SCENE_FUN:''
  };
  const scene=(id,name,short,icon,spawn,walk,spots,pedestrians=[])=>{
    const art=new Image();if(imgs[id])art.src=imgs[id];
    return {id,name,short,icon,crop:[0,0,512,288],spawn,walk,spots,pedestrians,traffic:[],art,available:!!imgs[id]};
  };
  const zones=[
    scene('coastal','Hải đăng & phố mua sắm','Phố mua sắm','⚓',[255,241],
      [[8,210,496,60],[92,170,28,54]],[
        ['lighthouse','Hải đăng',[0,0,172,55],[101,220],'place','Ngắm ngọn hải đăng từ công viên ven biển.'],
        ['park','Công viên ven biển',[12,85,175,123],[101,220],'place','Dạo bên đài phun nước và những luống hoa.'],
        ['market','Siêu thị',[193,67,132,139],[255,216],'place','Siêu thị của thành phố.'],
        ['shop','Shop',[327,78,82,129],[367,216],'place','Cửa hàng thời trang trên phố.'],
        ['flowers','Tiệm hoa',[411,101,101,106],[462,216],'khu','vuon']
      ],[235,255]),
    {id:'square',name:'Trung tâm PIO & trường học',short:'Trung tâm',icon:'☕',legacy:'lang',available:true,crop:[0,0,512,288],spawn:[179,184],walk:[],spots:[],traffic:[],pedestrians:[]},
    scene('residential','Khu dân cư & rạp phim','Khu dân cư','🏡',[182,240],
      [[8,209,496,62],[44,188,28,34],[162,188,25,34],[276,188,31,34]],[
        ['home','Về khu trọ',[8,82,112,122],[60,213],'old','trai'],
        ['house','Khu dân cư',[121,83,224,121],[176,213],'place','Những ngôi nhà ven biển của HT City.'],
        ['cinema','Rạp phim',[350,54,160,150],[428,216],'place','Rạp phim nhỏ của thành phố.']
      ],[239,260]),
    scene('port','Công ty PIO & cảng biển','Cảng PIO','🚢',[118,204],
      [[8,193,496,77],[97,177,38,27]],[
        ['pio','Văn phòng PIO tại cảng',[39,53,168,133],[116,200],'khu','ben-cang'],
        ['harbor','Bến container',[224,27,288,164],[374,202],'place','Ngắm tàu, container và hoạt động của bến cảng.']
      ],[224,254]),
    scene('forest','Rừng sinh thái','Rừng sinh thái','🌿',[252,224],
      [[8,202,496,57],[90,175,43,34],[269,166,26,50],[341,169,28,47],[357,151,101,30]],[
        ['forest','Hồ & chòi nghỉ',[42,63,120,131],[108,199],'place','Nghỉ chân tại chòi gỗ, ngắm hồ và rừng xanh.'],
        ['lake','Sàn ngắm hồ',[206,126,137,46],[282,184],'place','Ngồi bên mặt hồ trong xanh.'],
        ['bridge','Cầu gỗ',[373,121,108,52],[359,177],'place','Cây cầu nhỏ dẫn qua hồ.']
      ],[225]),
    scene('beach','Bãi biển','Bãi biển','🏖️',[255,235],
      [[8,147,496,124]],[
        ['dock','Cầu tàu',[8,77,134,48],[94,151],'place','Cầu tàu nhỏ bên bờ biển.'],
        ['beach-house','Tháp cứu hộ',[397,69,66,69],[431,151],'place','Ngắm biển từ khu tháp cứu hộ.'],
        ['sand','Bãi biển',[159,92,232,52],[256,157],'place','Bãi cát vàng và tiếng sóng của HT City.']
      ],[234,253]),
    scene('fun','Khu vui chơi','Khu vui chơi','🎡',[260,235],
      [[8,200,496,71]],[
        ['games','Quầy trò chơi',[12,99,168,95],[87,205],'place','Gian trò chơi và quà lưu niệm.'],
        ['carousel','Đu quay ngựa gỗ',[198,59,138,135],[266,205],'place','Đu quay ngựa gỗ rực rỡ ngay bên bờ biển.'],
        ['rides','Vòng đu quay',[370,6,137,188],[435,205],'place','Ngắm thành phố từ vòng đu quay.']
      ],[224,252])
  ];
  const byId=Object.fromEntries(zones.map(z=>[z.id,z]));
  const inside=(x,y,[a,b,w,h])=>x>=a&&x<=a+w&&y>=b&&y<=b+h;
  const info=id=>byId[id]||null;
  const local=(z,x,y)=>[x,y];
  const map=z=>({ten:z.name,w:512,h:288,cua:{},cay:[],vat:[],duong:[]});
  const walkable=(z,x,y)=>[[-4,0],[4,0],[0,-4]].every(([dx,dy])=>z.walk.some(r=>inside(x+dx,y+dy,r)));
  const paint=(g,z)=>{
    if(z.art?.complete&&z.art.naturalWidth)g.drawImage(z.art,0,0,512,288);
    else{g.fillStyle='#d7e3e1';g.fillRect(0,0,512,288);g.fillStyle='#34566c';g.font='bold 10px system-ui';g.textAlign='center';g.fillText('Đang tải cảnh thành phố…',256,144);}
  };
  const select=(v,el,enter,current)=>{
    v.className='city-world';const selected=current==='lang'?'square':current;
    const mapWrap=el('div',{className:'city-overview'});
    const pic=el('img',{src:image.src,alt:'Bản đồ HT City: phố ven biển, trung tâm, dân cư, cảng, rừng, bãi biển và khu vui chơi.'});
    mapWrap.append(pic);
    const marks=[[21,34.7],[74,34.7],[24,57.5],[75,62.2],[15,88],[51,87],[86,88]];
    zones.forEach((z,i)=>{
      const b=el('button',{className:'city-map-pin'+(z.id===selected?' active':''),type:'button',title:z.name,ariaLabel:'Đi đến '+z.name,disabled:!z.available,onclick:()=>enter(z.id)},
        el('span',{className:'city-pin-icon',textContent:z.icon}),el('span',{className:'city-pin-name',textContent:z.short}));
      b.style.left=marks[i][0]+'%';b.style.top=marks[i][1]+'%';mapWrap.append(b);
    });
    v.append(el('p',{className:'city-map-hint',textContent:'Chọn một khu để đi đến đó.'}),mapWrap,
      el('div',{className:'city-zone-list'},...zones.map(z=>el('button',{type:'button',className:z.id===selected?'selected':'',disabled:!z.available,textContent:z.icon+' '+z.name,onclick:()=>enter(z.id)})),
        el('button',{type:'button',textContent:'🏠 Khu trọ quen thuộc',onclick:()=>enter('trai')}),
        el('button',{type:'button',textContent:'🛏️ Phòng riêng',onclick:()=>enter('nha')})));
  };
  return {zones,info,local,map,walkable,paint,select,image};
})();

// Detailed moving vehicle sprites. Human art remains the original canh-moi.js sheet.
const CITY_SPRITES=(()=>{
  const fill=(g,color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);};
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
  return {vehicle};
})();
