export const lang=document.documentElement.lang==="en"?"en":"de", i=lang==="en"?1:0;
export const T=(de,en)=>i?en:de;
export const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
export const marke=new URLSearchParams(location.hash.slice(1));
const MAIL="kontakt@alexandralaurenz.de";
export const FEHLER={
  email:T("Bitte prüf deine E-Mail-Adresse.","Please check your email address."),
  name:T("Bitte trag deinen Namen ein, ohne Links.","Please enter your name, without links."),
  telefon:T("Bitte trag deine Telefonnummer mit Ländervorwahl ein.","Please enter your phone number with country code."),
  wunschzeit:T("Bitte wähle einen Tag und eine Uhrzeit, die noch mindestens zwei Stunden entfernt ist.","Please choose a day and a time at least two hours from now."),
  belegt:T("Dieser Termin wurde gerade vergeben. Bitte such dir einen anderen aus.","This time has just been taken. Please choose another one."),
  zu_oft:T("Das waren zu viele Versuche. Bitte probier es in einer Stunde noch einmal.","That was too many attempts. Please try again in an hour."),
  link:T("Dieser Link ist abgelaufen oder ungültig.","This link has expired or is not valid."),
  vorbei:T("Dieser Termin ist schon vorbei.","This call has already taken place."),
  technik:T(`Das hat gerade nicht geklappt. Bitte probier es später noch einmal oder schreib mir an ${MAIL}.`,`That did not work just now. Please try again later or write to me at ${MAIL}.`)
};
export const meldung=e=>FEHLER[e.message]||FEHLER.technik;
export const zeigeOben=el=>{const r=el.getBoundingClientRect(); if(r.top<0||r.top>innerHeight*.5) window.scrollBy({top:r.top-24,behavior:"smooth"})};
