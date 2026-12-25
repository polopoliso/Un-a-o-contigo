import I from './_imgs.js'; import { llegir } from './_llegir.js';
export async function GET(){ const o=[]; await Promise.all([...Object.entries(I),...Object.entries(I)].map(async([n,[f,c]])=>{const t=Date.now(),r=await llegir(f);o.push([n,{ok:r.ok,serie:r.serie,dudas:r.dudas,error:r.error,mal:r.nums.filter((x,i)=>x!==c[i]).length,ms:Date.now()-t}])})); return Response.json(o); }
