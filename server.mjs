import express from 'express'
import {rateLimit} from 'express-rate-limit'
import mongoose from 'mongoose'
import {randomBytes, timingSafeEqual} from 'node:crypto'
import {spawn} from 'node:child_process'
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import seed from './src/honeys.json' with {type:'json'}

process.chdir(path.dirname(fileURLToPath(import.meta.url)))
if(existsSync('.env')) process.loadEnvFile()
const env=process.env
const development=process.argv.includes('--dev')
const host=env.HOST || '127.0.0.1'
const local=host==='127.0.0.1'||host==='localhost'
if(!local && (!env.MONGODB_URI || !env.ADMIN_PASSWORD || development))
  throw Error('For hosting, build first and set MONGODB_URI and ADMIN_PASSWORD.')
mkdirSync('.local',{recursive:true})
if(!env.ADMIN_PASSWORD && !existsSync('.local/admin-password.txt')){
  writeFileSync('.local/admin-password.txt', randomBytes(20).toString('base64url'), {flag:'wx',mode:0o600})
}
const password=Buffer.from(env.ADMIN_PASSWORD || readFileSync('.local/admin-password.txt','utf8').trim())
if(password.length<12) throw Error('Set an admin password of at least 12 characters.')
let child
if(!env.MONGODB_URI){
  // Some Windows containers redirect LocalAppData to a per-process directory.
  const persistentData=env.LOCALAPPDATA && !env.LOCALAPPDATA.includes('#!sandbox.')
  const folder=path.resolve(env.NAHLA_DB_PATH || (persistentData ? path.join(env.LOCALAPPDATA,'Nahla','mongo') : '.local/mongo'))
  mkdirSync(folder,{recursive:true})
  const bin=env.MONGOD_BIN || (process.platform==='win32' && existsSync('C:/Program Files/MongoDB/Server/8.2/bin/mongod.exe')?'C:/Program Files/MongoDB/Server/8.2/bin/mongod.exe':'mongod')
  child=spawn(bin,['--bind_ip','127.0.0.1','--port','27149','--dbpath',folder,'--logpath',path.join(folder,'mongo.log'),'--logappend'],{windowsHide:true,stdio:'inherit'})
  child.on('error',()=>console.error('Set MONGOD_BIN or MONGODB_URI to connect to MongoDB.'))
  process.on('exit',()=>child.kill())
}
await mongoose.connect(env.MONGODB_URI || 'mongodb://127.0.0.1:27149/nahla',{serverSelectionTimeoutMS:12000})
const db=mongoose.connection.db
const products=db.collection('products'),messages=db.collection('messages')
if(!await db.collection('setup').findOne({_id:'v1'})){
  await products.bulkWrite(seed.map((p,i)=>({updateOne:{filter:{_id:'harvest-'+i},update:{$setOnInsert:{...p,order:i}},upsert:true}})))
  await db.collection('setup').updateOne({_id:'v1'},{$set:{ready:true}},{upsert:true})
}
const app=express(), port=Number(env.PORT||5173)
app.disable('x-powered-by')
app.use('/api',express.json({limit:'16kb'}),(req,res,next)=>{
  res.set('Cache-Control','no-store')
  if(req.method!=='GET' && (!req.is('application/json') || req.get('X-Nahla')!=='1')) return res.sendStatus(403)
  next()
})
const limit=n=>rateLimit({windowMs:15*60*1000,limit:n,standardHeaders:true,legacyHeaders:false})
const valid=(v,max)=>typeof v==='string' && v.trim().length && v.length<=max
app.get('/api/products',async(req,res)=>res.json(await products.find().sort({order:1}).toArray()))
app.post('/api/messages',limit(12),async(req,res)=>{
  const {name,email,message}=req.body||{}
  if(!valid(name,100)||!valid(email,254)||!/^\S+@[^@\s]+\.\S+$/.test(email)||!valid(message,2000)) return res.sendStatus(400)
  await messages.insertOne({name,email,message,created:new Date()})
  res.sendStatus(201)
})
const sessions=new Map()
const cookieOptions={httpOnly:true,sameSite:'strict',secure:!local,path:'/api'}
const token=req=>req.headers.cookie?.match(/(?:^|;\s*)nahla=([a-f0-9]{64})(?:;|$)/)?.[1]
setInterval(()=>{for(const [id,expires] of sessions) if(expires<Date.now()) sessions.delete(id)},600000).unref()
app.post('/api/login',limit(10),(req,res)=>{
  const given=Buffer.from(typeof req.body?.password==='string'?req.body.password:'')
  if(given.length!==password.length || !timingSafeEqual(password,given)) return res.sendStatus(401)
  const id=randomBytes(32).toString('hex'),maxAge=8*3600000
  sessions.set(id,Date.now()+maxAge)
  res.cookie('nahla',id,{...cookieOptions,maxAge}).sendStatus(204)
})
app.use('/api',(req,res,next)=>sessions.get(token(req))>Date.now()?next():res.sendStatus(401))
app.get('/api/messages',async(req,res)=>res.json(await messages.find().sort({created:-1}).toArray()))
app.post('/api/logout',(req,res)=>{
  sessions.delete(token(req))
  res.clearCookie('nahla',cookieOptions).sendStatus(204)
})
async function save(req,res){
  const item={}
  for(const k of Object.keys(seed[0])){
    if(!valid(req.body?.[k],k.startsWith('description')?500:80))return res.sendStatus(400)
    item[k]=req.body[k].trim()
  }
  if(!/^#[a-f0-9]{6}$/i.test(item.color))return res.sendStatus(400)
  if(req.params.id){
    const result=await products.updateOne({_id:req.params.id},{$set:item})
    return res.sendStatus(result.matchedCount?204:404)
  }
  await products.insertOne({...item,_id:randomBytes(12).toString('hex'),order:Date.now()})
  res.sendStatus(201)
}
app.post('/api/products',save)
app.put('/api/products/:id',save)
app.delete('/api/products/:id',async(req,res)=>{
  const deleted=await products.deleteOne({_id:req.params.id})
  res.sendStatus(deleted.deletedCount?204:404)
})
app.use('/api',(req,res)=>res.sendStatus(404))
app.use((err,req,res,next)=>res.sendStatus(err.status || 500))
if(development){
  const {createServer}=await import('vite')
  const vite=await createServer({server:{middlewareMode:true,fs:{deny:['.env*','**/.local/**','**/.git/**','**/*.pem','**/*.crt']}}})
  app.use(vite.middlewares)
}else{
  app.use(express.static('dist'))
  app.get('/admin',(req,res)=>res.sendFile(path.resolve('dist/index.html')))
}
const server=app.listen(port,host,()=>console.log('Nahla running at http://'+host+':'+port+'  |  Dashboard /admin'))
const stop=async()=>{server.close();await mongoose.disconnect();process.exit(0)}
process.once('SIGTERM',stop)
process.once('SIGINT',stop)
if(process.send) process.on('message',msg=>{if(msg==='stop')stop()})
