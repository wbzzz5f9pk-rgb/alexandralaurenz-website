// Alle E-Mails an einem Ort. Jede Funktion gibt {subject, html, text} zurück.
import {langfassung} from "./langfassung.js";
import {zeitText, zoneText, DAUER} from "./slots.js";
export const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const GRUEN="#23483b",TEXT="#5b473b";
const P=t=>`<p style="margin:0 0 16px;font-size:16px;line-height:1.65">${t}</p>`;
const H=(t,g)=>`<h2 style="margin:${g?"8px 0 14px":"30px 0 10px"};font:400 ${g?27:20}px/1.3 Georgia,serif;color:${GRUEN}">${t}</h2>`;
const K=(t,u)=>`<p style="margin:26px 0"><a href="${esc(u)}" style="display:inline-block;background:${GRUEN};color:#fff;text-decoration:none;padding:14px 26px;border-radius:999px;font-size:16px">${t}</a></p>`;
const liste=(tag,xs)=>`<${tag} style="margin:0 0 16px;padding-left:22px;font-size:16px;line-height:1.65">${xs.map(x=>`<li style="margin:0 0 6px">${esc(x)}</li>`).join("")}</${tag}>`;
function bausteine(bs){
  let html="",text="";
  for(const b of bs){
    if(b.h){html+=H(esc(b.h),b.gross);text+=`\n${b.h.toUpperCase()}\n`}
    if(b.b){html+=P(`<strong style="color:${GRUEN}">${esc(b.b)}</strong><br>${esc(b.p)}`);text+=`${b.b}: ${b.p}\n\n`}
    else if(b.p){html+=P(esc(b.p));text+=b.p+"\n\n"}
    if(b.ul){html+=liste("ul",b.ul);text+=b.ul.map(x=>"- "+x).join("\n")+"\n\n"}
    if(b.ol){html+=liste("ol",b.ol);text+=b.ol.map((x,i)=>`${i+1}. ${x}`).join("\n")+"\n\n"}
  }
  return {html,text};
}
const ADRESSE="Alexandra Laurenz · c/o Autorenglück UG (haftungsbeschränkt) · Albert-Einstein-Straße 47 · 02977 Hoyerswerda";
function rahmen(lang,subject,html,text,{ab,grund}={}){
  const de=lang!=="en", ende=de?"Herzliche Grüße":"Warm wishes";
  const fuss=(grund?esc(grund)+"<br>":"")+(ab?`<a href="${esc(ab)}" style="color:#7a675a">${de?"Von allen E-Mails abmelden":"Unsubscribe from all emails"}</a><br>`:"")+esc(ADRESSE);
  return {subject,
   html:`<!DOCTYPE html><html lang="${de?"de":"en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head><body style="margin:0;background:#f7f1e7;color:${TEXT};font-family:Helvetica,Arial,sans-serif"><div style="max-width:600px;margin:0 auto;padding:32px 22px 40px"><p style="margin:0 0 26px;font:400 22px/1.2 Georgia,serif;color:${GRUEN}">Alexandra Laurenz</p>${html}${P(`${ende}<br>Alexandra Laurenz`)}<p style="margin:34px 0 0;padding-top:16px;border-top:1px solid #e3d9cc;font-size:12.5px;line-height:1.7;color:#7a675a">${fuss}</p></div></body></html>`,
   text:`${text.trim()}\n\n${ende}\nAlexandra Laurenz\n\n--\n${grund?grund+"\n":""}${ab?(de?"Abmelden: ":"Unsubscribe: ")+ab+"\n":""}${ADRESSE}\n`};
}
// Bewusst ohne Werbung: Diese Mail darf nur die Adresse bestätigen lassen.
export function mailBestaetigen(lang,{link}){
  const de=lang!=="en", s=de?"Bitte bestätige deine E-Mail-Adresse":"Please confirm your email address";
  const a=de?"Hallo,":"Hello,";
  const b=de?"auf meiner Website wurde mit dieser Adresse die lange Fassung der Buchrichtung angefordert und dem Erhalt meines Newsletters zugestimmt. Bitte bestätige, dass du das warst. Danach schicke ich dir dein Ergebnis.":"this address was used on my website to request the long version of a book direction and to agree to receive my newsletter. Please confirm that it was you. I will then send you your result.";
  const c=de?"Wenn du das nicht warst, kannst du diese E-Mail einfach löschen. Ohne Bestätigung schreibe ich dir nicht wieder, und deine Angaben werden nach sieben Tagen gelöscht.":"If it wasn't you, simply delete this email. Without your confirmation I will not write again, and the details are deleted after seven days.";
  const k=de?"E-Mail-Adresse bestätigen":"Confirm email address";
  return rahmen(lang,s,P(a)+P(b)+K(k,link)+P(c),`${a}\n\n${b}\n\n${k}: ${link}\n\n${c}`);
}
const GRUND={
 nl:["Du bekommst diese E-Mail, weil du auf alexandralaurenz.com dein Ergebnis angefordert und dem Newsletter zugestimmt hast.","You are receiving this email because you requested your result on alexandralaurenz.com and agreed to the newsletter."],
 nur:["Du bekommst diese E-Mail, weil du auf alexandralaurenz.com die lange Fassung deines Ergebnisses angefordert hast.","You are receiving this email because you requested the long version of your result on alexandralaurenz.com."]};
