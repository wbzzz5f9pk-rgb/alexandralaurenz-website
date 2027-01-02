// Nur für die Vorschau: ersetzt js/api.js. Es wird nichts verschickt und nichts gespeichert, die E-Mails erscheinen im Fenster.
import {freieSlots,ortszeit,ZONE} from "../../_buchung/src/slots.js";
import {mailAnfrage,mailBestaetigen,mailErgebnis,mailTermin} from "../../_buchung/src/mails.js";
const de=document.documentElement.lang!=="en", S=de?{t:"termin.html",a:"bestaetigung.html"}:{t:"book-a-call.html",a:"confirmation.html"};
const lies=(k,x)=>{try{return JSON.parse(sessionStorage.getItem(k))??x}catch(e){return x}}, merke=(k,v)=>{try{sessionStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const frei=l=>freieSlots(l,{belegt:lies("v-belegt",[])});
function zeigeMail(m){
  const d=document.createElement("dialog"); d.style.cssText="max-width:680px;width:92vw;max-height:88vh;padding:0;border:0;border-radius:14px;overflow:auto;background:#f7f1e7";
  const kopf=document.createElement("div"); kopf.style.cssText="position:sticky;top:0;background:#2e2e2e;color:#f7f1e7;padding:14px 20px;display:flex;justify-content:space-between;gap:16px;align-items:center";
  const t=document.createElement("span"); t.textContent=(de?"Vorschau der E-Mail: ":"Email preview: ")+m.subject;
  const b=document.createElement("button"); b.textContent=de?"Schließen":"Close"; b.className="knopf hell"; b.style.padding="7px 18px"; b.onclick=()=>d.close(); kopf.append(t,b);
  const i=document.createElement("div"); i.append(...new DOMParser().parseFromString(m.html,"text/html").body.childNodes); d.append(kopf,i);
  // In der Vorschau kommen Angaben hinter # nicht immer an, deshalb zusätzlich merken (siehe seiten.mjs).
  i.addEventListener("click",e=>{const a=e.target.closest("a");if(a) try{sessionStorage.setItem("v-marke",a.getAttribute("href").split("#")[1]||"")}catch(x){}}); d.addEventListener("close",()=>d.remove()); document.body.append(d); d.showModal();
}
export const holeSlots=async l=>({zone:ZONE[l],slots:frei(l)});
export async function sende(was,x){
  const spaeter=m=>setTimeout(()=>zeigeMail(m),900), l=de?"de":"en";
  if(was==="anfordern"){
    merke("v-antworten",x.antworten);
    if(x.newsletter){spaeter(mailBestaetigen(l,{link:S.a+"#a=bestaetigen&t=demo"}));return {weg:"bestaetigen"}}
    spaeter(mailErgebnis(l,{antworten:x.antworten,termin:S.t+"#t=demo",ab:S.a+"#a=abmelden&t=demo"}));return {weg:"verschickt"}
  }
  if(was==="bestaetigen"){const a=lies("v-antworten");if(a) spaeter(mailErgebnis(l,{antworten:a,termin:S.t+"#t=demo",ab:S.a+"#a=abmelden&t=demo",newsletter:true}))}
  if(was==="buchen"||was==="anfrage"){
    if(!x.name.trim()) throw new Error("name"); if(!/^\S+@\S+\.\S{2,}$/.test(x.email)) throw new Error("email"); if(x.mode==="phone"&&!/^\+?[\d\s()/.-]{7,25}$/.test(x.phone)) throw new Error("telefon");
    if(was==="anfrage"){
      const start=ortszeit(...`${x.datum}-${x.uhrzeit}`.split(/[-:]/).map(Number),ZONE[l]); if(!(start>Date.now()+72e5)) throw new Error("wunschzeit");
      spaeter(mailAnfrage(l,{...x,start}));return {mail:true};
    }
    if(!frei(l).includes(x.start)) throw new Error("belegt");
    merke("v-belegt",[...lies("v-belegt",[]),x.start]); merke("v-termin",x.start);
    spaeter(mailTermin(l,{...x,lang:l},{absage:S.a+"#a=absagen&t=demo"}));
  }
  if(was==="absagen") merke("v-belegt",lies("v-belegt",[]).filter(s=>s!==lies("v-termin")));
  return {};
}
