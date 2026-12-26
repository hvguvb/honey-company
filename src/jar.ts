import type {Product} from './api'

// Orthographic surface of revolution. Project a wraparound label onto the visible
// half of the cylinder, then shade the glass and turned metal in camera space.
export function makeJar(canvas:HTMLCanvasElement,item:Product,ar:boolean){
  const ctx=canvas.getContext('2d')!
  const pi=Math.PI,tau=2*pi
  const texture=document.createElement('canvas')
  texture.width=2048;texture.height=360
  const ink=texture.getContext('2d')!
  const bee=new Image()
  const R=301
  canvas.width=canvas.height=1100
  let yaw=0,pitch=.096,velocity=0,drag=false,lastX=0,lastY=0,raf=0
  const honey=item.color
  const ambient=()=>!document.documentElement.classList.contains('paused')
  function label(){
    ink.fillStyle='#fff2d7';ink.fillRect(0,0,2048,360)
    ink.strokeStyle='#b78642';ink.lineWidth=2
    for(const y of [10,349])ink.strokeRect(0,y,2048,1)
    ink.fillStyle='#2c180c';ink.textAlign='center'
    for(let i=0;i<2;i++){
      const x=i*1024+512
      if(bee.naturalWidth)ink.drawImage(bee,x-64,24,128,102)
      ink.font=i?'72px Georgia':'146px Georgia'
      ink.fillText(i?(ar?item.regionAr:item.region):'Nahla',x,i?215:242,445)
      ink.font='bold 29px Arial'
      ink.fillText(i?(ar?'عسل سوري خام':'R A W   S Y R I A N   H O N E Y'):(ar?item.nameAr:item.name.toUpperCase()),x,303,400)
      for(const side of [-1,1]){
        ink.save();ink.translate(x+side*264,188);ink.scale(side,1)
        ink.strokeStyle='#a67630';ink.lineWidth=3
        ink.beginPath();ink.moveTo(0,150);ink.quadraticCurveTo(88,10,-12,-146);ink.stroke()
        for(let k=0;k<7;k++){
          ink.save();ink.translate(32-Math.pow(k-3,2)*3,98-33*k)
          ink.rotate(k%2?-.74:.68)
          ink.beginPath();ink.ellipse(0,-26,11,25,0,0,tau);ink.stroke();ink.restore()
        }
        ink.restore()
      }
    }
  }
  function gradient(x:number,y:number,X:number,Y:number,colors:string[]){
    const g=ctx.createLinearGradient(x,y,X,Y)
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
    return g
  }
  function oval(y:number,r:number,paint:string|CanvasGradient){
    ctx.fillStyle=paint;ctx.beginPath();ctx.ellipse(0,y,r,r*pitch,0,0,tau);ctx.fill()
  }
  function render(){
    ctx.clearRect(0,0,1100,1100)
    ctx.save();ctx.translate(550,535);ctx.rotate(.075*Math.cos(yaw))
    const gold=gradient(-280,0,280,0,['#66320b','#eaa446','#fff5ae','#b6701e','#693507','#e5a845','#fff7b0','#ac610f','#552300'])
    const glass=gradient(-301,0,301,0,['#542006',honey,'#ffc736',honey,'#ffba20',honey,'#642500'])
    oval(364,278,gold)
    ctx.fillStyle=glass
    ctx.beginPath()
    ctx.moveTo(-247,-293)
    ctx.quadraticCurveTo(-R,-280,-R,-205)
    ctx.lineTo(-R,300)
    ctx.quadraticCurveTo(-R,367,-257,370)
    ctx.ellipse(0,370,257,257*pitch,0,pi,0,true)
    ctx.quadraticCurveTo(R,367,R,300);ctx.lineTo(R,-205)
    ctx.quadraticCurveTo(R,-285,247,-293)
    ctx.closePath();ctx.fill()
    ctx.save();ctx.clip()
    ctx.fillStyle=gradient(0,-294,0,383,['#522001e0','#86340311','#fff40066','#7c2e0266','#ffec5766','#68270000','#ffbd18aa','#622600ee'])
    ctx.fillRect(-R,-300,2*R,720)
    for(let i=1;i<156;i++){
      const a=i*2.4+yaw
      if(Math.cos(a)<0)continue
      ctx.beginPath();ctx.arc(Math.sin(a)*285,(i*117%568)-230+Math.cos(a)*pitch*280,1+(i%4)*.75,0,tau)
      ctx.fillStyle='#ffe59085';ctx.fill();ctx.strokeStyle='#7c360036';ctx.stroke()
    }
    for(const [y,r] of [[-232,308],[306,308],[328,303],[348,292]]){
      ctx.beginPath();ctx.ellipse(0,y,r,r*pitch,0,0,pi);ctx.strokeStyle=gold;ctx.lineWidth=12;ctx.stroke()
      ctx.lineWidth=3;ctx.strokeStyle='#fff6a4';ctx.stroke()
    }
    ctx.fillStyle=gradient(-R,0,R,0,['#fffcc4b0','#ffe4b644','#fff0','#fff0','#fff0','#fffc','#fff0','#fff0','#fff0','#fff0','#fff0','#fff0','#fffeac19','#fffeac80','#843a0822'])
    ctx.fillRect(-R,-300,2*R,750)
    ctx.fillStyle='#fff9e6ae'
    ctx.beginPath();ctx.roundRect(-261,-230,19,508,10);ctx.fill()
    ctx.restore()
    // A vertical strip maps to longitude asin(x / radius).
    for(let x=-R;x<R;x++){
      const angle=Math.asin((x+.5)/R)
      const u=((angle-yaw)/tau+.25)%1
      const z=R*Math.cos(angle)
      ctx.drawImage(texture,Math.floor((u+1)%1*2048),0,1,360,x,-151+pitch*z,1.1,302)
      ctx.fillStyle='rgba(71,30,0,'+(.04+.36*(1-Math.cos(angle-.26)))+')'
      ctx.fillRect(x,-151+pitch*z,1,302)
    }
    for(let i=0;i<3;i++){
      const y=-279-i*17
      ctx.fillStyle=gold;ctx.fillRect(-260,y-20,520,20);oval(y,260,gold)
      ctx.beginPath();ctx.ellipse(0,y,260,260*pitch,0,0,pi);ctx.strokeStyle='#672e01';ctx.lineWidth=5;ctx.stroke()
    }
    ctx.fillStyle=gold;ctx.fillRect(-273,-389,546,77);oval(-312,273,gold)
    for(let i=0;i<178;i++){
      const a=i*tau/178+yaw
      if(Math.cos(a)<=0)continue
      const x=271*Math.sin(a),y=-387+pitch*271*Math.cos(a)
      ctx.fillStyle='#572201a8';ctx.fillRect(x,y,5*Math.cos(a),51)
      ctx.fillStyle='#fff9bcaa';ctx.fillRect(x-1,y,1.5,51)
    }
    oval(-389,273,gold);oval(-389,259,'#ffd68c');oval(-389,248,gold)
    ctx.restore()
  }
  function coast(){
    if(!ambient()||drag)return
    velocity*=.938
    yaw+=velocity
    render()
    if(Math.abs(velocity)>.001)raf=requestAnimationFrame(coast)
  }
  canvas.onpointerdown=e=>{
    cancelAnimationFrame(raf);drag=true;lastX=e.clientX;lastY=e.clientY;velocity=0
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    velocity=(e.clientX-lastX)*5/canvas.clientWidth
    yaw+=velocity
    pitch=Math.max(.035,Math.min(.24,pitch+(e.clientY-lastY)*.002))
    lastX=e.clientX;lastY=e.clientY;render()
  }
  canvas.onlostpointercapture=()=>{drag=false;velocity=Math.max(-.09,Math.min(.09,velocity));coast()}
  canvas.onkeydown=e=>{
    if(!['ArrowRight','ArrowLeft','Home'].includes(e.key))return
    e.preventDefault();cancelAnimationFrame(raf)
    yaw=e.key==='Home'?0:yaw+(e.key==='ArrowLeft'?-1:1)*pi/8
    render()
  }
  label();render()
  bee.onload=()=>{label();render()};bee.src='/bee.svg'
  const observer=new IntersectionObserver(([e])=>{
    if(e.isIntersecting && ambient() && !drag && yaw===0){
      yaw=-.73;velocity=.048;coast();observer.disconnect()
    }
  })
  observer.observe(canvas)
  return ()=>{observer.disconnect();cancelAnimationFrame(raf);bee.onload=null}
}
