import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {TUNING,nameOf,pitch,keyOf,pc,INTERVALS} from './music';
const W=22;
export function createNeck(host, onPick, onHover, onReady){
 const scene=new THREE.Scene();
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 renderer.setClearColor(0x000000,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.45;
 host.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','Braço de guitarra 3D. Clique nas cordas para marcar notas; arraste para girar.');
 const camera=new THREE.OrthographicCamera(-13,13,5,-5,.1,150);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.12;controls.minZoom=.7;controls.maxZoom=3;controls.minPolarAngle=.02;controls.maxPolarAngle=Math.PI*.46;controls.enablePan=true;
 const ambient=new THREE.HemisphereLight(0xffffff,0x6b5542,2);scene.add(ambient);
 const light=new THREE.DirectionalLight(0xffeddb,3.3);light.position.set(-4,10,5);light.castShadow=true;light.shadow.mapSize.set(2048,1024);Object.assign(light.shadow.camera,{left:-17,right:17,top:8,bottom:-8});light.shadow.normalBias=.03;scene.add(light);
 const fill=new THREE.DirectionalLight(0xffffff,2);fill.position.set(3,7,-6);scene.add(fill);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(150,150),new THREE.ShadowMaterial({opacity:.14}));ground.rotation.x=-Math.PI/2;ground.position.y=-.78;ground.receiveShadow=true;scene.add(ground);
 let model=new THREE.Group(),markers=new THREE.Group(),labels=new THREE.Group(),frets=12,state,frame,active=[],hover=null,down=null,flat=false;
 scene.add(model,markers,labels);
 const hitPlane=new THREE.Plane(new THREE.Vector3(0,1,0),-.24),ray=new THREE.Raycaster(),mouse=new THREE.Vector2();
 const stringZ=s=>(2.5-s)*.49;
 const fretX=f=>-W/2+W*(1-2**(-f/12))/(1-2**(-frets/12));
 const noteX=f=>f===0?-W/2-.48:(fretX(f-1)+fretX(f))/2;
 const disposables=new Set();
 function material(color,metalness=0,roughness=.6){const m=new THREE.MeshStandardMaterial({color,metalness,roughness});disposables.add(m);return m;}
 const woodCanvas=document.createElement('canvas');woodCanvas.width=1024;woodCanvas.height=256;const ctx=woodCanvas.getContext('2d');ctx.fillStyle='#35251d';ctx.fillRect(0,0,1024,256);
 let seed=7;const rand=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};
 for(let i=0;i<950;i++){const y=rand()*256;ctx.strokeStyle=`rgba(${rand()>.5?'137,95,63':'11,5,2'},${rand()*.19})`;ctx.lineWidth=rand()*1.5+.2;ctx.beginPath();ctx.moveTo(0,y);for(let x=0;x<=1024;x+=20)ctx.lineTo(x,y+Math.sin(x*.008+i)*2.4);ctx.stroke();}
 const wood=new THREE.CanvasTexture(woodCanvas);wood.colorSpace=THREE.SRGBColorSpace;wood.anisotropy=renderer.capabilities.getMaxAnisotropy();disposables.add(wood);
 const rosewood=material('#b0a397',0,.65);rosewood.map=wood;rosewood.bumpMap=wood;rosewood.bumpScale=.027;
 const maple=material('#8b552d',0,.4),metal=material('#d3d2c7',.83,.23),nutmat=material('#f4e9cc',.03,.3),black=material('#24251f',.15,.34);
 function mesh(geo,mat,pos,rot){disposables.add(geo);const m=new THREE.Mesh(geo,mat);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;m.receiveShadow=true;model.add(m);return m;}
 const textureCache=new Map();
 function sprite(text,bg=null,color='#f9f5e9',size=.47){
  const key=[text,bg,color].join('|');let tex=textureCache.get(key);
  if(!tex){const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');if(bg){g.beginPath();g.arc(64,64,56,0,Math.PI*2);g.fillStyle=bg;g.fill();g.strokeStyle='#f5efdc';g.lineWidth=3;g.stroke();}g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.font=`${bg?'600':'500'} ${text.length>2?37:46}px ${bg?'Georgia':'Arial'}`;g.fillText(text,64,67);tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;textureCache.set(key,tex);disposables.add(tex);}
  const mat=new THREE.SpriteMaterial({map:tex,depthTest:false});const sp=new THREE.Sprite(mat);sp.scale.set(size,size,1);sp.userData.ownMaterial=true;return sp;
 }
 function clear(group){for(const child of [...group.children]){if(child.userData.ownMaterial)child.material.dispose();group.remove(child);}}
 function build(count){
  frets=count;clear(model);clear(labels);
  mesh(new THREE.BoxGeometry(W+.25,.48,3.24),maple,[0,-.29,0]);
  mesh(new THREE.BoxGeometry(W+.15,.18,3.18),rosewood,[0,.04,0]);
  mesh(new THREE.BoxGeometry(.14,.27,3.22),nutmat,[-W/2,.18,0]);
  mesh(new THREE.BoxGeometry(2.9,.35,3.5),maple,[-W/2-1.55,-.24,.14],[0,.12,0]);
  mesh(new THREE.BoxGeometry(2.9,.075,3.5),black,[-W/2-1.55,-.035,.14],[0,.12,0]);
  mesh(new THREE.BoxGeometry(.7,.48,3.5),black,[W/2+.47,-.26,0]);
  for(let f=1;f<=frets;f++){
   mesh(new THREE.CylinderGeometry(.029,.038,3.22,10),metal,[fretX(f),.17,0],[Math.PI/2,0,0]);
   const l=sprite(String(f),null,'#4c5049',.5);l.position.set(noteX(f),.06,2.07);labels.add(l);
   if([3,5,7,9,12,15,17,19,21,24].includes(f))for(const z of f%12===0?[-.73,.73]:[0])mesh(new THREE.CylinderGeometry(.12,.12,.012,24),nutmat,[noteX(f),.145,z]);
  }
  const zero=sprite('0',null,'#4c5049',.5);zero.position.set(noteX(0),.1,2.07);labels.add(zero);
  for(let s=0;s<6;s++){
   const sm=material(s<3?'#c5ae79':'#dfded5',.8,.24);
   mesh(new THREE.CylinderGeometry(.012+(5-s)*.0028,.012+(5-s)*.0028,W+3.2,8),sm,[-1.35,.23,stringZ(s)],[0,0,Math.PI/2]);
   const l=sprite(nameOf(TUNING[s]),'#eff0e7','#484e40',.41);l.position.set(-W/2-1.12,.34,stringZ(s));labels.add(l);
  }
 }
 function update(next){
  state=next;if(frets!==next.frets)build(next.frets);clear(markers);
  const playing=new Set(active.map(keyOf));
  for(const n of next.notes){const root=pc(pitch(n))===next.root;const sp=sprite(next.intervals?INTERVALS[pc(pitch(n)-next.root)]:nameOf(pitch(n),next.flats),root?'#ad7d30':'#49644b');sp.position.set(noteX(n.f),.39,stringZ(n.s));sp.userData.note=n;sp.userData.base=.46;sp.scale.set(.46,.46,1);if(playing.has(keyOf(n)))sp.scale.multiplyScalar(1.24);markers.add(sp);}
 }
 function reset(top=flat){flat=top;const mobile=host.clientWidth<600;controls.target.set(mobile?-3:0,0,0);camera.position.set(mobile?-3:0,top?25:21,top?.01:10);camera.up.set(0,1,0);camera.zoom=1;controls.update();resize();}
 function resize(){const width=host.clientWidth,height=host.clientHeight,aspect=width/height,halfWidth=width<600?8:13;camera.left=-halfWidth;camera.right=halfWidth;camera.top=halfWidth/aspect;camera.bottom=-halfWidth/aspect;camera.updateProjectionMatrix();renderer.setSize(width,height);}
 const observer=new ResizeObserver(resize);observer.observe(host);
 function locate(e){const bounds=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-bounds.left)/bounds.width*2-1,-(e.clientY-bounds.top)/bounds.height*2+1);ray.setFromCamera(mouse,camera);const point=new THREE.Vector3();if(!ray.ray.intersectPlane(hitPlane,point))return null;if(point.x<-W/2-.8||point.x>W/2||Math.abs(point.z)>1.5)return null;const s=Math.min(5,Math.max(0,Math.round(2.5-point.z/.49)));let f=0;if(point.x>=-W/2)for(f=1;f<frets&&point.x>fretX(f);f++);return{s,f};}
 const pd=e=>{down={x:e.clientX,y:e.clientY};};
 const pu=e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<6&&e.button===0){const n=locate(e);if(n)onPick(n);}down=null;};
 const pm=e=>{const n=locate(e);renderer.domElement.style.cursor=n?'pointer':'grab';if(keyOf(n||{})!==keyOf(hover||{})){hover=n;onHover(n);}};
 renderer.domElement.addEventListener('pointerdown',pd);renderer.domElement.addEventListener('pointerup',pu);renderer.domElement.addEventListener('pointermove',pm);
 const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 function animate(t){frame=requestAnimationFrame(animate);controls.update();if(motion){const keys=new Set(active.map(keyOf));for(const sp of markers.children){const pulse=keys.has(keyOf(sp.userData.note))?1.2+Math.sin(t*.018)*.08:1;sp.scale.set(.46*pulse,.46*pulse,1);}}renderer.render(scene,camera);}
 build(12);reset();animate(0);onReady();
 return {update,reset,play(notes){active=notes;},zoom(delta){camera.zoom=THREE.MathUtils.clamp(camera.zoom+delta,.7,3);camera.updateProjectionMatrix();},dispose(){cancelAnimationFrame(frame);observer.disconnect();controls.dispose();clear(markers);clear(labels);for(const d of disposables)d.dispose();renderer.dispose();renderer.domElement.remove();},project(n){const p=new THREE.Vector3(noteX(n.f),.24,stringZ(n.s)).project(camera);return {x:(p.x+1)*host.clientWidth/2,y:(1-p.y)*host.clientHeight/2};}};
}
