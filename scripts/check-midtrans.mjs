// Local configuration inspection only: no network requests and no credential output.
const missing=[];
const key=process.env.MIDTRANS_SERVER_KEY?.trim();
const signature=process.env.MIDTRANS_SIGNATURE_SECRET_KEY?.trim();
if(!key)missing.push('MIDTRANS_SERVER_KEY');
else if(!key.startsWith('SB-'))missing.push('MIDTRANS_SERVER_KEY harus key Sandbox (SB-), bukan Production');
if(!signature)missing.push('MIDTRANS_SIGNATURE_SECRET_KEY');
try{new URL(process.env.COMMERCE_ORIGIN);}catch{missing.push('COMMERCE_ORIGIN');}
if(missing.length){console.log('Konfigurasi Midtrans belum lengkap:\n'+missing.map(k=>'• '+k).join('\n'));console.log('Isi di .env.commerce. Jangan kirim key ke chat.');process.exitCode=1;}
else{console.log('Format konfigurasi lokal lengkap. Key belum diverifikasi ke API Midtrans.');console.log(process.env.PAYMENT_MODE==='midtrans-sandbox'?'Mode Sandbox dipilih. Restart layanan setelah perubahan konfigurasi.':'Set PAYMENT_MODE=midtrans-sandbox untuk memakai Midtrans, lalu restart layanan.');}
