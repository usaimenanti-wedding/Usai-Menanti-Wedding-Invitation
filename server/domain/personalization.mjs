// Purchased templates expose content and curated accents, never layout controls.
const active = new Set(['template-sekar-pendopo','template-hening-antara','template-taman-cerita','template-pinvite-joglo','template-sela','template-satu-tim','template-pinvite-adrian-clara','template-pinvite-ultra-mewah','template-pinvite-botanical','template-pinvite-cinematic','template-heritage','template-pinvite-heritage','template-islamic-luxury','template-pinvite-islamic-luxury','template-pinvite-minimalis','template-pinvite','template-ayu-dimas','template-pinvite-diani']);
const locked = new Set(['template-sela','template-satu-tim','template-pinvite-minimalis']);
const contentKeys = new Set(`timeZone palette coverImage coverPortraitImage coverVideo sideImage sideImages quoteImage heroImage heroPortraitImage heroBgImage heroImages backgroundPhotos groom bride groomFull brideFull groomParents brideParents groomIg brideIg groomPhoto bridePhoto dateLong dateShort year targetDate ayat ayatArab ayatRef intro opening stories storyPhotos akad resepsi gallery galleryVideo galleryVideoPoster quote storyQuote saveTheDateQuote galleryQuote accounts giftAddress giftName giftWhatsApp giftRegistry qris qrisImage info turutMengundang dresscodeColors monogram giftNote akadEnd resepsiStart resepsiEnd calendarUrl photoboothUrl liveStream galleryVideoUrl closingText closingPhoto closingPrayer doa musicSrc musicTitle bismillah salam t brand`.split(' '));
const reject=()=>{throw Object.assign(Error('Desain template dikunci. Ubah hanya isi dan palet yang tersedia.'),{status:400});};
function stable(value){
 if(Array.isArray(value))return value.map(stable);
 if(value && typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,stable(value[k])]));
 return value;
}
const equal=(a,b)=>JSON.stringify(stable(a))===JSON.stringify(stable(b));
function shape(nodes){return nodes.map(n=>{const {data,...props}=n.props??{};return {...n,props:active.has(n.type)?props:n.props,children:n.children?shape(n.children):undefined};});}
export function validatePersonalization(before,after){
 const nodes=after?.elements??[];
 if(!nodes.some(n=>active.has(n.type)))return; // Legacy freeform documents keep their existing contract.
 if(!equal(shape(before?.elements??[]),shape(nodes)))reject();
 for(const key of ['canvas','canvasByDevice','sections'])if(!equal(before?.[key],after?.[key]))reject();
 const check=(ns,old)=>ns.forEach((n,index)=>{
  if(active.has(n.type)){
   const d=n.props?.data??{},previous=old?.[index]?.props?.data??{};
   for(const key of Object.keys(d))if(!contentKeys.has(key)&&!equal(d[key],previous[key]))reject();
   if(d.timeZone!==undefined && !equal(d.timeZone,previous.timeZone)){
    if(typeof d.timeZone!=='string'||d.timeZone.length>100)reject();
    if(!/^UTC[+-](?:0\d|1[0-4]):[0-5]\d$/.test(d.timeZone))try{new Intl.DateTimeFormat('en',{timeZone:d.timeZone});}catch{reject();}
   }
   if(d.palette!==undefined && !['original','forest','rose','navy'].includes(d.palette))reject();
   if(locked.has(n.type)&&d.palette && d.palette!=='original')reject();
  }
  if(n.children)check(n.children,old?.[index]?.children);
 });
 check(nodes,before?.elements);
}
