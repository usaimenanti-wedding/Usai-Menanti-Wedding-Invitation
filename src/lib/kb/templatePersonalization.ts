/** Curated accents preserve layout, photo grading and template identity. */
export const PALETTE_PRESETS = [
  { value: "original", label: "Warna asli template", ink: "#293e32", accent: "#6c806a", light: "#dce4d5", paper: "#f6f2e9" },
  { value: "forest", label: "Forest · sage & ivory", ink: "#294a3b", accent: "#52745d", light: "#c4d4bc", paper: "#f3f5ef" },
  { value: "rose", label: "Rose · dusty rose & ivory", ink: "#613d46", accent: "#8d5b66", light: "#e5c4ca", paper: "#faf1f0" },
  { value: "navy", label: "Navy · slate & ivory", ink: "#293f59", accent: "#536e8b", light: "#ccd7e5", paper: "#f1f3f6" },
] as const;
const locked: Record<string,string> = {
  "template-sela": "Monokrom merupakan identitas Sela Monokrom; foto tetap ditampilkan hitam-putih.",
  "template-pinvite-minimalis": "Palet hitam-putih merupakan identitas Ruang Berdua.",
  "template-satu-tim": "Biru jersey merupakan identitas Janji Satu Tim dan dipertahankan.",
};
export const PALETTE_TYPES = ["template-sekar-pendopo","template-hening-antara","template-taman-cerita","template-pinvite-joglo","template-pinvite-adrian-clara","template-pinvite-ultra-mewah","template-pinvite-botanical","template-pinvite-cinematic","template-heritage","template-pinvite-heritage","template-islamic-luxury","template-pinvite-islamic-luxury","template-pinvite","template-ayu-dimas","template-pinvite-diani"];
export const paletteLockReason=(type:string)=>locked[type];
export function paletteOptions(type:string){return PALETTE_TYPES.includes(type)?PALETTE_PRESETS.map(({value,label})=>({value,label})):[];}
export function selectedPalette(type:string,value:unknown){return PALETTE_TYPES.includes(type)?PALETTE_PRESETS.find(p=>p.value===value)??PALETTE_PRESETS[0]:PALETTE_PRESETS[0];}
export function paletteScope(type:string,value:unknown){const p=selectedPalette(type,value);return p.value==='original'?undefined:`${type}:${p.value}`;}
export function templatePaletteCss(type:string,value:unknown,iframe=false){
 const p=selectedPalette(type,value);if(p.value==='original')return '';
 const root=iframe?':root':`[data-kb-palette="${type}:${p.value}"]`;
 if(iframe&&type==='template-pinvite-joglo') return `${root}{--bg:${p.paper};--ink:${p.ink};--mut:${p.accent};--line:${p.light};--card:${p.paper}}`;
 if(iframe&&type==='template-pinvite-adrian-clara')return `${root}{--ivory:${p.paper};--ivory-2:${p.light};--paper:${p.paper};--forest:${p.ink};--forest-2:${p.accent};--sage:${p.accent};--sage-light:${p.light};--gold:${p.accent};--gold-light:${p.light};--ink:${p.ink};--line:${p.accent}40}`;
 let css=`${root}{--kb-palette-light:${p.light};--kb-palette-gradient:linear-gradient(135deg,${p.light},${p.accent} 50%,${p.ink});}`;
 css+=`${root} .sp-invitation{--sp-paper:${p.paper};--sp-ink:${p.ink};--sp-green:${p.ink};--sp-gold:${p.accent};--sp-rule:${p.accent}66}`;
 css+=`${root} .ha-invitation{--ha-accent:${p.light};--ha-paper:${p.paper}}`;
 css+=`${root} .tc-invitation{--tc-rose:${p.ink};--tc-blush:${p.light};--tc-line:${p.accent}66}`;
 css+=`${root} .ar-invitation{--ar-ink:${p.ink};--ar-rule:${p.accent}55}`;
 css+=`${root} .pinvite-botanical{--bt-ink:${p.ink};--bt-sage:${p.accent};--bt-mist:${p.light}}`;
 css+=`${root} .pinvite-cinematic{--cn-gold:${p.light}}`;
 css+=`${root} .hrt .hrt-eyebrow{color:${p.ink}}${root} .hrt .hrt-dark .hrt-eyebrow{color:${p.light}}`;
 for(const color of ['#b89a5e','#c6a56b','#b08d4a','#C5A46D']){
  css+=`${root} [class*="text-[${color}]"]{color:${p.light}!important}`;
  css+=`${root} [class*="border-[${color}]"]{border-color:${p.accent}!important}`;
  css+=`${root} [class*="bg-[${color}]"]{background-color:${p.accent}!important}`;
 }
 for(const color of ['#23382b','#6b8f71'])css+=`${root} [class*="text-[${color}]"]{color:${p.ink}!important}${root} [class*="bg-[${color}]"]{background-color:${p.ink}!important}`;
 css+=`${root} .pd-photo-section .pd-eyebrow{color:${p.light}}${root} .pd-paper-card [class*="text-[#b89a5e]"]{color:${p.ink}!important}`;
 if(type==='template-ayu-dimas'||type==='template-pinvite-diani')css+=`${root} :is(a,button)[class*="bg-white"]{background:${p.light}!important;color:${p.ink}!important}`;
 return css;
}
