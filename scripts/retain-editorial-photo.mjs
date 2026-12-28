// Run locally on a trusted administration host with Node 20+. Never send a secret to a browser.
// One manually reviewed, licensed JPEG only. No deletion, no account change.
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
const [name,expected,flag]=process.argv.slice(2);
if(!/^[a-f0-9-]{36}\.jpg$/.test(name||'')||!/^([a-f0-9]{64})$/.test(expected||'')||(flag&&flag!=='--apply'))throw Error('Use FILE.jpg SHA256 [--apply]');
const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
if(!key)throw Error('Missing local service credential');
const headers={apikey:key,Authorization:'Bearer '+key};
const url='https://deetcscjutufirrstphv.supabase.co/storage/v1/object/hlm-photos/'+name;
const matches=bytes=>createHash('sha256').update(bytes).digest('hex')===expected;
async function read(){
 const r=await fetch(url,{headers,redirect:'error',cache:'no-store'});
 if(!r.ok||r.headers.get('content-type')?.split(';')[0]!=='image/jpeg')throw Error('Cannot read JPEG');
 const bytes=Buffer.from(await r.arrayBuffer());
 if(!matches(bytes))throw Error('Content differs from receipt. Stop and review rights.');
 return bytes
}
const bytes=await read();
if(!flag)console.log('Verified JPEG. Dry run only.');
else{
 // Keep a private local recovery copy before replacing the exact same object via Storage.
 const backup=name+'.backup';
 await writeFile(backup,bytes,{flag:'wx',mode:0o600});
 if(!matches(await readFile(backup)))throw Error('Backup failed');
 const r=await fetch(url,{method:'PUT',redirect:'error',headers:{...headers,'Content-Type':'image/jpeg','cache-control':'max-age=0'},body:bytes});
 if(!r.ok)throw Error('Storage update failed: '+r.status);
 await read();
 console.log('Bytes verified. Check Storage owner again using 117-before-deletion.sql before any account action. If still owned, stop.');
}