export function mailErgebnis(lang,{antworten,termin,ab,newsletter}){
  const de=lang!=="en", bs=bausteine(langfassung(antworten,lang)), s=de?"Die Richtung deines Buches":"The direction of your book";
  const a=de?"Hallo,":"Hello,";
  const b=de?"hier ist die ausführliche Fassung deines Ergebnisses. Sie ist ein erster Kompass und noch kein fertiger Plan.":"here is the full version of your result. Think of it as a first compass, not a finished plan.";
  const h=de?"Lass uns darüber sprechen":"Let's talk about it";
  const c=de?`In einem kostenlosen Probegespräch von ${DAUER} Minuten schauen wir gemeinsam, ob sich diese Richtung für dich richtig anfühlt. Such dir einfach einen Termin aus:`:`In a free ${DAUER}-minute call, we look together at whether this direction feels right for you. Simply choose a time:`;
  const k=de?"Termin mit mir buchen":"Book your call with me";
  return rahmen(lang,s,P(a)+P(b)+bs.html+H(h)+P(c)+K(k,termin),`${a}\n\n${b}\n${bs.text}\n${h.toUpperCase()}\n${c}\n${termin}`,{ab,grund:GRUND[newsletter?"nl":"nur"][de?0:1]});
}
export function mailErinnerung(lang,{form,termin,ab}){
  const de=lang!=="en", s=de?"Wollen wir über dein Buch sprechen?":"Shall we talk about your book?";
  const a=de?"Hallo,":"Hello,";
  const b=de?`vor zwei Tagen habe ich dir die Richtung deines Buches geschickt: „${form}“. Vielleicht ist seitdem eine Frage aufgetaucht, oder du bist dir noch nicht sicher, ob das wirklich deine Geschichte ist.`:`two days ago I sent you the direction of your book: “${form}”. Perhaps a question has come up since then, or you are not yet sure whether this is really your story.`;
  const c=de?`Genau dafür ist das Probegespräch da. Es dauert ${DAUER} Minuten, kostet nichts und verpflichtet dich zu nichts.`:`That is exactly what the introductory call is for. It takes ${DAUER} minutes, costs nothing and commits you to nothing.`;
  const k=de?"Termin aussuchen":"Choose a time";
  return rahmen(lang,s,P(a)+P(esc(b))+P(c)+K(k,termin),`${a}\n\n${b}\n\n${c}\n\n${k}: ${termin}`,{ab,grund:GRUND.nl[de?0:1]});
}
const kanal=(lang,b,video)=>{
  const de=lang!=="en";
  if(b.mode==="phone") return de?`Ich rufe dich an unter ${b.phone}.`:`I will call you on ${b.phone}.`;
  return video?(de?`Wir treffen uns per Video: ${video}`:`We will meet by video: ${video}`):(de?"Wir treffen uns per Video. Den Link schicke ich dir vor dem Gespräch.":"We will meet by video. I will send you the link before the call.");
};
export function mailTermin(lang,b,{absage,video}){
  const de=lang!=="en", z=`${zeitText(b.start,lang)} (${zoneText(lang)})`, s=de?"Dein Probegespräch ist gebucht":"Your call is booked";
  const a=de?`Hallo ${b.name},`:`Hello ${b.name},`;
  const t=de?"ich freue mich auf unser Gespräch:":"I am looking forward to our call:";
  const w=kanal(lang,b,video), c=de?`Plane bitte ${DAUER} Minuten ein. Vorbereiten musst du nichts. Der Termin hängt als Kalenderdatei an.`:`Please allow ${DAUER} minutes. There is nothing to prepare. A calendar file is attached.`;
  const d=de?"Dir kommt etwas dazwischen? Dann sag den Termin hier ab und such dir einen neuen aus:":"Something came up? You can cancel here and choose a new time:";
  return rahmen(lang,s,P(esc(a))+P(t)+P(`<strong style="font-size:19px;color:${GRUEN}">${esc(z)}</strong>`)+P(esc(w))+P(c)+P(`${d} <a href="${esc(absage)}" style="color:${GRUEN}">${de?"Termin absagen":"Cancel the call"}</a>`),`${a}\n\n${t}\n${z}\n\n${w}\n${c}\n\n${d} ${absage}`);
}
export function mailAbsage(lang,b,{termin}){
  const de=lang!=="en", z=`${zeitText(b.start,lang)} (${zoneText(lang)})`, s=de?"Unser Gespräch muss ich leider absagen":"I'm sorry, I have to cancel our call";
  const a=de?`Hallo ${b.name},`:`Hello ${b.name},`;
  const t=de?`unseren Termin am ${z} kann ich leider nicht einhalten. Bitte entschuldige. Such dir gern einen neuen aus:`:`unfortunately I cannot make our call on ${z}. I apologise. Please choose a new time:`;
  const k=de?"Neuen Termin aussuchen":"Choose a new time";
  return rahmen(lang,s,P(esc(a))+P(esc(t))+K(k,termin),`${a}\n\n${t}\n${termin}`);
}
export function mailAnfrage(lang,b){
  const de=lang!=="en", z=`${zeitText(b.start,lang)} (${zoneText(lang)})`, s=de?"Deine Terminanfrage ist angekommen":"I have received your request";
  const a=de?`Hallo ${b.name},`:`Hello ${b.name},`, t=de?"danke für deine Anfrage. Du wünschst dir diese Zeit:":"thank you for your request. This is the time you would like:";
  const c=de?"Ich schaue, ob es bei mir passt, und melde mich per E-Mail bei dir. Der Termin gilt erst, wenn ich ihn bestätigt habe.":"I will check whether it works for me and get back to you by email. The call is only booked once I have confirmed it.";
  return rahmen(lang,s,P(esc(a))+P(t)+P(`<strong style="font-size:19px;color:${GRUEN}">${esc(z)}</strong>`)+P(c),`${a}\n\n${t}\n${z}\n\n${c}`);
}
export function mailAnfrageNein(lang,b,{termin}){
  const de=lang!=="en", z=`${zeitText(b.start,lang)} (${zoneText(lang)})`, s=de?"Deine Wunschzeit klappt leider nicht":"Your preferred time does not work, sorry";
  const a=de?`Hallo ${b.name},`:`Hello ${b.name},`, t=de?`deine Wunschzeit ${z} passt bei mir leider nicht. Vielleicht findest du hier eine andere, oder du schickst mir einen neuen Vorschlag:`:`I'm afraid your preferred time, ${z}, does not work for me. Perhaps you will find another one here, or you can send me a new suggestion:`, k=de?"Andere Zeit aussuchen":"Choose another time";
  return rahmen(lang,s,P(esc(a))+P(esc(t))+K(k,termin),`${a}\n\n${t}\n${termin}`);
}
// Nachricht an Alex selbst.
export function mailAnAlex(art,b,{richtung,verwaltung}={}){
  const z=`${zeitText(b.start,"de")} deutsche Zeit`, c=`${zeitText(b.start,"de","America/Cancun")} Cancún-Zeit`;
  const zeilen=[z,c,`Name: ${b.name}`,`E-Mail: ${b.email}`,b.mode==="phone"?`Telefon: ${b.phone}`:"Per Video",`Sprache: ${b.lang==="en"?"Englisch":"Deutsch"}`];
  if(richtung) zeilen.push(`Buchrichtung aus dem Fragebogen: ${richtung}`);
  if(b.nachricht) zeilen.push(`Nachricht: ${b.nachricht}`);
  if(verwaltung) zeilen.push(`Annehmen oder ablehnen: ${verwaltung}`);
  const s=`${{neu:"Neues Probegespräch",anfrage:"Anfrage für eine Wunschzeit"}[art]||"Abgesagt"}: ${b.name}, ${zeitText(b.start,"de")}`;
  return {subject:s,html:`<div style="font:16px/1.6 Helvetica,Arial,sans-serif">${zeilen.map(x=>esc(x)).join("<br>")}</div>`,text:zeilen.join("\n")};
}
export function ics(b,lang,{video}={}){
  const f=ms=>new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g,""), e=s=>String(s).replace(/([\\;,])/g,"\\$1").replace(/\r?\n/g,"\\n");
  const falte=z=>{let o="",n=0;for(const c of z){const l=new TextEncoder().encode(c).length;if(n+l>73){o+="\r\n ";n=1}o+=c;n+=l}return o};
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Alexandra Laurenz//Termine//DE","METHOD:PUBLISH","BEGIN:VEVENT",`UID:${b.id}@alexandralaurenz.com`,`DTSTAMP:${f(b.created||Date.now())}`,`DTSTART:${f(b.start)}`,`DTEND:${f(b.start+DAUER*60000)}`,
   `SUMMARY:${e(lang==="en"?"Call with Alexandra Laurenz":"Probegespräch mit Alexandra Laurenz")}`,`DESCRIPTION:${e(kanal(lang,b,video))}`,"END:VEVENT","END:VCALENDAR",""].map(falte).join("\r\n");
}
