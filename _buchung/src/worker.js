import {db} from "./db.js";
import {FORMEN, pruefeAntworten, auswerten} from "../../js/richtung.js";
import {freieSlots, ortszeit, STANDARD, ZONE, DAUER, TAGE} from "./slots.js";
import {mailBestaetigen, mailErgebnis, mailErinnerung, mailTermin, mailAbsage, mailAnAlex, mailAnfrage, mailAnfrageNein, ics} from "./mails.js";
import {verwaltung} from "./verwaltung.js";

const STD=3600e3, TAG=24*STD;
const SEITE={termin:{de:"de/termin",en:"en/book-a-call"},aktion:{de:"de/bestaetigung",en:"en/confirmation"}};
const SPRACHE=x=>x==="en"?"en":"de";
const neueId=()=>{const b=crypto.getRandomValues(new Uint8Array(24));return [...b].map(x=>x.toString(16).padStart(2,"0")).join("")};
const terminUrl=(env,lang,t)=>`${env.SITE_URL}/${SEITE.termin[lang]}${t?"#t="+t:""}`;
const aktionUrl=(env,lang,was,t)=>`${env.SITE_URL}/${SEITE.aktion[lang]}#a=${was}&t=${t}`;
const richtung=(a,lang)=>FORMEN[auswerten(a)[0].k].t[lang==="en"?1:0];
class Fehler extends Error{constructor(code,status=400){super(code);this.status=status}}

// ---------- E-Mail-Versand über Brevo ----------
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s)));
async function brevo(env,methode,pfad,body){
  if(!env.BREVO_API_KEY) throw new Error("BREVO_API_KEY fehlt");
  const r=await fetch("https://api.brevo.com/v3"+pfad,{method:methode,headers:{"api-key":env.BREVO_API_KEY,"content-type":"application/json",accept:"application/json"},body:JSON.stringify(body)});
  if(!r.ok) throw new Error(`Brevo ${r.status}: ${(await r.text()).slice(0,200)}`);
}
// Solange TEST_EMPFAENGER gesetzt ist, geht jede E-Mail nur an diese Adresse.
async function sende(env,an,mail,{abUrl,kalender,antwortAn}={}){
  const test=env.TEST_EMPFAENGER;
  const body={sender:{email:env.ABSENDER,name:"Alexandra Laurenz"},replyTo:{email:antwortAn||env.ABSENDER},to:[{email:test||an}],subject:(test?"[Test] ":"")+mail.subject,htmlContent:mail.html,textContent:mail.text};
  if(abUrl) body.headers={"List-Unsubscribe":`<${abUrl}>`,"List-Unsubscribe-Post":"List-Unsubscribe=One-Click"};
  if(kalender) body.attachment=[{name:"termin.ics",content:b64(kalender)}];
  await brevo(env,"POST","/smtp/email",body);
}
const listeVon=(env,lang)=>Number(lang==="en"?env.BREVO_LISTE_EN:env.BREVO_LISTE_DE)||0;
async function aufListe(env,d,k){
  const liste=listeVon(env,k.lang); if(!liste||env.TEST_EMPFAENGER) return;
  await brevo(env,"POST","/contacts",{email:k.email,listIds:[liste],updateEnabled:true});
  await d.los("UPDATE kontakte SET brevo_am=? WHERE id=?",Date.now(),k.id);
}
async function vonListe(env,d,k){
  for(const liste of [listeVon(env,"de"),listeVon(env,"en")]) if(liste&&k.brevo_am)
    await brevo(env,"POST",`/contacts/lists/${liste}/contacts/remove`,{emails:[k.email]}).catch(e=>{if(!/Brevo 40[04]/.test(e.message)) throw e});
  await d.los("UPDATE kontakte SET brevo_am=NULL WHERE id=?",k.id);
}

// ---------- Schutz vor Missbrauch ----------
async function bremse(env,d,art,wert,max){
  const roh=new TextEncoder().encode(`${art}|${wert}|${env.VERWALTUNG_PASSWORT||""}`);
  const k=art+[...new Uint8Array(await crypto.subtle.digest("SHA-256",roh))].slice(0,12).map(x=>x.toString(16).padStart(2,"0")).join("");
  const n=await d.eins("SELECT COUNT(*) n FROM zugriffe WHERE k=? AND am>?",k,Date.now()-STD);
  if(n.n>=max) throw new Fehler("zu_oft",429);
  await d.los("INSERT INTO zugriffe(k,am) VALUES(?,?)",k,Date.now());
}
const mailOk=e=>typeof e==="string"&&e.length<=200&&/^[^\s@<>"',;:()\\]+@[^\s@<>"',;:()\\]+\.[^\s@.<>"',;:()\\]{2,}$/.test(e);

