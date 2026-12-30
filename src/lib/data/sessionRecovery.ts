/** A temporary outage does not revoke a session. Protected API requests remain server-authorized. */
export function createSessionRecovery<T>({read, verify, commit, now=Date.now}: {
  read:()=>T|null; verify:()=>Promise<T|null>; commit:(value:T|null)=>void; now?:()=>number;
}) {
  let until=0, generation=0, pending:Promise<T|null>|null=null;
  let lastError:unknown=null;
  const reset=()=>{generation++;until=0;pending=null;lastError=null;};
  return {
    reset,
    accept(){reset();until=now()+30_000;},
    async get():Promise<T|null>{
      if(now()<until){const current=read();if(!current && lastError)throw lastError;return current;}
      if(pending)return pending;
      const version=generation;
      const task=(async()=>{
        try{
          const verified=await verify();
          if(version!==generation)return read();
          commit(verified);
          until=now()+(verified?30_000:5_000);lastError=null;
          return verified;
        }catch(error){
          if(version!==generation)return read();
          const status=(error as {status?:number})?.status;
          if(status===401){commit(null);until=now()+5_000;lastError=null;return null;}
          const delay=Math.max(5,Number((error as {retryAfter?:number})?.retryAfter)||5);
          until=now()+Math.min(delay,300)*1000;lastError=error;
          const current=read();if(current)return current;
          throw error;
        }
      })();
      pending=task;
      try{return await task;}finally{if(pending===task)pending=null;}
    },
  };
}
