import {useState,useEffect} from 'react'
import {api,type Message,type Product} from './api'
import './admin.css'

const fields={
  name:'Honey name',nameAr:'Arabic name',region:'Region',regionAr:'Arabic region',
  pairing:'Pairing',pairingAr:'Arabic pairing',description:'Tasting notes',descriptionAr:'Arabic tasting notes',color:'Honey color'
}
const blank:Product={name:'',nameAr:'',region:'',regionAr:'',description:'',descriptionAr:'',pairing:'',pairingAr:'',color:'#f5a217'}
export function Admin(){
  const [active,login]=useState(false)
  const [items,setItems]=useState<Product[]>([])
  const [messages,inbox]=useState<Message[]>([])
  const [view,tab]=useState('Products')
  const [item,edit]=useState<Product|null>(null)
  const [feedback,notice]=useState('')
  const [busy,wait]=useState(false)
  async function refresh(){
    const [notes,list]=await Promise.all([api<Message[]>('messages'),api<Product[]>('products')])
    inbox(notes);setItems(list);login(true)
  }
  useEffect(()=>{refresh().catch(()=>login(false))},[])
  async function submit(action:()=>Promise<void>,message:string){
    wait(true);notice('')
    try{await action();notice(message)}
    catch(e){
      const code=(e as Error).message
      if(code==='401')login(false)
      notice(code==='401'?'Please sign in with your admin password.':code==='429'?'Too many attempts. Please try again in 15 minutes.':'Request failed. Check the fields and server connection.')
    }finally{wait(false)}
  }
  return <div className="admin">
    <div className="adminbar"><a href="/" className="brand"><img src="/bee.svg" alt=""/>Nahla</a>
      {active&&<button disabled={busy} onClick={()=>submit(async()=>{await api('logout','POST',{});login(false);edit(null);inbox([])},'Signed out.')}>Sign out</button>}
    </div>
    {!active?<form className="login" onSubmit={e=>{
      e.preventDefault()
      const password=new FormData(e.currentTarget).get('password')
      submit(async()=>{await api('login','POST',{password});await refresh()},'')
    }}>
      <h2>Admin sign in</h2>
      <label>Password<input type="password" name="password" autoComplete="current-password" required/></label>
      <button className="button" disabled={busy}>Sign in</button>
    </form>:<>
      <div className="adminbar"><h2>{item?item._id?'Edit product':'New product':view}</h2>
        {!item&&<div>{['Products','Inbox'].map(x=><button key={x} className={view===x?'active':''} onClick={()=>{tab(x);submit(refresh,'')}}>{x}</button>)}</div>}
      </div>
      {item?<form className="editor" onSubmit={e=>{
        e.preventDefault()
        submit(async()=>{
          await api(item._id?'products/'+item._id:'products',item._id?'PUT':'POST',item)
          await refresh();edit(null)
        },'Product saved.')
      }}>
        {(Object.keys(fields) as (keyof typeof fields)[]).map(k=>{
          const props={name:k,value:item[k],dir:k.endsWith('Ar')?'rtl':'ltr',required:true,onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>edit({...item,[k]:e.target.value})}
          return <label key={k}>{fields[k]}{k.startsWith('description')?<textarea {...props} rows={4} maxLength={500}/>:<input {...props} maxLength={80} type={k==='color'?'color':'text'}/>}</label>
        })}
        <div className="actions"><button className="button" disabled={busy}>Save product</button><button type="button" onClick={()=>edit(null)}>Cancel</button></div>
      </form>:view==='Products'?<>
        <button className="button" onClick={()=>{edit(blank);notice('')}}>+ New product</button>
        {items.map(p=><article key={p._id}>
          <i style={{background:p.color}}/><strong>{p.name}</strong><span>{p.region}</span>
          <button onClick={()=>{edit(p);notice('')}}>Edit</button>
          <button disabled={busy} onClick={()=>{if(confirm('Delete '+p.name+' from the website?'))submit(async()=>{await api('products/'+p._id,'DELETE',{});await refresh()},'Product deleted.')}}>Delete</button>
        </article>)}
      </>:<>
        <button className="button" onClick={()=>submit(refresh,'Inbox refreshed.')}>Refresh inbox</button>
        {!messages.length&&<p>No inquiries yet.</p>}
        {messages.map(m=><article className="message" key={m._id}><strong>{m.name}</strong><a href={'mailto:'+encodeURIComponent(m.email)}>{m.email}</a><time>{new Date(m.created).toLocaleString()}</time><p dir="auto">{m.message}</p></article>)}
      </>}
    </>}
    <p role="status">{feedback}</p>
  </div>
}
