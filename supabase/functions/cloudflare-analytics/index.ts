// Supabase Edge Function: cloudflare-analytics
// Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN in Edge Functions > Secrets.
const allowedOrigin = "https://hailamasa.md";
const cors = {
  "Access-Control-Allow-Origin": allowedOrigin,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "private, no-store",
  "Content-Type": "application/json",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: cors });
const cache = new Map<number, {until:number; data:unknown}>();
const env = (key:string) => Deno.env.get(key) || "";
type Row = {count:number; dimensions?:Record<string,string>; sum?:{visits?:number}};
type CFReport = Record<string,Row[]>;
class CFError extends Error {}
async function query(account:string, token:string, selections:string) {
  const operation = '{ viewer { accounts(filter: { accountTag: "' + account + '" }) { ' + selections + ' } } }';
  const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method:"POST", redirect:"error", signal:AbortSignal.timeout(10000),
    headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
    body:JSON.stringify({query:operation})
  });
  if (res.status===429) throw new CFError("RATE_LIMIT");
  if (res.status===401 || res.status===403) throw new CFError("CF_ACCESS");
  if (!res.ok) throw new CFError("CF_UNAVAILABLE");
  const body=await res.json();
  if (body.errors?.length) {
    const reason=String(body.errors[0]?.message||"");
    if (/authenticat|not authori|permission|forbidden|access denied|invalid token/i.test(reason)) throw new CFError("CF_ACCESS");
    if (/time range|too old|retention|duration|maximum.*(day|second)|time window|older than|date range/i.test(reason)) throw new CFError("CF_RANGE");
    if (/rate limit|too many requests/i.test(reason)) throw new CFError("RATE_LIMIT");
    throw new CFError("CF_SCHEMA");
  }
  const result=body.data?.viewer?.accounts?.[0] as CFReport | undefined;
  if (!result) throw new CFError("CF_ACCOUNT");
  return result;
}
async function report(account:string, token:string, days:number) {
  const end=new Date(), start=new Date(end);
  start.setUTCHours(0,0,0,0);start.setUTCDate(start.getUTCDate()-days+1);
  const iso=(v:Date)=>v.toISOString().split(".")[0]+"Z";
  const filter='requestHost: "hailamasa.md", datetime_geq: "'+iso(start)+'", datetime_lt: "'+iso(end)+'"';
  const group=(alias:string,key:string,visits=false)=>
    alias+': rumPageloadEventsAdaptiveGroups(limit: '+(key==='date'?days:15)+', filter: {'+filter+'}, orderBy: [count_DESC]) { count dimensions { '+key+' } '+(visits?'sum { visits }':'')+' }';
  let daily:Row[];
  try { daily=(await query(account,token,group('daily','date',true))).daily }
  catch(e) {
    if (!(e instanceof CFError) || e.message!=='CF_SCHEMA') throw e;
    daily=(await query(account,token,group('daily','date'))).daily
  }
  if (!Array.isArray(daily)||daily.some(r=>!Number.isFinite(r.count)||!r.dimensions?.date)) throw new CFError("CF_SCHEMA");
  const breakdowns: Record<string,[string,number][]>={};
  if(daily.length){
    const fields:Record<string,string>={pages:'requestPath',countries:'countryName',browsers:'userAgentBrowser',devices:'deviceType',referrers:'refererHost'};
    const read=async (names:string[]):Promise<void>=>{
      try{
        const data=await query(account,token,names.map(n=>group(n,fields[n])).join(' '));
        for(const n of names){
          if(!Array.isArray(data[n]))continue;
          breakdowns[n]=data[n].map((r):[string,number]=>[String(r.dimensions?.[fields[n]]||'—').split(/[?#]/)[0].slice(0,160),Number(r.count)]);
        }
      }catch(e){
        if(!(e instanceof CFError)||e.message!=='CF_SCHEMA')return;
        if(names.length>1){const mid=Math.floor(names.length/2);await Promise.all([read(names.slice(0,mid)),read(names.slice(mid))])}
      }
    };
    await read(Object.keys(fields));
  }
  return {start:iso(start),end:iso(end),days,views:daily.reduce((a,r)=>a+r.count,0),
    visits:daily.length&&daily.every(r=>Number.isFinite(r.sum?.visits))?daily.reduce((a,r)=>a+Number(r.sum?.visits),0):null,
    daily:daily.map((r):[string,number]=>[r.dimensions!.date,r.count]).sort((a,b)=>a[0].localeCompare(b[0])),breakdowns};
}
Deno.serve(async (req:Request)=>{
  if (req.headers.get("origin") && req.headers.get("origin")!==allowedOrigin) return json({error:"ORIGIN"},403);
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
  if(req.method!=="POST")return json({error:"METHOD"},405);
  const auth=req.headers.get("Authorization")||"";
  if(!/^Bearer [^\s]+$/i.test(auth))return json({error:"LOGIN"},401);
  try{
    const url=env("SUPABASE_URL"), apikey=env("SUPABASE_ANON_KEY") || JSON.parse(env("SUPABASE_PUBLISHABLE_KEYS")||"{}").default;
    if(!url||!apikey)return json({error:"SUPABASE_CONFIG"},503);
    const check=await fetch(url+"/rest/v1/rpc/is_admin",{method:"POST",redirect:"error",signal:AbortSignal.timeout(6000),
      headers:{apikey,Authorization:auth,"Content-Type":"application/json"},body:"{}"});
    if(check.status===401)return json({error:"LOGIN"},401);
    if(!check.ok||await check.json()!==true)return json({error:"ADMIN_ONLY"},403);
    const account=env("CLOUDFLARE_ACCOUNT_ID").trim(), token=env("CLOUDFLARE_API_TOKEN").trim();
    if(!/^[a-f0-9]{32}$/i.test(account)||!token)return json({error:"CF_CONFIG"},503);
    const {days}=await req.json().catch(()=>({}));
    if(![7,30,90].includes(days))return json({error:"PERIOD"},400);
    const hit=cache.get(days);
    if(hit&&hit.until>Date.now())return json(hit.data);
    const result=await report(account,token,days);
    cache.set(days,{until:Date.now()+300000,data:result});
    return json(result);
  }catch(e){return json({error:e instanceof CFError?e.message:"UNAVAILABLE"},502)}
});
