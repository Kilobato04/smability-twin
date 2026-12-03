/* Combo SMAA + CHAAK en 3D con callouts que siguen al equipo.
   three.js r128 + los modelos del gemelo (../models/*.glb). Materiales tomados de las fotos del equipo real.
   API: Combo3D.preload()  — carga three y los modelos (se llama una lámina antes)
        Combo3D.active(on) — enciende / apaga el render al entrar / salir de la lámina */
(function(){
  const URLS = { three:'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
                 gltf:'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js',
                 smaa:'../models/smaa.glb', chaak:'../models/chaak.glb', mount:'../models/montaje.glb' };
  const CALLOUTS = [
    {id:'head',  k:'CHAAK · clima',    t:'', s:'', c:'var(--c-clima)', p:[0, 3.655, 0], live2:true},
    {id:'panel', k:'Panel solar',      t:'10 W',                                           s:'Energía solar para SMAA', c:'#facc15', p:[-.13, 3.33, -.02]},
    {id:'smaa',  k:'SMAA · aire',      t:'', s:'', c:'var(--c-aire)', p:[-.157, 3.175, 0], live:true},
    {id:'bat',   k:'Batería',          t:'72 Wh',s:'3.8 días sin sol', c:'#cbd5e1', p:[-.08, 3.31, .139]},
    {id:'chaak', k:'CHAAK · carcasa',  t:'Electrónica sellada IP68',                       s:'Conectado a la corriente eléctrica', c:'var(--c-clima)', p:[.096, 3.09, 0]},
    {id:'mast',  k:'Mástil',           t:'Acero galvanizado',                              s:'Un solo tubo para los dos equipos', c:'#94a3b8', p:[.017, 2.42, 0]},
    {id:'cloud', k:'Conexión · celular 2G/4G', t:'Los datos llegan a la nube cada minuto', s:'SMAA OS en AWS → modelos → AIreGPT', c:'var(--accent)', p:[-.12, 3.16, -.0848], pulse:true},
  ];
  let st = null, loading = null, on = false;

  /* ---------- datos en vivo de SMAA (proxy de Netlify: /api/smaa/latest → API de AWS) ---------- */
  const LIVE = { url:'/api/smaa/latest', every:60000, zone:'San Miguel Chapultepec',
    // último registro conocido: se usa solo si la API no responde y no hay nada guardado en el navegador
    seed:{deviceID:'SMAA_017', pm25:43, pm10:93, temperature:18.7, humidity:46.7, noise:54.93, battery:69, timestamp:1796262577},
    d:null, src:'seed', fetchedAt:0, timer:0, el:null };
  // Índice AIRE Y SALUD (NOM-172-SEMARNAT-2023), µg/m³. Lectura instantánea: indicativo.
  const BANDS = { pm25:[15,33,79,130], pm10:[45,60,132,213] };
  const CATS = [['Buena','#22c55e'],['Aceptable','#eab308'],['Mala','#f97316'],['Muy mala','#ef4444'],['Extremadamente mala','#a855f7']];
  const cat = (k, v) => { const b = BANDS[k]; let i = 0; while(i < b.length && v > b[i]) i++; return CATS[i]; };
  const num = (v, d=0) => (v === null || v === undefined || isNaN(+v)) ? '—' : (+v).toFixed(d);
  const ago = s => s < 60 ? `${Math.max(0, Math.round(s))} s` : s < 3600 ? `${Math.round(s/60)} min` : s < 86400 ? `${(s/3600).toFixed(1).replace('.0','')} h` : `${Math.round(s/86400)} d`;
  try{ const c = JSON.parse(localStorage.getItem('smaa-live') || 'null'); if(c && c.timestamp) { LIVE.d = c; LIVE.src = 'cache'; } }catch(e){}
  if(!LIVE.d) LIVE.d = LIVE.seed;
  function liveFetch(){
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 8000);
    return fetch(LIVE.url, {cache:'no-store', signal:ctl.signal})
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(j => { const d = j && (j.data || j); if(!d || d.pm25 === undefined) throw 0;
        LIVE.d = d; LIVE.src = 'api'; LIVE.fetchedAt = Date.now();
        try{ localStorage.setItem('smaa-live', JSON.stringify(d)); }catch(e){} })
      .catch(() => { if(LIVE.src === 'api') LIVE.src = 'stale'; })
      .finally(() => { clearTimeout(to); liveRender(); });
  }
  function liveRender(){
    const el = LIVE.el; if(!el) return; const d = LIVE.d;
    const ts = +d.timestamp || +d.receivedAt || 0, age = ts ? Date.now()/1000 - ts : 1e9;
    const fresh = LIVE.src === 'api' && (d.online === true || age < 600);
    const state = fresh ? 'live' : LIVE.src === 'api' ? 'old' : 'rec';
    el.dataset.state = state;
    const [c25, col25] = cat('pm25', +d.pm25), [c10, col10] = cat('pm10', +d.pm10);
    el.style.setProperty('--aq', col25);
    el.querySelector('.lv-st').textContent = state === 'live' ? 'EN VIVO' : state === 'old' ? `ÚLTIMO DATO HACE ${ago(age).toUpperCase()}` : 'REGISTRO RECIENTE';
    el.querySelector('.lv-id').textContent = `${d.deviceID || 'SMAA'} · ${LIVE.zone}`;
    el.querySelector('.lv-n').textContent = num(d.pm25);
    el.querySelector('.lv-cat').textContent = c25;
    el.querySelector('.lv-pm10').innerHTML = `<i style="background:${col10}"></i>PM10 <b>${num(d.pm10)}</b>`;
    el.querySelector('.lv-t').innerHTML = `<b>${num(d.temperature, 1)}</b> °C`;
    el.querySelector('.lv-h').innerHTML = `<b>${num(d.humidity)}</b> % HR`;
    el.querySelector('.lv-db').innerHTML = `<b>${num(d.noise)}</b> dB`;
    el.querySelector('.lv-ago').textContent = state === 'live' ? `actualizado hace ${ago(age)}` : state === 'old' ? 'la estación no ha reportado' : ts ? `registro del ${new Date(ts*1000).toLocaleString('es-MX', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'})}` : '';
    const b = +d.battery, bw = isNaN(b) ? 0 : Math.max(0, Math.min(100, b))*.14;
    el.querySelector('.lv-bat').innerHTML = isNaN(b) ? '' : `<svg viewBox="0 0 22 12" aria-hidden="true"><rect x=".7" y=".7" width="17.6" height="10.6" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="19" y="3.8" width="2.2" height="4.4" rx="1" fill="currentColor"/><rect x="2.4" y="2.4" width="${bw.toFixed(1)}" height="7.2" rx="1" fill="${b < 20 ? '#f87171' : '#4ade80'}"/></svg><b>${num(b)}</b> %`;
  }

  /* ---------- datos en vivo de CHAAK (proxy de Netlify: /api/chaak/latest) ---------- */
  const CK = { url:'/api/chaak/latest', zone:'San Miguel Chapultepec', key:'chaak-live',
    seed:{deviceID:'WS_900', temperature:17.01, humidity:59.29, pressure:784.07, wind_speed:0, wind_direction:65, solar_radiation:.5, precip_intensity:0, precip_accum:0, precip_type:0, battery:99, timestamp:1796310752},
    d:null, src:'seed', el:null };
  try{ const c = JSON.parse(localStorage.getItem(CK.key) || 'null'); if(c && c.timestamp) { CK.d = c; CK.src = 'cache'; } }catch(e){}
  if(!CK.d) CK.d = CK.seed;
  const RUMBO = ['N','NE','E','SE','S','SO','O','NO'];
  const PTYPE = ['Sin lluvia','Lloviendo','Granizo','Lluvia y granizo'];
  const batSvg = b => `<svg viewBox="0 0 22 12" aria-hidden="true"><rect x=".7" y=".7" width="17.6" height="10.6" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="19" y="3.8" width="2.2" height="4.4" rx="1" fill="currentColor"/><rect x="2.4" y="2.4" width="${(Math.max(0, Math.min(100, b))*.14).toFixed(1)}" height="7.2" rx="1" fill="${b < 20 ? '#f87171' : '#4ade80'}"/></svg><b>${num(b)}</b> %`;
  function ckFetch(){
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 8000);
    return fetch(CK.url, {cache:'no-store', signal:ctl.signal})
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(j => { const d = j && (j.data || j); if(!d || d.temperature === undefined) throw 0;
        CK.d = d; CK.src = 'api'; try{ localStorage.setItem(CK.key, JSON.stringify(d)); }catch(e){} })
      .catch(() => { if(CK.src === 'api') CK.src = 'stale'; })
      .finally(() => { clearTimeout(to); ckRender(); });
  }
  function ckRender(){
    const el = CK.el; if(!el) return; const d = CK.d;
    const ts = +d.timestamp || +d.receivedAt || 0, age = ts ? Date.now()/1000 - ts : 1e9;
    const state = CK.src === 'api' && (d.online === true || age < 600) ? 'live' : CK.src === 'api' ? 'old' : 'rec';
    el.dataset.state = state;
    const pi = +d.precip_intensity || 0, pt = +d.precip_type || 0, rain = pi > 0 || pt > 0;
    el.classList.toggle('is-rain', rain);
    el.querySelector('.lv-st').textContent = state === 'live' ? 'EN VIVO' : state === 'old' ? `ÚLTIMO DATO HACE ${ago(age).toUpperCase()}` : 'REGISTRO RECIENTE';
    el.querySelector('.lv-id').textContent = `${d.deviceID || 'CHAAK'} · ${CK.zone}`;
    el.querySelector('.lv-lab').innerHTML = rain ? 'Lluvia<small>mm/h</small>' : 'Temp.<small>°C</small>';
    el.querySelector('.lv-n').textContent = rain ? num(pi, 1) : num(d.temperature, 1);
    el.querySelector('.lv-cat').textContent = rain ? (PTYPE[pt] || PTYPE[1]) : PTYPE[0];
    el.querySelector('.lv-sub').textContent = rain ? `${num(d.temperature, 1)} °C · acumulado ${num(d.precip_accum, 1)} mm` : `acumulado ${num(d.precip_accum, 1)} mm`;
    const ws = +d.wind_speed, wd = +d.wind_direction, kmh = isNaN(ws) ? NaN : ws*3.6;
    el.querySelector('.lv-w').innerHTML = isNaN(kmh) ? '' : kmh < 1 ? 'Viento <b>en calma</b>'
      : `<svg viewBox="0 0 12 12" style="transform:rotate(${(wd + 180) % 360}deg)" aria-hidden="true"><path d="M6 1 L10 10 L6 8 L2 10 Z" fill="currentColor"/></svg><b>${num(kmh)}</b> km/h ${RUMBO[Math.round(((wd % 360) + 360) % 360 / 45) % 8]}`;
    el.querySelector('.lv-h').innerHTML = `<b>${num(d.humidity)}</b> % HR`;
    el.querySelector('.lv-p').innerHTML = `<b>${num(d.pressure)}</b> hPa`;
    el.querySelector('.lv-sol').innerHTML = `<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="2.4" fill="currentColor"/><g stroke="currentColor" stroke-width="1.1" stroke-linecap="round"><path d="M6 .8v1.4M6 9.8v1.4M.8 6h1.4M9.8 6h1.4M2.3 2.3l1 1M8.7 8.7l1 1M2.3 9.7l1-1M8.7 3.3l1-1"/></g></svg><b>${num(d.solar_radiation, +d.solar_radiation < 10 ? 1 : 0)}</b> W/m²`;
    el.querySelector('.lv-bat').innerHTML = isNaN(+d.battery) ? '' : batSvg(+d.battery);
    el.querySelector('.lv-ago').textContent = state === 'live' ? `actualizado hace ${ago(age)}` : state === 'old' ? 'la estación no ha reportado' : ts ? `registro del ${new Date(ts*1000).toLocaleString('es-MX', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'})}` : '';
  }
  function liveOn(v){ clearInterval(LIVE.timer); LIVE.timer = 0; if(v){ const go = () => { liveFetch(); ckFetch(); }; go(); LIVE.timer = setInterval(go, LIVE.every); } }
  setInterval(() => { if(on){ liveRender(); ckRender(); } }, 1000);   // el "hace X s" corre solo

  const loadScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  function preload(){
    if(loading) return loading;
    const stage = document.getElementById('c3-stage'); if(!stage) return Promise.resolve();
    loading = (window.THREE ? Promise.resolve() : loadScript(URLS.three))
      .then(() => THREE.GLTFLoader ? null : loadScript(URLS.gltf))
      .then(() => init(stage))
      .catch(e => { console.warn('combo 3D', e); fail(); });
    return loading;
  }
  function fail(){ const w = document.querySelector('.c3'); if(w) w.classList.add('c3--fb'); }

  /* ---------- materiales (ruido en espacio de mundo: los modelos no traen UV) ---------- */
  const NOISE = `
    float h3(vec3 p){ p = fract(p*0.3183099 + .1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
    float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
      return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x), mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x), mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y), f.z); }`;
  function grain(m, o){ o = Object.assign({freq:900, bump:.25, col:.06, cells:0, cellCol:0, dimple:0, back:null}, o); const F = o.freq.toFixed(1);
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\nvarying vec3 vWN;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix*vec4(transformed,1.0)).xyz;\nvWN = normalize(mat3(modelMatrix)*objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\nvarying vec3 vWN;' + NOISE)
        .replace('#include <color_fragment>', `#include <color_fragment>
          diffuseColor.rgb *= 1.0 + (vn(vWP*${F})-.5)*${o.col.toFixed(3)};
          ${o.cells ? `diffuseColor.rgb *= 1.0 + (vn(floor(vWP*${o.cells.toFixed(1)})*1.7 + .3)-.5)*${o.cellCol.toFixed(3)};` : ''}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          { vec3 p = vWP*${F}; float e = .5;
            vec3 gr = vec3(vn(p+vec3(e,0,0))-vn(p), vn(p+vec3(0,e,0))-vn(p), vn(p+vec3(0,0,e))-vn(p));
            ${o.dimple ? `if(vWN.y > 0.0){ vec2 q = vWP.xz*${o.dimple.toFixed(1)}; q.x += .5*floor(q.y); vec2 d = fract(q) - .5; float r = length(d);
              gr += vec3(d.x, 0.0, d.y)*(5.0*smoothstep(.45, .12, r)); }` : ''}
            normal = normalize(normal - ${o.bump.toFixed(3)}*(mat3(viewMatrix)*gr)); }`);
      if(o.back) sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          if(vWN.y < 0.0){ roughnessFactor = ${o.back.rough.toFixed(2)}; diffuseColor.rgb = vec3(${o.back.col}); }`)
        .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
          #ifdef CLEARCOAT
          if(vWN.y < 0.0) material.clearcoat = 0.0;
          #endif`);
    };
    return m; }
  function materials(){
    const M = {
      carcasa: grain(new THREE.MeshStandardMaterial({color:0x65686d, roughness:.92, metalness:0, envMapIntensity:.8}), {freq:1500, bump:.45, col:.09}),
      tapa:    grain(new THREE.MeshStandardMaterial({color:0x6b6e73, roughness:.9,  metalness:0, envMapIntensity:.8}), {freq:1500, bump:.45, col:.09}),
      blanco:  grain(new THREE.MeshPhysicalMaterial({color:0xeeedf6, roughness:.2, metalness:0, clearcoat:.85, clearcoatRoughness:.12}), {freq:300, bump:.02, col:.01}),   // plástico blanco brillante, leve tono lavanda
      galv:    grain(new THREE.MeshStandardMaterial({color:0xaeb3b9, roughness:.38, metalness:1}), {freq:120, bump:.02, col:.03, cells:40, cellCol:.12}),
      // soporte del panel: aluminio fresado (claro, con marcas finas)
      soporte: grain(new THREE.MeshStandardMaterial({color:0xd3d6d9, roughness:.32, metalness:1}), {freq:3000, bump:.035, col:.05}),
      // caja de batería: aluminio extruido con acabado satinado (gris claro, poco brillo)
      alum:    grain(new THREE.MeshStandardMaterial({color:0xbfc3c7, roughness:.55, metalness:.9}), {freq:2200, bump:.05, col:.04}),
      // panel solar: frente negro con hoyuelos y barniz; reverso negro mate
      panel:   grain(new THREE.MeshPhysicalMaterial({color:0x0e0f11, roughness:.28, metalness:.05, clearcoat:0, envMapIntensity:.7}), {freq:600, bump:.12, col:.04, dimple:330, back:{rough:.85, col:'.012, .013, .016'}}),
      tornillo: new THREE.MeshStandardMaterial({color:0xcfd3d8, roughness:.3, metalness:1}),
      hueco:    new THREE.MeshStandardMaterial({color:0x0b0c0e, roughness:.95}),
    };
    for(const k in M) M[k].color.convertSRGBToLinear();
    return M; }
  const MAP = { smaa_top:'carcasa', smaa_bottom:'tapa', soporte_panel_smaa:'soporte', panel_solar_smaa:'panel', bateria_smaa:'alum',
    tornillos_bateria_smaa:'tornillo', tornillos_mango_smaa:'tornillo', tornillos_panel_smaa:'tornillo',
    estacion_chaak_sensorsolido:'blanco', cabezal_superior_rosca_soporte:'blanco', cople_rosca_soporte:'galv', tubo_soporte_soporte:'galv',
    tubo_soporte_barreno3:'hueco', cople_rosca_base_soporte:'galv', tapa_carcasa_chaak:'tapa', base_carcasa_chaak:'carcasa',
    tornillos_carcasa:'tornillo', tornillos_sensor:'tornillo', mastil_125:'galv' };

  /* normales con pliegue: suaves en curvas, filosas en aristas (los modelos no traen normales) */
  function creased(geo, deg){ geo = geo.index ? geo.toNonIndexed() : geo; const P = geo.attributes.position.array, n = P.length/3, F = new Float32Array(P.length), N = new Float32Array(P.length);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3();
    for(let i = 0; i < n; i += 3){ a.fromArray(P, i*3); b.fromArray(P, i*3+3); c.fromArray(P, i*3+6); u.subVectors(b, a); v.subVectors(c, a); u.cross(v).normalize();
      for(let k = 0; k < 3; k++) u.toArray(F, (i+k)*3); }
    const G = new Map(); for(let i = 0; i < n; i++){ const k = Math.round(P[i*3]*1e5)+','+Math.round(P[i*3+1]*1e5)+','+Math.round(P[i*3+2]*1e5); let g = G.get(k); if(!g) G.set(k, g = []); g.push(i); }
    const cos = Math.cos(deg*Math.PI/180);
    for(const ids of G.values()) for(const i of ids){ let x = 0, y = 0, z = 0; const fx = F[i*3], fy = F[i*3+1], fz = F[i*3+2];
      for(const j of ids){ const gx = F[j*3], gy = F[j*3+1], gz = F[j*3+2]; if(fx*gx + fy*gy + fz*gz >= cos){ x += gx; y += gy; z += gz; } }
      const l = Math.hypot(x, y, z) || 1; N[i*3] = x/l; N[i*3+1] = y/l; N[i*3+2] = z/l; }
    geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return geo; }

  /* ---------- logos en relieve: relieve con normal map hecho de un canvas ---------- */
  function markPath(x, s, ox, oy){   // logo de Smability: cuadro con la onda recortada (unidades del SVG: 100 × 93)
    x.save(); x.translate(ox, oy); x.scale(s/100, s/100);
    x.fillRect(0, 0, 100, 93); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 9.5; x.lineCap = 'butt';
    x.beginPath(); x.moveTo(-2, 9.2); x.bezierCurveTo(36, 9.2, 64, 84, 102, 84); x.stroke(); x.restore(); x.globalCompositeOperation = 'source-over'; }
  function reliefTex(w, h, draw){
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; draw(x, w, h);
    const src = x.getImageData(0, 0, w, h).data, H = new Float32Array(w*h);
    for(let i = 0; i < w*h; i++) H[i] = src[i*4+3]/255;
    const b = new Float32Array(w*h), r = 2;                      // bisel suave
    for(let y = 0; y < h; y++) for(let xx = 0; xx < w; xx++){ let s = 0, n = 0;
      for(let dy = -r; dy <= r; dy++) for(let dx = -r; dx <= r; dx++){ const X = xx+dx, Y = y+dy; if(X >= 0 && Y >= 0 && X < w && Y < h){ s += H[Y*w+X]; n++; } } b[y*w+xx] = s/n; }
    const nc = document.createElement('canvas'); nc.width = w; nc.height = h; const nx = nc.getContext('2d'), out = nx.createImageData(w, h), k = 2.2;
    for(let y = 0; y < h; y++) for(let xx = 0; xx < w; xx++){ const i = y*w+xx, L = b[y*w+Math.max(0,xx-1)], R = b[y*w+Math.min(w-1,xx+1)], U = b[Math.max(0,y-1)*w+xx], D = b[Math.min(h-1,y+1)*w+xx];
      let X = (L-R)*k, Y = (D-U)*k, Z = 1; const l = Math.hypot(X, Y, Z); X /= l; Y /= l; Z /= l;
      out.data[i*4] = (X*.5+.5)*255; out.data[i*4+1] = (Y*.5+.5)*255; out.data[i*4+2] = (Z*.5+.5)*255; out.data[i*4+3] = Math.min(255, b[i]*2*255); }
    nx.putImageData(out, 0, 0);
    const alpha = document.createElement('canvas'); alpha.width = w; alpha.height = h; const ax = alpha.getContext('2d'), ai = ax.createImageData(w, h);
    for(let i = 0; i < w*h; i++){ const v = Math.min(255, b[i]*2*255); ai.data[i*4] = ai.data[i*4+1] = ai.data[i*4+2] = v; ai.data[i*4+3] = 255; }
    ax.putImageData(ai, 0, 0);
    return { normal: new THREE.CanvasTexture(nc), alpha: new THREE.CanvasTexture(alpha) };
  }
  function decal(parent, w, h, px, draw, pos, rotY){
    const t = reliefTex(Math.round(w*px), Math.round(h*px), draw);
    const m = new THREE.MeshStandardMaterial({color:new THREE.Color(0x76797e).convertSRGBToLinear(), roughness:.85, metalness:0, normalMap:t.normal, normalScale:new THREE.Vector2(1.4, 1.4),
      alphaMap:t.alpha, transparent:true, alphaTest:.35, polygonOffset:true, polygonOffsetFactor:-2, envMapIntensity:.8});
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.position.set(...pos); mesh.rotation.y = rotY; mesh.receiveShadow = true; parent.add(mesh); return mesh; }
  const FONT = s => `700 ${s}px Arial, Helvetica, "Liberation Sans", sans-serif`;
  function logos(root){
    // CHAAK: tapa (cara +X): logo + smability.io arriba, CHAAK abajo
    decal(root, .104, .19, 2400, (x, W, H) => {
      markPath(x, W*.2, W*.12, H*.08);
      x.font = FONT(W*.085); x.textBaseline = 'middle'; x.fillText('smability.io', W*.12 + W*.22, H*.08 + W*.2*.62);
      x.font = FONT(W*.17); x.textAlign = 'center'; x.fillText('CHAAK', W*.5, H*.86);
    }, [.0948, 3.082, 0], Math.PI/2);
    // SMAA: frente (cara −X): logo + SMAA
    decal(root, .15, .06, 2600, (x, W, H) => {
      x.textBaseline = 'middle'; x.font = FONT(H*.26); x.fillText('SMAA', W*.06, H*.52);
      const mx = W*.42, ms = H*.46; markPath(x, ms, mx, H*.27);
      let f = H*.24; x.font = FONT(f); const room = W*.95 - (mx + ms*1.06); const tw = x.measureText('smability').width; if(tw > room){ f *= room/tw; x.font = FONT(f); }
      x.fillText('smability', mx + ms*1.06, H*.5 + ms*.12);
    }, [-.1562, 3.167, 0], -Math.PI/2);
    // SMAA: costados (±Z): smability.io
    for(const sgn of [1, -1]) decal(root, .12, .04, 2600, (x, W, H) => {
      x.font = FONT(H*.46); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('smability.io', W*.5, H*.5);
    }, [-.088, 3.155, .0848*sgn], sgn > 0 ? 0 : Math.PI);
  }

  /* ---------- escena ---------- */
  function init(stage){
    const W0 = stage.clientWidth || innerWidth, H0 = stage.clientHeight || innerHeight;
    let R; try{ R = new THREE.WebGLRenderer({antialias:true, alpha:true}); }catch(e){ fail(); return; }
    R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setSize(W0, H0); R.setClearColor(0x000000, 0);
    R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .95;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.physicallyCorrectLights = true;
    stage.appendChild(R.domElement);
    const scene = new THREE.Scene();
    { const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.BoxGeometry(10,10,10), new THREE.MeshBasicMaterial({color:0x3a4150, side:THREE.BackSide})));
      const L = (w,h,c,p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshBasicMaterial({color:c, side:THREE.DoubleSide})); m.position.set(...p); m.lookAt(0,0,0); env.add(m); };
      L(4,6,0xffffff,[-4.8,1.5,-1]); L(3,5,0xe8eeff,[4.8,1,2]); L(6,3,0xffffff,[0,4.9,0]); L(2,6,0x9fb6ff,[1,1,-4.9]);
      scene.environment = new THREE.PMREMGenerator(R).fromScene(env, .02).texture; }
    const key = new THREE.DirectionalLight(0xfff4e8, 2.0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, {left:-1.2, right:1.2, top:1.2, bottom:-1.2, near:.5, far:15}); key.shadow.bias = -.0004; scene.add(key, key.target);
    const fill = new THREE.DirectionalLight(0xdbe4ff, 1.2); scene.add(fill);
    const rimL = new THREE.DirectionalLight(0x9fb6ff, 1.0); scene.add(rimL);
    scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x1a1410, .35));

    const M = materials();
    const CHAAK_Y = 2.75, SMAA_Y = CHAAK_Y + .5, BASE_Y = CHAAK_Y - 1.12;
    const COMBO = new THREE.Group(); scene.add(COMBO);
    const grp = y => { const g = new THREE.Group(); g.position.y = y; COMBO.add(g); return g; };
    const G = {smaa:grp(SMAA_Y), chaak:grp(CHAAK_Y), mount:grp(BASE_Y)};
    const floor = new THREE.Mesh(new THREE.CircleGeometry(3, 64), new THREE.ShadowMaterial({opacity:.4})); floor.rotation.x = -Math.PI/2; floor.position.y = BASE_Y; floor.receiveShadow = true; scene.add(floor);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(.75, 64), new THREE.MeshBasicMaterial({color:0x22d3ee, transparent:true, opacity:.07, depthWrite:false})); glow.rotation.x = -Math.PI/2; glow.position.y = BASE_Y + .001; scene.add(glow);
    const meshes = [];
    const loader = new THREE.GLTFLoader();
    const load = (u, g) => new Promise((res, rej) => loader.load(u, gl => {
      gl.scene.traverse(o => { if(!o.isMesh) return;
        if(o.name.startsWith('smaa_in_')){ o.visible = false; return; }          // interiores: la carcasa va cerrada
        o.geometry = creased(o.geometry, 32);
        o.material = o.name.startsWith('tripode_') ? M.galv : (M[MAP[o.name]] || o.material);
        o.castShadow = o.receiveShadow = true; meshes.push(o); });
      g.add(gl.scene); res(); }, undefined, rej));
    Promise.all([load(URLS.smaa, G.smaa), load(URLS.chaak, G.chaak), load(URLS.mount, G.mount)]).then(() => {
      st.ready = true; document.querySelector('.c3').classList.add('c3--ready'); reset(true); if(on) loop();
    }).catch(e => { console.warn('combo 3D modelos', e); fail(); });

    const cam = new THREE.PerspectiveCamera(26, W0/H0, .02, 60);
    const HOME = {az:-2.25, el:.12, d:2.85, tgt:new THREE.Vector3(0, 3.16, 0)};
    const S = {az:HOME.az, el:HOME.el, d:HOME.d, tgt:HOME.tgt.clone()};    // estado actual
    const T = {az:HOME.az, el:HOME.el, d:HOME.d, tgt:HOME.tgt.clone()};    // a dónde va (suavizado)
    st = {dt:.016, R, scene, cam, COMBO, meshes, S, T, stage, ready:false, auto:true, last:0, t:0, focus:null};

    /* ---------- callouts ---------- */
    const wrap = document.querySelector('.c3');
    const svg = wrap.querySelector('.c3-lines'), box = wrap.querySelector('.c3-labels');
    CALLOUTS.forEach(c => {
      c.el = document.createElement('button'); c.el.type = 'button'; c.el.className = 'c3-co'; c.el.style.setProperty('--cc', c.c);
      if(c.live){ c.el.classList.add('c3-live'); c.el.innerHTML = `<span class="lv-top"><span class="lv-dot"></span><span class="lv-st">EN VIVO</span></span><span class="lv-id"></span>
        <span class="lv-main"><span class="lv-lab">PM2.5<small>µg/m³</small></span><span class="lv-n">—</span><span class="lv-cat"></span></span>
        <span class="lv-row"><span class="lv-pm10"></span><span class="lv-t"></span><span class="lv-h"></span><span class="lv-db"></span><span class="lv-bat"></span></span>
        <span class="lv-foot"><span class="lv-ago"></span><span>índice indicativo</span></span>`; LIVE.el = c.el; }
      else if(c.live2){ c.el.classList.add('c3-live','c3-ck'); c.el.innerHTML = `<span class="lv-top"><span class="lv-dot"></span><span class="lv-st">EN VIVO</span></span><span class="lv-id"></span>
        <span class="lv-main"><span class="lv-lab"></span><span class="lv-n">—</span><span class="lv-cat"></span></span><span class="lv-sub"></span>
        <span class="lv-row"><span class="lv-w"></span><span class="lv-h"></span><span class="lv-p"></span><span class="lv-sol"></span><span class="lv-bat"></span></span>
        <span class="lv-foot"><span class="lv-ago"></span><span>CHAAK</span></span>`; CK.el = c.el; }
      else c.el.innerHTML = `<span class="c3-k">${c.k}</span><b>${c.t}</b><span class="c3-s">${c.s}</span>`;
      c.el.addEventListener('click', e => { e.stopPropagation(); focusOn(c); }); box.appendChild(c.el);
      c.line = document.createElementNS('http://www.w3.org/2000/svg', 'path'); c.line.setAttribute('class', 'c3-ln'); c.line.style.stroke = c.c; svg.appendChild(c.line);
      c.dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.dot.setAttribute('r', '4.5'); c.dot.setAttribute('class', 'c3-dot'); c.dot.style.fill = c.c; svg.appendChild(c.dot);
      c.v = new THREE.Vector3(...c.p); c.vis = 0;
    });
    liveRender(); ckRender();
    const ray = new THREE.Raycaster(), tmp = new THREE.Vector3(), corners = [];
    for(const x of [-.25, .2]) for(const y of [BASE_Y + .55, 3.7]) for(const z of [-.2, .2]) corners.push(new THREE.Vector3(x, y, z));
    function layout(){
      const W = stage.clientWidth, H = stage.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      // caja del combo en pantalla
      let L = 1e9, Rr = -1e9; for(const p of corners){ tmp.copy(p).applyMatrix4(COMBO.matrixWorld).project(cam); const x = (tmp.x*.5+.5)*W; L = Math.min(L, x); Rr = Math.max(Rr, x); }
      const cx = (L + Rr)/2, safeL = wrap.querySelector('.c3-head').getBoundingClientRect().right - stage.getBoundingClientRect().left + 24;
      const wMax = Math.max(...CALLOUTS.map(c => c.el.offsetWidth || 250)), colL = Math.max(safeL + wMax, L - 36), colR = Math.min(W - wMax - 20, Rr + 36);
      const items = [];
      for(const c of CALLOUTS){
        const wp = tmp.copy(c.v).applyMatrix4(COMBO.matrixWorld), camDist = cam.position.distanceTo(wp);
        let visible = true;
        if(!c.free){ ray.set(cam.position, wp.clone().sub(cam.position).normalize()); const hit = ray.intersectObjects(meshes, false)[0]; if(hit && hit.distance < camDist - .025) visible = false; }
        const sp = wp.clone().project(cam), x = (sp.x*.5+.5)*W, y = (-sp.y*.5+.5)*H;
        if(sp.z > 1 || x < 0 || x > W || y < 0 || y > H) visible = false;
        c.vis += ((visible ? 1 : (c.live || c.live2 ? .6 : 0)) - c.vis)*Math.min(1, st.dt*10);
        items.push({c, x, y, left: x < cx});
      }
      for(const side of [true, false]){
        const col = items.filter(i => i.left === side).sort((a, b) => a.y - b.y); let yMin = 70;
        for(const it of col){ const h = it.c.el.offsetHeight || 64; let y = Math.max(it.y - h/2, yMin); y = Math.min(y, H - h - 70); it.ly = y; it.lh = h; yMin = y + h + 12; }
        for(let k = col.length - 2; k >= 0; k--) if(col[k].ly + col[k].lh + 12 > col[k+1].ly) col[k].ly = col[k+1].ly - col[k].lh - 12;
      }
      for(const it of items){ const c = it.c, w = c.el.offsetWidth || 220, o = c.vis;
        const lx = it.left ? colL - w : colR, ex = it.left ? colL + 6 : colR - 6, ey = it.ly + Math.min(26, it.lh/2);
        c.el.style.transform = `translate(${lx}px, ${it.ly}px)`; c.el.style.opacity = o.toFixed(3); c.el.classList.toggle('is-left', it.left);
        c.el.style.pointerEvents = o > .5 ? 'auto' : 'none';
        const mx = it.left ? ex + 26 : ex - 26;
        c.line.setAttribute('d', `M${ex},${ey} L${mx},${ey} L${it.x},${it.y}`); c.line.style.opacity = (o*.85).toFixed(3);
        c.dot.setAttribute('cx', it.x); c.dot.setAttribute('cy', it.y); c.dot.style.opacity = o.toFixed(3);
        if(c.pulse){ const pulse = (st.t*0.8) % 1; c.dot.setAttribute('r', (4.5 + pulse*10).toFixed(1)); c.dot.style.opacity = (o*(1 - pulse)).toFixed(3); }
      }
    }

    /* ---------- cámara: órbita propia (arrastrar, rueda, doble clic) ---------- */
    function place(){
      const {az, el, d, tgt} = S;
      cam.position.set(tgt.x + Math.cos(el)*Math.cos(az)*d, tgt.y + Math.sin(el)*d, tgt.z + Math.cos(el)*Math.sin(az)*d); cam.lookAt(tgt);
      key.position.copy(cam.position).add(new THREE.Vector3(-2.5, 4.5, 0).applyAxisAngle(new THREE.Vector3(0,1,0), az + 1.2)); key.target.position.copy(tgt);
      fill.position.copy(cam.position).add(new THREE.Vector3(0, .5, 0)); rimL.position.set(tgt.x - Math.cos(az)*3, tgt.y + 2, tgt.z - Math.sin(az)*3);
    }
    function reset(instant){ st.auto = true; st.focus = null; Object.assign(T, {az:HOME.az, el:HOME.el, d:HOME.d}); T.tgt.copy(HOME.tgt);
      if(instant){ Object.assign(S, {az:HOME.az, el:HOME.el, d:HOME.d}); S.tgt.copy(HOME.tgt); } }
    function focusOn(c){ st.auto = false; st.focus = c.id; const wp = c.v.clone(); T.tgt.copy(wp); T.d = c.id === 'mast' ? 1.4 : .95;
      if(c.id !== 'cloud'){ const a = Math.atan2(c.v.z, c.v.x); T.az = Math.abs(c.v.x) + Math.abs(c.v.z) > .03 ? a : T.az; } T.el = c.id === 'head' ? .35 : .12; }
    st.reset = reset;
    let drag = null;
    stage.addEventListener('pointerdown', e => { st.auto = false; drag = {x:e.clientX, y:e.clientY, az:T.az, el:T.el}; stage.setPointerCapture(e.pointerId); stage.classList.add('is-drag'); e.stopPropagation(); });
    stage.addEventListener('pointermove', e => { if(!drag) return; T.az = drag.az + (e.clientX - drag.x)*.008; T.el = Math.max(-.25, Math.min(.9, drag.el + (e.clientY - drag.y)*.005)); });
    const up = () => { drag = null; stage.classList.remove('is-drag'); };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', e => { e.preventDefault(); st.auto = false; T.d = Math.max(.55, Math.min(5.5, T.d*Math.exp(e.deltaY*.0012))); }, {passive:false});
    stage.addEventListener('dblclick', e => { e.stopPropagation(); reset(false); });
    stage.addEventListener('touchend', e => e.stopPropagation());
    wrap.querySelector('[data-c3-reset]').addEventListener('click', e => { e.stopPropagation(); reset(false); });
    new ResizeObserver(() => { const W = stage.clientWidth, H = stage.clientHeight; if(!W || !H) return; R.setSize(W, H); cam.aspect = W/H; cam.updateProjectionMatrix(); }).observe(stage);

    function frame(now){
      if(!on){ st.raf = 0; return; }
      const dt = Math.min(.25, (now - (st.last || now))/1000); st.last = now; st.t += dt; st.dt = dt;
      if(st.auto) T.az += dt*.16;
      const k = 1 - Math.pow(.0015, dt);
      S.az += (T.az - S.az)*k; S.el += (T.el - S.el)*k; S.d += (T.d - S.d)*k; S.tgt.lerp(T.tgt, k);
      place(); const sw = stage.clientWidth, sh = stage.clientHeight; if(sw > 900) cam.setViewOffset(sw, sh, -sw*.07, 0, sw, sh); else cam.clearViewOffset(); COMBO.updateMatrixWorld(true); R.render(scene, cam); layout();
      st.raf = requestAnimationFrame(frame);
    }
    function loop(){ if(!st.raf){ st.last = 0; st.raf = requestAnimationFrame(frame); } }
    st.loop = loop;
  }

  window.Combo3D = {
    preload,
    active(v){ on = v; liveOn(v); if(v){ preload().then(() => { if(st && st.ready){ st.reset(true); st.loop(); } }); } }
  };
})();
