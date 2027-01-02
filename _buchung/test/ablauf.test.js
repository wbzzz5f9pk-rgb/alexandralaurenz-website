// Spielt den ganzen Ablauf mit einer echten SQLite-Datenbank und nachgestelltem E-Mail-Versand durch.
import test from "node:test"; import assert from "node:assert/strict"; import {DatabaseSync} from "node:sqlite";
import worker,{lauf} from "../src/worker.js";
import {freieSlots,ortszeit,leseFenster} from "../src/slots.js";
import {FRAGEN,FORMEN,auswerten} from "../../js/richtung.js";
import {langfassung} from "../src/langfassung.js";
const TAG=864e5;
function d1(){const s=new DatabaseSync(":memory:");
  const st=(sql,a=[])=>({bind:(...b)=>st(sql,b),all:async()=>({results:s.prepare(sql).all(...a)}),first:async()=>s.prepare(sql).get(...a)??null,run:async()=>({meta:{changes:Number(s.prepare(sql).run(...a).changes)}})});
  return {prepare:sql=>st(sql),batch:async xs=>{for(const x of xs) await x.run()},roh:s}}
function welt(extra={}){
  const env={DB:d1(),SITE_URL:"https://site.test",ABSENDER:"alex@site.test",BREVO_API_KEY:"k",VERWALTUNG_PASSWORT:"geheimgeheim",BREVO_LISTE_DE:"3",BREVO_LISTE_EN:"4",...extra}, post=[]; let kaputt=false;
  globalThis.fetch=async(u,o)=>{if(kaputt) return new Response("x",{status:500});post.push({pfad:u.replace("https://api.brevo.com/v3",""),b:JSON.parse(o.body)});return new Response("{}",{status:201})};
  let ip=0; const ruf=async(w,x,kopf={})=>{const r=await worker.fetch(new Request("https://api.test/api/"+w,{method:"POST",headers:{"content-type":"application/json","cf-connecting-ip":"1.1.1."+(ip++),...kopf},body:JSON.stringify(x)}),env);return {s:r.status,...await r.json()}};
  const slots=async l=>(await(await worker.fetch(new Request("https://api.test/api/slots?lang="+l),env)).json()).slots;
  return {env,post,ruf,slots,mails:()=>post.filter(p=>p.pfad==="/smtp/email").map(p=>p.b),setKaputt:x=>kaputt=x};
}
const A=Object.fromEntries(FRAGEN.map(f=>[f.id,[f.opts[0].id]]));
const token=m=>/[#&]t=([0-9a-f]{48})/.exec(m.textContent)[1];
const anf=(w,email,newsletter,lang="de")=>w.ruf("anfordern",{antworten:A,email,lang,newsletter,zustimmung:"Ja"});

test("ohne Häkchen: Ergebnis sofort, kein Newsletter, keine Erinnerung",async()=>{
  const w=welt(); assert.equal((await anf(w,"a@b.de",false)).weg,"verschickt");
  const [m]=w.mails(); assert.match(m.subject,/Richtung/); assert.match(m.textContent,/site\.test\/de\/termin#t=/); assert.match(m.textContent,/Abmelden/); assert.ok(m.headers["List-Unsubscribe"]);
  await lauf(w.env,Date.now()+2.1*TAG); assert.equal(w.post.length,1);
});
test("mit Häkchen: Bestätigung, Ergebnis, Liste, genau eine Erinnerung",async()=>{
  const w=welt(); assert.equal((await anf(w,"A@b.de",true,"en")).weg,"bestaetigen");
  assert.equal(w.mails().length,1); assert.doesNotMatch(w.mails()[0].textContent,/book-a-call/);
  const t=token(w.mails()[0]); await w.ruf("bestaetigen",{t}); await w.ruf("bestaetigen",{t});
  assert.equal(w.mails().length,2); assert.match(w.mails()[1].textContent,/en\/book-a-call/);
  assert.deepEqual(w.post.find(p=>p.pfad==="/contacts").b,{email:"a@b.de",listIds:[4],updateEnabled:true});
  await lauf(w.env,Date.now()+1.9*TAG); assert.equal(w.mails().length,2);
  await lauf(w.env,Date.now()+2.1*TAG); await lauf(w.env,Date.now()+2.2*TAG); assert.equal(w.mails().length,3); assert.match(w.mails()[2].subject,/Shall we talk/);
});
test("gebucht oder abgemeldet: keine Erinnerung",async()=>{
  for(const was of ["buchen","abmelden"]){
    const w=welt(); await anf(w,"a@b.de",true); const t=token(w.mails()[0]); await w.ruf("bestaetigen",{t});
    if(was==="buchen") assert.equal((await w.ruf("buchen",{lang:"de",start:(await w.slots("de"))[0],name:"Eva",email:"andere@b.de",mode:"video",t})).s,200);
    else{assert.equal((await w.ruf("abmelden",{t})).s,200);assert.ok(w.post.some(p=>p.pfad==="/contacts/lists/3/contacts/remove"));assert.equal((await w.ruf("bestaetigen",{t})).s,404)}
    const n=w.mails().length; await lauf(w.env,Date.now()+2.1*TAG); assert.equal(w.mails().length,n,was);
  }
});
test("Ein-Klick-Abmeldung aus dem E-Mail-Programm",async()=>{
  const w=welt(); await anf(w,"a@b.de",false); const u=w.mails()[0].headers["List-Unsubscribe"].slice(1,-1);
  const r=await worker.fetch(new Request(u,{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:"List-Unsubscribe=One-Click"}),w.env);
  assert.equal(r.status,200); assert.ok(w.env.DB.roh.prepare("SELECT abgemeldet_am a FROM kontakte").get().a);
});
test("E-Mail-Dienst gestört: später nachgeholt, nichts doppelt",async()=>{
  const w=welt(); await anf(w,"a@b.de",true); const t=token(w.mails()[0]); w.setKaputt(true); assert.equal((await w.ruf("bestaetigen",{t})).s,200);
  w.setKaputt(false); await lauf(w.env); await lauf(w.env); assert.equal(w.mails().length,2); assert.equal(w.post.filter(p=>p.pfad==="/contacts").length,1);
});
test("ein Termin ist in beiden Kalendern weg, Absage gibt ihn frei",async()=>{
  const w=welt(), de=await w.slots("de"), en=await w.slots("en"), s=de.find(x=>en.includes(x)); assert.ok(s);
  const b=l=>({lang:l,start:s,name:"Eva",email:"e@b.de",mode:"phone",phone:"+49 170 1234567"});
  const [x,y]=await Promise.all([w.ruf("buchen",b("de")),w.ruf("buchen",b("en"))]); assert.deepEqual([x.s,y.s].sort(),[200,409]);
  assert.ok(!(await w.slots("de")).includes(s)&&!(await w.slots("en")).includes(s));
  const [k,a]=w.mails(); assert.equal(a.to[0].email,"alex@site.test"); assert.match(atob(k.attachment[0].content),/BEGIN:VEVENT/);
  await w.ruf("absagen",{t:token(k)}); assert.ok((await w.slots("en")).includes(s)); assert.match(w.mails()[2].subject,/Abgesagt/);
});
test("ungültige Eingaben und Bremse",async()=>{
  const w=welt(), s=(await w.slots("de"))[0], g={lang:"de",start:s,name:"Eva",email:"e@b.de",mode:"video"};
  for(const [x,c] of [[{...g,start:s+1},409],[{...g,name:"Gewinn https://x"},400],[{...g,email:"e@b"},400],[{...g,mode:"phone",phone:"x"},400]]) assert.equal((await w.ruf("buchen",x)).s,c);
  assert.equal((await w.ruf("anfordern",{antworten:{},email:"a@b.de"})).s,400); assert.equal(w.post.length,0);
  for(let i=0;i<3;i++) await anf(w,"a@b.de",false); assert.equal((await anf(w,"a@b.de",false)).s,429);
  assert.equal((await w.ruf("anfordern",{website:"x"})).s,200);
});
test("Testbetrieb schickt nur an die Testadresse",async()=>{const w=welt({TEST_EMPFAENGER:"test@x.de"}); await anf(w,"kunde@b.de",false); assert.equal(w.mails()[0].to[0].email,"test@x.de")});
test("jeden Tag 10 bis 13 Uhr in Cancún, alle 15 Minuten",()=>{
  const f=freieSlots("en",{jetzt:Date.UTC(2027,0,4,0)}).slice(0,84), z=f.map(s=>new Date(s-5*36e5).toISOString()); // 4.1. beginnt in Cancún um 5 Uhr UTC
  const tage=new Map(); for(const x of z) tage.set(x.slice(0,10),[...(tage.get(x.slice(0,10))||[]),x.slice(11,16)]);
  assert.equal(tage.size,7); for(const t of tage.values()){assert.equal(t.length,12);assert.equal(t[0],"10:00");assert.equal(t[1],"10:15");assert.equal(t.at(-1),"12:45")}
});
test("Wunschzeit: anfragen, annehmen, ablehnen",async()=>{
  const w=welt(), v=(p,o)=>worker.fetch(new Request("https://api.test/verwaltung"+p,{redirect:"manual",...o}),w.env), f=x=>({method:"POST",body:new URLSearchParams(x)});
  const c=(await v("/anmelden",f({passwort:"geheimgeheim"}))).headers.get("set-cookie").split(";")[0], tu=(was,id)=>v("/"+was,{...f({id}),headers:{cookie:c}});
  const datum=new Date(Date.now()+5*TAG).toISOString().slice(0,10), g={lang:"en",datum,uhrzeit:"18:30",name:"Eve",email:"e@b.com",mode:"video",nachricht:"<b>Hi</b>"};
  for(const x of [{datum:"2020-01-01"},{datum:"x"},{uhrzeit:"18:31"},{uhrzeit:""},{datum:"2099-01-01"}]) assert.equal((await w.ruf("anfrage",{...g,...x})).s,400);
  assert.equal((await w.ruf("anfrage",{...g,email:"x"})).s,400); assert.equal(w.post.length,0);
  assert.equal((await w.ruf("anfrage",g)).s,200); const [k,a]=w.mails(); assert.match(k.textContent,/18:30 \(Cancún time\)/); assert.equal(a.to[0].email,"alex@site.test"); assert.equal(a.replyTo.email,"e@b.com"); assert.doesNotMatch(a.htmlContent,/<b>Hi/);
  const zeile=()=>w.env.DB.roh.prepare("SELECT id FROM anfragen").get(); assert.match(await(await v("",{headers:{cookie:c}})).text(),/&lt;b&gt;Hi/);
  assert.match(await(await v("/angenommen",f({id:zeile().id}))).text(),/Passwort/); assert.ok(zeile());
  assert.equal((await tu("angenommen",zeile().id)).status,303); assert.equal(zeile(),undefined); assert.equal(w.env.DB.roh.prepare("SELECT count(*) n FROM termine").get().n,1); assert.ok(w.mails().at(-1).attachment);
  await w.ruf("anfrage",g); const n=w.mails().length; assert.equal((await tu("angenommen",zeile().id)).status,400); assert.equal(w.mails().length,n); // schon vergeben
  assert.equal((await tu("abgelehnt",zeile().id)).status,303); assert.equal(zeile(),undefined); assert.match(w.mails().at(-1).textContent,/book-a-call/);
});
test("Zeitzonen und Umstellung",()=>{
  assert.equal(ortszeit(2027,1,5,16,0,"Europe/Berlin"),Date.UTC(2027,0,5,15)); assert.equal(ortszeit(2027,7,6,16,0,"Europe/Berlin"),Date.UTC(2027,6,6,14));
  assert.equal(ortszeit(2027,7,6,10,0,"America/Cancun"),Date.UTC(2027,6,6,15)); assert.equal(ortszeit(2027,3,28,2,30,"Europe/Berlin"),null);
  const j=Date.UTC(2027,2,26,0), f=freieSlots("de",{jetzt:j,fenster:{de:{5:[["16:00","17:00"]]}}}); assert.deepEqual(f.slice(0,3).map(x=>new Date(x).toISOString().slice(0,16)),["2027-03-26T15:00","2027-03-26T15:15","2027-03-26T15:30"]);
  assert.equal(freieSlots("de",{jetzt:j,fenster:{de:{5:[["16:00","17:00"]]}},sperren:[{von:f[0]+6e5,bis:f[0]+7e5}]}).includes(f[0]),false);
  assert.deepEqual(leseFenster("9:00-10:30, 16.00 - 24:00"),[["09:00","10:30"],["16:00","24:00"]]); for(const x of ["abc","10:00-9:00","10:10-11:00"]) assert.throws(()=>leseFenster(x));
});
test("jede Buchform ist erreichbar und hat eine vollständige Langfassung",()=>{
  const gesehen=new Set(); const geh=(i,a)=>{if(i===FRAGEN.length){const k=auswerten(a)[0].k;if(!gesehen.has(k)){gesehen.add(k);for(const l of ["de","en"]){const t=JSON.stringify(langfassung(a,l));assert.doesNotMatch(t,/undefined|null/)}}return} for(const o of FRAGEN[i].opts) geh(i+1,{...a,[FRAGEN[i].id]:[o.id]})}; geh(0,{});
  assert.deepEqual([...gesehen].sort(),Object.keys(FORMEN).sort());
});
test("Verwaltung: nur mit Passwort, Zeiten wirken im Kalender",async()=>{
  const w=welt(), v=(p,o={})=>worker.fetch(new Request("https://api.test/verwaltung"+p,{redirect:"manual",...o}),w.env), f=x=>({method:"POST",body:new URLSearchParams(x)});
  assert.match(await(await v("")).text(),/Passwort/); assert.match(await(await v("/adressen.csv")).text(),/Passwort/); assert.equal((await v("/zeiten",f({de1:"10:00-11:00"}))).status,200); assert.ok((await w.slots("en")).length);
  assert.equal((await v("/anmelden",f({passwort:"falsch"}))).status,401); const c=(await v("/anmelden",f({passwort:"geheimgeheim"}))).headers.get("set-cookie").split(";")[0];
  const m=(p,x)=>v(p,{...f(x),headers:{cookie:c}}); assert.equal((await m("/zeiten",{de1:"10:00-11:00"})).status,303); assert.equal((await w.slots("en")).length,0); assert.ok((await w.slots("de")).length);
  assert.equal((await m("/zeiten",{de1:"quatsch"})).status,400); assert.match(await(await v("",{headers:{cookie:c}})).text(),/10:00-11:00/);
});
