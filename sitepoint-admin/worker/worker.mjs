import {DurableObject} from 'cloudflare:workers'
const send=(ws,data)=>{try{ws.send(JSON.stringify(data))}catch{}}
const number=(min,range)=>String(min+crypto.getRandomValues(new Uint32Array(1))[0]%range)
export default {
 async fetch(req,env){
  if(!env.ADMIN_KEY||env.ADMIN_KEY.length<48)return new Response('Setup required',{status:503})
  const u=new URL(req.url)
  if(u.pathname==='/setup'&&req.method==='GET'){
   if(!/^[a-f0-9]{64}$/.test(env.ADMIN_KEY))return new Response('Check ADMIN_KEY',{status:503})
   const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('SitePoint setup v1 '+env.ADMIN_KEY))
   return new Response(Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join(''),{headers:{'Cache-Control':'no-store','Access-Control-Allow-Origin':'https://hello-bit-code.github.io'}})
  }
  if(u.pathname!='/live'||req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('SitePoint live')
  const origin=req.headers.get('origin')
  if(origin&&!['https://hello-bit-code.github.io','null','file://',u.origin].includes(origin))return new Response('Origin',{status:403})
  return env.ROOM.getByName('field').fetch(req)
 }
}
export class Field extends DurableObject{
 constructor(ctx,env){
  super(ctx,env);this.key=env.ADMIN_KEY;this.all=new Map();this.people=new Map()
  this.code='';this.gone=0;this.dirty=false
 }
 admins(){return [...this.all].filter(([ws,s])=>s.admin)}
 cut(ws,reason){
  if(!this.all.has(ws))return
  const s=this.all.get(ws);this.all.delete(ws)
  try{if(reason)send(ws,{error:reason});ws.close(1000,'bye')}catch{}
  if(s.id){
   const m=this.people.get(s.id)
   if(m?.ws===ws){m.ws=null;m.point=null;m.last=Date.now();if(!m.ok)this.people.delete(s.id);this.dirty=true}
  }
  if(s.admin&&!this.admins().length)this.gone=Date.now()
 }
 end(){
  this.code='';this.people.clear();this.gone=0
  for(const ws of this.all.keys())this.cut(ws,'현장이 종료되었습니다.')
 }
 snapshot(){
  const now=Date.now(),rows=[]
  for(const [id,m] of this.people){
   const p=m.point&&now-m.point.at<30000?m.point:null
   rows.push({id,name:m.name,check:m.check,ok:m.ok,connected:!!m.ws,online:!!p,...(p?{...p,age:now-p.at}:{})})
  }
  for(const [ws] of this.admins())send(ws,{rows,code:this.code})
  this.dirty=false
 }
 tick(){
  const now=Date.now()
  for(const [ws,s] of this.all)if(now-s.last>(s.admin||s.id?90000:12000))this.cut(ws)
  for(const [id,m] of this.people){
   if(!m.ws&&now-m.last>90000){this.people.delete(id);this.dirty=true}
   if(m.point&&now-m.point.at>=30000){m.point=null;this.dirty=true}
  }
  if(this.code&&this.gone&&now-this.gone>=90000)this.end()
  if(this.dirty)this.snapshot()
  if(!this.all.size&&!this.code){clearInterval(this.timer);this.timer=null}
 }
 async fetch(){
  if(this.all.size>=140)return new Response('Full',{status:429})
  const [client,ws]=Object.values(new WebSocketPair())
  ws.accept()
  const s={last:Date.now()};this.all.set(ws,s)
  if(!this.timer)this.timer=setInterval(()=>this.tick(),1500)
  ws.addEventListener('message',e=>{
   try{
    if(typeof e.data!=='string'||e.data.length>768)throw Error()
    this.message(ws,s,JSON.parse(e.data))
   }catch{this.cut(ws,'잘못된 요청입니다.')}
  })
  for(const ev of ['close','error'])ws.addEventListener(ev,()=>this.cut(ws))
  return new Response(null,{status:101,webSocket:client})
 }
 message(ws,s,b){
  if(!this.all.has(ws))return
  const now=Date.now();s.last=now
  if(!s.id&&!s.admin){
   if(b.op==='admin'&&b.key===this.key){
    if(!this.code&&!b.create)return this.cut(ws,'진행 중인 현장이 없습니다.')
    if(!this.code)this.code=number(100000,900000)
    s.admin=true;this.gone=0;this.snapshot();return
   }
   if(b.op!=='join'||!this.code||b.code!==this.code||!this.admins().length||typeof b.name!=='string'||!b.name.trim()||b.name.length>16||!/^[0-9a-f]{48}$/.test(b.token))return this.cut(ws,'현장번호와 관리자 접속을 확인하세요.')
   let record=[...this.people].find(([,m])=>m.token===b.token&&m.name===b.name)
   if(!record){
    if(this.people.size>=100)return this.cut(ws,'100명 정원에 도달했습니다.')
    record=[crypto.randomUUID(),{name:b.name,check:number(1000,9000),token:b.token,ok:false}]
    this.people.set(...record)
   }
   const [id,m]=record;s.id=id
   const old=m.ws;m.ws=ws;if(old)this.cut(old,'다시 연결했습니다.')
   send(ws,{ok:m.ok,check:m.check});this.dirty=true;return
  }
  if(b.op==='ping'){send(ws,{pong:true});return}
  if(s.admin){
   if(b.op==='end')return this.end()
   const m=this.people.get(b.id);if(!m)return
   if(b.op==='approve'){m.ok=true;if(m.ws)send(m.ws,{ok:true})}
   if(b.op==='remove'){this.people.delete(b.id);if(m.ws)this.cut(m.ws,'관리자가 연결을 해제했습니다.')}
   this.dirty=true;return
  }
  const m=this.people.get(s.id)
  if(b.op==='leave'){this.people.delete(s.id);return this.cut(ws)}
  if(!m?.ok||b.op!=='gps')return this.cut(ws,'권한이 없습니다.')
  const {lat,lon,acc,doc,page,age}=b
  if(![lat,lon,acc,age].every(Number.isFinite)||Math.abs(lat)>90||Math.abs(lon)>180||acc<=0||acc>10000||age<0||age>15000||!/^(?:[a-f0-9]{64})?$/.test(doc)||typeof doc!=='string'||!Number.isInteger(page)||page<1||page>100000)return
  if(now-(s.sent||0)<3800)return
  s.sent=now;m.point={lat,lon,acc,doc,page,at:now-age};this.dirty=true
 }
}
