// Verbindung zum Server (_buchung). Die Adresse kommt nach dem Einrichten von Cloudflare hierher.
const SERVER = "";
async function ruf(pfad,opt){
  if(!SERVER) throw new Error("technik");
  let r; try{r=await fetch(SERVER+"/api/"+pfad,opt)}catch(e){throw new Error("technik")}
  const d=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(d.fehler||"technik");
  return d;
}
export const holeSlots=lang=>ruf("slots?lang="+lang);
export const sende=(was,daten)=>ruf(was,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(daten)});
