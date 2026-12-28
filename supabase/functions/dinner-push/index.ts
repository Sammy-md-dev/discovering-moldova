// Supabase Edge Function dinner-push. verify_jwt=false. Each cron ticket works once.
import webpush from "npm:web-push@3.6.7";
const url=Deno.env.get("SUPABASE_URL")!;
const role=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
async function rpc(action:string,payload:unknown){
 const r=await fetch(url+"/rest/v1/rpc/dispatch112",{method:"POST",headers:{apikey:role,Authorization:"Bearer "+role,"Content-Type":"application/json"},body:JSON.stringify({action,payload}),signal:AbortSignal.timeout(12000)});
 if(!r.ok){await r.body?.cancel();throw new Error("dispatch "+r.status)}
 return await r.json()
}
type Job={news?:{id:string;title:string;body:string;path:string;image:string};lease:string;sub:{endpoint:string;keys:{auth:string;p256dh:string}};lang:string;kinds:string[];snapshot:Record<string,string>};
async function send(job:Job,keys:{publicKey:string;privateKey:string}){
 const {lease,sub,lang,kinds,snapshot}=job;
 try{
  const target=new URL(sub.endpoint);
  if(target.protocol!=="https:"||target.port||target.username||target.password||! /^(web\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)$/.test(target.hostname))return {lease,state:"gone"};
  const kind=kinds.length===0?"welcome":kinds.length===1?kinds[0]:"updates";
  const request=webpush.generateRequestDetails(sub,JSON.stringify(job.news?{kind:"news",lang,news:job.news}:{kind,lang}),{TTL:900,vapidDetails:{...keys,subject:"https://hailamasa.md/legal/"}});
  const response=await fetch(target,{method:"POST",redirect:"error",headers:request.headers,body:new Uint8Array(request.body),signal:AbortSignal.timeout(7000)});
  await response.body?.cancel();
  if(response.ok)return {lease,state:"ok",snapshot};
  if([404,410].includes(response.status))return {lease,state:"gone"};
  console.warn("Push provider HTTP",response.status)
 }catch{console.warn("Push delivery failed")}
 return {lease,state:"retry"}
}
Deno.serve(async req=>{
 if(req.method!=="POST")return new Response(null,{status:405});
 if(Number(req.headers.get("content-length")||0)>128)return new Response(null,{status:400});
 const ticket=(await req.json().catch(()=>null))?.ticket;
 if(typeof ticket!=="string"||! /^[0-9a-f-]{36}$/.test(ticket))return new Response(null,{status:403});
 try{
  const {batch,pair}=await rpc("claim",{ticket,worker:"114",pair:webpush.generateVAPIDKeys()});
  for(let i=0;i<batch.length;i+=10){
   const results=await Promise.all(batch.slice(i,i+10).map((job:Job)=>send(job,pair)));
   await rpc("finish",results)
  }
  return new Response(null,{status:204})
 }catch{return new Response(null,{status:503})}
});
