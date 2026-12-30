/** Credential attempts stay separate from routine session and dashboard traffic. */
export function createRateLimiter({now=Date.now}={}){
 const counters=new Map();
 return {
  consume({path,method,ip,userId}){
   const credentials=method==='POST' && ['/auth/login','/auth/register'].includes(path);
   const session=method==='GET' && path==='/auth/me';
   const group=credentials?'credentials':session?'session':['/webhook','/webhook/midtrans'].includes(path)?'webhook':method==='GET'?'read':'write';
   const limit=credentials?15:session?60:group==='read'?240:group==='webhook'?180:120;
   const identity=credentials?ip:userId || ip;
   const key=group+':'+identity,t=now();
   if(counters.size>10000)for(const [key,value]of counters)if(t>=value.expires)counters.delete(key);
   let rate=counters.get(key);
   if(!rate||t>=rate.expires){rate={n:0,expires:t+60000};counters.set(key,rate);}
   if(++rate.n>limit)throw Object.assign(Error(credentials?'Terlalu banyak percobaan login. Tunggu sebentar lalu coba lagi.':'Terlalu banyak permintaan. Coba lagi sebentar.'),{status:429,retryAfter:Math.max(1,Math.ceil((rate.expires-t)/1000))});
  }
 };
}
