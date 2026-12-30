import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Real, lightweight, local WebGL geometry. No camera, tracking services, or remote assets.
export function mountScene(host, kind = 'chat') {
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch { host.dataset.renderer = 'fallback'; return () => {}; }
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(38, 1, 0.1, 60);
  camera.position.set(0, .2, 8.7);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setClearAlpha(0); renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.35;
  host.appendChild(renderer.domElement); host.dataset.renderer = 'webgl';
  const root = new T.Group(); scene.add(root);
  const mat = (color, metalness=0.1, roughness=.35, emissive=0, intensity=0) => new T.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:intensity});
  const mesh = (g,m,p=[0,0,0],s=[1,1,1],parent=root) => {
    const o = new T.Mesh(g,m); o.position.set(...p); o.scale.set(...s); parent.add(o); return o;
  };
  const box=(w,h,d,r,m,p,parent=root)=>mesh(new RoundedBoxGeometry(w,h,d,4,r),m,p,[1,1,1],parent);
  const orb=(radius,m,p,s,parent=root)=>mesh(new T.SphereGeometry(radius,32,24),m,p,s,parent);
  const torus=(r,t,m,p,rot,parent=root)=>{ const o=mesh(new T.TorusGeometry(r,t,12,100),m,p,[1,1,1],parent);o.rotation.set(...rot);return o; };
  scene.add(new T.HemisphereLight(0xe0eeff,0x263044,3.3));
  const light = (color,i,x,y,z)=>{const l=new T.DirectionalLight(color,i);l.position.set(x,y,z);scene.add(l);};
  light(0xffffff,4.5,4,5,6); light(kind==='chat'?0x80e5d5:0xffa587,3,-5,1,2);light(0xc7e4ff,3,2,3,-5);
  const floaters=[];
  let head;
  if(kind==='chat'){
    const skin=mat(0xc68e70,.035,.6), skinWarm=mat(0xb7785c,.03,.64);
    const hair=mat(0x241a21,.12,.48), hairLight=mat(0x35252c,.14,.49);
    const shirt=mat(0x171a24,.03,.81), frameMat=mat(0x252737,.6,.25), muted=mat(0x304e4a,.56,.39);
    const silver=mat(0xb9cbc6,.7,.31), teal=mat(0xcaff6a,.12,.3,0x70de5c,1.0);
    const white=mat(0xfff3e8,.01,.3), iris=mat(0x47332c,.02,.36), pupil=mat(0x14151a,.04,.28);
    const lip=mat(0x98594f,.02,.52);
    // A hand-modelled, portrait-inspired avatar. A sculpted mesh, not the original photo.
    // Shoulders, black shirt and neck stay anchored; face, hair and glasses rotate together.
    orb(1,shirt,[0,-1.51,-.02],[1.5,.58,.69]);
    box(2.5,.52,1.2,.23,shirt,[0,-1.63,-.03]);
    orb(.56,skin,[0,-.91,.05],[.71,1.03,.76]);
    torus(.45,.05,shirt,[0,-1.2,.06],[Math.PI/2,0,0]);
    head=new T.Group();head.position.set(0,.38,.05);root.add(head);
    const faceGeo=new T.SphereGeometry(1,64,44);
    const verts=faceGeo.attributes.position;
    for(let i=0;i<verts.count;i++){
      const vx=verts.getX(i),vy=verts.getY(i),vz=verts.getZ(i);
      const jaw=vy<-.15?1-(Math.abs(vy+.15)*.23):1;
      let z=vz*.76;
      if(vz>0){z+=.06*Math.exp(-((vy+.15)**2)*10)*Math.abs(vx);}
      verts.setXYZ(i,vx*.88*jaw,vy*1.11,z);
    }
    faceGeo.computeVertexNormals();mesh(faceGeo,skin,[0,0,0],[1,1,1],head);
    // A soft chin and cheek shapes are part of the same silhouette.
    orb(.23,skin,[0,-.83,.37],[1.65,1.05,1.16],head);
    for(const side of [-1,1]){
      const ear=orb(.24,skin,[side*.85,-.13,-.02],[.63,1.25,.77],head);
      ear.rotation.z=side*.13;
      orb(.14,skinWarm,[side*.91,-.13,.08],[.50,1.10,.53],head);
      orb(.19,skin,[side*.48,-.25,.58],[1.25,.93,.54],head);
    }
    // Smooth swept quiff: cap plus layered, asymmetrical curved locks.
    const capGeo=new T.SphereGeometry(1,48,32,0,Math.PI*2,0,Math.PI*.55);
    mesh(capGeo,hair,[0,.24,-.07],[.91,1.04,.81],head);
    const lock=(x,y,z,sx,sy,sz,rz,color)=>{const o=orb(1,color,[x,y,z],[sx,sy,sz],head);o.rotation.z=rz;return o};
    lock(-.38,.83,.28,.57,.35,.55,-.28,hair);
    lock(-.19,.95,.24,.61,.34,.54,-.38,hairLight);
    lock(.12,.96,.13,.60,.34,.55,-.40,hair);
    lock(.40,.83,.03,.42,.43,.60,-.42,hair);
    lock(-.73,.48,.20,.23,.58,.52,-.20,hair);
    lock(.75,.43,.10,.22,.54,.46,.17,hair);
    // A compact tube-based path adds actual glasses, eyebrows and smile contours.
    function curve(points,r,material,parent=head){
      const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
      return mesh(new T.TubeGeometry(c,Math.max(20,points.length*6),r,8,false),material,[0,0,0],[1,1,1],parent);
    }
    for(const side of [-1,1]){
      const cx=side*.355;
      orb(.205,white,[cx,.17,.668],[1.06,.64,.37],head);
      orb(.102,iris,[cx,.17,.746],[1,1,.30],head);
      orb(.058,pupil,[cx,.17,.771],[1,1,.24],head);
      orb(.027,white,[cx-.025,.204,.788],[1,1,.40],head);
      curve([[cx-.21,.385,.70],[cx-.1,.43,.745],[cx+.055,.438,.75],[cx+.21,.372,.70]],.043,hair);
      // Rounded rectangular frames sculpted around each lens; actual temples extend to the ears.
      const w=.32,h=.226,r=.095,pts=[];
      for(const [ox,oy,start] of [[w-r,h-r,0],[-w+r,h-r,Math.PI/2],[-w+r,-h+r,Math.PI],[w-r,-h+r,Math.PI*1.5]]){
        for(let k=0;k<=8;k++){const a=start+Math.PI*.5*k/8;pts.push([cx+ox+r*Math.cos(a),.18+oy+r*Math.sin(a),.818-.045*Math.abs((ox+r*Math.cos(a))/.32)]);}
      }
      pts.push(pts[0]);curve(pts,.025,frameMat);
      curve([[cx+side*.32,.25,.78],[side*.80,.26,.55],[side*.92,.19,.05]],.033,frameMat);
    }
    curve([[-.04,.25,.81],[0,.27,.85],[.04,.25,.81]],.025,frameMat);
    orb(.15,skin,[0,-.055,.73],[.61,1.65,1.07],head);
    orb(.14,skin,[0,-.19,.82],[1.0,.78,1.0],head);
    orb(.084,skinWarm,[-.115,-.22,.775],[.72,.61,.44],head);
    orb(.084,skinWarm,[.115,-.22,.775],[.72,.61,.44],head);
    // Neatly shaped moustache and short beard, following the jaw rather than hiding the face.
    for(const side of [-1,1]){
      curve([[0,-.295,.8],[side*.13,-.30,.80],[side*.24,-.34,.74],[side*.32,-.405,.68]],.047,hair);
      curve([[side*.72,-.24,.31],[side*.66,-.47,.45],[side*.53,-.65,.51],[side*.31,-.82,.51],[side*.09,-.91,.40]],.054,hair);
      curve([[side*.57,-.54,.51],[side*.42,-.71,.57],[side*.19,-.86,.58],[0,-.88,.50]],.039,hairLight);
    }
    orb(.18,hair,[0,-.87,.43],[1.58,.50,.60],head);
    curve([[-.29,-.43,.684],[-.15,-.45,.753],[0,-.47,.778],[.15,-.45,.753],[.29,-.43,.684]],.030,lip);
    curve([[-.25,-.45,.714],[-.1,-.49,.784],[.10,-.49,.784],[.25,-.45,.714]],.014,mat(0x63423c,.02,.55));
    torus(1.86,.017,muted,[0,.0,-.35],[.22,.25,-.18]);
    torus(2.01,.024,silver,[0,-.25,-.7],[1.08,.18,.4]);
    const bubbleMat=mat(0x9feddc,.30,.28),dark=mat(0x28443e,.38,.4);
    for(const [x,y,z,scale] of [[-1.83,.94,.32,.8],[1.8,-.42,.55,.72]]){
      const group=new T.Group();group.position.set(x,y,z); group.scale.setScalar(scale);root.add(group);
      box(.94,.65,.32,.19,bubbleMat,[0,0,0],group);
      const tail=box(.21,.24,.16,.08,bubbleMat,[-.22,-.33,0],group);tail.rotation.z=-.44;
      for(let i=-1;i<=1;i++)orb(.045,dark,[i*.19,.02,.18],[1,1,1],group);
      group.rotation.set(.15,x>0?-.3:.3,x>0?-.14:.12);
      floaters.push({group,y,phase:x});
    }
    orb(.12,teal,[1.66,1.30,.1],[1,1,1]);orb(.08,silver,[-1.53,-.96,.4],[1,1,1]);
  } else {
    const rust=mat(0xaa4933,.25,.43), coral=mat(0xe99075,.13,.38), cream=mat(0xf7e5c8,.25,.33), plum=mat(0x653843,.22,.4), gold=mat(0xe9ae64,.62,.28);
    root.rotation.y=-.22;
    for(let i=0;i<4;i++){
      const g=new T.Group();g.position.set(-1.24+i*.78,-1.17+i*.58,(i%2)*.17);root.add(g);
      box(.88,.42,.84,.13,[plum,rust,coral,cream][i],[0,0,0],g);
      box(.78,.07,.74,.035,cream,[0,.24,0],g);
      floaters.push({group:g,y:g.position.y,phase:i*.75});
    }
    orb(.56,gold,[1.24,1.18,.28],[1,1,1]);
    torus(.80,.07,cream,[1.24,1.18,.28],[.8,.5,.12]);
    torus(1.8,.026,gold,[0,-.06,-.32],[.9,.17,-.4]);
    torus(1.65,.028,coral,[0,.05,-.6],[.12,.4,.2]);
    box(.55,.55,.25,.13,cream,[-1.6,1.02,.9]).rotation.z=.22;
    box(.28,.28,.16,.09,plum,[-1.58,1.02,1.07]).rotation.z=.22;
    orb(.12,coral,[-1.63,-.47,.2],[1,1,1]);orb(.10,gold,[.25,1.5,.12],[1,1,1]);
  }
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let targetX=0,targetY=0,scroll=0,x=0,y=0,frame=0,visible=true,disposed=false;
  function pointer(e){
    if(reduced.matches) return;
    const r=host.getBoundingClientRect();
    targetX=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/(r.width*.75)));
    targetY=Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/(r.height*.75)));
  }
  function onScroll(){const r=host.getBoundingClientRect(); scroll=Math.max(0,Math.min(1,-r.top/Math.max(1,r.height))); }
  function reset(){targetX=0;targetY=0;}
  function size(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=w/h<.9?10.1:8.7;camera.updateProjectionMatrix();renderer.render(scene,camera);}
  const ro=new ResizeObserver(size);ro.observe(host);size();
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible&&!frame)frame=requestAnimationFrame(render);},{rootMargin:'30px'});io.observe(host);
  window.addEventListener('pointermove',pointer,{passive:true});window.addEventListener('scroll',onScroll,{passive:true});document.addEventListener('pointerleave',reset);
  function render(now){
    frame=0;if(disposed||!visible)return;
    const t=reduced.matches?0:now*.001;
    x+=(targetX-x)*.075;y+=(targetY-y)*.075;
    if(reduced.matches){x=0;y=0;}
    if(head){head.rotation.y=x*.48;head.rotation.x=-y*.31;root.rotation.y=x*.075;root.rotation.x=-y*.045;head.position.y=.37+Math.sin(t*1.3)*.026;}
    else{root.rotation.y=-.22+x*.16+scroll*.48;root.rotation.x=-y*.08+scroll*.10;}
    for(const f of floaters)f.group.position.y=f.y+Math.sin(t*1.35+f.phase)*.07;
    renderer.render(scene,camera);
    host.dataset.pose=`${x.toFixed(2)},${y.toFixed(2)}`;
    frame=requestAnimationFrame(render);
  }
  frame=requestAnimationFrame(render);
  return ()=>{disposed=true;cancelAnimationFrame(frame);ro.disconnect();io.disconnect();window.removeEventListener('pointermove',pointer);window.removeEventListener('scroll',onScroll);document.removeEventListener('pointerleave',reset);scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});renderer.dispose();renderer.domElement.remove();};
}