// ---------- Fragebogen ----------
async function sendeErgebnis(env,d,k){
  const a=JSON.parse(k.antworten), ab=`${env.EIGENE_URL}/api/abmelden?t=${k.id}`;
  // Zuerst reservieren: Lieber einmal erneut anfordern als doppelt verschicken.
  if(!await d.los("UPDATE kontakte SET ergebnis_offen=0,ergebnis_am=? WHERE id=? AND ergebnis_offen=1",Date.now(),k.id)) return;
  try{
    await sende(env,k.email,mailErgebnis(k.lang,{antworten:a,termin:terminUrl(env,k.lang,k.id),ab:aktionUrl(env,k.lang,"abmelden",k.id),newsletter:!!k.newsletter_bestaetigt}),{abUrl:ab});
  }catch(e){await d.los("UPDATE kontakte SET ergebnis_offen=1,ergebnis_am=NULL,fehler=fehler+1 WHERE id=?",k.id);throw e}
}
async function anfordern(env,d,x,ip){
  const a=pruefeAntworten(x.antworten), email=String(x.email||"").trim().toLowerCase(), lang=SPRACHE(x.lang), nl=x.newsletter===true;
  if(!a) throw new Fehler("antworten"); if(!mailOk(email)) throw new Fehler("email");
  await bremse(env,d,"frage",ip,6); await bremse(env,d,"adresse",email,3);
  const jetzt=Date.now();
  await d.los("INSERT INTO einstellungen(k,v) VALUES('url',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v",env.EIGENE_URL); // für den stündlichen Lauf
  await d.los(`INSERT INTO kontakte(id,email,lang,antworten,angelegt) VALUES(?,?,?,?,?)
    ON CONFLICT(email) DO UPDATE SET lang=excluded.lang,antworten=excluded.antworten,fehler=0`,neueId(),email,lang,JSON.stringify(a),jetzt);
  let k=await d.eins("SELECT * FROM kontakte WHERE email=?",email);
  // Mit Häkchen und noch nicht bestätigt: erst Bestätigungsmail, das Ergebnis folgt nach dem Klick.
  if(nl&&(!k.newsletter_bestaetigt||k.abgemeldet_am)){
    await d.los("UPDATE kontakte SET newsletter_text=?,newsletter_angefragt=?,newsletter_bestaetigt=NULL WHERE id=?",String(x.zustimmung||"").slice(0,600),jetzt,k.id);
    await sende(env,email,mailBestaetigen(lang,{link:aktionUrl(env,lang,"bestaetigen",k.id)}));
    return {weg:"bestaetigen"};
  }
  await d.los("UPDATE kontakte SET ergebnis_offen=1 WHERE id=?",k.id);
  k=await d.eins("SELECT * FROM kontakte WHERE id=?",k.id);
  await sendeErgebnis(env,d,k);
  return {weg:"verschickt"};
}
const holeKontakt=async(d,t)=>{const k=typeof t==="string"&&t?await d.eins("SELECT * FROM kontakte WHERE id=?",t):null; if(!k) throw new Fehler("link",404); return k};
async function bestaetigen(env,d,t){
  const k=await holeKontakt(d,t);
  const neu=await d.los("UPDATE kontakte SET newsletter_bestaetigt=?,abgemeldet_am=NULL,erinnert_am=NULL,brevo_am=NULL,ergebnis_offen=1,fehler=0 WHERE id=? AND newsletter_angefragt IS NOT NULL AND newsletter_bestaetigt IS NULL",Date.now(),k.id);
  if(neu){
    const f=await d.eins("SELECT * FROM kontakte WHERE id=?",k.id);
    // Scheitert einer der Schritte, holt ihn der stündliche Lauf nach.
    await sendeErgebnis(env,d,f).catch(e=>console.error("Ergebnis",e.message));
    await aufListe(env,d,f).catch(e=>console.error("Liste",e.message));
  }else if(!k.newsletter_bestaetigt) throw new Fehler("link",404); // z. B. alter Link nach einer Abmeldung
  return {lang:k.lang};
}
async function abmelden(env,d,t){
  const k=await holeKontakt(d,t);
  await d.los("UPDATE kontakte SET abgemeldet_am=COALESCE(abgemeldet_am,?),newsletter_bestaetigt=NULL,newsletter_angefragt=NULL WHERE id=?",Date.now(),k.id);
  await vonListe(env,d,k).catch(e=>console.error("Liste",e.message));
  return {lang:k.lang};
}

