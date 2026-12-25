import * as pc from 'playcanvas';
const canvas=document.querySelector('#game');
const app=new pc.Application(canvas,{keyboard:new pc.Keyboard(window)});
app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);app.setCanvasResolution(pc.RESOLUTION_AUTO);app.start();
window.addEventListener('resize',()=>app.resizeCanvas());
app.scene.ambientLight=new pc.Color(.2,.22,.25);
function box(name,x,y,z,w,h,d){const e=new pc.Entity(name);e.addComponent('render',{type:'box'});e.setLocalScale(w,h,d);e.setPosition(x,y,z);app.root.addChild(e);}
box('floor',0,-.1,0,8,.2,24);box('ceiling',0,3.2,0,8,.2,24);
for(const x of [-4,4])box('wall',x,1.6,0,.2,3.2,24);
for(const z of [-12,12])box('end',0,1.6,z,8,3.2,.2);
for(const z of [-8,0,8]){const l=new pc.Entity('light');l.addComponent('light',{type:'omni',intensity:2,range:8});l.setPosition(0,2.9,z);app.root.addChild(l);}
const camera=new pc.Entity('player');camera.addComponent('camera');camera.setPosition(0,1.65,9);app.root.addChild(camera);
let yaw=0,pitch=0;const start=document.querySelector('#start');start.onclick=()=>canvas.requestPointerLock();
document.addEventListener('pointerlockchange',()=>start.hidden=document.pointerLockElement===canvas);
document.addEventListener('mousemove',e=>{if(document.pointerLockElement!==canvas)return;yaw-=e.movementX*.12;pitch=Math.max(-85,Math.min(85,pitch-e.movementY*.12));camera.setEulerAngles(pitch,yaw,0);});
app.on('update',dt=>{if(document.pointerLockElement!==canvas)return;const k=app.keyboard,x=Number(k.isPressed(pc.KEY_D))-Number(k.isPressed(pc.KEY_A)),z=Number(k.isPressed(pc.KEY_S))-Number(k.isPressed(pc.KEY_W)),n=Math.hypot(x,z)||1,a=yaw*Math.PI/180,s=(k.isPressed(pc.KEY_SHIFT)?4:2.3)*Math.min(dt,.05),p=camera.getPosition();camera.setPosition(pc.math.clamp(p.x+(x*Math.cos(a)+z*Math.sin(a))*s/n,-3.65,3.65),1.65,pc.math.clamp(p.z+(-x*Math.sin(a)+z*Math.cos(a))*s/n,-11.65,11.65));});
