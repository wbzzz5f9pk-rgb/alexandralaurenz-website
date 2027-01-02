// Alex' eigene Seite: Termine, Zeiten, Sperrzeiten, E-Mail-Adressen. Zugang nur mit Passwort.
import {esc} from "./mails.js";
import {FORMEN, auswerten} from "../../js/richtung.js";
import {STANDARD, leseFenster, ortszeit, zeitText} from "./slots.js";
const TAGE=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"];
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
async function mac(pw,text){
  const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return hex(await crypto.subtle.sign("HMAC",k,new TextEncoder().encode(text)));
}
const gleich=(a,b)=>{let d=a.length^b.length;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^(b.charCodeAt(i)||0);return d===0};
async function angemeldet(req,pw){
  const m=/(?:^|;\s*)sitzung=(\d+)\.([0-9a-f]{64})/.exec(req.headers.get("cookie")||"");
  return !!m&&Number(m[1])>Date.now()&&gleich(m[2],await mac(pw,"sitzung"+m[1]));
}
const seite=(inhalt,status=200,kopf={})=>new Response(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Verwaltung · Alexandra Laurenz</title><style>
body{margin:0;background:#f7f1e7;color:#4d3c31;font:16px/1.55 "Helvetica Neue",Arial,sans-serif}main{max-width:860px;margin:0 auto;padding:28px 20px 70px}
h1,h2{font-family:Georgia,serif;font-weight:400;color:#23483b}h2{margin:44px 0 8px;padding-top:22px;border-top:1px solid #e3d9cc}p{margin:0 0 14px;max-width:62ch}
input,select,button{font:inherit;color:inherit;padding:9px 11px;border:1px solid #cdbfae;border-radius:6px;background:#fff}button{background:#23483b;border-color:#23483b;color:#fff;cursor:pointer}button.leise{background:none;color:#23483b}
.karte{background:#fff;border:1px solid #e3d9cc;border-radius:8px;padding:14px 16px;margin:0 0 10px;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:center}
.zwei{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:26px}.zwei label{display:grid;grid-template-columns:100px 1fr;gap:10px;align-items:center;margin:0 0 8px}.zwei input{min-width:0}
.reihe{display:flex;flex-wrap:wrap;gap:12px;align-items:end}.reihe label{display:grid;gap:4px;font-size:14px}.meldung{background:#dfeae2;border-left:3px solid #23483b;padding:12px 14px}.fehler{background:#f6dfd8;border-color:#a3402a}
.breit{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:14.5px}td,th{text-align:left;padding:8px 12px 8px 0;border-bottom:1px solid #e3d9cc;white-space:nowrap}small{color:#7a675a}</style></head><body><main>${inhalt}</main></body></html>`,
 {status,headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store","x-frame-options":"DENY","referrer-policy":"same-origin","content-security-policy":"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",...kopf}});
const weiter=(url,kopf={})=>new Response(null,{status:303,headers:{location:url,...kopf}});
const MELDUNG={zeiten:"Deine Zeiten sind gespeichert.",sperre:"Die Sperrzeit ist eingetragen.",frei:"Die Sperrzeit ist gelöscht.",angenommen:"Der Termin steht, und die Person hat eine Bestätigung bekommen.",abgelehnt:"Die Person hat eine E-Mail mit dem Link zum Kalender bekommen.",abgesagt:"Der Termin ist abgesagt, und die Person hat eine E-Mail bekommen.",geloescht:"Die Person ist aus dieser Liste gelöscht."};

export async function verwaltung(req,env,d,{alexSagtAb,entscheideAnfrage,kalenderDaten,bremse}){
  const url=new URL(req.url), pw=env.VERWALTUNG_PASSWORT;
  if(!pw||pw.length<10) return seite("<h1>Noch nicht eingerichtet</h1><p>In Cloudflare fehlt das Passwort VERWALTUNG_PASSWORT (mindestens 10 Zeichen).</p>",503);
  const form=req.method==="POST"?await req.formData().catch(()=>new FormData()):null;
  if(req.method==="POST"&&req.headers.get("origin")&&req.headers.get("origin")!==url.origin) return seite("<h1>Nicht erlaubt</h1>",403);
  if(!await angemeldet(req,pw)){
    let hinweis="";
    if(url.pathname==="/verwaltung/anmelden"&&form){
      try{await bremse()}catch{return seite("<h1>Zu viele Versuche</h1><p>Bitte probier es in einer Stunde noch einmal.</p>",429)}
      if(gleich(await mac("x",String(form.get("passwort")||"")),await mac("x",pw))){
        const bis=Date.now()+30*864e5;
        return weiter("/verwaltung",{"set-cookie":`sitzung=${bis}.${await mac(pw,"sitzung"+bis)}; Path=/verwaltung; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000`});
      }
      hinweis='<p class="meldung fehler">Das Passwort stimmt nicht.</p>';
    }
    return seite(`<h1>Verwaltung</h1>${hinweis}<form method="post" action="/verwaltung/anmelden" class="reihe"><label>Passwort<input type="password" name="passwort" autocomplete="current-password" required autofocus></label><button>Anmelden</button></form>`,hinweis?401:200);
  }
  let fehler="";
  if(form) try{
    const was=url.pathname.slice("/verwaltung/".length), id=String(form.get("id")||"");
    if(was==="zeiten"){
      const f={de:{},en:{}};
      for(const l of ["de","en"]) for(let t=1;t<=7;t++){const x=leseFenster(form.get(l+t));if(x.length)f[l][t]=x}
      await d.los("INSERT INTO einstellungen(k,v) VALUES('fenster',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v",JSON.stringify(f));
    }else if(was==="sperre"){
      const zone=form.get("zone")==="de"?"Europe/Berlin":"America/Cancun";
      const lies=n=>{const m=/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(String(form.get(n)||""));const r=m&&ortszeit(...m.slice(1,6).map(Number),zone);if(!r) throw new Error("Bitte Anfang und Ende vollständig ausfüllen.");return r};
      const von=lies("von"), bis=lies("bis"); if(bis<=von) throw new Error("Das Ende muss nach dem Anfang liegen.");
      await d.los("INSERT INTO sperren(id,von,bis,notiz) VALUES(?,?,?,?)",crypto.randomUUID(),von,bis,String(form.get("notiz")||"").slice(0,80));
    }else if(was==="frei") await d.los("DELETE FROM sperren WHERE id=?",id);
    else if(was==="abgesagt") await alexSagtAb(env,d,id);
    else if(was==="angenommen"||was==="abgelehnt") await entscheideAnfrage(env,d,id,was==="angenommen");
    else if(was==="geloescht") await d.los("DELETE FROM kontakte WHERE id=? AND brevo_am IS NULL",id);
    else if(was==="abmelden") return weiter("/verwaltung",{"set-cookie":"sitzung=; Path=/verwaltung; Max-Age=0; HttpOnly; Secure; SameSite=Strict"});
    if(MELDUNG[was]) return weiter("/verwaltung?ok="+was);
  }catch(e){fehler=e.message}
  const jetzt=Date.now(), {fenster}=await kalenderDaten(d);
  const termine=await d.alle("SELECT * FROM termine WHERE status='gebucht' AND start>? ORDER BY start",jetzt-36e5);
  const anfragen=await d.alle("SELECT * FROM anfragen ORDER BY start");
  const sperren=await d.alle("SELECT * FROM sperren WHERE bis>? ORDER BY von",jetzt);
  const kontakte=await d.alle("SELECT * FROM kontakte ORDER BY angelegt DESC LIMIT 500");
  const stand=k=>k.abgemeldet_am?"abgemeldet":k.newsletter_bestaetigt?"Newsletter":k.newsletter_angefragt?"wartet auf Bestätigung":"ohne Newsletter";
  if(url.pathname==="/verwaltung/adressen.csv"){
    const z=x=>{x=String(x);return '"'+(/^[=+\-@\t\r]/.test(x)?"'":"")+x.replace(/"/g,'""')+'"'};
    return new Response("\ufeff"+[["E-Mail","Sprache","Stand","Buchrichtung","Seit"],...kontakte.map(k=>[k.email,k.lang,stand(k),FORMEN[auswerten(JSON.parse(k.antworten))[0].k].t[0],new Date(k.angelegt).toISOString().slice(0,10)])].map(r=>r.map(z).join(";")).join("\r\n"),{headers:{"content-type":"text/csv; charset=utf-8","content-disposition":"attachment; filename=adressen.csv","cache-control":"no-store"}});
  }
  const beide=ms=>`${esc(zeitText(ms,"de","America/Cancun"))} <small>Cancún</small><br>${esc(zeitText(ms,"de"))} <small>Deutschland</small>`;
  const knopf=(was,id,text)=>`<form method="post" action="/verwaltung/${was}"><input type="hidden" name="id" value="${esc(id)}"><button class="leise">${text}</button></form>`;
  const tage=l=>TAGE.map((t,i)=>{const w=fehler&&form&&form.has(l+(i+1))?form.get(l+(i+1)):((fenster[l]||{})[i+1]||[]).map(x=>x.join("-")).join(", ");return `<label>${t}<input name="${l}${i+1}" value="${esc(w)}" placeholder="frei lassen"></label>`}).join("");
  return seite(`<h1>Verwaltung</h1>${fehler?`<p class="meldung fehler">${esc(fehler)}</p>`:MELDUNG[url.searchParams.get("ok")]?`<p class="meldung">${MELDUNG[url.searchParams.get("ok")]}</p>`:""}
${env.TEST_EMPFAENGER?`<p class="meldung">Testbetrieb: Alle E-Mails gehen nur an ${esc(env.TEST_EMPFAENGER)}.</p>`:""}
<h2>Gebuchte Gespräche</h2>${termine.map(b=>`<div class="karte"><div><strong>${esc(b.name)}</strong> · ${b.mode==="phone"?"Telefon "+esc(b.phone):"Video"} · ${b.lang==="en"?"Englisch":"Deutsch"}<br>${beide(b.start)}<br><small>${esc(b.email)}</small></div>${knopf("abgesagt",b.id,"Absagen und E-Mail schicken")}</div>`).join("")||"<p>Noch keine.</p>"}
<h2>Anfragen für Wunschzeiten</h2>${anfragen.map(b=>`<div class="karte"><div><strong>${esc(b.name)}</strong> · ${b.mode==="phone"?"Telefon "+esc(b.phone):"Video"} · ${b.lang==="en"?"Englisch":"Deutsch"}<br>${beide(b.start)}<br><small>${esc(b.email)}</small>${b.nachricht?`<br>„${esc(b.nachricht)}“`:""}</div><div class="reihe">${knopf("angenommen",b.id,"Annehmen")}${knopf("abgelehnt",b.id,"Ablehnen")}</div></div>`).join("")||"<p>Keine offenen Anfragen.</p>"}
<h2>Deine freien Zeiten</h2><p>Schreib pro Tag auf, wann man dich buchen kann, zum Beispiel <b>16:00-19:00</b>. Mehrere Zeiten trennst du mit einem Komma. Alle 15 Minuten beginnt ein Gespräch von 15 Minuten. Gebuchte Zeiten verschwinden in beiden Kalendern.</p>
<form method="post" action="/verwaltung/zeiten"><div class="zwei"><div><h3>Deutscher Kalender<br><small>deutsche Zeit</small></h3>${tage("de")}</div><div><h3>Englischer Kalender<br><small>Cancún-Zeit</small></h3>${tage("en")}</div></div><p><button>Zeiten speichern</button></p></form>
<h2>Sperrzeiten</h2><p>Reisen, Interviews, freie Tage: In dieser Zeit ist in beiden Kalendern nichts buchbar.</p>${sperren.map(s=>`<div class="karte"><div>${esc(zeitText(s.von,"de","America/Cancun"))} bis ${esc(zeitText(s.bis,"de","America/Cancun"))} <small>Cancún</small>${s.notiz?"<br>"+esc(s.notiz):""}</div>${knopf("frei",s.id,"Löschen")}</div>`).join("")}
<form method="post" action="/verwaltung/sperre" class="reihe"><label>Von<input type="datetime-local" name="von" required></label><label>Bis<input type="datetime-local" name="bis" required></label><label>Uhrzeit gilt für<select name="zone"><option value="en">Cancún</option><option value="de">Deutschland</option></select></label><label>Notiz<input name="notiz" maxlength="80"></label><button>Sperren</button></form>
<h2>E-Mail-Adressen</h2><p>${kontakte.length} insgesamt, davon ${kontakte.filter(k=>stand(k)==="Newsletter").length} auf der Newsletter-Liste. <a href="/verwaltung/adressen.csv">Als Tabelle herunterladen</a></p><div class="breit"><table><tr><th>E-Mail</th><th>Stand</th><th>Buchrichtung</th><th></th></tr>${kontakte.map(k=>`<tr><td>${esc(k.email)}</td><td>${stand(k)}</td><td>${esc(FORMEN[auswerten(JSON.parse(k.antworten))[0].k].t[0])}</td><td>${k.brevo_am?"":knopf("geloescht",k.id,"Löschen")}</td></tr>`).join("")}</table></div>
<form method="post" action="/verwaltung/abmelden" style="margin-top:40px"><button class="leise">Ausloggen</button></form>`,fehler?400:200);
}
