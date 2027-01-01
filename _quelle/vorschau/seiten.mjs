// Schreibt zwei Ansichtsseiten für die Vorschau: alle E-Mails und die Verwaltung mit erfundenen Beispieldaten.
import {DatabaseSync} from "node:sqlite"; import fs from "node:fs";
import worker from "../../_buchung/src/worker.js"; import * as M from "../../_buchung/src/mails.js"; import {freieSlots} from "../../_buchung/src/slots.js";
import {FORMEN,auswerten} from "../../js/richtung.js";
const ziel=process.argv[2], W="Vorschau · Alexandra Laurenz";
const A={why:["sense","family"],who:["mirror"],takeaway:["seen"],self:["all"],span:["deep"],tone:["warm","raw"],after:["publish"]};
const s=freieSlots("de")[1], innen=h=>h.replace(/^[\s\S]*?<body[^>]*>/,"").replace(/<\/body>[\s\S]*$/,"").replace(/href="(?!mailto)[^"]*"/g,'href="#top"');
const block=l=>{const de=l==="de",b={id:"x",start:s,lang:l,name:de?"Eva Beispiel":"Eve Example",email:"eva@example.com",mode:"phone",phone:de?"+49 170 0000000":"+1 555 0100"},u="x";return [
 [de?"1. Bestätigung (nur mit Häkchen)":"1. Confirmation (only with the box ticked)",M.mailBestaetigen(l,{link:u})],
 [de?"2. Langes Ergebnis mit Buchungslink":"2. Long result with booking link",M.mailErgebnis(l,{antworten:A,termin:u,ab:u,newsletter:true})],
 [de?"3. Erinnerung nach zwei Tagen":"3. Reminder after two days",M.mailErinnerung(l,{form:FORMEN[auswerten(A)[0].k].t[de?0:1],termin:u,ab:u})],
 [de?"4. Terminbestätigung":"4. Booking confirmation",M.mailTermin(l,b,{absage:u})],
 [de?"5. Wenn du selbst absagst":"5. If you cancel yourself",M.mailAbsage(l,b,{termin:u})]]};
fs.writeFileSync(ziel+"/emails.html",`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>E-Mails · ${W}</title><style>body{margin:0;background:#e6ddd0;color:#4d3c31;font:16px/1.6 Helvetica,Arial,sans-serif}main{max-width:760px;margin:0 auto;padding:28px 18px 60px}h1,h2{font-family:Georgia,serif;font-weight:400;color:#23483b}details{background:#f7f1e7;border-radius:10px;margin:0 0 12px;overflow:hidden}summary{cursor:pointer;padding:16px 20px}summary small{display:block;color:#7a675a}</style></head><body id="top"><main><p><a href="index.html">Zur Website-Vorschau</a></p><h1>Alle E-Mails</h1><p>Mit erfundenen Beispieldaten. Die Links sind hier ohne Funktion.</p>${["de","en"].map(l=>`<h2>${l==="de"?"Deutsch":"Englisch"}</h2>${block(l).map(([t,m])=>`<details><summary>${t}<small>Betreff: ${M.esc(m.subject)}</small></summary>${innen(m.html)}</details>`).join("")}`).join("")}</main></body></html>`);
const roh=new DatabaseSync(":memory:"), st=(q,a=[])=>({bind:(...b)=>st(q,b),all:async()=>({results:roh.prepare(q).all(...a)}),first:async()=>roh.prepare(q).get(...a)??null,run:async()=>({meta:{changes:Number(roh.prepare(q).run(...a).changes)}})});
const env={DB:{prepare:q=>st(q),batch:async x=>{for(const y of x)await y.run()}},SITE_URL:"https://x",VERWALTUNG_PASSWORT:"vorschau-vorschau"}, v=(p,o)=>worker.fetch(new Request("https://x/verwaltung"+p,o),env);
const c=(await v("/anmelden",{method:"POST",body:new URLSearchParams({passwort:"vorschau-vorschau"})})).headers.get("set-cookie").split(";")[0];
roh.prepare("INSERT INTO termine(id,start,lang,name,email,mode,phone,created) VALUES('a',?,'de','Eva Beispiel','eva@example.com','phone','+49 170 0000000',1),('b',?,'en','Sam Example','sam@example.com','video',NULL,1)").run(s,freieSlots("en")[7]);
roh.prepare("INSERT INTO kontakte(id,email,lang,antworten,angelegt,newsletter_angefragt,newsletter_bestaetigt) VALUES('a','eva@example.com','de',?,2,1,1),('b','sam@example.com','en',?,1,NULL,NULL)").run(JSON.stringify(A),JSON.stringify({...A,self:["none"],why:["clients"],span:["open"],who:["clients"],takeaway:["method"],after:["give"],tone:["direct"]}));
const h=await(await v("",{headers:{cookie:c}})).text();
fs.writeFileSync(ziel+"/verwaltung.html",h.replace("<main>",'<main><p><a href="index.html">Zur Website-Vorschau</a></p><p class="meldung">Ansicht mit erfundenen Beispieldaten. Die Knöpfe sind hier ohne Funktion.</p>').replace(/<form method="post" action="[^"]*"/g,'<form onsubmit="return false"').replace('href="/verwaltung/adressen.csv"','href="#"'));
