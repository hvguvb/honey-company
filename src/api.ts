import seed from './honeys.json'
export type Product = typeof seed[number] & { _id?: string }
export type Message = { _id:string; name:string; email:string; message:string; created:string }
export function api<T>(route:string):Promise<T>
export function api(route:string,method:'POST'|'DELETE'|'PUT',data?:unknown):Promise<void>
export async function api(route:string,method='GET',data?:unknown):Promise<unknown>{
  const response=await fetch('/api/'+route,{method,headers:{'Content-Type':'application/json','X-Nahla':'1'},body:JSON.stringify(data),signal:AbortSignal.timeout(8000)})
  if(!response.ok) throw new Error(String(response.status))
  return method==='GET'?response.json():undefined
}
