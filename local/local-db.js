// Pangkalan data PALSU untuk ujian di komputer sendiri sahaja.
// Ia meniru fungsi Firebase yang digunakan oleh index.html dan admin.html.
// Semua data disimpan dalam pelayar ini. Tiada apa-apa dihantar ke Firebase sebenar.
// (firestore.rules TIDAK disemak di sini, kecuali larangan tempah slot yang sama.)

const KUNCI='ujian-db', KUNCI_LOG='ujian-login';
const baca=()=>JSON.parse(localStorage.getItem(KUNCI)||'{}');
const simpan=d=>localStorage.setItem(KUNCI,JSON.stringify(d));
const snap=(id,v)=>({id,exists:()=>v!==undefined,data:()=>v});

export const initializeApp=()=>({});
export const getFirestore=()=>({});
export const serverTimestamp=()=>new Date().toISOString();
export const collection=(_,nama)=>({nama,tapis:[]});
export const where=(medan,op,nilai)=>({medan,op,nilai});
export const query=(c,...tapis)=>({nama:c.nama,tapis});
export const doc=(_,nama,id)=>({nama,id});

export async function getDocs(q){
  const docs=Object.entries(baca()[q.nama]||{})
    .filter(([,v])=>q.tapis.every(t=>t.op==='>='?v[t.medan]>=t.nilai:t.op==='>'?v[t.medan]>t.nilai:v[t.medan]===t.nilai))
    .map(([id,v])=>snap(id,v));
  return {docs};
}
export async function getDoc(r){
  return snap(r.id,(baca()[r.nama]||{})[r.id]);
}
export async function updateDoc(r,perubahan){
  const d=baca();Object.assign(d[r.nama][r.id],perubahan);simpan(d);
}
export function writeBatch(){
  const kerja=[];
  return {
    set:(r,v)=>kerja.push([r,v]),
    update:(r,v)=>kerja.push([r,v,true]),
    delete:r=>kerja.push([r,null]),
    async commit(){
      const d=baca();
      for(const [r,v,ubah] of kerja){
        d[r.nama]??={};
        if(ubah){if(!d[r.nama][r.id])throw new Error('Dokumen tiada');Object.assign(d[r.nama][r.id],v);continue}
        if(v&&d[r.nama][r.id]){const e=new Error('Slot sudah diambil');e.code='permission-denied';throw e}
        if(v)d[r.nama][r.id]=v;else delete d[r.nama][r.id];
      }
      simpan(d);
    }
  };
}

// E-mel ujian: disimpan dalam pelayar dan dipaparkan di local/emel.html.
// Jika fail .env sudah diisi, local/server.py turut menghantar e-mel sebenar.
export async function simpanEmelUjian(id){
  const {binaEmel}=await import('../api/_emel.mjs');
  const semua=JSON.parse(localStorage.getItem('ujian-emel')||'[]');
  const emel={...binaEmel(...id.split('_')),hasil:'Sedang dihantar...'},simpanEmel=()=>localStorage.setItem('ujian-emel',JSON.stringify(semua));
  semua.push(emel);simpanEmel();
  try{
    const r=await fetch('/uji-emel',{method:'POST',body:JSON.stringify(emel),keepalive:true});
    emel.hasil=r.ok?(await r.json()).hasil:'Gagal: tutup dan buka semula UJI-LAMAN.bat.';
  }catch(e){console.error(e);emel.hasil='Gagal: server ujian tidak menjawab.'}
  simpanEmel();
}

// Log masuk palsu: apa-apa e-mel dan kata laluan diterima
let pendengar=()=>{};
const pengguna=()=>localStorage.getItem(KUNCI_LOG)?{uid:'ujian'}:null;
export const getAuth=()=>({});
export function onAuthStateChanged(_,f){pendengar=f;queueMicrotask(()=>f(pengguna()))}
export async function signInWithEmailAndPassword(){localStorage.setItem(KUNCI_LOG,'1');pendengar(pengguna())}
export async function signOut(){localStorage.removeItem(KUNCI_LOG);pendengar(null)}

// Jalur hijau di bahagian atas supaya jelas ini mod ujian
const jalur=document.createElement('div');
jalur.style.cssText='background:#17553F;color:#fff;font:800 15px/1.4 system-ui,sans-serif;text-align:center;padding:8px 12px';
const pautan=(teks,url)=>{const a=document.createElement('a');a.textContent=teks;a.href=url;a.style.cssText='color:#FFD23F;margin-left:12px';return a};
const butang=document.createElement('button');
butang.type='button';butang.textContent='Kosongkan data ujian';
butang.style.cssText='margin-left:12px;font:800 14px system-ui,sans-serif;cursor:pointer;color:#1E2A44;background:#fff;border:0;border-radius:8px;padding:4px 10px';
butang.onclick=()=>{localStorage.removeItem(KUNCI);localStorage.removeItem('ujian-emel');localStorage.removeItem(KUNCI_LOG);location.reload()};
const diAdmin=location.pathname.startsWith('/admin');
jalur.append('MOD UJIAN: data palsu, laman sebenar tidak terjejas.'+(diAdmin?' Log masuk guna apa-apa e-mel dan kata laluan.':''),
  diAdmin?pautan('Buka laman tempahan','/'):pautan('Buka panel kaunselor','/admin'),pautan('Peti e-mel ujian','/local/emel.html'),butang);
document.body.prepend(jalur);
