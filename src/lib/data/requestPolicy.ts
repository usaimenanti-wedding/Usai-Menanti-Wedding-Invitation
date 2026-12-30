export const dashboardQueryDefaults = {
  staleTime: 15_000,
  refetchOnWindowFocus: false,
  retry: (failures:number,error:unknown) => {
    const status=(error as {status?:number})?.status;
    return ![400,401,403,404,409,429].includes(status??0) && failures<2;
  },
  retryDelay: (attempt:number)=>Math.min(1000*2**attempt,10_000),
};
