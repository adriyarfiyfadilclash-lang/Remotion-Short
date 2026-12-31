// node scripts/cek-putar.mjs kos satpam sumur : tokoh 3D yang kepala/badannya berbalik dalam satu frame, atau muncul/hilang di tengah gambar.
// Yang tercetak belum tentu terlihat (bisa di luar bingkai): lihat gambarnya.
import esbuild from "esbuild";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const akar=path.join(import.meta.dirname,".."),tmp=fs.mkdtempSync(path.join(os.tmpdir(),"putar-"));
for(const c of process.argv.slice(2)){const o=path.join(tmp,`${c}.mjs`);esbuild.buildSync({entryPoints:[path.join(akar,`src/sinema/${c}Cerita.ts`)],bundle:true,format:"esm",platform:"node",outfile:o});
const m=await import(o),cut=new Set(m.cerita().map(s=>s.mulai));let L={};
for(let f=0;f<m.totalCerita();f++){const A={};for(const p of m.orang(f)){const h=(p.arah??p.hadap??0),k=p.pose.kepala[1];A[p.id]=[h,k];const l=L[p.id];if(l&&!cut.has(f)){const w=a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));const a=w(h-l[0]),b=w(k-l[1]);if(a>.6||b>.4)console.log(c,f,m.shotDi(f).id,p.id,"badan",a.toFixed(2),"kepala",b.toFixed(2))}}
for(const id in A)if(!L[id]&&f&&!cut.has(f))console.log(c,f,m.shotDi(f).id,id,"MUNCUL");for(const id in L)if(!A[id]&&!cut.has(f))console.log(c,f,m.shotDi(f).id,id,"HILANG");L=A}
console.log(c,"selesai")}
