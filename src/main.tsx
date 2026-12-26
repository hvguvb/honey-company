import './style.css'
import {createRoot} from 'react-dom/client'
import {useState,useEffect,useRef} from 'react'
import {api,type Product} from './api'
import {makeJar} from './jar'
import seed from './honeys.json'

const el=(id:string)=>document.getElementById(id)!
const root=document.documentElement
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let paused=reduce.matches || localStorage.motion==='off'
let ar=localStorage.language==='ar'
const translations:Record<string,string>={
  home:'الرئيسية',honey:'أنواع العسل',story:'قصتنا',faq:'أسئلة شائعة',contact:'تواصل معنا',tag:'من قلب سوريا',pure:'عسل نقيّ.',syria:'من أرض سوريا.',intro:'عسل خام غير مصفّى من أزهار التلال البرية وبساتين الحمضيات في سوريا.',explore:'اكتشف أنواع العسل',scroll:'مرّر للاكتشاف',land:'عامٌ من الإزهار',storyA:'في الربيع، تفوح رائحة زهر البرتقال على الساحل السوري. من هناك يبدأ موسمنا. وعندما ينتهي إزهار البساتين، ننقل الخلايا نحو الداخل ونتبع الأزهار البرية صعوداً إلى التلال.',storyB:'نحتفظ بكل قطاف على حدة. ملعقة من عسل زهر البرتقال تعيدك إلى الساحل، حتى في موسم تفتّح الزعتر في القلمون.',questions:'عن العسل',q1:'لماذا تختلف النكهة بين المواسم؟',a1:'تعطي الأزهار المحيطة بكل خلية العسل رائحته ولونه ونكهته. نعبّئ كل قطاف على حدة لنحافظ على هذه الفروقات.',q2:'لماذا تبلور العسل؟',a2:'قد تتبلور السكريات الطبيعية الموجودة في العسل. إذا كنت تفضّل قواماً ناعماً، ضع المرطبان المغلق في ماء دافئ وحرّك العسل من حين لآخر.',q3:'كيف أحفظ العسل؟',a3:'احفظ المرطبان مغلقاً في خزانة جافّة بعيداً عن أشعة الشمس، واستعمل ملعقة نظيفة وجافّة.',q4:'أين أجد عسل نحلة؟',a4:'أرسل لنا اسم مدينتك والنوع الذي تودّ تجربته، وسنخبرك عن أقرب نقطة بيع والكميات المتاحة.',up:'العودة للأعلى'
}
const t=(en:string,arabic:string)=>ar?arabic:en
const arrow=<svg><use href="#arrow"/></svg>
function Collection(){
  const [items,setItems]=useState<Product[]>(seed)
  const [index,select]=useState(0)
  const canvas=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{api<Product[]>('products').then(setItems).catch(()=>{})},[])
  const product=items[index] || items[0]
  useEffect(()=>{
    if(product && canvas.current)return makeJar(canvas.current,product,ar)
  },[product])
  if(!product)return <h2>{t('Our next harvest is on its way.','قطافنا الجديد قريباً.')}</h2>
  const name=(p:Product)=>ar?p.nameAr:p.name
  const show=(n:number)=>select((n+items.length)%items.length)
  return <>
    <div className="viewer">
      <div className="halo"/><div className="shadow"/>
      <canvas id="jar" ref={canvas} tabIndex={0} aria-label={t('3D jar. Drag or use arrow keys to rotate','اسحب أو استخدم الأسهم لتدوير المرطبان')}/>
      <div className="rotate"><svg viewBox="0 0 32 24"><path d="M12 6C-7 8 2 21 21 17S27 5 20 6m3-3-4 3 4 4"/></svg>{t('Drag to rotate','اسحب للتدوير')}</div>
    </div>
    <div className="details">
      <div className="eyebrow">{t('Our honey','أنواع العسل')} / {String(items.indexOf(product)+1).padStart(2,'0')}</div>
      <div aria-live="polite" key={product.name}>
        <h2>{name(product)}</h2><p>{ar?product.descriptionAr:product.description}</p>
        <dl><div><dt>{t('Origin','المنشأ')}</dt><dd>{ar?product.regionAr:product.region}</dd></div><div><dt>{t('Pairs with','يُقدّم مع')}</dt><dd>{ar?product.pairingAr:product.pairing}</dd></div></dl>
      </div>
      {items.length>1&&<div className="switcher">
        <button id="prev" className="round" aria-label={t('Previous honey','السابق')} onClick={()=>show(index-1)}>{arrow}</button>
        <div className="dots">{items.map((p,i)=><button key={i} className={product===p?'selected':''} aria-label={name(p)} aria-pressed={product===p} onClick={()=>show(i)}/>)}</div>
        <button id="next" className="round" aria-label={t('Next honey','التالي')} onClick={()=>show(index+1)}>{arrow}</button>
      </div>}
    </div>
  </>
}
function Inquiry(){
  const [status,setStatus]=useState('')
  return <div className="inquiry"><div><h2>{t('Talk to us.','راسلنا.')}</h2><p>{t('Ask about a harvest or tell us where you’re looking for Nahla.','اسألنا عن موسم القطاف أو أخبرنا أين تبحث عن عسل نحلة.')}</p></div>
  <form onSubmit={async e=>{
    e.preventDefault()
    const form=e.currentTarget
    setStatus('busy')
    try{await api('messages','POST',Object.fromEntries(new FormData(form)));form.reset();setStatus('done')}
    catch{setStatus('error')}
  }}>
    <label>{t('Name','الاسم')}<input name="name" autoComplete="name" required maxLength={100}/></label>
    <label>{t('Email','البريد الإلكتروني')}<input name="email" type="email" dir="ltr" autoComplete="email" required maxLength={254}/></label>
    <label>{t('Message','الرسالة')}<textarea name="message" required rows={4} maxLength={2000}/></label>
    <button className="button" disabled={status==='busy'}>{status==='busy'?'…':t('Send message','إرسال الرسالة')} {arrow}</button>
    <div role="status">{status==='done'?t('Thank you. Your message has reached Nahla.','شكراً، استلمنا رسالتك.'):status==='error'?t('Message not sent. Check your details and try again later.','لم يتم الإرسال. تحقق من البيانات وحاول لاحقاً.'):''}</div>
  </form></div>
}
const stages=[
 [t('Blossoms','الأزهار'),t('It starts with a flower.','تبدأ الحكاية بزهرة.'),t('A bee moves from flower to flower, carrying nectar back to the hive.','تتنقّل النحلة بين الأزهار، وتعود إلى الخلية محمّلة بالرحيق.')],
 [t('The hive','الخلية'),t('Inside the comb.','داخل أقراص الشمع.'),t('Bees fan their wings to dry the nectar. When the honey is ready, they seal each cell with wax.','تحرّك النحلات أجنحتها لتجفيف الرحيق، وعندما ينضج العسل تغلق كل عين بطبقة من الشمع.')],
 [t('The jar','التعبئة'),t('One harvest, one jar.','قطاف واحد في كل مرطبان.'),t('We lift the wax caps, spin the frames and let the honey settle before filling each jar.','نرفع الأغطية الشمعية ونفرز العسل من الإطارات ثم نتركه ليستقرّ قبل تعبئته.')]
]
function HarvestArt({step}:{step:number}){
  const petals=[0,1,2,3,4,5,6,7]
  const cells=[[0,0],[0,-46],[0,46],[-40,-23],[40,-23],[-40,23],[40,23]]
  return <svg className="harvest-art" aria-hidden="true" viewBox="-100 -100 200 200" key={step}>
    <defs>
      <linearGradient id="amber" x1="0%" y1="0%" x2="85%" y2="100%">
        <stop stopColor="#fff1a5"/><stop offset=".5" stopColor="#e99a17"/><stop offset="1" stopColor="#a84a00"/>
      </linearGradient>
    </defs>
    {step===0?<g>
      {petals.map(i=><g key={i} transform={'rotate('+i*45+')'}>
        <path className="petal" style={{animationDelay:i*45+'ms'}} d="M0 0C-76 -107 76 -107 0 0M0 0V-63"/>
      </g>)}
      <circle r="22" fill="url(#amber)"/>
      {petals.map(i=><circle key={i} r="3" cy="-33" transform={'rotate('+i*45+')'} fill="#ffdda3"/>)}
    </g>:step===1?<g>
      {cells.map(([x,y],i)=><g key={i} transform={'translate('+x+' '+y+')'}>
        <path className="cell" style={{animationDelay:i*85+'ms'}} fill={i%3===0?'url(#amber)':'#733803'} d="M24 0L12 21H-12L-24 0L-12 -21H12Z"/>
      </g>)}
    </g>:<g>
      <path d="M-37 -32V-17Q-55 -12 -55 4V62Q-55 77 -41 77H41Q55 77 55 62V4Q55 -12 37 -17V-32M-41 -32H41M-40 -24H40"/>
      <path className="pour" d="M0 -95V20" strokeWidth="6"/>
      <path className="fill" d="M-48 9Q-20 0 0 9T48 9V60Q48 70 38 70H-38Q-48 70 -48 60Z" fill="url(#amber)"/>
      <image href="/bee.svg" x="-25" y="15" width="50" height="44"/>
    </g>}
  </svg>
}
function Journey(){
  const [step,setStep]=useState(0)
  const line=useRef<SVGPathElement>(null)
  useEffect(()=>{
    const scroll=()=>{
      if(paused)return
      const section=el('harvest'), range=section.offsetHeight-innerHeight
      const progress=Math.min(1,Math.max(0,-section.getBoundingClientRect().top/Math.max(1,range)))
      line.current!.style.strokeDashoffset=String(1-progress)
      setStep(Math.round(progress*2))
    }
    scroll()
    window.addEventListener('scroll',scroll,{passive:true})
    return ()=>window.removeEventListener('scroll',scroll)
  },[])
  function jump(n:number){
    if(paused){setStep(n);line.current!.style.strokeDashoffset=String(1-n/2);return}
    const section=el('harvest')
    window.scrollTo({top:section.offsetTop+(section.offsetHeight-innerHeight)*n/2})
  }
  return <div className="chapter"><HarvestArt step={step}/><svg className="flight" viewBox="0 0 800 96">
    <path ref={line} pathLength="1" d="M15 48C110 -55 192 154 300 64S310 5 400 48S528 109 600 45S733 12 785 48"/>
    {[15,400,785].map((x,i)=><circle key={x} cx={x} cy="48" r={step===i?11:4}/>)}</svg>
    <div className="eyebrow">{t('From hive to jar','من الخلية إلى المرطبان')} / 0{step+1}</div>
    <h2 key={step}>{stages[step][1]}</h2><p>{stages[step][2]}</p>
    <div className="chapters">{stages.map(([title],i)=><button key={i} onClick={()=>jump(i)} className={i===step?'on':''}>{title}</button>)}</div>
  </div>
}
function landing(){
  if(ar){
    root.lang='ar';root.dir='rtl'
    for(const node of document.querySelectorAll<HTMLElement>('[data-t]'))node.textContent=translations[node.dataset.t!]
    el('language').querySelector('span')!.textContent='English'
    el('menu').ariaLabel='القائمة'
    document.querySelector('.spin-link')!.ariaLabel='شاهد العسل بالأبعاد الثلاثة'
    document.querySelector<HTMLImageElement>('.story img')!.alt='نحّال يرفع إطار عسل من خلية في التلال الساحلية'
  }
  el('language').onclick=()=>{localStorage.language=ar?'en':'ar';location.reload()}
  const menu=(open:boolean)=>{
    el('links').classList.toggle('open',open)
    el('menu').setAttribute('aria-expanded',String(open))
  }
  document.addEventListener('click',e=>menu(!!(e.target as Element).closest('#menu')&&!el('links').classList.contains('open')))
  document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
  const world=document.querySelector<HTMLElement>('.world')!
  const copy=document.querySelector<HTMLElement>('.hero-copy')!
  const hero=document.querySelector<HTMLElement>('.hero')!
  const spin=document.querySelector<HTMLElement>('.spin-link')!
  function scroll(){
    const distance=el('home').offsetHeight-hero.offsetHeight
    const progress=paused||distance<=0?0:Math.min(1,Math.max(0,scrollY/distance))
    world.style.scale=String(1+progress*.23)
    copy.style.translate='0 '+(-80*progress)+'px'
    copy.style.opacity=String(1-.9*progress)
    spin.style.opacity=String(1-progress)
  }
  const canvas=el('motes') as HTMLCanvasElement,ctx=canvas.getContext('2d')!
  const dust=Array.from({length:74},()=>[Math.random(),Math.random(),Math.random()*1.8+.4])
  let frame=0,x=0,y=0,dx=0,dy=0,visible=true
  hero.onpointermove=e=>{if(e.pointerType==='mouse'){dx=e.clientX/innerWidth-.5;dy=e.clientY/innerHeight-.5}}
  hero.onpointerleave=()=>{dx=dy=0}
  function paint(ms:number){
    ctx.clearRect(0,0,1672,941)
    if(!visible||paused)return
    x+=(dx-x)*.055;y+=(dy-y)*.055
    document.querySelector<SVGGElement>('.floating')!.style.translate=x*22+'px '+y*15+'px'
    const time=ms*.001
    for(const [a,b,z] of dust){
      ctx.fillStyle='rgba(255,255,209,'+(.45+.38*Math.sin(time+a*28))+')'
      ctx.beginPath();ctx.arc(a*1672+Math.sin(time*.54+b*6)*16+x*50*z,(b*941+941-(time*10*z)%941)%941,z*1.5,0,Math.PI*2);ctx.fill()
    }
    frame=requestAnimationFrame(paint)
  }
  canvas.width=1672;canvas.height=941
  function motion(){
    root.classList.toggle('paused',paused)
    el('pause').ariaLabel=paused?t('Play motion','تشغيل الحركة'):t('Pause motion','إيقاف الحركة')
    cancelAnimationFrame(frame);scroll();paint(performance.now())
  }
  el('pause').onclick=()=>{paused=!paused;localStorage.motion=paused?'off':'on';motion();window.scrollTo(0,0)}
  reduce.addEventListener('change',()=>{paused=reduce.matches;motion()})
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;motion()}).observe(hero)
  motion()
  window.addEventListener('scroll',scroll,{passive:true})
  window.addEventListener('resize',scroll)
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.remove('pending')}))
  if(!paused)document.querySelectorAll('.reveal').forEach(node=>{node.classList.add('pending');observer.observe(node)})
  createRoot(el('honey')).render(<Collection/>)
  createRoot(el('harvest')).render(<Journey/>)
  createRoot(el('inquiry')).render(<Inquiry/>)
}
if(location.pathname.match(/^\/admin\/?$/)){
  const mount=document.createElement('main')
  document.body.replaceChildren(mount)
  document.title='Nahla | Dashboard'
  import('./admin').then(({Admin})=>createRoot(mount).render(<Admin/>))
}else landing()
