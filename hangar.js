// Docking bay 327. All geometry, plating, markings and lighting are generated here.
// The airlock is at +Z, the personnel passage at -Z. Y is vertical.
export function buildHangar(T,inside,seed) {
  const rnd=seed, PI=Math.PI, signs=[-1,1];
  const room=new T.Group();
  room.name='Docking bay 327';
  inside.add(room);
  const surface=(w,h=w)=>{
    const c=document.createElement('canvas');
    c.width=w; c.height=h;
    return c.getContext('2d');
  };
  const texture=(ctx,repeat=true,linear=false)=>{
    const map=new T.CanvasTexture(ctx.canvas);
    if(repeat) map.wrapS=map.wrapT=T.RepeatWrapping;
    if(!linear) map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=8;
    return map;
  };
  const line=(ctx,color,w,...points)=>{
    ctx.strokeStyle=color; ctx.lineWidth=w; ctx.beginPath();
    points.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.stroke();
  }
  // Secondary metal skin. The large panel joints and fittings are physical meshes.
  const plating=(()=>{
    const g=surface(1024);
    const paint=(x,y,w,h,depth=0)=>{
      if(Math.max(w,h)>264 && depth<6){
        const frac=.27+Math.floor(rnd()*5)*.11;
        if(w>=h){
          const d=Math.round(w*frac);
          paint(x,y,d,h,depth+1); paint(x+d,y,w-d,h,depth+1);
        }else{
          const d=Math.round(h*frac);
          paint(x,y,w,d,depth+1); paint(x,y+d,w,h-d,depth+1);
        }
        return;
      }
      const tone=Math.floor(222+rnd()*27);
      g.fillStyle='#737372'; g.fillRect(x,y,w,h);
      g.fillStyle='#fff'; g.fillRect(x+1.6,y+1.6,w-2.2,h-2.2);
      g.fillStyle='rgb('+tone+','+tone+','+tone+')'; g.fillRect(x+3,y+3,w-4,h-4);
      const c=rnd();
      if(c<.23){
        for(let i=0;i<5;i++){
          g.fillStyle='#868580'; g.fillRect(x+13,y+15+6*i,Math.min(w-25,46),3);
          g.fillStyle='#ffffff'; g.fillRect(x+13,y+18+6*i,Math.min(w-25,46),1);
        }
      }else if(c<.5){
        g.strokeStyle='#bbb';g.lineWidth=1.5;
        g.strokeRect(x+10,y+12,w*.39,h*.33);
        g.fillStyle='#969696';g.fillRect(x+14,y+16,10,3);
      }else if(c<.8){
        g.fillStyle='#838383';
        for(let i=0;i<8;i++)g.fillRect(x+w-16-3*i,y+h-15,1,3+(i%3)*2.5);
      }
      for(const i of [7,w-7])for(const j of [7,h-7]){
        g.fillStyle='#8c8c8c'; g.fillRect(x+i,y+j,2.4,2.4);
      }
    };
    paint(0,0,1024,1024);
    for(let i=0;i<4000;i++){
      g.fillStyle='rgba(65,64,62,'+(.008+.043*rnd())+')';
      g.fillRect(1024*rnd(),1024*rnd(),1+5*rnd(),1+29*rnd());
    }
    return texture(g);
  })();
  // The floor texture includes baked pools of light, painted lane markings and occlusion.
  const shipYaw=-.805;
  const deck=surface(1536,2048), shade=surface(1152,1536);
  deck.scale(1536/72,2048/96);deck.translate(36,48);
  shade.scale(1152/72,1536/96);shade.translate(36,48);
  function footprint(x,z,rx,rz,r,opacity,core=.19){
    shade.save();shade.translate(x,z);shade.rotate(r);shade.scale(rx,rz);
    const grad=shade.createRadialGradient(0,0,core,0,0,1);
    grad.addColorStop(0,'rgba(0,0,0,'+opacity+')');
    grad.addColorStop(.51,'rgba(0,0,0,'+opacity*.47+')');
    grad.addColorStop(1,'rgba(0,0,0,0)');
    shade.fillStyle=grad;shade.fillRect(-1,-1,2,2);
    shade.restore();
  }
  deck.fillStyle='#090c0e';deck.fillRect(-36,-48,72,96);
  for(let i=-36;i<36;i+=3)for(let k=-48;k<48;k+=6){
    const d=Math.floor(30+rnd()*4);
    deck.fillStyle='rgb('+d+','+(d+3)+','+(d+5)+')';
    deck.fillRect(i+.019,k+.016,2.963,5.964);
    deck.fillStyle='rgba(160,172,184,.22)';
    deck.fillRect(i+.024,k+.024,2.95,.022);
    deck.fillRect(i+.023,k+.026,.019,5.94);
    if(rnd()<.42){
      deck.strokeStyle='#171c1e';deck.lineWidth=.024;
      deck.strokeRect(i+.23,k+.23,.55,.69);
      deck.fillStyle='#1b1e20';deck.fillRect(i+.39,k+.37,.19,.075);
    }
    for(let n=0;n<12;n++){
      deck.fillStyle='rgba(255,255,255,.018)';
      deck.fillRect(i+rnd()*2.9,k+rnd()*5.4,.015+rnd()*.075,.1+rnd()*1.4);
    }
  }
  function pool(x,z,rx,rz,rgb,angle=0){
    deck.save(); deck.translate(x,z); deck.rotate(angle); deck.scale(rx,rz);
    const grad=deck.createRadialGradient(0,0,.03,0,0,1);
    grad.addColorStop(0,rgb);grad.addColorStop(1,'rgba(0,0,0,0)');
    deck.fillStyle=grad;deck.fillRect(-1,-1,2,2);
    deck.restore();
  }
  const ivory='#b4b8b8',amber='#be782f';
  for(const s of signs){
    deck.fillStyle='#777b7a';
    for(const i of [5.9,6.12,28.5])deck.fillRect(s*i-.035,-48,.07,96);
    deck.fillStyle='#15191a';deck.fillRect(30*s-.55,-48,1.1,96);
    for(let i=-48;i<48;i+=.159)deck.fillRect(30*s-.79,i,1.58,.075);
    for(let i=-44;i<48;i+=4){
      deck.fillStyle=ivory;
      deck.fillRect(s*5.31-.16,i-.043,.32,.086);
      deck.fillRect(s*5.31-.05,i-.4,.1,.79);
      deck.fillStyle=amber;
      deck.fillRect(s*28.17-.065,i,.13,1.9);
    }
    for(let i=-37;i<46;i+=10){
      const near=.88*s,far=4.52*s;
      line(deck,ivory,.44,[near,i-.68],[far,i+1.07]);
      line(deck,ivory,.08,[near,i+.02],[far,i+1.77]);
    }
    for(let k=-40;k<=40;k+=8)pool(35*s,k,7,7,'rgba(138,170,180,.30)');
    pool(35.9*s,0,2,113,'rgba(0,0,0,.83)');
    footprint(s*36,0,3.8,94,0,.68);
    for(const i of (s<0 ? [-11,12] : [0])){
      for(let j=0;j<20;j++){
        const a=j*PI*.1;
        deck.beginPath(); deck.arc(s*17,i,s<0 ? 10.1 : 11.44,a,a+.26);
        deck.strokeStyle='#737677';deck.lineWidth=.068;deck.stroke();
      }
    }
  }
  pool(0,47,38,10,'rgba(110,166,200,.48)');
  pool(16,0,12,17,'rgba(0,0,0,.93)',-shipYaw);
  pool(12,5,5,12,'rgba(0,0,0,.87)',-shipYaw);
  pool(0,-48,50,3,'rgba(0,0,0,.7)');
  footprint(0,-48,60,2.4,0,.73);
  footprint(16,0,12.7,14.7,-shipYaw,.6,.36);
  // Shared geometry buffer per surface finish. Exact positions preserve the joints and bevels.
  const colors = new Map(), batches=new Map(), lut=new Map();
  const tint=(hex)=>{
    if(!colors.has(hex)) colors.set(hex,new T.Color(hex));
    return colors.get(hex);
  };
  const metal=(roughness,metalness,map=null,props={})=>new T.MeshStandardMaterial({roughness,metalness,map,vertexColors:true,...props});
  const metalBody=metal(.44,.57),paint=metal(.52,.38,plating),enamel=metal(.37,.42,plating),
    trim=metal(.27,.75),glass=metal(.15,.55,null,{envMapIntensity:1.55});
  const glow=(hex,intensity)=>new T.MeshBasicMaterial({color:new T.Color(hex).multiplyScalar(intensity)});
  const white=glow(0xefF8ff,3.8),warm=glow(0xffcc88,2.6),blue=glow(0x9beaff,3.1),
    red=glow(0xff3924,3.2),blink=glow(0xff3420,3.2),indicator=glow(0xffa52f,3.9);
  const black=0x11151a, shadow=0x22262b,dark=0x373c43,iron=0x51565b,steel=0x797e80,alum=0xa9aba8,
    offwhite=0xe0dfd9, ochre=0xc28234, ink=0x0b1118;
  // [color, material] pair, hex number or actual light material.
  const skin=(c)=>[c,paint],ceramic=(c)=>[c,enamel],chrome=(c)=>[c,trim],pane=[ink,glass];
  const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const up=vec(0,1,0),one=vec(1,1,1),identity=new T.Quaternion(),W=new T.Matrix4(),m=new T.Matrix4(),norm=new T.Matrix3();
  const stack=[];
  function local(x,y,z,rx,ry,rz,build){
    stack.push(W.clone());
    const q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz));
    W.multiply(new T.Matrix4().compose(vec(x,y,z),q,one));build();
    W.copy(stack.pop());
  }
  const p=vec(),n=vec();
  function add(g,style,pos,scale,rot=identity,uvScale=0){
    const [hex,mat]=Array.isArray(style) ? style : (style?.isMaterial ? [0xffffff,style] : [style,metalBody]);
    if(!batches.has(mat))batches.set(mat,{P:[],N:[],U:[],C:[],I:[]});
    const {P,N,U,C,I}=batches.get(mat);
    const offset=P.length/3, col=tint(hex);
    m.compose(pos,rot,scale);m.premultiply(W);
    norm.getNormalMatrix(m);
    const {position,normal,uv}=g.attributes;
    const meter=mat===paint ? 5.3 : 4.4;
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i).applyMatrix4(m);
      n.fromBufferAttribute(normal,i).applyNormalMatrix(norm);
      P.push(p.x,p.y,p.z);N.push(n.x,n.y,n.z);
      if(mat.vertexColors) {
        const falloff=Math.min(1,Math.max(0,p.y*.43));
        const light=(.49+.51*falloff)*(.92+.26*n.y);
        C.push(col.r*light,col.g*light,col.b*light);
      }
      if(mat.map){
        let u=uv.getX(i),v=uv.getY(i);
        if(uvScale){
          u*=Math.abs(normal.getX(i))>.5 ? scale.z : scale.x;
          v*=Math.abs(normal.getY(i))>.5 ? scale.z : scale.y;
        }
        U.push(u/meter,v/meter);
      }
    }
    if(g.index){
      const a=g.index.array;
      for(let j=0;j<a.length;j++)I.push(a[j]+offset);
    }else{
      for(let j=0;j<position.count;j++)I.push(j+offset);
    }
  }
  const cube=new T.BoxGeometry(1,1,1);
  const box=(c,x,y,z,w,h,d)=>add(cube,c,vec(x,y,z),vec(w,h,d),identity,1);
  function rod(c,a,b,r,segments=8){
    if(!lut.has(segments))lut.set(segments,new T.CylinderGeometry(1,1,1,segments));
    const g=lut.get(segments),A=vec(...a),B=vec(...b),dir=B.clone().sub(A);
    const length=dir.length(),q=new T.Quaternion().setFromUnitVectors(up,dir.normalize());
    add(g,c,A.lerp(B,.5),vec(r,length,r),q);
  }
  function bar(c,a,b,w,d=w){
    const A=vec(...a), B=vec(...b),dir=B.clone().sub(A);
    const length=dir.length(),q=new T.Quaternion().setFromUnitVectors(up,dir.normalize());
    add(cube,c,A.lerp(B,.5),vec(w,length,d),q,1);
  }
  // Extruded profiles in local XY, with ramped bevels catching the room lights.
  function prism(c,x,y,z,outline,depth,bevel=.04){
    const shape=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y)));
    const geo=new T.ExtrudeGeometry(shape,{depth:depth-2*bevel,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:2});
    add(geo,c,vec(x,y,z-depth*.5+bevel),one);
    geo.dispose();
  }
  function plate(c,x,y,z,w,h,d,b=.15){
    const X=w*.5,Y=h*.5;
    prism(c,x,y,z,[[-X,-Y+b],[-X,Y-b],[-X+b,Y],[X-b,Y],[X,Y-b],[X,-Y+b],[X-b,-Y],[-X+b,-Y]],d,Math.min(d*.2,.038));
  }
  const contact=(x,z,rx,rz,opacity=.85)=>{
    p.set(x,0,z).applyMatrix4(W);
    const r=Math.atan2(W.elements[2],W.elements[0]);
    pool(p.x,p.z,rx,rz,'rgba(0,0,0,'+opacity+')',r);
    footprint(p.x,p.z,rx*1.12,rz*1.13,r,opacity*.86,.34);
    footprint(p.x,p.z,rx*.74,rz*.77,r,opacity*.61,.51);
  };
  function servicePanel(x,y,z,scale=1){
    box(black,x,y,z,scale,scale*.86,.10);
    box(iron,x,y,z+.055,scale*.92,scale*.79,.04);
    box(shadow,x,y,z+.09,scale*.84,scale*.66,.04);
    for(let i=0;i<5;i++){
      const a=x+scale*(i-2)*.15;
      box(i===1 ? blink : i===2 ? white : (i===4 ? red : dark),a,y+scale*.19,z+.12,scale*.092,.04,.025);
      box(rnd()>.64 ? steel : black,a,y-scale*.088,z+.12,.078,.147,.05);
    }
    box(black,x,y-scale*.24,z+.123,scale*.69,.057,.04);
  }
  function lightStrip(x,y,z,width,height,count,c=white){
    box(black,x,y,z,width+.2,height+.25,.13);
    const h=height/count;
    for(let i=0;i<count;i++){
      const Y=y-height/2+h*(i+.5);
      // Short chamfers keep the classic rounded light profile visible from up close.
      plate(c,x,Y,z+.078,width,h-.14,.036,Math.min(width*.24,.12));
    }
  }
  function shutter(x,z){
    plate(shadow,x,2.38,z,5.87,4.76,.46,.74);
    plate(skin(steel),x,2.36,z+.255,5.54,4.59,.195,.72);
    plate(black,x,2.3,z+.36,5.09,4.32,.08,.56);
    plate(skin(iron),x,2.3,z+.414,4.89,4.1,.05,.54);
    box(black,x,2.3,z+.45,.057,4.1,.06);
    for(const s of signs){
      box(shadow,x+s*1.53,2.32,z+.445,.91,.39,.04);
      box(steel,x+s*1.53,2.32,z+.47,.81,.28,.04);
      box(black,x+s*1.53,2.33,z+.497,.25,.097,.04);
      box(white,x+s*2.6,2.4,z+.36,.052,2.53,.036);
    }
    box(shadow,x,4.86,z+.2,1.81,.32,.3);
    for(let i=-1;i<=1;i++)box(i ? red : warm,x+.44*i,4.86,z+.36,.31,.095,.044);
    servicePanel(x+3.03,1.48,z+.24,.62);
  }
  function machinery(x,y,z,w,h,d){
    box(black,x,y,z,w,h,d);
    for(let i=0;i<4;i++){
      const Y=y+(i-1.5)*h*.24;
      box([shadow,iron,dark,steel][i],x-.11,Y,z+d*.52,w*.72,h*.19,.13);
      box(black,x-w*.24,Y,z+d*.52+.08,w*.13,h*.11,.05);
      for(let j=0;j<5;j++)box(j===0 ? (rnd()>.55 ? indicator : red) : shadow,x+w*(.016+j*.055),Y,z+d*.52+.08,w*.03,h*.066,.048);
    }
    for(const s of signs)rod(chrome(steel),[x+s*w*.41,y-h*.51,z+d*.56],[x+s*w*.41,y+h*.51,z+d*.56],.089);
  }
  function wallModule(i){
    box(skin(dark),0,15,-.26,8,30,.52);
    for(const s of signs){
      box(black,3.83*s,14.2,.06,.24,28.4,.42);
      box(steel,3.83*s,10.55,.29,.075,20.8,.12);
      box(shadow,3.83*s,3.39,.51,.5,6.78,.41);
      box(dark,3.83*s,.4,.81,.55,.8,.82);
      for(const h of [2.26,4.93,6.17])box(iron,3.83*s,h,.745,.4,.13,.09);
    }
    box(shadow,0,.19,.28,7.56,.38,.54);
    box(iron,0,.434,.21,7.55,.131,.42);
    box(shadow,0,6.76,.39,8,.55,.78);
    box(steel,0,6.48,.366,7.47,.07,.63);
    box(black,0,7.38,.26,7.79,.67,.47);
    box(dark,0,7.92,.34,7.91,.37,.76);
    for(let l=-3;l<=3;l++){
      const x=l*1.064;
      box(iron,x,7.51,.49,.93,.34,.09);
      box(l===0 && i%4===0 ? red : shadow,x,7.49,.545,.56,.14,.035);
    }
    if(i%3===0) shutter(0,.27);
    else {
      for(const s of signs){
        plate(skin(i%2 ? iron : dark),s*1.69,3.48,.14,3.21,5.27,.23,.39);
        box(shadow,s*1.74,2.11,.29,2.93,1.94,.07);
        box(skin(iron),s*1.74,2.09,.344,2.72,1.71,.075);
        box(black,s*1.65,5.59,.27,2.69,.55,.11);
        for(let l=0;l<3;l++)box(steel,s*1.65,5.39+l*.185,.347,2.54,.052,.09);
        if(i%2){
          box(shadow,s*1.63,4.33,.293,2.61,.71,.12);
          box(white,s*1.63,4.29,.372,2.32,.34,.045);
        }else machinery(s*1.68,4.14,.28,2.42,1.69,.36);
      }
      if(i%2) servicePanel(-2.39,1.68,.39,.78);
    }
    // Gallery level. Varied louvers, light wells and observation windows.
    if(i%4===1 || i%4===2){
      plate(shadow,0,10.62,.37,7.45,3.92,.66,.42);
      plate(skin(iron),0,10.58,.81,7.18,3.52,.62,.34);
      plate(black,0,10.59,1.21,6.86,2.61,.22,.33);
      box(pane,0,10.59,1.364,6.39,2.36,.1);
      box(warm,0,11.67,1.428,6.35,.067,.053);
      for(let l=-3;l<=3;l++){
        box(shadow,l,10.53,1.49,.12,2.54,.25);
        if(l<3){
          box(dark,l+.49,9.73,1.44,.77,.24,.13);
          for(let n=0;n<3;n++)box([red,blue,steel,indicator,black][Math.floor(rnd()*5)],l+.3+.17*n,9.87+rnd()*.16,1.49,.09,.054,.04);
        }
      }
      box(black,0,8.52,.83,7.28,.37,1.64);
      box(steel,0,8.35,.84,7.08,.14,1.68);
    }else{
      box(shadow,0,10.46,.21,7.17,4.04,.38);
      for(const s of signs){
        box(skin(steel),s*1.69,10.48,.49,3.04,3.59,.23);
        box(black,s*1.69,10.48,.63,2.63,2.98,.11);
        for(let n=0;n<8;n++) box(iron,s*1.69,9.19+n*.36,.76,2.65,.18,.28);
      }
    }
    box(shadow,0,13.43,.57,8,.84,1.24);
    box(steel,0,13.68,1.26,7.72,.135,.11);
    for(const s of signs) {
      box(skin(iron),s*1.86,18.96,.28,3.53,9.41,.57);
      box(dark,s*1.86,18.95,.58,2.91,8.88,.18);
      if(i%3===1){
        for(let j=0;j<5;j++){
          const dx=s*(.87+.49*j);
          rod(chrome(j%2 ? iron : steel),[dx,14.49,.98],[dx,23.44,.98],.173);
        }
        for(let j=0;j<4;j++)box(shadow,s*1.86,15.2+2.55*j,1.04,2.92,.3,.43);
      }else{
        for(const dx of [-.47,.47])lightStrip(s*1.86+dx,18.98,.74,.53,8.33,4);
      }
    }
    box(black,0,24.51,.38,8,.66,1);
    for(let j=0;j<3;j++)box(skin(iron),0,25.68+1.38*j,.46,7.64,1.26,.79);
  }
  for(const s of signs){
    for(let i=0;i<12;i++){
      local(s*36,0,-44+8*i,0,-s*PI/2,0,()=>wallModule(i));
    }
    for(let i=0;i<4;i++)local(s*(8+8*i),0,-48,0,0,0,()=>wallModule(i));
    for(let k=-40;k<=40;k+=16){
      // Heavy overhead ribs transition to the recessed ceiling.
      const A=[s*34.7,22.64,k],B=[s*28.33,29.3,k];
      bar(shadow,A,B,1.81,1.72);
      bar(skin(iron),[34.1*s,22.35,k],[27.83*s,28.95,k],1.22,1.15);
      bar(black,[33.44*s,22.09,k],[27.55*s,28.31,k],.57,.82);
      bar(white,[33.03*s,22.39,k],[27.51*s,28.23,k],.23,.39);
      box(shadow,34.4*s,18,k,1.15,10.54,1.56);
      box(skin(iron),33.72*s,17.92,k,.36,9.88,1.15);
      box(black,33.47*s,17.64,k,.17,6.4,.61);
      for(let j=0;j<6;j++)box(steel,33.36*s,15.05+1.04*j,k,.16,.29,.55);
      for(const j of [13,21.57]) box(shadow,34.12*s,j,k,2.11,.56,1.8);
    }
    box(shadow,34*s,11.98,0,1.46,.39,95.3);
    box(steel,33.23*s,11.87,0,.16,.087,95.3);
    box(black,33.18*s,12.34,0,.14,.43,95.3);
    for(let z=-44;z<48;z+=8){
      box(indicator,33.08*s,12.32,z,.11,.08,.72);
    }
  }
  // Rear portal meets the separate corridor geometry at exactly z=-48.
  for(const s of signs){
    box(skin(iron),3.5*s,2.5,-47.87,1,5,.26);
    box(black,3.38*s,2.57,-47.66,.59,5.14,.25);
    lightStrip(3.35*s,2.68,-47.44,.22,4.64,3);
    box(shadow,4.97*s,3.13,-47.05,1.05,6.26,1.89);
    box(iron,4.97*s,3.27,-45.99,.84,6.54,.35);
    box(black,4.97*s,3.86,-45.74,.56,4.02,.16);
    for(let j=0;j<4;j++)box(j===0 ? red : iron,4.97*s,2.52+j*.79,-45.63,.37,.44,.085);
    servicePanel(4.97*s,1.29,-45.78,.6);
  }
  box(skin(dark),0,17.5,-47.85,8,25,.3);
  box(shadow,0,5.59,-47.08,11,1.13,1.84);
  box(steel,0,5.31,-46.11,9.24,.22,.15);
  box(white,0,5.19,-46.17,5.92,.13,.08);
  for(let n=-2;n<=2;n++)box(n===0 ? red : steel,n*.62,5.8,-46.11,.41,.13,.18);
  box(shadow,0,10.36,-46.63,9.46,7.51,2.72);
  plate(skin(iron),0,10.26,-45.15,9.06,6.72,.55,.94);
  plate(black,0,10.47,-44.71,8.26,3.46,.37,.48);
  box(pane,0,10.46,-44.51,7.93,2.93,.19);
  box(white,0,11.75,-44.389,7.55,.11,.09);
  for(let i=-2;i<=2;i++){
    box(iron,1.45*i,10.44,-44.32,.19,3.08,.35);
    box(blue,i*1.45,9.24,-44.1,.27,.078,.09);
  }
  for(let i=-3;i<=3;i++){
    lightStrip(i*1.05,19.1,-47.24,.55,9.81,5,i===0 ? warm : white);
    box(black,i*1.05,26.01,-47.53,.73,3.18,.5);
    for(let n=0;n<5;n++)box(iron,i*1.05,24.95+n*.52,-47.18,.68,.26,.29);
  }
  // Glowing field perimeter at the void-facing opening.
  for(const s of signs){
    box(skin(iron),s*32,12,47.76,8,24,.48);
    box(shadow,s*29,12,47.08,2,24,1.1);
    box(steel,s*29.31,12,46.47,.16,24,.23);
    box(white,s*28.23,11.9,46.34,.53,23.61,.38);
    box(blue,s*28.86,11.9,46.46,.083,23.61,.29);
    box(white,s*28.23,11.9,48.02,.53,23.61,.14);
    for(let j=0;j<4;j++){
      machinery(32*s,3.06+j*5.91,47.08,3.05,4.56,.87);
      box(shadow,32*s,3.23+j*5.91,46.52,3.69,4.95,.39);
      for(let i=0;i<6;i++)box(iron,s*32,1.48+.65*i+j*5.91,46.17,3.21,.34,.39);
      box(red,s*32,5.4+j*5.91,46.16,1.2,.083,.086);
    }
    for(const top of [0,1]){
      for(const z of [46.34,48])bar(white,[s*28.23,top ? 22.72 : 1.27,z],[s*27.15,top ? 23.8 : .19,z],.46,.36);
    }
  }
  box(skin(iron),0,27,47.66,72,6,.68);
  box(shadow,0,24.77,47.06,58,1.58,1.26);
  for(const z of [46.33,48.04]){
    box(white,0,24.03,z,56.5,.57,.27);
    box(white,0,.084,z,56.5,.16,.28);
  }
  box(blue,0,24.62,46.39,56,.08,.21);
  // Ceiling lattice, recessed luminous service rectangles and braced spans.
  box(skin(shadow),0,30.23,0,72,.46,96);
  for(let i=-4;i<=4;i++){
    const x=i*7.46;
    box(dark,x,29.61,0,.71,.83,96);
    box(black,x,29.11,0,1.06,.21,96);
    for(const s of signs)rod(chrome(iron),[x+s*.74,29.43,-47],[x+s*.74,29.43,47],.18);
    for(let z=-44;z<48;z+=8){
      if(i===4)continue;
      const X=x+3.73;
      box(skin(iron),X,29.88,z,6.04,.42,7.51);
      box(black,X,29.49,z,4.98,.57,6.4);
      if(i===0 || i===-1 || Math.abs(i+.5)===2.5) {
        for(let n=-1;n<=1;n++){
          box(steel,X+1.44*n,29.21,z,1.37,.19,5.95);
          box(white,X+1.44*n,29.08,z,1.17,.11,5.57);
          box(shadow,X+1.44*n,29.03,z,1.21,.11,.14);
        }
      }else{
        for(let n=-3;n<=3;n++)box(iron,X,29.14,z+n*.77,4.48,.34,.36);
      }
    }
  }
  for(let z=-40;z<=40;z+=16){
    box(shadow,0,28.61,z,60,.39,1.64);
    box(dark,0,27.23,z,60,.24,1.21);
    box(iron,0,27.09,z,58,.15,.65);
    for(let i=0;i<28;i++){
      const x=-29.4+2.1*i;
      for(const s of signs)bar(iron,[x,i%2 ? 27.29 : 28.5,z+.43*s],[x+2.1,i%2 ? 28.5 : 27.29,z+.43*s],.18,.17);
    }
    for(let i=-3;i<=3;i++){
      box(black,i*8,27.77,z,1.4,1.53,1.48);
      box(steel,i*8,26.93,z,1.69,.24,1.64);
      box(i===0 ? red : warm,i*8,26.77,z,.56,.13,.48);
    }
  }
  // Parked transport. A loft through clipped octagonal stations gives the skin
  // a continuous faceted taper from the cargo hull to the cockpit visor.
  function loft(style,stations){
    const positions=[],uv=[];
    const face=(a,b,c)=>{
      const e=vec(...b).sub(vec(...a)),f=vec(...c).sub(vec(...a));
      const normal=e.cross(f);
      for(const q of [a,b,c]){
        positions.push(...q);
        if(Math.abs(normal.z)>Math.max(Math.abs(normal.x),Math.abs(normal.y)))uv.push(q[0],q[1]);
        else uv.push(q[2],Math.abs(normal.y)>Math.abs(normal.x) ? q[0] : q[1]);
      }
    };
    const rings=stations.map(([z,w,b,t,d])=>[
      [-w+d,b,z],[w-d,b,z],[w,b+d,z],[w,t-d,z],[w-d,t,z],[-w+d,t,z],[-w,t-d,z],[-w,b+d,z]
    ]);
    for(let i=0;i<rings.length-1;i++){
      const A=rings[i],B=rings[i+1];
      for(let j=0;j<8;j++){
        const k=(j+1)%8;
        face(A[j],A[k],B[k]);face(A[j],B[k],B[j]);
      }
    }
    const F=rings.at(-1),A=rings[0];
    for(let i=1;i<7;i++){
      face(A[0],A[i+1],A[i]);face(F[0],F[i],F[i+1]);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
    add(geo,style,vec(),one);geo.dispose();
  }
  function fin(cx,base,h,front,back,topFront,topBack,width){
    // In this plane horizontal profile coordinates are -Z and vertical coordinates are Y.
    local(cx,base,0,0,PI*.5,0,()=>{
      const profile=[[-front,0],[-topFront,h],[-topBack,h],[-back,0]];
      prism(ceramic(offwhite),0,0,0,profile,width,.057);
      const lerp=(a,b,t)=>a+(b-a)*t;
      const panel=(c,s,a,b,l,r)=>{
        const pt=(t,u)=>[-lerp(lerp(front,topFront,t),lerp(back,topBack,t),u),h*t];
        const pts=[pt(a,l),pt(a,r),pt(b,r),pt(b,l)];
        prism(c,0,0,s*(width*.5+.031),pts,.061,.012);
      };
      for(const s of signs){
        panel(skin(iron),s,.012,.996,.82,.97);
        panel(ceramic(alum),s,.033,.985,.036,.093);
        panel(ceramic(0xc8c9c7),s,.015,.19,.12,.799);
        panel(ceramic(0xd0d0cc),s,.2,.685,.12,.421);
        panel(ceramic(0xebece6),s,.20,.688,.429,.793);
        panel(ceramic(0x9b9f9e),s,.707,.956,.135,.79);
        for(let i=0;i<6;i++) {
          const t=.071+i*.15;
          const z=lerp(back,topBack,t);
          box(chrome(steel),-z+.045,h*t,s*(width*.5+.078),.19,.25,.16);
        }
        for(let j=0;j<5;j++){
          const x=-lerp(front,topFront,.09)-.22*j+1.93;
          box(iron,x,h*.095,s*(width*.5+.077),.11,h*.084,.048);
        }
      }
      bar(steel,[-topFront,h+.038,0],[-topBack,h+.038,0],.086,width+.02);
      box(blink,-topBack-.22,h+.14,0,.24,.14,.18);
    });
  }
  local(16,0,0,0,shipYaw,0,()=>{
    loft(ceramic(0xd8d9d4),[[-8.23,3.54,2.77,6.17,.57],[-7.26,4.14,2.22,7.12,.8],
      [-2.32,4.16,2.22,7.82,.81],[2.88,3.86,2.43,7.39,.79],[4.35,2.31,2.66,6.22,.52]]);
    loft(skin(iron),[[-8.4,2.92,2.82,5.87,.42],[-8.15,3.31,2.72,6.05,.44]]);
    plate(shadow,0,4.31,-8.49,4.71,2.16,.22,.28);
    for(let i=-5;i<=5;i++)box(i%2 ? steel : iron,i*.4,4.33,-8.65,.23,1.81,.21);
    plate(iron,0,6.05,-8.24,2.18,.6,.35,.19);
    box(blink,0,6.05,-8.47,1.38,.123,.14);
    // Nose and sloped black cockpit glass, traced by cream-painted spars.
    loft(ceramic(offwhite),[[3.71,1.79,3.47,6.23,.38],[4.74,2.02,3.5,6.25,.4],
      [5.13,2.35,3.58,7.41,.4],[7.26,2.58,3.59,7.3,.52],[11.03,1.84,3.46,5.05,.24],[11.75,1.66,3.66,4.24,.19]]);
    loft(pane,[[6.27,2.52,5.29,7.48,.5],[7.28,2.61,5.25,7.42,.51],[10.78,1.99,4.91,5.38,.17]]);
    loft(skin(steel),[[11.68,1.72,3.66,4.31,.153],[11.85,1.66,3.71,4.26,.14]]);
    box(black,0,3.98,11.86,2.39,.24,.068);
    for(let i=-3;i<=3;i++)box(iron,i*.314,3.98,11.91,.132,.18,.063);
    bar(chrome(alum),[0,7.46,7.23],[0,5.38,10.88],.087,.078);
    bar(iron,[-1.88,5.43,10.8],[1.88,5.43,10.8],.09,.088);
    box(chrome(steel),0,7.47,7.33,4.27,.085,.134);
    box(iron,0,4.87,10.99,3.41,.109,.114);
    for(let i=0;i<8;i++){
      const x=(i-3.5)*.371;
      box(i%2 ? steel : iron,x,4.76,11.23,.27,.11,.08);
    }
    for(const s of signs){
      bar(offwhite,[s*2.08,7.47,7.26],[s*1.86,5.4,10.86],.14,.12);
      bar(alum,[s*2.65,5.23,7.27],[s*2.01,4.94,10.76],.1,.074);
      bar(alum,[s*2.55,5.22,6.3],[s*2.62,6.98,7.24],.13,.14);
      bar(chrome(steel),[s*2.57,5.4,6.21],[s*2.58,7.02,6.38],.093,.092);
      bar(shadow,[s*2.49,4.9,7.27],[s*1.97,4.67,10.38],.076,.071);
      bar(steel,[s*2.63,5.57,7.45],[s*2.13,5.32,10.15],.054,.058);
      bar(iron,[s*2.65,5.005,7.22],[s*2.22,5.019,5.23],.078,.081);
      for(let j=0;j<4;j++)box(shadow,s*2.33,4.73-j*.187,5.36,.147,.079,.53);
      bar(chrome(steel),[s*2.33,3.87,5.16],[s*2.54,4.06,7.31],.13,.132);
      box(dark,s*2.397,5.9,5.884,.123,.63,.391);
      box(red,s*2.47,5.94,5.88,.038,.071,.193);
      box(white,s*1.38,3.98,11.88,.176,.108,.073);
      bar(iron,[s*2.61,4.58,7.12],[s*1.93,4.33,10.72],.13,.081);
      bar(dark,[s*2.35,3.64,7.24],[s*1.72,3.57,10.91],.22,.24);
      bar(chrome(steel),[s*2.89,4.78,3.43],[s*2.26,4.72,5.72],.33,.22);
      box(iron,s*1.81,5.61,4.58,.22,1.77,.27);
    }
    // Raised central tail and slim folded flank wings.
    fin(0,7.11,14.61,3.09,-7.08,-5.27,-7.78,.81);
    for(const s of signs){
      bar(skin(alum),[s*.61,7.57,-6.8],[s*.61,8.17,.84],.47,.56);
      local(s*5.53,0,0,0,0,0,()=>{
        loft(ceramic(0xd5d4cb),[[-8.47,1.69,3.21,5.84,.49],[-7.47,2.26,2.78,6.4,.51],
          [1.01,2.18,2.96,6.58,.62],[3.77,2.07,3.09,5.69,.55],[4.4,1.74,3.59,5.14,.31]]);
        plate(iron,0,4.37,4.4,3.26,1.39,.21,.23);
        plate(black,0,4.36,4.58,2.94,1.11,.17,.19);
        for(let i=-5;i<=5;i++){
          box(i%3===0 ? steel : iron,i*.248,4.32,4.7,.1,.79,.124);
          box(i===3 ? red : dark,i*.248,4.08,4.78,.089,.129,.054);
        }
        plate(skin(steel),0,4.46,-8.47,3.61,2.58,.51,.42);
        plate(black,0,4.37,-8.79,3.47,1.93,.36,.33);
        for(const y of [3.94,4.7]){
          box(iron,0,y,-9.02,3.13,.69,.22);
          box(ink,0,y,-9.17,2.94,.53,.19);
          box(blue,0,y,-9.34,2.78,.31,.16);
          for(let j=-3;j<=3;j++)box(steel,j*.39,y,-9.45,.067,.4,.105);
        }
        for(let k=0;k<8;k++){
          const z=-6.93+k*1.16;
          box(skin(k%3 ? alum : steel),s*2.21,4.41,z,.23,1.99,1.07);
          box(dark,s*2.37,4.45,z,.17,1.25,.63);
          for(let j=0;j<4;j++)box(iron,s*2.51,4.05+j*.27,z,.21,.14,.54);
        }
        box(skin(iron),s*.13,6.41,-2.36,2.23,.37,9.26);
        for(let j=0;j<8;j++)box(chrome(steel),s*.23,6.69,-6.14+j*1.057,1.78,.27,.39);
      });
      rod(iron,[s*7.77,5.98,-7.11],[s*7.77,5.98,3.64],.615,16);
      for(const end of [-7.11,3.64]){
        const dz=end<0 ? -1 : 1;
        rod(steel,[s*7.77,5.98,end],[s*7.77,5.98,end+dz*.073],.49,16);
        rod(shadow,[s*7.77,5.98,end+dz*.075],[s*7.77,5.98,end+dz*.11],.389,16);
        rod(chrome(iron),[s*7.77,5.98,end+dz*.11],[s*7.77,5.98,end+dz*.19],.262,12);
      }
      for(let i=0;i<7;i++){
        const z=-6.88+i*1.46;
        rod(i%2 ? alum : steel,[s*7.77,5.98,z],[s*7.77,5.98,z+.74],.68,16);
      }
      local(7.84*s,5.83,0,0,0,-.043*s,()=>fin(0,0,12.58,3.47,-6.92,-4,-7.16,.53));
      box(s<0 ? red : blue,s*8.46,5.99,3.37,.17,.17,.28);
      for(const z of [-4.91,2.36]){
        const x=s*2.87;
        contact(x,z,2.4,2.7,.99);
        box(shadow,x,.114,z,1.52,.23,2.27);
        box(skin(steel),x,.25,z,1.36,.18,2.04);
        rod(chrome(steel),[x,.31,z],[x,2.51,z],.314,12);
        rod(iron,[x,.42,z],[x,1.17,z],.497,12);
        for(const q of signs){
          rod(chrome(alum),[x+.15*s,.44,z+q*.79],[x+.61*s,2.81,z+.32*q],.102,8);
          box(shadow,x,.437,z+q*.76,.78,.26,.29);
        }
      }
      bar(steel,[s*1.37,2.53,3.1],[s*1.37,.11,10.55],.22,.23);
      bar(warm,[s*1.52,2.53,3.26],[s*1.52,.125,10.5],.066,.07);
      for(let j=0;j<5;j++){
        const z=3.56+j*1.62;
        box(black,s*1.51,2.44-j*.526,z,.23,.26,.21);
      }
    }
    plate(black,0,2.897,4.37,2.59,1.17,.23,.21);
    for(let j=0;j<20;j++){
      const z=4.18+j*.332;
      box(j%4===0 ? alum : iron,0,2.027-j*.105,z,2.64,.173,.341);
      box(shadow,0,2.099-j*.105,z+.11,2.51,.059,.089);
    }
    contact(0,7.71,3.2,5.2,.95);
    contact(0,10.19,2.56,1.05,.96);
    contact(0,-2.16,9.42,8.94,.37);
    for(const s of signs)contact(5.41*s,-2.36,5.11,9.38,.29);
  });
  // Service gantry, cargo and the tug. Each load has an individual footprint.
  function container(x,y,z,w,h,d,c,rot=0) {
    local(x,y,z,0,rot,0,()=>{
      if(y===0)contact(0,0,w*.97,d*.98,.95);
      box(skin(c),0,h*.5,0,w-.12,h-.12,d-.14);
      for(const s of signs){
        const q=s*d*.5;
        box(shadow,0,h*.5,q,w-.19,h-.23,.16);
        box(skin(c),0,h*.5,q+.079*s,w-.44,h-.44,.094);
        for(const t of signs){
          const X=t*(w/2-.078);
          box(iron,X,h*.5,q,.2,h,.28);
          box(dark,X,h*.5,q*.54,.25,h-.08,.21);
          box(steel,X,h*.5,q*.54,.267,h*.61,.122);
          box(black,X,h*.5,q+.158*s,.099,h*.65,.071);
          box(dark,0,t===1?h-.12:.12,q,w,.22,.21);
          box(iron,X,t===1?h-.12:.12,0,.26,.23,d+.15);
        }
        for(let i=0;i<5;i++){
          box(iron,(i-2)*w*.15,h*.5,q+.136*s,.12,h-.61,.215);
        }
        box(shadow,0,h*.54,q+.25*s,w*.32,h*.27,.079);
        box(alum,0,h*.539,q+.308*s,w*.23,h*.144,.054);
        for(let i=0;i<5;i++)box(black,(i-2)*w*.026,h*.53,q+.337*s,w*.012,h*.091,.033);
        box(rnd()>.5 ? ochre : alum,s*w*.31,h*.91,0,.26,.23,d+.47);
      }
    });
  }
  for(const [x,z,r] of [[-21,8,.045],[-25,-15,-.06],[24,-28,.13],[-24,29,.07]]){
    local(x,0,z,0,r,0,()=>{
      for(let j=0;j<3;j++){
        container(4.4*(j-1),0,0,3.98,2.52,4.78,[steel,0x405872,iron][j]);
        if(j===0 || j===1)container(4.4*(j-1),2.52,0,3.98,2.52,4.78,j ? 0x916334 : dark);
      }
      container(2.94,0,4.83,2.81,1.76,2.16,0x6a7074,.134);
      for(let n=0;n<6;n++){
        const dx=n<3 ? -4.87 : -3.58,dz=3.89+(n%3)*1.32;
        contact(dx,dz,1.3,1.3);
        rod(skin(n<2 ? ochre : iron),[dx,.061,dz],[dx,1.64,dz],.512,12);
        for(const y of [.054,.58,1.39,1.63])rod(chrome(steel),[dx,y-.029,dz],[dx,y+.035,dz],.54,12);
        rod(shadow,[dx+.17,1.65,dz],[dx+.17,1.74,dz],.122,8);
      }
    });
  }
  local(-10.68,0,10.38,0,.37,0,()=>{
    contact(0,0,2.74,4.16,.986);
    box(black,0,.54,0,2.81,.61,4.67);
    box(skin(ochre),0,1.05,0,2.94,.76,4.76);
    box(skin(iron),0,1.64,-1.34,2.75,.71,2.15);
    box(shadow,0,1.74,.06,2.71,1.29,.63);
    box(pane,0,1.99,.43,2.54,.56,.23);
    box(dark,0,2.38,.21,2.89,.19,.91);
    box(blink,-1.01,2.56,.31,.23,.22,.23);
    plate(dark,0,.92,2.47,2.6,.64,.27,.12);
    for(let i=0;i<9;i++)box(steel,(i-4)*.17,.92,2.65,.094,.45,.11);
    for(const s of signs){
      box(white,s*1.04,.99,2.64,.29,.26,.13);
      for(const j of signs){
        const z=1.53*j;
        rod(black,[1.09*s,.473,z],[1.61*s,.473,z],.47,16);
        rod(steel,[1.57*s,.473,z],[1.686*s,.473,z],.265,12);
        rod(shadow,[1.64*s,.473,z],[1.71*s,.473,z],.174,8);
      }
      box(shadow,s*1.49,1.08,-.14,.11,.44,1.68);
      for(let j=0;j<7;j++)box(steel,1.56*s,1.08,-.71+j*.19,.07,.29,.097);
    }
  });
  for(const [x,z] of [[-24,-34],[-22,19],[26,33]]){
    local(x,0,z,0,0,0,()=>{
      contact(0,0,8.5,4.91,.73);
      box(shadow,0,6.32,0,12.58,.44,3.33);
      box(skin(steel),0,6.58,0,12.71,.19,3.57);
      for(const s of signs){
        for(const t of signs){
          const X=5.1*s,Z=1.21*t;
          box(black,X,.23,Z,1.15,.46,1.06);
          box(skin(iron),X,3.26,Z,.51,5.93,.48);
          bar(steel,[X,.32,Z],[X,.32,-Z],.26);
          bar(iron,[X,.65,Z],[X,5.5,-Z],.27);
          bar(steel,[X,3.63,Z],[X*.63,6.24,Z],.31);
        }
        for(let j=0;j<10;j++)rod(chrome(steel),[-5.98+1.33*j,6.68,s*1.62],[-5.98+1.33*j,7.83,s*1.62],.061);
        for(const h of [7.23,7.83])rod(h>7.5 ? ochre : steel,[-6.06,h,s*1.62],[6.06,h,s*1.62],.064);
        box(black,0,6.16,s*1.716,12.39,.45,.15);
        for(let j=0;j<20;j++){
          const X=-5.91+j*.611;
          bar(ochre,[X,6.01,s*1.825],[X+.252,6.31,s*1.825],.21,.06);
        }
        box(blink,s*5.96,7.97,1.61,.14,.212,.14);
      }
      for(let side of [-.38,.38])rod(iron,[5.08+side,.2,1.62],[5.08+side,7.66,1.62],.085);
      for(let j=0;j<18;j++)rod(steel,[4.7,.34+j*.38,1.62],[5.46,.34+j*.38,1.62],.052);
      box(skin(iron),-2.67,7.49,0,3.61,1.61,2.47);
      rod(steel,[-2.67,8.24,0],[-2.67,8.62,0],1.26,16);
      plate(skin(ochre),-2.67,9.52,0,2.42,1.84,1.74,.37);
      bar(iron,[-2.47,9.49,0],[1.82,13.43,0],1.06,1.31);
      bar(skin(steel),[1.46,13.37,0],[6.29,11.44,0],.72,.87);
      for(const s of signs){
        rod(chrome(steel),[-1.85,9.13,s*.71],[1.86,12.87,s*.71],.123);
        rod(black,[6.11,11.41,s*.24],[6.11,9.03,s*.24],.048);
        rod(iron,[1.76,13.47,-.82],[1.76,13.47,.82],.66,12);
      }
      box(ochre,6.11,9.06,0,.73,.47,.77);
      box(red,6.28,8.78,0,.23,.14,.28);
    });
  }
  // Recessed runway marker pairs leave a clear central flight lane.
  for(const s of signs)for(let z=-44;z<=44;z+=4) {
    box(black,4.98*s,.018,z,.28,.036,.87);
    box(z%8===0 ? white : indicator,4.98*s,.042,z,.13,.021,.51);
    pool(4.98*s,z,.77,1.14,z%8===0 ? 'rgba(217,243,255,.39)' : 'rgba(241,114,39,.32)');
  }
  const floor=new T.Mesh(new T.PlaneGeometry(72,96),new T.MeshStandardMaterial({
    map:texture(deck,false),color:0xffffff,roughness:.245,metalness:.43,envMapIntensity:.35
  }));
  floor.rotation.x=-PI*.5;
  floor.name='hangarFloor';
  room.add(floor);
  const occlusion=new T.Mesh(floor.geometry,new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,map:texture(shade,false),toneMapped:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2
  }));
  occlusion.name='Deck • soft occlusion';
  occlusion.rotation.x=-PI*.5;occlusion.position.y=.0075;
  room.add(occlusion);
  for(const [mat,{P,N,U,C,I}] of batches){
    const geo=new T.BufferGeometry();
    geo.setIndex(I);
    geo.setAttribute('position',new T.Float32BufferAttribute(P,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(N,3));
    if(U.length)geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));
    if(C.length)geo.setAttribute('color',new T.Float32BufferAttribute(C,3));
    geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,mat);
    mesh.name='327 • '+(mat.map ? 'plating' : mat.isMeshBasicMaterial ? 'luminaire' : 'hardware');
    room.add(mesh);
  }
  batches.clear();
  cube.dispose();for(const g of lut.values())g.dispose();
  function point(color,power,x,y,z,reach){
    const l=new T.PointLight(color,power,reach,2);l.position.set(x,y,z);room.add(l);
    return l;
  }
  point(0xe4efff,510,4.5,16.9,12.6,42);
  point(0xd0eaff,430,-16,14,-3.3,40);
  point(0xd2e5ff,211,0,9.8,-39,26);
  point(0xffb76b,33,10.35,3.02,5.26,8);
  const channel=new T.Color(0xff3820);
  return t=>{
    const beacon=Math.pow(.5+.5*Math.cos(t*3.47),19);
    blink.color.copy(channel).multiplyScalar(.42+beacon*4.38);
  };
}
