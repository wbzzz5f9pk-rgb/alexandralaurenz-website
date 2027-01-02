// Freie Termine. Zwei Kalender mit eigener Ortszeit, aber gemeinsamen Buchungen: Alles wird in UTC verglichen.
export const ZONE={de:"Europe/Berlin",en:"America/Cancun"};
export const DAUER=15, RASTER=15, VORLAUF_H=12, TAGE=28;
// Wochentage 1=Montag … 7=Sonntag. Startwerte, in der Verwaltung änderbar. 16 bis 19 Uhr deutsche Winterzeit = 10 bis 13 Uhr in Cancún.
const jedenTag=w=>Object.fromEntries([1,2,3,4,5,6,7].map(t=>[t,[w]]));
export const STANDARD={de:jedenTag(["16:00","19:00"]),en:jedenTag(["10:00","13:00"])};
const MIN=60000, fmt={};
function teile(ms,zone){
  const f=fmt[zone]||(fmt[zone]=new Intl.DateTimeFormat("en-CA",{timeZone:zone,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}));
  const o={}; for(const p of f.formatToParts(ms)) o[p.type]=+p.value; return o;
}
// Ortszeit -> UTC. Gibt null zurück, wenn es die Uhrzeit wegen der Zeitumstellung nicht gibt.
export function ortszeit(y,m,d,h,mi,zone){
  const soll=Date.UTC(y,m-1,d,h,mi); let t=soll;
  for(let i=0;i<3;i++){const p=teile(t,zone); t+=soll-Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)}
  const p=teile(t,zone);
  return p.hour===h&&p.minute===mi?t:null;
}
const min=s=>{const [h,m]=s.split(":").map(Number);return h*60+m};
export function freieSlots(lang,{fenster=STANDARD,belegt=[],sperren=[],jetzt=Date.now()}={}){
  const zone=ZONE[lang], weg=new Set(belegt), frueh=jetzt+VORLAUF_H*60*MIN, heute=teile(jetzt,zone), out=[];
  for(let i=0;i<=TAGE;i++){
    const tag=new Date(Date.UTC(heute.year,heute.month-1,heute.day+i)), wt=tag.getUTCDay()||7;
    for(const [von,bis] of (fenster[lang]||{})[wt]||[])
      for(let t=min(von);t+DAUER<=min(bis);t+=RASTER){
        const s=ortszeit(tag.getUTCFullYear(),tag.getUTCMonth()+1,tag.getUTCDate(),Math.floor(t/60),t%60,zone);
        if(s===null||s<frueh||weg.has(s)) continue;
        if(sperren.some(x=>s<x.bis&&s+DAUER*MIN>x.von)) continue;
        out.push(s);
      }
  }
  return [...new Set(out)].sort((a,b)=>a-b);
}
// "16:00-19:00, 20:00-21:00" -> [["16:00","19:00"],["20:00","21:00"]]. Wirft bei Tippfehlern eine verständliche Meldung.
export function leseFenster(text){
  const out=[];
  for(const teil of String(text||"").split(",").map(s=>s.trim()).filter(Boolean)){
    const m=/^(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})$/.exec(teil);
    if(!m) throw new Error(`„${teil}“ verstehe ich nicht. Bitte so schreiben: 16:00-19:00`);
    const [,a,b,c,d]=m.map(Number), von=a*60+b, bis=c*60+d;
    if(b%15||d%15||bis>1440||d>59||von+DAUER>bis) throw new Error(`„${teil}“ geht nicht. Bitte nur volle Viertelstunden, und das Ende nach dem Anfang.`);
    const f=x=>String(Math.floor(x/60)).padStart(2,"0")+":"+String(x%60).padStart(2,"0");
    out.push([f(von),f(bis)]);
  }
  return out;
}
export function zeitText(ms,lang,zone=ZONE[lang]){
  const loc=lang==="en"?"en-GB":"de-DE";
  const d=new Intl.DateTimeFormat(loc,{timeZone:zone,weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(ms);
  const u=new Intl.DateTimeFormat(loc,{timeZone:zone,hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(ms);
  return lang==="en"?`${d}, ${u}`:`${d}, ${u} Uhr`;
}
export const zoneText=lang=>lang==="en"?"Cancún time":"deutsche Zeit";
