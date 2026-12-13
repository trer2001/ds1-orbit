import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// All measurements are in metres. The bridge deck is the origin of this room.
export function buildShaft(T, inside, seed) {
  const room = new T.Group();
  room.name = 'DS-1 | Transfer shaft';
  room.position.z = -103;
  inside.add(room);
  const { PI, sin, cos, pow, abs, max, min, sqrt } = Math;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const smooth = (x) => { x = max(0, min(1, x)); return x*x*(3-2*x); };
  const width = 30*Math.tan(PI/8);
  const bottom = -137.85, top = 83.15, pitch = 8.5;

  // The wall and deck are painted at different scales. Derive a second,
  // linear height texture from the panel fabrication steps, not the albedo.
  function sheet(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c.getContext('2d');
  }
  function map(ctx, linear=false) {
    const t = new T.CanvasTexture(ctx.canvas);
    if (!linear) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  function rect(ctx,x,y,w,h,fill) {
    ctx.fillStyle = fill; ctx.fillRect(x,y,w,h);
  }
  function gray(n) { return 'rgb('+n+','+n+','+n+')'; }
  function plateMap(floor) {
    const W = 1536, H = floor ? 768 : 1024;
    const a=sheet(W,H), b=sheet(W,H);
    rect(a,0,0,W,H,'#151921'); rect(b,0,0,W,H,'#161616');
    function panel(x,y,w,h,v,level=134,rim=3) {
      rect(a,x,y,w,h,gray(v*.42));
      rect(a,x,y,w-rim,h-rim,gray(v+24));
      rect(a,x+rim,y+rim,w-2*rim,h-2*rim,gray(v));
      rect(b,x,y,w,h,gray(level*.79));
      rect(b,x+rim,y+rim,w-2*rim,h-2*rim,gray(level));
    }
    function recess(x,y,w,h,dark=25) {
      rect(a,x,y+2,w,h,'#8e949b'); rect(a,x,y,w,h,gray(dark));
      rect(b,x,y,w,h,'#333333');
    }
    function nuts(x,y,w,h,s=5) {
      for (let dx of [x,x+w]) for (let dy of [y,y+h]) {
        a.beginPath(); a.arc(dx,dy,s,0,2*PI); a.fillStyle='#212731'; a.fill();
        rect(a,dx-s/2,dy-s/2,s,s,'#939ba2');
        rect(b,dx-s,dy-s,2*s,2*s,'#454545');
      }
    }
    if (floor) {
      // Recessed grating below ribbed side plates and a removable centre panel.
      for (const edge of [0,1184]) {
        panel(edge+4,5,344,758,110,128);
        for (let j=0;j<35;j++) {
          recess(edge+46,41+j*20,260,11,26);
          for(let x=0;x<5;x++) rect(a,edge+76+50*x,41+j*20,5,11,'#484c50');
        }
        nuts(edge+22,30,308,708,6);
      }
      panel(357,5,822,758,123);
      panel(368,16,800,736,112);
      panel(400,60,736,648,119,155,4);
      for (let x of [417,1088]) {
        recess(x,80,31,608,38);
        for(let i=0;i<20;i++) panel(x+2,83+30*i,27,19,70,95,2);
      }
      for (const y of [81,643]) {
        recess(674,y,188,42,30);
        panel(695,y+10,146,23,85,155,2);
        for(let i=0;i<5;i++) rect(a,926+13*i,y+8,7,23,i===0?'#ada078':'#737678');
      }
      nuts(383,34,770,698,7); nuts(474,106,586,556,8);
      for (let i=0;i<650;i++) {
        const x=seed()*W,y=seed()*H;
        a.beginPath(); a.moveTo(x,y); a.lineTo(x+seed()*9-4,y+6+seed()*45);
        a.strokeStyle=seed()<.4?'rgba(246,242,231,.12)':'rgba(5,10,16,.14)';
        a.stroke();
      }
      const shade=a.createLinearGradient(0,0,W,0);
      for(let [x,v] of [[0,.82],[.12,.22],[.41,.03],[.57,.03],[.88,.22],[1,.82]]) {
        shade.addColorStop(x,'rgba(9,12,16,'+v+')');
      }
      rect(a,0,0,W,H,shade);
    } else {
      // Varied relief in the service channels, overlaid with broad fluted plates.
      for(let i=0;i<32;i++) {
        for(let j=0;j<22;j++) {
          const x=i*48+3,y=j*48+2;
          panel(x,y,44,44,40+seed()*54,76+seed()*40,2);
          if(seed()<.55) recess(x+6,y+5,29,25,30);
        }
      }
      for(let x of [42,232,422,554,798,982,1114,1304]) {
        const w=x===422||x===982 ? 121 : 179;
        let y=4;
        for(let h of [146,389,126,210,119]) {
          panel(x,y,w,h,86+seed()*60,130+seed()*19,3);
          nuts(x+10,y+11,w-20,h-22,4);
          if(h>350) {
            recess(x+20,y+28,w-40,h-56,43);
            panel(x+26,y+34,w-52,h-68,87+seed()*26,113,3);
            for(let i=0;i<4;i++) recess(x+36,y+55+i*20,w-72,11,34);
            panel(x+38,y+157,w-76,h-215,106,126,3);
          } else if (seed()<.54) {
            for(let i=0;i<5;i++) recess(x+22,y+21+i*16,w-44,9);
          } else {
            recess(x+19,y+18,w-38,29,40);
            for(let j=0;j<3;j++) panel(x+24+24*j,y+22,18,22,131,112,2);
          }
          y+=h+5;
        }
      }
      // Long narrow inset conduit running through the centre of each bay.
      for(let i=0;i<3;i++) {
        let x=738+20*i;
        const metal=a.createLinearGradient(x,0,x+18,0);
        metal.addColorStop(0,'#1c1e20'); metal.addColorStop(.24,'#aaa9a8');
        metal.addColorStop(.63,'#515453'); metal.addColorStop(1,'#0e1114');
        rect(a,x,0,18,H,metal); rect(b,x,0,18,H,'#696969');
      }
      for(let j=0;j<8;j++) panel(734,64+j*128,68,17,115,157,2);
      const shadow=a.createLinearGradient(0,0,0,H);
      for (let [p,v] of [[0,.94],[.125,.4],[.38,.05],[.79,.15],[1,.97]]) {
        shadow.addColorStop(p,'rgba(7,11,17,'+v+')');
      }
      rect(a,0,0,W,H,shadow);
    }
    const pix=a.getImageData(0,0,W,H);
    let s=76415;
    for(let i=0;i<pix.data.length;i+=4) {
      s=(Math.imul(1664525,s)+1013904223)|0;
      const d=(s>>26)*.22;
      pix.data[i]+=d; pix.data[i+1]+=d; pix.data[i+2]+=d;
    }
    a.putImageData(pix,0,0);
    return {map:map(a), bumpMap:map(b,true), bumpScale:floor?.008:.039};
  }
  function slotMap() {
    const c=sheet(128,768);
    rect(c,0,0,128,768,'#0c1016');
    for(let j=0;j<6;j++) for(let i=0;i<2;i++) {
      const x=19+i*59,y=11+128*j;
      for (const [d,fill] of [[9,'#171c24'],[5,'#505158'],[2,'#848889'],[0,'#fafcff']]) {
        c.fillStyle=fill; c.beginPath();
        c.roundRect(x-d,y-d,31+2*d,106+2*d,14+d); c.fill();
      }
    }
    return map(c);
  }

  const pbr=(metalness,roughness,more={})=>new T.MeshStandardMaterial({
    metalness,roughness,vertexColors:true,...more
  });
  const metal=pbr(.52,.46), steel=pbr(.75,.29), matte=pbr(.27,.65);
  const wall=pbr(.34,.61,plateMap(false));
  const deck=pbr(.52,.435,plateMap(true));
  const light=new T.MeshBasicMaterial({vertexColors:true});
  const slots=new T.MeshBasicMaterial({vertexColors:true,map:slotMap()});
  const beacons=new T.MeshBasicMaterial({vertexColors:true});
  const stock=new Map([[metal,'Armature'],[matte,'Insulators'],[steel,'Railings and conduits'],
    [wall,'Pressure hull'],[deck,'Catwalk tread'],[slots,'Recessed well lights'],
    [light,'Marker lights'],[beacons,'Beacon circuit']]);
  // Flush manageable chunks for the full-depth architecture. Each material ends
  // up as one indexed buffer, avoiding thousands of individual scene objects.
  const batches=new Map();
  const boxG=new T.BoxGeometry(), planeG=new T.PlaneGeometry();
  const cylinders=new Map();
  const frame=new T.Matrix4(), matrix=new T.Matrix4(), rot=new T.Quaternion();
  const axis=V(0,1,0), flip=new T.Quaternion().setFromAxisAngle(axis,PI);
  const horizontal=new T.Quaternion().setFromAxisAngle(V(1,0,0),-PI/2);
  const aColor=new T.Color();
  function item(base,material,color,p,size,rotation=null,gain=1) {
    const group=batches.get(material)||[];
    if(!group.length) batches.set(material,group);
    const g=base.clone();
    matrix.compose(p,rotation||rot.identity(),size); matrix.premultiply(frame);
    g.applyMatrix4(matrix);
    const xyz=g.attributes.position;
    const colors=new Float32Array(xyz.count*3);
    aColor.set(color).multiplyScalar(gain);
    const led=material===light||material===slots||material===beacons;
    for(let i=0;i<xyz.count;i++) {
      const y=xyz.getY(i);
      const depth=smooth((y-bottom-25)/108);
      const bright=led ? depth*(.08+.92*depth) : (.022+.978*depth)*(.41+.59*smooth((44-abs(y))/41));
      colors[3*i]=aColor.r*bright; colors[3*i+1]=aColor.g*bright; colors[3*i+2]=aColor.b*bright;
    }
    g.setAttribute('color',new T.BufferAttribute(colors,3)); group.push(g);
  }
  function box(m,c,x,y,z,w,h,d,gain) { item(boxG,m,c,V(x,y,z),V(w,h,d),null,gain); }
  function face(m,c,x,y,z,w,h,gain=1) { item(planeG,m,c,V(x,y,z),V(w,h,1),flip,gain); }
  function tread(x,z,w,d) { item(planeG,deck,0xe4efff,V(x,0,z),V(w,d,1),horizontal); }
  function cyl(n) {
    if(!cylinders.has(n)) cylinders.set(n,new T.CylinderGeometry(1,1,1,n));
    return cylinders.get(n);
  }
  function pipe(m,c,x,y,z,r,h,n=12,gain=1) { item(cyl(n),m,c,V(x,y,z),V(r,h,r),null,gain); }
  function bar(m,c,a,b,r,flat=0,n=10) {
    const diff=b.clone().sub(a);
    const middle=a.clone().addScaledVector(diff,.5);
    const size=V(r,diff.length(),flat||r);
    const q=rot.setFromUnitVectors(axis,diff.normalize());
    item(flat?boxG:cyl(n),m,c,middle,size,q);
  }
  const navy=0x202835, charcoal=0x303743, dark=0x151b26, black=0x090d14;
  const structural=0x586371, pale=0x919ba7, aluminium=0xb6c1cb;
  const white=0xeaf5ff, blue=0xb4dcff, amber=0xff9446, red=0xff2511;

  for(let k=0;k<8;k++) {
    frame.makeRotationY(k*PI/4);
    const entry=k%4===0, tower=k%4===2, side=!entry&&!tower;
    const w=width+.04;
    for(let j=-16;j<=9;j++) {
      const y=-1.85+pitch*j, mid=y+pitch/2;
      const near=j>=-4&&j<=3;
      const tint=j%2===0?0xc1cfdf:0x9ca9ba;
      if(entry&&j===0) {
        for(let f of [-1,1]) face(wall,tint,f*(w+6)/4,mid,15,(w-6)/2,pitch);
        face(wall,tint,0,-.925,15,6,1.85); face(wall,tint,0,5.825,15,6,1.65);
      } else {
        face(wall,tint,0,mid,15,w,pitch+.01);
      }
      // Recessed service deck. The outer lip masks the cable tray behind.
      box(matte,dark,0,y+.11,14.48,w,1.13,1.02);
      box(metal,structural,0,y+.57,14.35,w,.18,1.24);
      box(metal,0x444e5d,0,y-.37,14.28,w,.22,1.4);
      if(near) {
        box(steel,pale,0,y-.508,14.07,w,.06,1.04);
        box(matte,black,0,y+.075,13.965,w,.505,.044);
        for(let l=-4;l<=4;l++) {
          if(tower && abs(l)<2) continue;
          box(metal,charcoal,l*1.27,y+.095,13.78,.26,.735,.42);
          box(steel,structural,l*1.27,y+.095,13.55,.105,.52,.06);
          if(l%2!==0) face(light,blue,l*1.27+.62,y+.19,13.929,.65,.063,1.65);
          if(l===-3||l===2) {
            for(let g=0;g<4;g++) face(light,g===0?red:amber,l*1.27+.22+.123*g,y-.06,13.925,.073,.04,2.4);
          }
        }
      } else {
        for(let s of [-1,1]) face(light,blue,s*3.47,y+.12,13.947,2.7,.073,.68);
      }
      for (const s of [-1,1]) {
        // Distinct stacks of paired light wells with a deeply recessed bezel.
        const x=s*(side?3.14:4.415);
        box(matte,dark,x,mid,14.68,1.39,7.27,.69);
        const dimmed=(k*43+j*7+90*s)%13===0 || j<-8;
        const gain=(.81+seed()*.35)*(dimmed?.115:1)*(side?1.22:2.53);
        face(slots,white,x,mid,14.307,.87,5.75,gain);
        if(near) {
          for (let d of [-1,1]) {
            box(metal,structural,x+.576*d,mid,14.275,.142,7.04,.338);
            box(metal,0x70849b,x+.575*d,mid,14.105,.033,6.41,.04);
            box(metal,charcoal,x,mid+3.187*d,14.29,1.23,.592,.32);
          }
          box(steel,0x778497,x,mid-3.1,14.085,.84,.105,.159);
          for(let a=-2;a<=2;a++) face(matte,black,x+a*.148,mid+3.24,14.123,.092,.316);
        }
      }
      if (side && near) {
        box(matte,0x18202b,0,mid,14.68,3.8,7.17,.77);
        for (const x of [-1.57,-1.15,1.15,1.57]) {
          pipe(steel,pale,x,mid,14.14,.135,7.45);
          for (const t of [-1,1]) pipe(metal,charcoal,x,mid+2.52*t,14.14,.18,.16);
        }
        box(metal,structural,0,mid,14.08,1.82,6.78,.97);
        face(wall,0xdecfc8,0,mid,13.586,1.54,5.94);
        for(let u=0;u<3;u++) {
          box(matte,navy,0,mid+u*1.87-1.42,13.48,1.73,.63,.23);
          face(light,u===1?red:blue,0,mid+u*1.87-1.4,13.358,.94,.045,u===1?2.45:1.55);
        }
      }
      if(tower) {
        // Two massive, segmented cylindrical risers frame the suspended deck.
        pipe(metal,near?0x586474:0x3c4656,0,mid,12.875,1.57,pitch,24);
        pipe(matte,dark,0,y,12.875,1.995,1.35,24);
        pipe(metal,structural,0,y+.586,12.875,2.14,.23,24);
        pipe(metal,structural,0,y-.64,12.875,2.03,.168,24);
        pipe(light,blue,0,y-.323,12.875,2.025,.091,24,1.75);
        if (near) {
          for (let i=-3;i<=3;i++) {
            const t=i*.477;
            const x=1.573*sin(t), z=12.875-1.573*cos(t);
            pipe(steel,i%2?aluminium:navy,x,mid,z,.115,7.6,10);
            for (let g of [-1,1]) pipe(matte,dark,x,mid+g*1.756,z,.161,.37,10);
          }
          for(const d of [-1,1]) {
            pipe(metal,navy,0,mid+2.32*d,12.875,1.775,.46,24);
            pipe(steel,pale,0,mid+2.24*d,12.875,1.79,.061,24);
            box(matte,black,d*2.69,mid,14.05,.99,7.05,.8);
            for(let i=-1;i<=1;i++) {
              pipe(metal,i===-1?0x6d5347:0x77848d,d*2.69+i*.24,mid,13.556,.103,7.37,10);
            }
            face(light,red,0,mid+2.32*d,11.081,.45,.087,3.5);
          }
        }
      }
      if (entry && j!==0 && (near || j%3===0)) {
        // Shuttered access ports above and below the open bridge exits.
        box(matte,navy,0,mid+.06,14.58,6.87,5.15,.88);
        face(wall,0x788492,0,mid,14.113,5.67,4.24);
        box(metal,charcoal,0,mid-2.37,13.159,6.4,.51,2.36);
        box(metal,structural,0,mid-2.19,13.159,6.43,.123,2.381);
        box(metal,structural,0,mid-2.582,13.159,6.43,.07,2.381);
        face(light,white,0,mid+2.323,14.11,4.35,.095,2.13);
        for(let s of [-1,1]) {
          box(metal,0x485362,s*2.967,mid,14.08,.38,4.56,.36);
          face(beacons,red,s*2.99,mid-2.31,11.97,.162,.117,3.52);
          if(near) {
            bar(metal,0x4a5560,V(s*2.67,mid-2.48,12.12),V(s*2.67,mid-3.617,14.47),.235,.195);
            box(matte,dark,s*1.72,mid-2.39,11.97,1.94,.163,.038);
            for(let u=-2;u<=2;u++) face(light,white,s*1.72+u*.36,mid-2.37,11.946,.259,.041,1.54);
            box(steel,pale,s*2.795,mid-1.6,12.648,.048,1.16,1.31);
            box(matte,dark,s*2.91,mid-.32,13.776,.27,.754,.245);
            for(let u=-1;u<=1;u++) face(light,u===1?red:white,s*2.91,mid-.32+u*.15,13.647,.163,.048,2.34);
          }
        }
        if(near) {
          box(matte,dark,0,mid-.07,14.073,.086,4.164,.087);
          for(let u=-2;u<=2;u++) {
            box(metal,structural,u*1.442,mid-1.611,12.159,.085,1.02,.087);
            box(metal,0x435063,u*1.271,mid-2.644,13.033,.125,.158,1.77);
          }
          for(let h of [.346,.974]) {
            bar(steel,pale,V(-2.913,mid-2.113+h,12.159),V(2.913,mid-2.113+h,12.159),.041);
          }
        }
      }
    }
    // Exposed bundles at the octagonal corners run over the horizontal collars.
    const cornerX=5.451;
    for(let q=0;q<4;q++) {
      const x=cornerX+(q-1.5)*.291;
      const z=13.294-.376*(x-cornerX);
      for(const [a,b] of [[bottom,-36],[-36,37],[37,top]]) {
        pipe(steel,q===1?0x9d8c78:0x667380,x,(a+b)/2,z,.129,b-a,10);
      }
    }
    for(let j=-7;j<=6;j++) {
      const y=-1.85+pitch*j;
      box(metal,charcoal,cornerX,y,13.32,1.43,1.28,1.12);
      box(metal,structural,cornerX,y+.43,13.23,1.55,.176,1.28);
      box(metal,structural,cornerX,y-.43,13.23,1.55,.176,1.28);
      face(beacons,red,cornerX,y+.03,12.75,.41,.095,4.03);
      if(abs(j)<=4) {
        box(metal,navy,cornerX,y+3.267,13.32,1.33,.33,.79);
        box(metal,structural,cornerX,y+3.22,12.9,1.25,.09,.11);
      }
    }
  }

  frame.identity();
  pipe(matte,0x020306,0,bottom-.19,0,17,.42,32);
  pipe(matte,dark,0,top+.19,0,17,.42,32);
  pipe(metal,structural,0,top-.58,0,9,1.27,32);
  pipe(light,white,0,top-1.27,0,5.64,.27,48,3.55);
  pipe(matte,navy,0,top-1.63,0,4.47,.66,32);
  pipe(light,blue,0,top-1.99,0,3.48,.21,48,3.45);
  for(let i=0;i<16;i++) {
    frame.makeRotationY(i*PI/8);
    box(metal,0x445260,0,top-1.77,9.76,.66,1.38,11.49);
    box(metal,0x75889e,0,top-2.49,9.76,.44,.12,11.49);
    box(light,blue,0,top-2.56,9.76,.15,.046,8.35,2.12);
  }

  // Portal landings meet the corridor's floor exactly at the two cut planes.
  for(const s of [-1,1]) {
    frame.makeRotationY(s===1?0:PI);
    for (let f of [-1,1]) {
      const x=3.348*f;
      box(metal,structural,x,2.55,14.77,.67,5.12,.46);
      box(matte,navy,x,2.477,14.39,.499,5.007,.375);
      face(slots,white,x,2.787,14.195,.35,3.648,2.61);
      box(steel,pale,x,.49,14.312,.53,.98,.475);
      box(matte,dark,x,.61,14.046,.39,.46,.085);
      face(light,red,x,.731,13.994,.26,.047,3.45);
      box(metal,0x44505e,f*2.5,-.49,13.482,.55,.57,2.86);
      bar(metal,structural,V(f*2.5,-.45,12.53),V(f*2.5,-3.56,14.65),.37,.35);
      for(let i=0;i<5;i++) {
        face(light,(i===4?amber:blue),f*(2.18+.19*i),-.282,11.89,.104,.052,2.42);
      }
      for(let i=0;i<3;i++) box(steel,0x7d8c99,f*3.355,4.708+i*.091,14.18,.44,.045,.086);
    }
    box(metal,0x697483,0,5.328,14.594,7.39,.65,.78);
    box(matte,dark,0,5.268,14.128,6.84,.438,.164);
    face(light,white,0,5.221,14.035,4.97,.119,3.82);
    box(metal,navy,0,-.286,13.5,6.602,.564,3);
    box(steel,pale,0,-.123,11.962,6.656,.18,.095);
    for(let x of [-1.65,1.65]) for(let z of [12.75,14.25]) tread(x,z,3.3,1.5);
    // Knee braces rooted into the shaft one storey down.
    for(let f of [-1,1]) {
      bar(metal,0x455462,V(f*1.245,-.68,7.14),V(f*1.245,-7.07,14.61),.38,.46);
      bar(steel,pale,V(f*1.245,-1.05,7.14),V(f*1.245,-7.44,14.61),.095);
      bar(metal,structural,V(f*1.245,-.92,10.43),V(f*1.245,-3.57,10.43),.32,.39);
      box(metal,charcoal,f*1.245,-7.15,14.57,.94,1.63,.8);
    }
  }
  frame.identity();
  box(matte,0x1e2836,0,-.139,0,3.18,.274,24);
  box(matte,dark,0,-.497,0,2.18,.767,24);
  for(let j=0;j<16;j++) {
    const z=-11.25+1.5*j;
    tread(0,z,3.146,1.5);
    box(metal,structural,0,-.386,z,3.347,.241,.194);
    box(metal,navy,0,-.963,z,2.83,.27,.25);
    box(light,blue,0,-1.114,z,1.95,.062,.105,2.25);
    item(planeG,wall,0x8995a5,V(0,-.897,z),V(2.14,1.377,1),rot.setFromAxisAngle(V(1,0,0),PI/2));
    for(let x of [-.894,-.767,.767,.894]) {
      bar(steel,0x65727c,V(x,-.952,z-.698),V(x,-.952,z+.698),.049);
    }
    for(let f of [-1,1]) {
      box(metal,0x516071,f*1.52,-.082,z,.176,.315,1.492);
      box(metal,navy,f*1.442,.077,z,.079,.051,1.491);
      box(matte,0x0b121b,f*1.353,.005,z,.121,.023,1.432);
      box(light,white,f*1.353,.019,z,.042,.016,1.2,2.36);
      box(steel,pale,f*1.19,.002,z,.017,.007,1.482);
      box(matte,dark,f*1.555,-.116,z,.214,.185,1.283);
      box(light,blue,f*1.654,-.09,z,.049,.043,.953,2.12);
      bar(metal,structural,V(f*1.42,-.334,z-.75),V(f*1.42,-.974,z+.75),.127,.128);
      bar(metal,charcoal,V(f*1.29,-.334,z+.75),V(f*1.29,-.974,z-.75),.099,.098);
      if(j%2===0) {
        box(matte,dark,f*1.529,-.435,z,.362,.27,.389);
        box(beacons,red,f*1.719,-.435,z,.043,.097,.225,3.4);
      }
    }
  }
  function post(x,z,end) {
    const w=end?.158:.084;
    box(metal,end?structural:charcoal,x,.526,z,w,1.066,w);
    box(matte,navy,x,.105,z,w+.096,.217,w+.086);
    box(steel,pale,x,.268,z,w+.018,.062,w+.02);
    box(metal,0x606f7d,x,.91,z,w+.04,.267,w+.041);
    box(light,end?amber:blue,x,.932,z,w+.054,end?.079:.031,w+.055,end?2.26:1.53);
    if(end) {
      box(metal,structural,x,1.054,z,.203,.135,.215);
      box(matte,navy,x,1.134,z,.148,.027,.154);
      box(light,red,x,1.155,z,.065,.019,.073,2.96);
    }
  }
  function railing(x,z,xx,zz) {
    for(let [y,r,c] of [[1.047,.048,aluminium],[.531,.025,0x8293a5],[.134,.028,structural]]) {
      bar(steel,c,V(x,y,z),V(xx,y,zz),r,0,14);
    }
  }
  for(let f of [-1,1]) {
    const x=f*1.534;
    box(metal,0x566270,1.39*f,-.955,0,.224,.177,24);
    bar(steel,pale,V(f*1.216,-.84,-12),V(f*1.216,-.84,12),.071);
    railing(x,-12,x,12);
    for(let j=0;j<=16;j++) post(x,-12+j*1.5,j===0||j===16);
    for(let s of [-1,1]) {
      railing(x,12*s,3.194*f,12*s);
      railing(3.194*f,12*s,3.194*f,14.14*s);
      post(3.194*f,12*s,true); post(3.194*f,14.14*s,false);
    }
  }
  for(const [material,parts] of batches) {
    const g=mergeGeometries(parts,false);
    const mesh=new T.Mesh(g,material);
    mesh.name='Shaft / '+stock.get(material);
    mesh.receiveShadow=false; mesh.castShadow=false; room.add(mesh);
    for(const part of parts) part.dispose();
    parts.length=0;
  }
  boxG.dispose(); planeG.dispose(); for (const c of cylinders.values()) c.dispose();

  // Soft in-scattering and a few slow steam wisps. All transparency stays
  // behind the opaque architectural layer and leaves the path unobstructed.
  function mistMap(cloud) {
    const size=256,n=sheet(size,size),data=n.createImageData(size,size);
    const grid=Array.from({length:65536},()=>seed());
    function noise(x,y) {
      const i=Math.floor(x), j=Math.floor(y), u=smooth(x-i),v=smooth(y-j);
      const a=i+256*j;
      return (grid[a]*(1-u)+grid[a+1]*u)*(1-v)+(grid[a+256]*(1-u)+grid[a+257]*u)*v;
    }
    for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
      const t=(x+y*size)*4, xx=x/128-1,yy=y/128-1;
      let a=pow(max(0,1-sqrt(xx*xx+yy*yy)),cloud?1.35:2.46);
      if(cloud) {
        const f=.55*noise(x/48,y/48)+.27*noise(x/21,y/21)+.13*noise(x/9,y/9)+.05*noise(x/4,y/4);
        a*=smooth((f-.25)*2.12);
      }
      data.data[t]=data.data[t+1]=data.data[t+2]=255; data.data[t+3]=255*a;
    }
    n.putImageData(data,0,0); return map(n);
  }
  const mist=mistMap(true), glow=mistMap(false), clouds=[];
  function sprite(tex,c,x,y,z,w,h,opacity) {
    const m=new T.SpriteMaterial({map:tex,color:c,depthWrite:false,transparent:true,
      blending:T.AdditiveBlending,opacity});
    const sp=new T.Sprite(m); sp.scale.set(w,h,1); sp.position.set(x,y,z);
    sp.name='Shaft / Atmospheric scatter'; room.add(sp); return sp;
  }
  for (const s of [-1,1]) {
    sprite(glow,0x81b6e3,s*8.9,-5,1.5,17,18,.118);
    sprite(glow,0xdeedff,0,5.19,s*13.94,8,2,.159);
    for(let z of [-5.4,5.1]) {
      for(let j=0;j<3;j++) {
        const x=s*(6.55+seed()*2.2);
        const y=(s*z<0?-13:3.85)-3.4*seed();
        const p=sprite(mist,0xb6d5f7,x,y,z,8+seed()*4,5.9+seed()*3,.12);
        clouds.push({p,x,y,z,offset:j/3+seed()*.13,s});
      }
    }
  }
  sprite(glow,0x4681bf,0,-24,0,42,42,.225);
  sprite(glow,0xabcdf7,0,33,0,42,42,.185);
  sprite(glow,0x9ebde7,0,71,0,38,38,.44);
  function lamp(c,intensity,distance,x,y,z) {
    const l=new T.PointLight(c,intensity,distance,2);
    l.position.set(x,y,z); l.name='Shaft / Spill'; room.add(l);
    return l;
  }
  lamp(0xc9dfff,310,29,-1.3,9.8,1.61);
  lamp(0x79baff,265,34,2.1,-11.3,-1.9);
  lamp(0xffeddb,39,10,.4,4.47,-12.82);
  return function updateShaft(t) {
    const phase=t%3.6;
    const flash=Math.exp(-100*pow(phase-.42,2))+.73*Math.exp(-93*pow(phase-.775,2));
    beacons.color.setScalar(.32+flash*1.63);
    for (const {p,x,y,z,offset,s} of clouds) {
      const u=(t*.068+offset)%1;
      p.position.set(x-s*u*2.1,y+5.9*u,z+.74*sin(u*PI));
      p.material.rotation=s*(u*1.2+offset*2);
      p.material.opacity=.21*pow(sin(u*PI),2);
    }
  };
}