// ---------- Kalender ----------
export async function kalenderDaten(d){
  const e=await d.eins("SELECT v FROM einstellungen WHERE k='fenster'");
  return {fenster:e?JSON.parse(e.v):STANDARD,sperren:await d.alle("SELECT von,bis FROM sperren WHERE bis>?",Date.now()),
    belegt:(await d.alle("SELECT start FROM termine WHERE status='gebucht' AND start>?",Date.now()-TAG)).map(x=>x.start)};
}
function person(x){
  const email=String(x.email||"").trim().toLowerCase();
  const name=String(x.name||"").replace(/\s+/g," ").trim(), mode=x.mode==="video"?"video":"phone", phone=String(x.phone||"").trim();
  if(!name||name.length>60||/[<>]|https?:|www\.|\/\//i.test(name)) throw new Fehler("name");
  if(!mailOk(email)) throw new Fehler("email");
  if(mode==="phone"&&!/^\+?[\d\s()/.-]{7,25}$/.test(phone)) throw new Fehler("telefon");
  return {lang:SPRACHE(x.lang),name,email,mode,phone:mode==="phone"?phone:null};
}
async function buchen(env,d,x,ip){
  const p=person(x), {lang,email}=p, start=Number(x.start);
  await bremse(env,d,"termin",ip,6); await bremse(env,d,"terminmail",email,3);
  if(!freieSlots(lang,await kalenderDaten(d)).includes(start)) throw new Fehler("belegt",409);
  const k=(x.t?await d.eins("SELECT * FROM kontakte WHERE id=?",String(x.t)):null)||await d.eins("SELECT * FROM kontakte WHERE email=?",email);
  const b=await trageEin(d,{...p,start},k);
  // Der Termin steht. Eine gescheiterte E-Mail darf die Buchung nicht mehr umwerfen.
  const mail=await ok(terminMail(env,b));
  await ok(sende(env,env.ABSENDER,mailAnAlex("neu",b,{richtung:k?richtung(JSON.parse(k.antworten),"de"):""}),{kalender:ics(b,"de",{video:env.VIDEO_LINK}),antwortAn:email}));
  return {mail};
}
const ok=async p=>{try{await p;return true}catch(e){console.error("Terminmail",e.message);return false}};
const terminMail=(env,b)=>sende(env,b.email,mailTermin(b.lang,b,{absage:aktionUrl(env,b.lang,"absagen",b.id),video:env.VIDEO_LINK}),{kalender:ics(b,b.lang,{video:env.VIDEO_LINK})});
async function trageEin(d,p,k){
  const b={...p,id:neueId(),created:Date.now()};
  try{await d.los("INSERT INTO termine(id,start,lang,name,email,mode,phone,kontakt,created) VALUES(?,?,?,?,?,?,?,?,?)",b.id,b.start,b.lang,b.name,b.email,b.mode,b.phone,k?k.id:null,b.created)}
  catch(e){if(/UNIQUE/i.test(e.message)) throw new Fehler("belegt",409); throw e}
  return b;
}
// Wunschzeit außerhalb der freien Slots. Gilt erst, wenn Alex sie in der Verwaltung annimmt.
async function anfrage(env,d,x,ip){
  const p=person(x), m=/^(\d{4})-(\d\d)-(\d\d) (\d\d):(00|15|30|45)$/.exec(`${x.datum} ${x.uhrzeit}`), start=m&&ortszeit(...m.slice(1).map(Number),ZONE[p.lang]);
  if(!start||start<Date.now()+2*STD||start>Date.now()+180*TAG) throw new Fehler("wunschzeit");
  await bremse(env,d,"anfrage",ip,4); await bremse(env,d,"terminmail",p.email,3);
  const b={...p,id:neueId(),start,nachricht:String(x.nachricht||"").trim().slice(0,600),created:Date.now()};
  await d.los("INSERT INTO anfragen(id,start,lang,name,email,mode,phone,nachricht,created) VALUES(?,?,?,?,?,?,?,?,?)",b.id,start,b.lang,b.name,b.email,b.mode,b.phone,b.nachricht,b.created);
  const mail=await ok(sende(env,b.email,mailAnfrage(b.lang,b)));
  await ok(sende(env,env.ABSENDER,mailAnAlex("anfrage",b,{verwaltung:env.EIGENE_URL+"/verwaltung"}),{antwortAn:b.email}));
  return {mail};
}
export async function entscheideAnfrage(env,d,id,ja){
  const a=await d.eins("SELECT * FROM anfragen WHERE id=?",id); if(!a) return;
  if(ja){
    if(a.start<Date.now()) throw new Error("Diese Wunschzeit ist schon vorbei.");
    let b; try{b=await trageEin(d,a,await d.eins("SELECT id FROM kontakte WHERE email=?",a.email))}catch(e){throw e instanceof Fehler?new Error("Zu dieser Zeit hast du schon ein Gespräch."):e}
    await d.los("DELETE FROM anfragen WHERE id=?",id);
    if(!await ok(terminMail(env,b))) throw new Error("Der Termin ist eingetragen, aber die E-Mail ging nicht raus. Bitte schreib der Person selbst.");
  }else{await sende(env,a.email,mailAnfrageNein(a.lang,a,{termin:terminUrl(env,a.lang)}));await d.los("DELETE FROM anfragen WHERE id=?",id)}
}
const holeTermin=async(d,t)=>{const b=typeof t==="string"&&t?await d.eins("SELECT * FROM termine WHERE id=?",t):null; if(!b) throw new Fehler("link",404); return b};
async function absagen(env,d,t){
  const b=await holeTermin(d,t);
  if(b.start<Date.now()) throw new Fehler("vorbei");
  if(await d.los("UPDATE termine SET status='abgesagt' WHERE id=? AND status='gebucht'",b.id))
    await sende(env,env.ABSENDER,mailAnAlex("ab",b)).catch(e=>console.error("Absage",e.message));
  return {lang:b.lang};
}
export async function alexSagtAb(env,d,id){
  const b=await holeTermin(d,id);
  if(await d.los("UPDATE termine SET status='abgesagt' WHERE id=? AND status='gebucht'",b.id))
    await sende(env,b.email,mailAbsage(b.lang,b,{termin:terminUrl(env,b.lang)}));
}

// ---------- Stündlicher Lauf ----------
export async function lauf(roh,jetzt=Date.now()){
  const d=await db(roh), url=await d.eins("SELECT v FROM einstellungen WHERE k='url'"), env={...roh,EIGENE_URL:url?url.v:""}, still=async(was,f)=>{try{await f()}catch(e){console.error(was,e.message)}};
  for(const k of await d.alle("SELECT * FROM kontakte WHERE ergebnis_offen=1 AND abgemeldet_am IS NULL AND fehler<5 LIMIT 8")) await still("Ergebnis",()=>sendeErgebnis(env,d,k));
  for(const k of await d.alle("SELECT * FROM kontakte WHERE newsletter_bestaetigt IS NOT NULL AND brevo_am IS NULL LIMIT 8")) await still("Liste",()=>aufListe(env,d,k));
  for(const k of await d.alle("SELECT * FROM kontakte WHERE abgemeldet_am IS NOT NULL AND brevo_am IS NOT NULL LIMIT 8")) await still("Abmeldung",()=>vonListe(env,d,k));
  // Erinnerung: genau einmal, zwei Tage nach dem Ergebnis, nur mit bestätigter Zustimmung und nur ohne Buchung.
  const faellig=await d.alle(`SELECT * FROM kontakte k WHERE ergebnis_am<=? AND ergebnis_am>? AND erinnert_am IS NULL AND abgemeldet_am IS NULL AND newsletter_bestaetigt IS NOT NULL AND fehler<5
    AND NOT EXISTS(SELECT 1 FROM termine t WHERE t.kontakt=k.id OR t.email=k.email) AND NOT EXISTS(SELECT 1 FROM anfragen a WHERE a.email=k.email) LIMIT 20`,jetzt-2*TAG,jetzt-7*TAG);
  for(const k of faellig) await still("Erinnerung",async()=>{
    if(!await d.los("UPDATE kontakte SET erinnert_am=? WHERE id=? AND erinnert_am IS NULL AND abgemeldet_am IS NULL",jetzt,k.id)) return;
    try{await sende(env,k.email,mailErinnerung(k.lang,{form:richtung(JSON.parse(k.antworten),k.lang),termin:terminUrl(env,k.lang,k.id),ab:aktionUrl(env,k.lang,"abmelden",k.id)}),{abUrl:`${env.EIGENE_URL}/api/abmelden?t=${k.id}`})}
    catch(e){await d.los("UPDATE kontakte SET erinnert_am=NULL,fehler=fehler+1 WHERE id=?",k.id);throw e}
  });
  // Aufräumen: unbestätigte Anfragen nach 7 Tagen, alles ohne Newsletter nach 12 Monaten.
  await d.los("DELETE FROM zugriffe WHERE am<?",jetzt-TAG);
  await d.los("DELETE FROM kontakte WHERE newsletter_angefragt<? AND newsletter_bestaetigt IS NULL AND ergebnis_am IS NULL",jetzt-7*TAG);
  await d.los("DELETE FROM kontakte WHERE newsletter_bestaetigt IS NULL AND angelegt<?",jetzt-365*TAG);
  await d.los("DELETE FROM termine WHERE start<?",jetzt-365*TAG);
  await d.los("DELETE FROM anfragen WHERE start<?",jetzt-30*TAG);
}

// ---------- Eingang ----------
const WEGE={anfordern:(e,d,x,ip)=>anfordern(e,d,x,ip),buchen:(e,d,x,ip)=>buchen(e,d,x,ip),anfrage:(e,d,x,ip)=>anfrage(e,d,x,ip),bestaetigen:(e,d,x)=>bestaetigen(e,d,x.t),abmelden:(e,d,x)=>abmelden(e,d,x.t),absagen:(e,d,x)=>absagen(e,d,x.t)};
export default {
  async fetch(req,roh){
    const url=new URL(req.url), env={...roh,EIGENE_URL:url.origin}, ip=req.headers.get("cf-connecting-ip")||"?";
    if(url.pathname.startsWith("/verwaltung")) return verwaltung(req,env,await db(env),{alexSagtAb,entscheideAnfrage,kalenderDaten,bremse:()=>db(env).then(d=>bremse(env,d,"login",ip,10))});
    const kopf={"access-control-allow-origin":env.SITE_URL,vary:"origin","cache-control":"no-store"};
    const antwort=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{...kopf,"content-type":"application/json; charset=utf-8"}});
    if(req.method==="OPTIONS") return new Response(null,{status:204,headers:{...kopf,"access-control-allow-methods":"GET, POST","access-control-allow-headers":"content-type","access-control-max-age":"86400"}});
    const was=(/^\/api\/([a-z]+)$/.exec(url.pathname)||[])[1];
    try{
      const d=await db(env);
      if(was==="slots"&&req.method==="GET"){
        const lang=SPRACHE(url.searchParams.get("lang"));
        return antwort({zone:ZONE[lang],dauer:DAUER,tage:TAGE,slots:freieSlots(lang,await kalenderDaten(d))});
      }
      if(!Object.hasOwn(WEGE,was||"")||req.method!=="POST") return antwort({fehler:"unbekannt"},404);
      // Ein-Klick-Abmeldung direkt aus dem E-Mail-Programm
      if(was==="abmelden"&&url.searchParams.get("t")){await abmelden(env,d,url.searchParams.get("t"));return antwort({ok:true})}
      if(Number(req.headers.get("content-length"))>8000) throw new Fehler("zu_gross",413);
      if(!(req.headers.get("content-type")||"").startsWith("application/json")) throw new Fehler("format",415);
      const x=await req.json().catch(()=>{throw new Fehler("format")});
      if(!x||typeof x!=="object") throw new Fehler("format");
      if(x.website) return antwort({ok:true}); // unsichtbares Feld, das nur Roboter ausfüllen
      return antwort({ok:true,...await WEGE[was](env,d,x,ip)});
    }catch(e){
      if(e instanceof Fehler) return antwort({fehler:e.message},e.status);
      console.error(was,e.message); return antwort({fehler:"technik"},503);
    }
  },
  async scheduled(_,roh){await lauf(roh)}
};
