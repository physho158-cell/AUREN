// Scene-one visual prototype. All scenery and characters below are Three.js geometry;
// no reference images or 2D character cutouts are used in the scene.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { programs } from '../Engine';

const material = (color: string, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
const clamp = THREE.MathUtils.clamp;
const smooth = (x: number) => { x = clamp(x, 0, 1); return x*x*(3-2*x); };

programs.add('ricePreview3d', (engine, props) => {
  const scene = engine.scene, camera = engine.camera;
  engine.renderer.toneMapping = THREE.ACESFilmicToneMapping;
  engine.renderer.toneMappingExposure = 1.15;
  scene.background = new THREE.Color('#79bfff');
  const sky = new THREE.Mesh(new THREE.SphereGeometry(190,24,16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite:false,
    uniforms: { top:{value:new THREE.Color('#4da6ff')}, bottom:{value:new THREE.Color('#bfe4ff')} },
    vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 p; void main(){ float h=clamp(normalize(p).y*.75+.35,0.,1.); gl_FragColor=vec4(mix(bottom,top,h),1.); }'
  })); scene.add(sky);
  scene.add(new THREE.HemisphereLight('#dbf1ff', '#728347', 2.0));
  const sun = new THREE.DirectionalLight('#fff0c9', 3.3);
  sun.position.set(-15, 32, 17); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {left:-25,right:25,top:25,bottom:-25,near:1,far:100});
  sun.shadow.bias = -0.00035; scene.add(sun);
  const brown = material('#9c6b43'), wood = material('#7c4f2b'), green = material('#4e9a28'), lightGreen = material('#6ec137');
  // Procedural texture details are generated on 3D materials, not flat character art.
  const earthCanvas=document.createElement('canvas'); earthCanvas.width=256;earthCanvas.height=256;
  const earthContext=earthCanvas.getContext('2d')!;earthContext.fillStyle='#a9784d';earthContext.fillRect(0,0,256,256);
  for(let i=0;i<1200;i++){const x=(i*73)%256,y=(i*137)%256;earthContext.fillStyle=i%3?'#b88959':'#8c613c';earthContext.fillRect(x,y,2+(i%3),1+(i%2));}
  const earthTexture=new THREE.CanvasTexture(earthCanvas);earthTexture.colorSpace=THREE.SRGBColorSpace;earthTexture.wrapS=earthTexture.wrapT=THREE.RepeatWrapping;earthTexture.repeat.set(5,2);
  const texturedEarth=new THREE.MeshStandardMaterial({map:earthTexture,roughness:1});
  const waterMat = new THREE.MeshStandardMaterial({color:'#5bafe8', roughness:0.18, metalness:0.22});
  const shadow = (obj: THREE.Object3D) => { obj.traverse(o => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return obj; };
  const box = (w:number,h:number,d:number,mat:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=scene) => {
    const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); o.position.set(x,y,z); parent.add(o); return o;
  };
  const cylinder = (r1:number,r2:number,h:number,mat:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=scene,n=12) => {
    const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,n),mat); o.position.set(x,y,z); parent.add(o); return o;
  };
  // Staggered flooded terraces with bank walls and a foreground path.
  for (let row=0; row<5; row++) for(let col=-2; col<=2; col++) {
    const x=col*9, z=-7-row*7.5, y=-0.12-row*.12;
    box(8.6,.30,7.1,brown,x,y-.15,z);
    const water=box(8.1,.06,6.6,waterMat,x,y+.02,z);
    water.receiveShadow=true;
    for(const dz of [-3.48,3.48]) box(8.7,.45,.42,brown,x,y+.16,z+dz);
    for(const dx of [-4.2,4.2]) box(.42,.45,7,brown,x+dx,y+.16,z);
  }
  // Foreground bund with non-flat stepped shoulders.
  box(56,1.0,8,brown,0,-.55,2); box(56,.35,6,texturedEarth,0,-.01,2);
  // Dense rice plants as shared instanced low-poly leaf geometry, not cubes.
  const bladeGeometry = new THREE.ConeGeometry(.12, 1.35, 4);
  const plants = new THREE.InstancedMesh(bladeGeometry, lightGreen, 2600);
  const helper = new THREE.Object3D(); let k=0;
  for(let row=0; row<5; row++) for(let col=-2; col<=2; col++) {
    for(let ix=0;ix<8;ix++) for(let iz=0;iz<6;iz++) {
      const x=col*9-3.55+ix, z=-7-row*7.5-2.6+iz, y=.60-row*.12;
      for(let b=0;b<2;b++) {
        helper.position.set(x+b*.12,y,z); helper.rotation.set((b?1:-1)*.22,0,(b?1:-1)*.24);
        helper.scale.set(1,.75+((ix*13+iz*7)%5)*.06,1); helper.updateMatrix();
        plants.setMatrixAt(k++,helper.matrix);
      }
    }
  }
  plants.count=k; plants.instanceMatrix.needsUpdate=true; scene.add(plants);
  // Palm trunks and angled, tapered fronds.
  const leafMat = material('#348e35');
  const palm = (x:number,z:number,height:number) => {
    const g = new THREE.Group(); g.position.set(x,0,z); scene.add(g);
    const trunk=cylinder(.33,.57,height,wood,0,height/2,0,g,9); trunk.rotation.z=.10;
    for(let i=0;i<8;i++) {
      const pivot=new THREE.Group(); pivot.position.set(-height*.05,height,0); pivot.rotation.y=i*Math.PI/4; g.add(pivot);
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(.75,6.5,5),leafMat);
      leaf.rotation.z=-1.2; leaf.position.set(2.6,-.9,0); pivot.add(leaf);
    }
    shadow(g);
  };
  [[-22,-25,11],[-16,-31,12],[21,-27,12],[26,-34,14],[-27,-44,14],[15,-46,13]].forEach(v=>palm(v[0],v[1],v[2]));
  // Bamboo stilt house with pitched thatch roof and deck.
  const hut=new THREE.Group(); hut.position.set(-15,0,-21); scene.add(hut);
  for(const x of [-2.8,2.8]) for(const z of [-1.8,1.8]) cylinder(.15,.18,3.4,wood,x,1.7,z,hut,8);
  box(7,.3,5,wood,0,3.5,0,hut); box(5.8,3.3,3.9,material('#c69d62'),0,5.2,0,hut);
  for(let j=0;j<9;j++) box(.1,3.3,4.05,wood,-2.65+j*.65,5.2,0,hut);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(4.8,2.6,4),material('#d4b77b'));
  roof.position.set(0,8.1,0); roof.rotation.y=Math.PI/4; roof.scale.z=.76; hut.add(roof);
  shadow(hut);
  // Hills, golden pagoda and soft 3D clouds.
  for(let i=-2;i<=2;i++) {
    const hill=new THREE.Mesh(new THREE.SphereGeometry(18,16,10),material(i%2?'#57876e':'#62977a'));
    hill.position.set(i*24,-5,-68); hill.scale.set(1.4,.8,.5); scene.add(hill);
  }
  const pagoda=new THREE.Group(); pagoda.position.set(15,8,-59); scene.add(pagoda);
  const gold=material('#f0b93a',.4);
  cylinder(2.2,2.8,.8,gold,0,.4,0,pagoda); cylinder(1.4,2.0,1.2,gold,0,1.4,0,pagoda);
  cylinder(.1,1.3,4.4,gold,0,4.2,0,pagoda);
  const clouds:THREE.Group[]=[];
  for(let c=0;c<5;c++) {
    const cloud=new THREE.Group();cloud.position.set(-35+c*18,22+(c%2)*3,-55);scene.add(cloud);clouds.push(cloud);
    for(let j=0;j<4;j++) { const m=new THREE.Mesh(new THREE.SphereGeometry(2.3+(j%2)*.7,12,8),material('#ffffff'));m.position.set(j*2,Math.sin(j)*.5,0);cloud.add(m); }
  }
  // Lightweight rig with articulated upper arms and forearms, smaller eyes and individual hands.
  const makeAvatar = (female:boolean,x:number) => {
    const root=new THREE.Group();root.position.set(x,.2,1);scene.add(root);
    const upper=new THREE.Group();root.add(upper);
    const skin=material('#e0ae86'), shirt=material(female?'#6e9e7a':'#eae7df'), hair=material(female?'#2e2018':'#3e2a1e'), cloth=material(female?'#c85a53':'#2b354b');
    const round = (w:number,h:number,d:number,mat:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D) => {
      const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,.12),mat);m.position.set(x,y,z);parent.add(m);return m;
    };
    const torso=round(1.55,1.6,.72,shirt,0,2.65,0,upper);
    // Wrap skirt / paso covers the top of the legs.
    round(1.62,1.05,.83,cloth,0,1.45,0,upper);
    if(!female) {
      const stripe=material('#8a3036');
      for(let i=-3;i<=3;i++) box(.025,1.0,.845,stripe,i*.21,1.46,0,upper);
      for(let j=-2;j<=2;j++) box(1.58,.025,.847,stripe,0,1.46+j*.16,0,upper);
    } else {
      const motif=material('#a5413f');for(let j=-2;j<=2;j++) box(1.56,.035,.845,motif,0,1.46+j*.17,0,upper);
      for(let j=0;j<4;j++){const button=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),material('#f7efe0'));button.position.set(0,2.15+j*.29,.385);upper.add(button);}
    }
    const head=new THREE.Group();head.position.set(0,3.63,0);upper.add(head);
    const face=new THREE.Mesh(new THREE.SphereGeometry(.67,20,14),skin); face.scale.set(1,1.1,.88); head.add(face);
    const cap=new THREE.Mesh(new THREE.SphereGeometry(.68,20,12,0,Math.PI*2,0,Math.PI*.55),hair);cap.position.y=.27;head.add(cap);
    const eyeMat=material('#291b18',.5);
    const eyes: THREE.Mesh[]=[];
    for(const ex of [-.24,.24]) { const eye=new THREE.Mesh(new THREE.SphereGeometry(.065,12,8),eyeMat);eye.position.set(ex,.03,.575);eye.scale.set(1,1.35,.65);head.add(eye);eyes.push(eye); }
    const mouth=new THREE.Mesh(new THREE.SphereGeometry(.14,12,8),material('#622d23')); mouth.scale.set(1,.32,.3);mouth.position.set(0,-.24,.59);head.add(mouth);
    if(female) {
      const bun=new THREE.Mesh(new THREE.SphereGeometry(.34,12,10),hair);bun.position.set(.52,.22,-.25);head.add(bun);
      const flower=new THREE.Group();flower.position.set(.52,.38,.1);head.add(flower);
      for(let j=0;j<5;j++) { const petal=new THREE.Mesh(new THREE.SphereGeometry(.075,8,6),material('#fffdf2'));petal.position.set(Math.cos(j*1.256)*.12,Math.sin(j*1.256)*.12,0);flower.add(petal); }
      for(const ex of [-.4,.4]) { const cheek=new THREE.Mesh(new THREE.CircleGeometry(.13,14),material('#f2e3b3'));cheek.position.set(ex,-.19,.51);head.add(cheek); }
    } else {
      const straw=material('#c2a273'); const brim=cylinder(1.08,1.13,.13,straw,0,.68,0,head,24);
      cylinder(.55,.76,.42,straw,0,.92,0,head,24);
      cylinder(.64,.66,.10,wood,0,.74,0,head,24);brim.castShadow=true;
      // Chin cord follows the side of the head as 3D line geometry.
      for(const side of [-1,1]) { const cord=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.72,6),wood);cord.position.set(side*.52,.22,.3);cord.rotation.z=side*.35;head.add(cord); }
    }
    const arms = [-1,1].map(side => {
      const pivot=new THREE.Group();pivot.position.set(side*1.02,3.28,0);upper.add(pivot);
      const sleeve=round(.48,.75,.58,shirt,0,-.38,0,pivot);
      const elbow=new THREE.Group();elbow.position.y=-.77;pivot.add(elbow);
      const fore=round(.43,.72,.52,skin,0,-.36,0,elbow);sleeve.castShadow=fore.castShadow=true;
      const hand=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),skin); hand.position.y=-.72; elbow.add(hand);
      return {pivot,elbow,side};
    });
    const legs=[-1,1].map(side=>{const hip=new THREE.Group();hip.position.set(side*.4,1.05,0);upper.add(hip);round(.55,.85,.58,skin,0,-.42,0,hip);round(.65,.17,.95,wood,0,-.87,.16,hip);return hip;});
    shadow(root);
    return {root,upper,head,mouth,eyes,arms,legs};
  };
  const man=makeAvatar(false,-2.9), woman=makeAvatar(true,3.1);
  const energy = Array.isArray(props.energy) ? props.energy as number[] : [];
  camera.fov=45;camera.updateProjectionMatrix();
  return (f:number) => {
    const t=f/30;
    // Three separately framed moving 3D camera shots in the first 15 seconds.
    let a:number[],b:number[],ta:number[],tb:number[],u:number;
    if(t<4.5) {u=smooth(t/4.5);a=[0,12,30];b=[0,7.4,21];ta=[0,1.8,-9];tb=[0,2.8,-2];}
    else if(t<10) {u=smooth((t-4.5)/5.5);a=[.7,5.7,14];b=[-1,5.0,11.8];ta=[0,2.5,0];tb=[-.5,2.8,0];}
    else {u=smooth((t-10)/5);a=[-4.3,4.4,9.5];b=[-3.2,4.8,8.4];ta=[-2.9,3.0,1];tb=[-2.9,3.2,1];}
    camera.position.set(...a as [number,number,number]).lerp(new THREE.Vector3(...b as [number,number,number]),u);
    const target=new THREE.Vector3(...ta as [number,number,number]).lerp(new THREE.Vector3(...tb as [number,number,number]),u);camera.lookAt(target);
    const level=clamp(energy[Math.min(energy.length-1,Math.max(0,Math.floor(f)))] || 0,0,1);
    man.upper.position.y=.035*Math.sin(t*3); man.head.rotation.x=.05*Math.sin(t*2.8);
    man.arms[0].pivot.rotation.z=-.3-.12*Math.sin(t*2.5);man.arms[0].pivot.rotation.x=-.45-.15*Math.sin(t*2);
    man.arms[0].elbow.rotation.x=-.5-.12*Math.sin(t*2.2);
    man.arms[1].pivot.rotation.z=.22+.1*Math.sin(t*1.8);man.arms[1].elbow.rotation.x=-.4;
    man.mouth.scale.y=.25+level*1.15;
    woman.upper.position.y=.025*Math.sin(t*1.6+1);woman.head.rotation.z=.05*Math.sin(t*1.3);woman.head.rotation.y=-.12;
    woman.arms.forEach((arm,i)=>{arm.pivot.rotation.z=arm.side*(.12+.04*Math.sin(t*1.7+i));arm.elbow.rotation.x=-.13;});
    for(const [avatar,offset] of [[man,0],[woman,1.4]] as const) {const blink=((t+offset)%3.8)<.1; avatar.eyes.forEach(eye=>eye.scale.y=blink?.12:1.35);}
    clouds.forEach((c,i)=>{c.position.x=-35+i*18+t*.08;});
    waterMat.roughness=.19+.025*Math.sin(t*1.5);
  };
});
