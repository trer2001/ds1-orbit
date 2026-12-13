import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Coordinates in metres, all passages are open along -Z. Film-inspired set dressing.
export function buildCorridor(T, inside, seed) {
  const PI = Math.PI, TAU = PI * 2, signs = [-1, 1];
  const chamberZ = -134.25, radius = 8.25;
  const region = new T.Group();
  region.name = 'Transit gallery and conference chamber';
  inside.add(region);
  const texture = (w, h, draw) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    draw(ctx, w, h);
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };
  // Fine variation in the finish of the polished floor. Draw very thin expansion joints
  // in the map so the entire gallery can use a single planar reflection.
  const floorTex = texture(768, 1024, (c, w, h) => {
    const img = c.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const scuff = seed() * 2.4;
      for (let x = 0; x < w; x++) {
        const i = (w * y + x) * 4;
        const a = 198 + seed() * 9 + scuff - 90 * Math.pow(Math.abs(x / w * 2 - 1), 8);
        img.data[i] = img.data[i + 1] = img.data[i + 2] = a;
        img.data[i + 3] = 255;
      }
    }
    c.putImageData(img, 0, 0);
    for (let i = 0; i < 80; i++) {
      c.fillStyle = 'rgba(230,232,238,.055)';
      c.fillRect(seed() * w, seed() * h, 0.6 + seed() * 1.1, 12 + seed() * 80);
    }
    for (const x of [44, 49, 718, 723]) {
      c.fillStyle = '#303339';
      c.fillRect(x, 0, 2, h);
      c.fillStyle = '#cbcbcc';
      c.fillRect(x + 2, 0, 1, h);
    }
    for (let y = 0; y < h; y += 256) {
      c.fillStyle = '#808083';
      c.fillRect(0, y, w, 1);
    }
  });
  floorTex.wrapT = T.RepeatWrapping;
  floorTex.repeat.y = 5;

  // Period-style vector monitors, designed here at high resolution to survive close-ups.
  function monitor(kind) {
    return texture(1024, 512, (c, w, h) => {
      const ink = kind ? '#ffe4bf' : '#dcf8ff';
      const red = '#ff5143', grey = kind ? '#815457' : '#436b83';
      const line = (x, y, a, b, color, size = 2) => {
        c.strokeStyle = color; c.lineWidth = size;
        c.beginPath(); c.moveTo(x, y); c.lineTo(a, b); c.stroke();
      };
      const oval = (x, y, rx, ry, col, lw = 1.6, angle = 0) => {
        c.beginPath(); c.strokeStyle = col; c.lineWidth = lw;
        c.ellipse(x, y, rx, ry, angle, 0, TAU); c.stroke();
      };
      const bars = (x, y, n, col) => {
        c.fillStyle = col;
        for (let i = 0; i < n; i++) {
          for (let k = 0; k < 4; k++) {
            if (seed() > 0.27) c.fillRect(x + k * 3, y, 2.2, 6 + seed() * 6);
          }
          x += 15;
        }
      };
      const g = c.createRadialGradient(420, 230, 15, 468, 233, 554);
      g.addColorStop(0, kind ? '#240708' : '#091d2a');
      g.addColorStop(1, '#020307');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let x = 32; x < 722; x += 36) line(x, 52, x, 456, grey, 0.6);
      for (let y = 52; y <= 456; y += 36) line(32, y, 716, y, grey, 0.6);
      line(32, 38, 990, 38, red, 4); line(32, 468, 990, 468, red, 3);
      line(734, 38, 734, 468, grey, 2);
      bars(32, 15, 9, ink); bars(215, 15, 5, red);
      bars(910, 15, 5, ink); bars(780, 483, 14, grey);
      for (let i = 0; i < 28; i++) {
        line(32 + i * 25, 452, 32 + i * 25, i % 4 ? 444 : 434, ink, 2);
      }
      if (kind) {
        // A layered wireframe globe with curved latitudes.
        c.save(); c.translate(378, 253); c.rotate(-0.25);
        for (let i = 1; i <= 6; i++) oval(0, 0, 174 * Math.sin(i / 6 * PI / 2), 174, red, 2);
        for (let i = -5; i <= 5; i++) {
          const r = Math.sqrt(174 ** 2 - (i * 30) ** 2);
          oval(0, i * 30, r, r * 0.095, ink, 1.2);
        }
        oval(0, 0, 174, 174, ink, 2);
        oval(0, 0, 320, 55, red, 3);
        c.restore();
      } else {
        for (let i = 0; i < 440; i++) {
          const x = 48 + seed() * 645, y = 58 + seed() * 369;
          c.fillStyle = i % 10 ? grey : ink; c.fillRect(x, y, 2, 2);
        }
        for (let j = 0; j < 5; j++) {
          const r = 42 + 62 * j, a = -0.37;
          oval(364, 244, r, r * 0.56, j % 2 ? grey : ink, 2, a);
          const v = 1.15 + 1.65 * j;
          const x = 364 + Math.cos(a) * r * Math.cos(v) - Math.sin(a) * r * 0.56 * Math.sin(v);
          const y = 244 + Math.sin(a) * r * Math.cos(v) + Math.cos(a) * r * 0.56 * Math.sin(v);
          oval(x, y, 6, 6, red, 5);
          line(x, y, x + 24, y - 28, red, 2);
          bars(x + 25, y - 33, 3, ink);
        }
        oval(364, 244, 12, 12, ink, 8);
      }
      for (let i = 0; i < 8; i++) {
        const y = 70 + i * 49;
        bars(762, y, 4 + Math.floor(seed() * 4), i === 1 ? red : ink);
        bars(918, y, 4, grey);
        line(762, y + 23, 982, y + 23, grey, 1);
        line(762, y + 23, 782 + seed() * 185, y + 23, i % 3 ? ink : red, 3);
      }
      c.fillStyle = 'rgba(0,0,0,0.2)';
      for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1);
    });
  }
  const standard = (roughness, metalness) => new T.MeshStandardMaterial({ roughness, metalness, vertexColors: true });
  const lit = (intensity, map) => new T.MeshBasicMaterial({
    vertexColors: true, color: new T.Color().setScalar(intensity), ...(map ? { map } : {})
  });
  const paint = standard(0.52, 0.25), dark = standard(0.385, 0.4), alloy = standard(0.31, 0.62);
  const lacquer = standard(0.18, 0.48), leather = standard(0.59, 0.07);
  // Mild coating and roughness variation catches grazing light without visibly
  // tiling the metalwork or interfering with the floor's planar reflections.
  const finishTex = texture(512,512,(c,w,h)=>{
    const data=c.createImageData(w,h);
    for (let y=0;y<h;y++) {
      const grain=seed()*5;
      for (let x=0;x<w;x++) {
        const k=(y*w+x)*4;
        const v=214+seed()*34+grain+2*Math.cos(x*0.0245+y*0.037);
        data.data[k]=data.data[k+1]=data.data[k+2]=v;
        data.data[k+3]=255;
      }
    }
    c.putImageData(data,0,0);
    for (let i=0;i<115;i++) {
      c.fillStyle=seed()<0.5 ? 'rgba(255,255,255,.48)' : 'rgba(50,56,61,.083)';
      c.fillRect(seed()*w,seed()*h,3+seed()*48,0.84);
    }
  });
  finishTex.wrapS=finishTex.wrapT=T.RepeatWrapping;
  finishTex.colorSpace=T.NoColorSpace;
  for (const mat of [paint,alloy,leather,dark,lacquer]) {
    mat.roughnessMap=finishTex;
    mat.roughness*=1.08;
  }
  paint.map=leather.map=finishTex;
  const white = lit(2.42), leds = lit(2.9), signal = lit(3.2), slow = lit(2.4);
  const monitors = [lit(1.55, monitor(0)), lit(1.32, monitor(1))];
  const black = 0x12161a, steel = 0x6a7280, rim = 0x8c939b;
  const wall = 0x515965, shadow = 0x252a30, ivory = 0xe9f3ff;
  const pulse = 0xff2417, orange = 0xff7130;
  const tags = [0,1].map(n=>lit(0.56,texture(384,96,(c,w,h)=>{
    c.fillStyle='#14191f'; c.fillRect(0,0,w,h);
    c.fillStyle=n ? '#ad3927' : '#596878'; c.fillRect(5,5,85,h-10);
    c.lineWidth=5; c.strokeStyle='#e7e7db';
    for (let k=0;k<3;k++) {
      const x=19+k*18;
      c.beginPath();c.moveTo(x,65);c.lineTo(x+17,30);c.stroke();
    }
    for (let k=0;k<6;k++) {
      const x=109+k*44;
      c.beginPath(); c.moveTo(x,22); c.lineTo(x+27,22); c.lineTo(x+17,44);
      if (k%3===0) c.lineTo(x+2,44);
      if (k%3===2) c.lineTo(x+33,44);
      c.stroke();
      if ((k+n)%2) { c.beginPath(); c.moveTo(x+1,26); c.lineTo(x+7,36); c.stroke(); }
    }
    for (let i=0;i<34;i++) {
      c.fillStyle= i===12 ? '#cb4e34' : '#85939e';
      c.fillRect(108+i*7.7,64,i%5 ? 2 : 5,6+seed()*6);
    }
  })));
  const unit = new T.BoxGeometry(1, 1, 1), plane = new T.PlaneGeometry(1, 1);
  const cache = new Map(), batches = new Map();
  const cached = (key, make) => {
    if (!cache.has(key)) cache.set(key, make());
    return cache.get(key);
  };
  let base = new T.Matrix4();
  function local(x, y, z, ry, build, rx = 0, rz = 0) {
    const save = base;
    const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ'));
    base = save.clone().multiply(m.setPosition(x, y, z));
    build();
    base = save;
  }
  const matrix = new T.Matrix4(), euler = new T.Euler(), delta = new T.Vector3(), tint = new T.Color();
  function piece(geo, mat, color, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
    const g = geo.clone();
    if (!g.index) g.setIndex(Array.from({length: g.attributes.position.count}, (_, i) => i));
    matrix.makeRotationFromEuler(euler.set(rx, ry, rz, 'YXZ')).scale(delta.set(sx, sy, sz));
    matrix.setPosition(x, y, z).premultiply(base);
    g.applyMatrix4(matrix);
    const pos = g.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    tint.set(color);
    for (let i = 0; i < pos.count; i++) {
      let a = 1;
      if (mat.isMeshStandardMaterial) {
        const h = pos.getY(i), depth = -pos.getZ(i);
        // Painted contact shading for the kick plates, coves and wall returns.
        a = 0.42 + 0.58 * Math.min(1, Math.max(h / 0.7, 0));
        if (depth < 126.58) {
          a *= 1 - 0.36 * Math.max(0, Math.min(1, (h - 3.8) / 1.2));
          a *= 1 - 0.23 * Math.max(0, (Math.abs(pos.getX(i)) - 2.7) / 0.55);
        }
      }
      colors[i * 3] = tint.r * a;
      colors[i * 3 + 1] = tint.g * a;
      colors[i * 3 + 2] = tint.b * a;
    }
    g.setAttribute('color', new T.BufferAttribute(colors, 3));
    if (!batches.has(mat)) batches.set(mat, []);
    batches.get(mat).push(g);
  }
  function finish(label) {
    for (const [material, parts] of batches) {
      const mesh = new T.Mesh(mergeGeometries(parts), material);
      mesh.name = label;
      region.add(mesh);
    }
    batches.clear();
  }
  function box(mat, col, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    piece(unit, mat, col, x, y, z, w, h, d, rx, ry, rz);
  }
  function sheet(mat, col, x, y, z, w, h, rx = 0, ry = 0, rz = 0) {
    piece(plane, mat, col, x, y, z, w, h, 1, rx, ry, rz);
  }
  function drum(mat, col, x, y, z, rt, rb, h, n = 48, rx = 0, ry = 0, rz = 0) {
    const geo = cached('c' + [rt, rb, h, n], () => new T.CylinderGeometry(rt, rb, h, n));
    piece(geo, mat, col, x, y, z, 1, 1, 1, rx, ry, rz);
  }
  function ring(mat, col, x, y, z, inner, outer, up = true, n = 96) {
    const geo = cached('o' + [inner, outer, n], () => new T.RingGeometry(inner, outer, n));
    piece(geo, mat, col, x, y, z, 1, 1, 1, up ? -PI/2 : PI/2);
  }
  // Small bevels on all silhouette pieces. Faces are defined in the local XY plane.
  function prism(mat, col, points, x, y, z, d, bevel = 0.012) {
    const geo = cached('p' + [d, bevel, ...points.flat()], () => {
      const s = new T.Shape(points.map(([a,b]) => new T.Vector2(a,b)));
      const g = new T.ExtrudeGeometry(s, {
        depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, steps: 1
      });
      return g.translate(0, 0, -d / 2);
    });
    piece(geo, mat, col, x, y, z);
  }
  function plate(mat, col, x, y, z, w, h, d, cut = 0.09, bevel = 0.012) {
    const b = w/2, a = h/2, v = cut;
    prism(mat, col, [[-b+v,-a],[b-v,-a],[b,-a+v],[b,a-v],[b-v,a],[-b+v,a],[-b,a-v],[-b,-a+v]], x,y,z,d,bevel);
  }
  function pill(mat, col, x, y, z, width, height) {
    const geo = cached('l' + [width, height], () => {
      const s = new T.Shape(), r = width/2, v = height/2-r;
      s.moveTo(r, -v); s.lineTo(r, v);
      s.absarc(0, v, r, 0, PI, false); s.lineTo(-r, -v);
      s.absarc(0, -v, r, PI, TAU, false); s.closePath();
      return new T.ShapeGeometry(s, 4);
    });
    piece(geo, mat, col, x, y, z);
  }
  function point(x,y,z,color,intensity,reach) {
    const light = new T.PointLight(color, intensity, reach, 2);
    light.position.set(x,y,z);
    region.add(light);
  }
  const floor = new T.Mesh(new T.PlaneGeometry(6.02,40), new T.MeshStandardMaterial({
    color:0x303641, roughness:0.21, metalness:0.44, map:floorTex,
  }));
  floor.rotation.x = -PI/2;
  floor.position.set(0,0,-68);
  floor.name = 'corridorFloor';
  region.add(floor);
  point(-0.33, 3.92, -54.4, 0xe0eaff, 25, 12.6);
  point(0.36, 3.95, -68.8, 0xf3f6ff, 27, 12.6);
  point(-0.33, 3.92, -82.6, 0xdde8ff, 25, 12.6);

  function slots(x, y, z, count, h, pitch, slit, gaps, rows) {
    for (let j = 0; j < count; j++) {
      const xx = x + (j - (count-1)/2) * pitch;
      let y0 = y - h/2;
      for (const fraction of rows) {
        const dy = (h - (rows.length-1) * gaps) * fraction;
        pill(dark, 0x080a0c, xx, y0 + dy/2, z, slit + 0.052, dy + 0.044);
        pill(white, ivory, xx, y0 + dy/2, z + 0.005, slit, dy);
        y0 += dy + gaps;
      }
    }
  }
  function controls(x,y,z,version) {
    plate(dark, 0x25272d, x,y,z,0.34,0.60,0.075,0.035,0.008);
    box(alloy, steel, x,y,z+0.048,0.305,0.552,0.024);
    box(dark, black, x,y,z+0.065,0.287,0.53,0.015);
    for (const s of signs) {
      drum(alloy, rim, x+s*0.067,y+0.153,z+0.09,0.056,0.061,0.036,20,PI/2);
      drum(s===1 ? signal : leds, s===1 ? pulse : ivory, x+s*0.067,y+0.153,z+0.116,0.035,0.043,0.026,20,PI/2);
    }
    for (let i = 0; i < 3; i++) {
      box(i === 2 ? leds : dark, i === 2 ? (version ? pulse : ivory) : 0x595c5f, x-0.058,y-0.025-i*0.071,z+0.088,0.115,0.039,0.034);
      box(dark, 0x6a6e75, x+0.065,y-0.019-i*0.073,z+0.094,0.046,0.056,0.047,-0.23);
    }
  }
  function display(x,y,z,w,variant) {
    const h = w/2;
    plate(dark, shadow, x,y,z,w+0.2,h+0.23,0.085,0.048);
    box(alloy, 0x616875, x,y,z+0.055,w+0.06,h+0.06,0.026);
    box(dark, black, x,y,z+0.082,w+0.047,h+0.047,0.052);
    sheet(monitors[variant], 0xffffff, x,y,z+0.110,w,h);
    for (let i = 0; i < 6; i++) {
      box(i===1 ? slow : leds, i === 1 || i === 2 ? pulse : 0xa2c8e3, x+w*0.47-i*0.071,y-h/2-0.073,z+0.066,0.049,0.018,0.025);
    }
  }
  function louver(x,y,z,w,n) {
    const h = 0.052*n;
    box(dark, 0x06080b, x,y,z,w,h+0.03,0.024);
    for (let i = 0; i < n; i++) box(alloy, steel, x,y-h/2+0.026+i*0.052,z+0.022,w-0.03,0.014,0.045,-0.32);
  }
  function tag(x,y,z,kind,w=0.28) {
    box(alloy,0x84868a,x,y,z,w+0.009,w/4+0.009,0.011);
    sheet(tags[kind],0xffffff,x,y,z+0.0065,w,w/4);
  }
  function fastener(x,y,z) {
    drum(dark,0x0b0d12,x,y,z,0.029,0.032,0.009,10,PI/2);
    drum(alloy,0x8c939b,x,y,z+0.006,0.018,0.018,0.009,6,PI/2);
    box(dark,shadow,x,y,z+0.011,0.022,0.004,0.003,0,0,-0.41);
  }
  function bayWall(i, side) {
    const bright = -1.245*side, middle = 0.705*side;
    // Recesses between dark graphite panels are left visible as fine shadow lines.
    box(dark, black, 0,2.5,-0.11,4.004,5.02,0.18);
    box(paint, 0x404550, bright,2.47,0.004,1.375,4.545,0.082);
    box(dark, 0x1b1e23, bright,2.47,0.048,1.25,4.445,0.047);
    slots(bright,2.47,0.074, 4,4.16,0.286,0.148,0.124,[0.19,0.282,0.26,0.268]);
    for (const s of signs) {
      box(alloy, steel, bright+s*0.653,2.47,0.063,0.019,4.52,0.027);
      box(dark, shadow, bright+s*0.691,2.47,0.062,0.038,4.52,0.079);
    }
    const v = (i + (side < 0 ? 1 : 0)) % 5;
    const hue = [0x515964,0x535b68,0x444c57,0x59606b,0x454c59][v];
    box(paint, hue, middle,2.49,0.003,2.438,4.62,0.081);
    box(dark, shadow, middle,2.54,0.058,2.272,3.994,0.048);
    if (v === 2 || v === 4) {
      // Recessed maintenance hatch with black gasket, bolted corners and grip.
      plate(alloy, 0x626975, middle,2.53,0.097,2.15,3.84,0.044,0.19);
      plate(dark, black, middle,2.53,0.126,2.068,3.758,0.026,0.18,0.008);
      plate(paint, hue, middle,2.53,0.147,1.989,3.68,0.029,0.174);
      box(dark, black, middle,2.54,0.177,0.029,3.68,0.015);
      for (const s of signs) {
        box(paint, steel, middle+s*0.079,2.54,0.174,0.055,3.65,0.028);
        for (const h of [0.94,4.12]) {
          drum(alloy, shadow, middle+s*0.825,h,0.181,0.049,0.049,0.027,8,PI/2);
          drum(alloy, rim, middle+s*0.825,h,0.2,0.021,0.021,0.016,6,PI/2);
        }
      }
      controls(middle-side*0.646,1.63,0.212,v===2);
      tag(middle-side*0.646,2.035,0.184,v===2 ? 1:0,0.345);
      box(dark, black, middle+side*0.62,1.63,0.171,0.136,0.51,0.02);
      box(alloy, rim, middle+side*0.62,1.63,0.20,0.055,0.395,0.047);
      box(dark, shadow, middle,4.546,0.114,0.77,0.133,0.144);
      for (const s of signs) box(leds,pulse,middle+0.173*s,4.546,0.192,0.272,0.046,0.024);
    } else {
      for (const y of [1.046,3.984]) {
        plate(paint, hue, middle,y,0.11,2.165,0.873,0.062,0.106);
        for (const s of signs) fastener(middle+s*0.923,y+0.28*s,0.153);
        if (v === 1 || (v === 3 && y>3)) louver(middle,y,0.167,1.55,7);
        else {
          for (const s of signs) {
            box(dark, 0x232733,middle+s*0.73,y,0.15,0.18,0.48,0.023);
            box(alloy, 0x686e76,middle+s*0.73,y+0.006,0.17,0.102,0.383,0.03);
          }
        }
      }
      plate(paint,hue,middle,2.514,0.11,2.17,1.911,0.054,0.145);
      if ((i===3 || i===7 || i===11) && v!==1) {
        display(middle,2.542,0.21,1.65,side===1 ? 1 : 0);
      } else {
        plate(dark, 0x222730, middle,2.52,0.151,1.93,1.65,0.032,0.165);
        plate(paint, hue, middle,2.52,0.18,1.79,1.50,0.044,0.143);
        if (v === 1) {
          for (let k=-2; k<=2; k++) {
            pill(dark,black,middle+k*0.265,2.52,0.22,0.123,1.12);
            drum(alloy,steel,middle+k*0.265,2.52,0.233,0.031,0.031,0.848,10);
            for (const s of signs) box(dark,shadow,middle+k*0.265,2.52+s*0.41,0.238,0.076,0.062,0.05);
          }
          tag(middle,1.866,0.218,0,0.366);
        } else {
          box(dark, shadow,middle+0.225,2.57,0.215,0.52,0.924,0.021);
          for (let k=0;k<4;k++) {
            box(alloy, steel,middle+0.225,2.272+k*0.196,0.242,0.36,0.095,0.069,-0.17);
          }
          for (let k=0;k<3;k++) {
            box(k===1 ? slow : leds,k===1 ? pulse : 0x67829f,middle-0.389,2.331+k*0.091,0.233,0.181,0.044,0.039);
          }
        }
      }
    }
    box(dark, shadow, side*1.961,2.5,0.037,0.06,5,0.134);
    box(alloy, 0x666d77,side*1.961,2.5,0.123,0.026,5,0.05);
    box(dark, 0x22252c,0,0.121,0.082,4,0.241,0.206);
    box(alloy, steel,0,0.215,0.187,3.975,0.023,0.036);
    box(dark, 0x252832,0,4.86,0.161,4,0.34,0.49,-0.47);
    box(paint, steel,0,4.762,0.339,3.98,0.061,0.15,-0.47);
  }
  function ceiling(z, i) {
    box(dark, 0x12151a,0,5.074,z,6.12,0.16,4.01);
    box(paint, 0x363d47,0,4.967,z,2.83,0.088,3.934);
    for (const s of signs) {
      box(dark, 0x292f39, s*2.166,4.853,z,0.904,0.292,3.954);
      box(alloy, 0x676f79,s*1.656,4.815,z,0.071,0.312,3.96);
      box(alloy, 0x515765,s*2.562,4.733,z,0.06,0.081,3.94);
      for (let j=-1;j<=1;j++) box(dark, 0x11151c,s*2.116+j*0.19,4.69,z,0.094,0.057,3.897);
      box(alloy,steel,s*1.286,4.871,z,0.047,0.107,3.973);
      for (const u of signs) {
        box(paint, wall,s*0.598,4.89,z+u*0.981,1.116,0.094,1.898);
        box(dark, shadow,s*0.614,4.819,z+u*0.981,1.012,0.063,1.737);
        box(paint, 0x3c4653,s*0.614,4.769,z+u*0.981,0.944,0.076,1.649);
      }
    }
    if (i%2===0) {
      box(dark,black,0,4.721,z,2.61,0.177,0.685);
      for (const s of signs) box(white, ivory, s*0.59,4.627,z,1.09,0.032,0.384);
    } else {
      for (let j=-5; j<=5; j++) box(dark, 0x20252d,0,4.709,z+j*0.096,2.32,0.085,0.056);
    }
    box(dark, black,0,4.658,z-1.955,5.89,0.086,0.099);
  }
  // Nested steel collars leave the central sight line unobstructed.
  function portal(z, heavy = false) {
    const width = heavy ? 2.33 : 2.49;
    for (const s of signs) {
      const silhouette = (a,b) => [[s*a,0],[s*3.13,0],[s*3.13,5.08],[0,5.08],[0,b],[s*(a-0.63),b],[s*a,b-0.63]];
      prism(dark,0x171b22,silhouette(width,4.25),0,0,z,0.6,0.009);
      for (const dir of signs) {
        prism(paint,0x59616d,silhouette(width+0.08,4.342),0,0,z+dir*0.29,0.112,0.014);
        prism(alloy,0x333942,silhouette(width+0.162,4.43),0,0,z+dir*0.352,0.038,0.009);
        prism(dark,0x212730,silhouette(width+0.205,4.49),0,0,z+dir*0.388,0.052,0.011);
      }
      box(alloy, 0x7d848d,s*(width-0.016),1.81,z,0.039,3.6,0.11);
      // Twin recessed door leaves and the near-black channel between them.
      for (const dir of signs) box(dark,black,s*(width-0.014),1.79,z+dir*0.173,0.04,3.58,0.049);
      if (heavy) {
        local(s*2.711,1.603,z+0.426,0,()=>controls(0,0,0,1));
        local(s*2.711,1.603,z-0.426,PI,()=>controls(0,0,0,0));
      }
    }
    for (const dir of signs) {
      box(dark, black, 0,4.612,z+dir*0.414,1.04,0.18,0.054);
      for (let k=-2;k<=2;k++) box(k===-2 ? slow : leds, k===0 ? orange : pulse,0.174*k,4.612,z+dir*0.443,0.133,0.057,0.024);
    }
  }
  for (let i=0;i<10;i++) {
    const z=-50-i*4;
    for (const side of signs) local(3*side,0,z,-side*PI/2,()=>bayWall(i,side));
    ceiling(z,i);
    if (i===0) portal(-48.52);
    if (i===3 || i===6) portal(z-2,true);
    if (i===9) portal(-87.48);
    if (i===4 || i===9) finish('Transit gallery ' + (i===4 ? 'A' : 'B'));
  }

  const approach = radius * Math.cos(PI/8);
  const joinZ = chamberZ + approach, approachDepth = -118 - joinZ;
  const apothem = radius * Math.cos(PI/24), bayWidth = radius * 2 * Math.sin(PI/24);
  const chairRadius = 3.015;
  for (let i=0; i<2; i++) {
    const z = -120 - 4*i;
    for (const side of signs) local(3*side,0,z,-side*PI/2,()=>bayWall(10+i,side));
    ceiling(z,10+i);
  }
  for (const s of signs) box(dark, shadow, s*3.06,2.51,-126.327,0.244,5.08,0.686);
  box(dark,shadow,0,4.96,-126.328,6.18,0.17,0.68);
  sheet(lacquer,0x242a34,0,0,-118-approachDepth/2,6.01,approachDepth,-PI/2);
  portal(-118.52);
  portal(joinZ+0.6,true);
  box(paint, wall,0,5.8,joinZ,6.42,1.63,0.26);
  box(dark,black,0,5.05,joinZ-0.18,6.38,0.22,0.26);
  box(alloy,steel,0,5.22,joinZ-0.14,6.36,0.046,0.07);
  for (const s of signs) {
    box(paint,wall,s*3.102,2.5,joinZ-0.03,0.276,5.04,0.236);
    box(alloy,steel,s*3.09,2.49,joinZ-0.18,0.042,4.99,0.08);
  }
  finish('Council vestibule');
  point(0,4.79,chamberZ,0xe5edff,83,12.8);
  // The floor is a 24-sided disk truncated at the entrance. Diffuse contact shadows
  // under the furniture keep these elements grounded without additional shadow maps.
  const floorOutline = [];
  for (let j=1.5;j<=22.5;j++) {
    const a=TAU*j/24;
    floorOutline.push(new T.Vector2(radius*Math.sin(a),-radius*Math.cos(a)));
  }
  const councilGeo = new T.ShapeGeometry(new T.Shape(floorOutline));
  const councilUV = councilGeo.attributes.uv;
  for (let i=0;i<councilUV.count;i++) {
    councilUV.setXY(i,councilUV.getX(i)/(radius*2)+0.5,councilUV.getY(i)/(radius*2)+0.5);
  }
  const tile = texture(1536,1536,(c,w,h)=>{
    c.translate(w/2,h/2); c.scale(w/(2*radius),h/(2*radius));
    const surface = c.createRadialGradient(0,0,0.2,0,0,radius);
    for (const [k,v] of [[0,'#1d2024'],[0.2,'#262c30'],[0.32,'#676e77'],[0.48,'#929ba8'],[0.77,'#7e8895'],[1,'#24272d']]) {
      surface.addColorStop(k,v);
    }
    c.fillStyle=surface; c.fillRect(-radius,-radius,2*radius,2*radius);
    c.lineWidth=0.014; c.strokeStyle='#222630';
    for (let j=0;j<24;j++) {
      c.rotate(TAU/24);
      c.beginPath(); c.moveTo(4.5,0); c.lineTo(8.35,0); c.stroke();
    }
    for (const r of [4.5,4.595,6.8,7.55]) {
      c.beginPath(); c.arc(0,0,r,0,TAU); c.stroke();
    }
    for (let j=0;j<12;j++) {
      const shade=c.createRadialGradient(0,chairRadius,0.19,0,chairRadius,0.88);
      shade.addColorStop(0,'rgba(0,0,0,.95)'); shade.addColorStop(0.45,'rgba(0,0,0,.53)');
      shade.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=shade; c.fillRect(-0.9,chairRadius-0.9,1.8,1.8);
      c.rotate(TAU/12);
    }
  });
  const councilFloor = new T.Mesh(councilGeo,new T.MeshStandardMaterial({
    color:0x858991,roughness:0.31,metalness:0.32,map:tile
  }));
  councilFloor.name='councilFloor';
  councilFloor.rotation.x=-PI/2;
  councilFloor.position.set(0,0,chamberZ);
  region.add(councilFloor);
  const top = new T.Mesh(new T.CircleGeometry(2.55,144),new T.MeshStandardMaterial({
    color:0x171b22,roughness:0.105,metalness:0.58
  }));
  top.name='councilTable';
  top.position.set(0,0.87,chamberZ);
  top.rotation.x=-PI/2;
  region.add(top);

  function councilWall(i) {
    const w=bayWidth;
    box(dark,0x0b0d12,0,3.23,-0.085,w+0.12,6.59,0.16);
    box(paint,0x373f4b,0,3.16,0.026,w-0.074,5.814,0.095);
    box(dark,shadow,0,0.216,0.102,w,0.443,0.26);
    box(alloy,steel,0,0.461,0.116,w,0.032,0.23);
    box(dark,0x181b24,0,5.974,0.162,w+0.018,0.52,0.4);
    box(alloy,0x777e84,0,5.686,0.174,w,0.079,0.42);
    for (const s of signs) {
      box(alloy,0x686f7b,s*(w/2-0.079),3.13,0.095,0.045,5.348,0.107);
      box(dark,black,s*(w/2-0.13),3.13,0.093,0.045,5.348,0.148);
    }
    if (i%3===0) {
      box(dark,0x1b2029,0,3.08,0.117,1.847,5.103,0.159);
      slots(0,3.086,0.201,6,4.772,0.268,0.112,0.156,[0.233,0.314,0.251,0.202]);
      return;
    }
    const shade = i%2 ? 0x414852 : 0x363e48;
    plate(dark,black,0,3.076,0.102,1.791,4.953,0.072,0.181);
    plate(paint,shade,0,3.09,0.139,1.692,4.866,0.066,0.153);
    for (const y of [0.964,5.155]) {
      box(dark,0x171b24,0,y,0.187,1.384,0.274,0.036);
      for (let k=0;k<3;k++) box(alloy,0x565e68,0,y-0.083+0.081*k,0.216,1.317,0.031,0.055);
    }
    if (i===5 || i===19 || i===10 || i===14) {
      display(0,2.805,0.235,1.434,i===5 || i===14 ? 1:0);
      plate(dark,shadow,0,1.935,0.232,1.545,0.342,0.08,0.04);
      for (let k=0;k<12;k++) {
        const x=-0.664+k*0.12;
        box(k%4===0 ? signal : dark,k%4===0 ? pulse : steel,x,2.001,0.286,0.08,0.031,0.029);
        box(alloy,k%3 ? 0x6d7482 : 0xafb0aa,x,1.899,0.294,0.068,0.098,0.061,-0.235);
      }
      tag(0.49,3.477,0.198, i===19 || i===10 ? 1:0,0.428);
      for (const s of signs) fastener(0.72*s,4.557,0.186);
    } else {
      box(dark,black,0,3.067,0.182,1.379,3.419,0.029);
      for (let a=-3; a<=3; a++) {
        box(a%2===0 ? dark : paint,a%2===0 ? 0x272d34 : 0x373f48,a*0.186,3.08,0.226,0.143,3.306,0.113);
        box(alloy,0x515965,a*0.186+0.036,3.08,0.288,0.013,3.237,0.016);
      }
    }
  }
  for (let i=2;i<=22;i++) {
    const a=TAU*i/24;
    local(apothem*Math.sin(a),0,chamberZ+apothem*Math.cos(a),PI+a,()=>councilWall(i));
  }
  // Layered circular coffer and louvres around a central, diffused ceiling light.
  piece(councilGeo,dark,0x212730,0,6.51,chamberZ,1,1,1,PI/2,PI);
  drum(dark,0x15191e,0,6.4,chamberZ,7.67,7.38,0.18,96);
  ring(alloy,steel,0,6.29,chamberZ,7.215,7.373,false);
  ring(white,0xc1ccdc,0,6.282,chamberZ,7.062,7.183,false);
  drum(paint,0x2d353d,0,6.155,chamberZ,4.61,4.385,0.33,96);
  ring(alloy,rim,0,5.98,chamberZ,4.29,4.388,false);
  ring(white,ivory,0,5.965,chamberZ,3.93,4.214,false);
  ring(alloy,steel,0,5.962,chamberZ,3.81,3.917,false);
  drum(dark,0x191d24,0,5.934,chamberZ,3.783,3.599,0.128,96);
  ring(white,0xb7c9df,0,5.862,chamberZ,2.478,2.63,false);
  drum(alloy,shadow,0,5.843,chamberZ,2.18,2.013,0.146,96);
  ring(white,ivory,0,5.759,chamberZ,0.463,1.918,false);
  for (let i=0;i<48;i++) {
    const a=TAU*i/48;
    local(0,0,chamberZ,a,()=>{
      box(paint,0x303641,0,6.249,5.803,0.169,0.177,2.623,0.062);
      if (i%2===0) {
        box(dark,black,0,5.975,4.104,0.053,0.069,0.512);
        box(alloy,0x505664,0,5.766,1.132,0.031,0.039,1.677);
      }
    });
  }
  finish('Conference chamber | walls and light well');

  function seat(isHead) {
    const h=isHead ? 1.877 : 1.641;
    const shoulder=isHead ? 0.422 : 0.381;
    drum(alloy,steel,0,0.047,0,0.309,0.364,0.074,24);
    drum(dark,shadow,0,0.112,0,0.162,0.312,0.062,24);
    drum(alloy,0x73787b,0,0.288,0,0.109,0.118,0.319,18);
    drum(dark,black,0,0.425,0,0.302,0.118,0.14,24);
    local(0,0.484,0,0,()=>plate(lacquer,0x161b22,0,0,0,0.718,0.648,0.114,0.078,0.018),PI/2);
    local(0,0.568,-0.032,0,()=>plate(leather,0x22262b,0,0,0,0.607,0.536,0.074,0.067,0.027),PI/2);
    local(0,0,0.23,0,()=>{
      const b=shoulder;
      const shell=[[-0.297,0.462],[0.297,0.462],[b,0.87],[b,h-0.135],[b-0.13,h],[-b+0.13,h],[-b,h-0.135],[-b,0.87]];
      prism(lacquer,0x101419,shell,0,0,0,0.125,0.024);
      plate(leather,0x141820,0,(h+0.624)/2,-0.09,2*b-0.164,h-0.723,0.068,0.075,0.023);
      for (let i=0;i<5;i++) {
        plate(leather,0x292c33,0,0.737+i*0.118,-0.146,2*b-0.225,0.071,0.022,0.018,0.019);
      }
      plate(leather,0x252930,0,(h+1.164)/2,-0.142,2*b-0.246,h-1.397,0.037,0.035,0.03);
      plate(lacquer,0x21262e,0,(h+0.562)/2,0.083,2*b-0.156,h-0.749,0.034,0.106,0.013);
      for (const s of signs) {
        box(alloy,0x454a52,s*(b-0.026),(h+0.774)/2,0.015,0.038,h-1.024,0.152);
        box(alloy,0x5e6570,s*(b-0.183),0.768,0.123,0.03,0.128,0.027);
      }
      box(lacquer,0x0c1016,0,h-0.303,0.121,0.316,0.047,0.021);
      for (const s of signs) fastener(s*(b-0.149),h-0.303,0.118);
    },0.094);
    for (const s of signs) {
      box(alloy,0x646a71,0.355*s,0.661,-0.091,0.026,0.32,0.068,0.21);
      box(alloy,0x383e45,0.355*s,0.654,0.153,0.026,0.31,0.051,-0.19);
      local(0.355*s,0.832,0.033,0,()=>plate(leather,0x181b20,0,0,0,0.076,0.47,0.043,0.017,0.013),PI/2);
      box(lacquer,0x292f39,0.355*s,0.781,0.033,0.09,0.041,0.486);
    }
  }
  drum(alloy,steel,0,0.067,chamberZ,1.401,1.557,0.131,72);
  drum(lacquer,black,0,0.337,chamberZ,1.193,1.368,0.431,72);
  drum(dark,shadow,0,0.627,chamberZ,2.319,1.181,0.184,96);
  drum(lacquer,black,0,0.781,chamberZ,2.554,2.355,0.132,144);
  drum(alloy,rim,0,0.843,chamberZ,2.557,2.557,0.011,144);
  drum(lacquer,black,0,0.857,chamberZ,2.55,2.553,0.023,144);
  ring(alloy,0x555d64,0,0.872,chamberZ,2.502,2.516,true,144);
  ring(alloy,0x373d47,0,0.872,chamberZ,1.829,1.836,true,144);
  ring(alloy,0x73777b,0,0.872,chamberZ,0.587,0.603);
  drum(alloy,0x44484d,0,0.907,chamberZ,0.45,0.498,0.062,64);
  drum(lacquer,black,0,0.954,chamberZ,0.28,0.371,0.039,64);
  const orb = new T.SphereGeometry(0.318,48,32);
  piece(orb,lacquer,0x0d1119,0,1.193,chamberZ,1,0.864,1);
  drum(alloy,0x686c71,0,1.19,chamberZ,0.321,0.321,0.019,56);
  for (let i=0;i<7;i++) {
    const y=1.225+i*0.021;
    const r=0.324*Math.sqrt(1-((y-1.193)/0.28)**2);
    drum(dark,0x15191e,0,y,chamberZ,r,r,0.01,48);
  }
  drum(signal,pulse,0,1.464,chamberZ,0.036,0.049,0.019,28);
  for (let i=0;i<12;i++) {
    const a=TAU*i/12;
    local(0,0,chamberZ,a,()=>{
      local(0,0,chairRadius,i===1 ? 0.126 : i===10 ? -0.164 : 0,()=>seat(i===6));
      box(alloy,0x555d63,0,0.874,2.274,0.537,0.011,0.173);
      box(lacquer,0x0e1219,0,0.886,2.274,0.518,0.017,0.155);
      for (let j=0;j<6;j++) {
        box(j===0 ? slow : j===1 ? leds : alloy, j===0 ? pulse : j===1 ? ivory : 0x5b646e,
          -0.191+j*0.076,0.904,2.277,0.052,0.02,0.073,-0.094);
      }
      for (const s of signs) {
        drum(alloy,rim,0.237*s,0.896,2.277,0.009,0.009,0.003,8);
        box(alloy,steel,0.154*s,0.896,2.224,0.117,0.003,0.008);
      }
      box(leds,i%3 ? 0x6791a6:orange,0,0.947,0.4,0.086,0.011,0.016);
    });
  }
  finish('Conference chamber | seating and table');
  return t => {
    signal.color.setScalar(1.3 + 1.9 * (0.5 + 0.5 * Math.sin(t*2.6)));
    slow.color.setScalar((Math.sin(t*3.7) < -0.81) ? 0.24 : 2.6);
  };
}
