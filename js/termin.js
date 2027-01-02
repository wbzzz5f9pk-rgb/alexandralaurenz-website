import {lang,T,esc,marke,meldung,zeigeOben} from "./hilfen.js";
import {holeSlots,sende} from "./api.js";
const app=document.getElementById("termin"), loc=lang==="en"?"en-GB":"de-DE", datenschutz=document.getElementById("zum-datenschutz").getAttribute("href");
let zone,slots=[],tage={},monat,tag,zeit,eingabe={};
const fm=(o,z=zone)=>new Intl.DateTimeFormat(loc,{timeZone:z,...o});
const schluessel=ms=>new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit"}).format(ms);
const uhr=(ms,z)=>fm({hour:"2-digit",minute:"2-digit",hourCycle:"h23"},z).format(ms);
const hier=Intl.DateTimeFormat().resolvedOptions().timeZone;
const langTag=k=>new Intl.DateTimeFormat(loc,{timeZone:"UTC",weekday:"long",day:"numeric",month:"long"}).format(new Date(k+"T12:00Z"));
// Zeigt die eigene Uhrzeit nur, wenn sie von der Kalenderzeit abweicht.
const beiDir=ms=>{const o={day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"};return fm(o).format(ms)===fm(o,hier).format(ms)?"":`${T("Bei dir ist es dann","In your time zone that is")} ${fm({weekday:"long",hour:"2-digit",minute:"2-digit",hourCycle:"h23"},hier).format(ms)}${T(" Uhr","")}.`};
async function lade(){
  app.innerHTML=`<p class="fb-hinweis" role="status">${T("Ich schaue nach freien Terminen …","Looking for free times …")}</p>`;
  try{const d=await holeSlots(lang);zone=d.zone;slots=d.slots}catch(e){app.innerHTML=`<p class="tk-leer">${esc(meldung(e))}</p>`;return false}
  tage={}; for(const s of slots)(tage[schluessel(s)]||(tage[schluessel(s)]=[])).push(s);
  const ks=Object.keys(tage); if(!tage[tag]){tag=ks[0];zeit=null} if(!slots.includes(zeit)) zeit=null; monat=(tag||schluessel(Date.now())).slice(0,7); return true;
}
function zeige(){
  const ks=Object.keys(tage);
  if(!ks.length){app.innerHTML=`<p class="tk-leer">${T('Im Moment sind alle Termine vergeben. Schreib mir gern an <a href="mailto:kontakt@alexandralaurenz.de">kontakt@alexandralaurenz.de</a>.','All times are taken at the moment. Feel free to write to me at <a href="mailto:kontakt@alexandralaurenz.de">kontakt@alexandralaurenz.de</a>.')}</p>${wunsch()}`;return}
  const [y,m]=monat.split("-").map(Number), leer=(new Date(Date.UTC(y,m-1,1)).getUTCDay()+6)%7, n=new Date(Date.UTC(y,m,0)).getUTCDate();
  const kopf=[...Array(7)].map((_,x)=>`<span aria-hidden="true">${new Intl.DateTimeFormat(loc,{timeZone:"UTC",weekday:"short"}).format(Date.UTC(2024,0,1+x))}</span>`).join("");
  let zellen="<i></i>".repeat(leer);
  for(let d=1;d<=n;d++){const k=`${monat}-${String(d).padStart(2,"0")}`, f=tage[k];zellen+=f?`<button type="button" data-tag="${k}" aria-pressed="${k===tag}" aria-label="${langTag(k)}, ${f.length} ${T("freie Zeiten","free times")}">${d}</button>`:`<i>${d}</i>`}
  const monate=[...new Set(ks.map(k=>k.slice(0,7)))], mi=monate.indexOf(monat);
  app.innerHTML=`<p class="tk-zone">${T("Alle Zeiten in <b>deutscher Zeit</b>","All times in <b>Cancún time</b> (Mexico, UTC−5)")}</p>
  <div class="tk"><div><div class="tk-monat"><button type="button" data-m="${mi-1}" ${mi>0?"":"disabled"} aria-label="${T("Voriger Monat","Previous month")}">←</button><h2 aria-live="polite">${new Intl.DateTimeFormat(loc,{timeZone:"UTC",month:"long",year:"numeric"}).format(Date.UTC(y,m-1,1))}</h2><button type="button" data-m="${mi+1}" ${mi<monate.length-1?"":"disabled"} aria-label="${T("Nächster Monat","Next month")}">→</button></div>
  <div class="tk-tage">${kopf}${zellen}</div></div>
  <div class="tk-rechts">${tage[tag]&&tag.startsWith(monat)?`<h3>${langTag(tag)}</h3><div class="tk-zeiten">${tage[tag].map(s=>`<button type="button" data-zeit="${s}" aria-pressed="${s===zeit}">${uhr(s)}</button>`).join("")}</div>`:`<p class="fb-hinweis">${T("Wähle einen Tag.","Choose a day.")}</p>`}</div></div>
  ${zeit?formular():""}${wunsch()}`;
}
// Eigene Wunschzeit, wenn kein Slot passt
function wunsch(){
  const heute=schluessel(Date.now()), zeiten=[]; for(let m=6*60;m<23*60;m+=15) zeiten.push(String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0"));
  return `<details class="tk-wunsch" ${eingabe.offen?"open":""}><summary>${T("Der richtige Termin ist nicht dabei?","Can't find the right slot?")}<span>${T("Schick mir eine Anfrage für deine Wunschzeit.","Send a request for your preferred time.")}</span></summary>
  <form class="tk-form" data-wunsch novalidate><div class="tk-felder"><label>${T("Tag","Day")}<input type="date" name="datum" min="${heute}" required value="${esc(eingabe.datum)}"></label><label>${T("Uhrzeit (deutsche Zeit)","Time (Cancún time)")}<select name="uhrzeit" required><option value="">${T("Bitte wählen","Please choose")}</option>${zeiten.map(t=>`<option ${t===eingabe.uhrzeit?"selected":""}>${t}</option>`).join("")}</select></label></div>
  ${felder()}<label>${T("Möchtest du mir noch etwas sagen? (freiwillig)","Anything you would like to add? (optional)")}<textarea name="nachricht" rows="3" maxlength="600">${esc(eingabe.nachricht)}</textarea></label>
  <button class="knopf hell">${T("Anfrage schicken","Send request")}</button><p class="fb-meldung" role="alert"></p><p class="fb-klein">${T("Du bekommst eine E-Mail, sobald ich die Zeit bestätigt habe. Mehr zu deinen Daten in der","You will receive an email once I have confirmed the time. More about your data in the")} <a href="${datenschutz}">${T("Datenschutzerklärung","privacy policy")}</a>.</p></form></details>`;
}
function felder(){
  const v=eingabe.mode==="video";
  return `<div class="tk-felder"><label>${T("Dein Name","Your name")}<input name="name" autocomplete="name" maxlength="60" required value="${esc(eingabe.name)}"></label><label>${T("Deine E-Mail-Adresse","Your email address")}<input name="email" type="email" autocomplete="email" maxlength="200" required value="${esc(eingabe.email)}"></label></div>
  <fieldset><legend>${T("Wie möchtest du sprechen?","How would you like to talk?")}</legend><label><input type="radio" name="mode" value="phone" ${v?"":"checked"}> ${T("Am Telefon","By phone")}</label><label><input type="radio" name="mode" value="video" ${v?"checked":""}> ${T("Per Video","By video")}</label></fieldset>
  <label class="tk-tel" ${v?"hidden":""}>${T("Deine Telefonnummer mit Ländervorwahl","Your phone number with country code")}<input name="phone" type="tel" autocomplete="tel" maxlength="25" placeholder="${T("+49 …","+1 …")}" value="${esc(eingabe.phone)}"></label>
  <input class="fb-leer" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">`;
}
function formular(){
  const b=beiDir(zeit);
  return `<form class="tk-form" novalidate><h3 tabindex="-1" id="tk-f">${langTag(schluessel(zeit))}, ${uhr(zeit)}${T(" Uhr","")}</h3><p class="fb-klein">${T("15 Minuten, kostenlos und unverbindlich.","15 minutes, free and without obligation.")} ${esc(b)}</p>
  ${felder()}
  <button class="knopf hell">${T("Gespräch buchen","Book the call")}</button><p class="fb-meldung" role="alert"></p>
  <p class="fb-klein">${T("Ich nutze deine Angaben nur für dieses Gespräch. Mehr dazu in der","I use your details only for this call. More in the")} <a href="${datenschutz}">${T("Datenschutzerklärung","privacy policy")}</a>.</p></form>`;
}
app.addEventListener("click",e=>{
  const b=e.target.closest("button"); if(!b) return;
  if(b.dataset.tag){tag=b.dataset.tag;zeit=null;zeige();app.querySelector(`[data-tag="${tag}"]`).focus()}
  else if(b.dataset.m){monat=[...new Set(Object.keys(tage).map(k=>k.slice(0,7)))][b.dataset.m];zeige()}
  else if(b.dataset.zeit){zeit=Number(b.dataset.zeit);eingabe.offen=false;zeige();const h=document.getElementById("tk-f");h.focus({preventScroll:true});zeigeOben(h.closest("form"))}
});
app.addEventListener("input",e=>{const t=e.target;if(!t.name||t.name==="website")return;eingabe[t.name]=t.value;if(t.name==="mode")t.form.querySelector(".tk-tel").hidden=t.value==="video"});
app.addEventListener("toggle",e=>{if(e.target.matches(".tk-wunsch"))eingabe.offen=e.target.open},true);
app.addEventListener("submit",async e=>{
  e.preventDefault(); const f=e.target,m=f.querySelector(".fb-meldung"),k=f.querySelector("button.knopf"),w=Object.fromEntries(new FormData(f)); m.textContent="";k.disabled=true;
  try{
    if("wunsch" in f.dataset){
      const r=await sende("anfrage",{...w,lang});
      app.innerHTML=`<div class="tk-fertig"><p class="fb-zahl">${T("Angefragt","Requested")}</p><h2 tabindex="-1">${langTag(w.datum)}, ${esc(w.uhrzeit)}${T(" Uhr","")}</h2><p>${T("Danke, deine Anfrage ist bei mir. Ich melde mich per E-Mail, sobald ich die Zeit geprüft habe.","Thank you, your request has reached me. I will email you as soon as I have checked the time.")}${r.mail===false?"":T(" Eine Kopie ist schon unterwegs zu dir."," A copy is already on its way to you.")}</p></div>`;
      app.querySelector("h2").focus({preventScroll:true});zeigeOben(app);return;
    }
    const r=await sende("buchen",{...w,lang,start:zeit,t:marke.get("t")||undefined});
    app.innerHTML=`<div class="tk-fertig"><p class="fb-zahl">${T("Gebucht","Booked")}</p><h2 tabindex="-1">${langTag(schluessel(zeit))}, ${uhr(zeit)}${T(" Uhr","")}</h2><p>${esc(beiDir(zeit))}</p><p>${w.mode==="video"?T("Wir treffen uns per Video.","We will meet by video."):T(`Ich rufe dich an unter ${esc(w.phone)}.`,`I will call you on ${esc(w.phone)}.`)} ${r.mail===false?T("Die Bestätigung per E-Mail konnte ich gerade nicht verschicken, dein Termin steht aber fest. Bitte notier ihn dir.","The confirmation email could not be sent just now, but your booking stands. Please make a note of it."):T("Die Bestätigung mit Kalenderdatei ist unterwegs zu dir.","A confirmation with a calendar file is on its way to you.")}</p><p>${T("Ich freue mich auf dich.","I look forward to talking to you.")}</p></div>`;
    app.querySelector("h2").focus({preventScroll:true});zeigeOben(app);
  }catch(err){
    if(err.message==="belegt"){if(await lade()){zeige();app.insertAdjacentHTML("afterbegin",`<p class="tk-leer" role="alert">${esc(meldung(err))}</p>`);zeigeOben(app)}return}
    m.textContent=meldung(err);k.disabled=false;
  }
});
if(await lade()) zeige();
