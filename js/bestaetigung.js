import {T,esc,marke,meldung} from "./hilfen.js";
import {sende} from "./api.js";
const app=document.getElementById("aktion"), a=marke.get("a"), t=marke.get("t"), termin=document.getElementById("zum-termin").getAttribute("href");
const zeige=(h,p,mehr="")=>{app.innerHTML=`<h2 tabindex="-1">${h}</h2><p>${p}</p>${mehr}`};
const buchen=k=>`<a class="knopf" href="${termin}${k?"#t="+encodeURIComponent(t):""}">${T("Termin aussuchen","Choose a time")}</a>`;
const W={
 bestaetigen:{fertig:()=>zeige(T("Danke, das hat geklappt","Thank you, that worked"),T("Deine lange Fassung ist auf dem Weg in dein Postfach. Wenn du magst, such dir gleich einen Termin für unser kostenloses Gespräch aus.","Your long version is on its way to your inbox. If you like, choose a time for our free call right away."),buchen(true))},
 abmelden:{frage:[T("Möchtest du dich abmelden?","Would you like to unsubscribe?"),T("Danach bekommst du weder Newsletter noch Erinnerungen von mir.","You will then receive neither newsletters nor reminders from me."),T("Ja, abmelden","Yes, unsubscribe")],fertig:()=>zeige(T("Du bist abgemeldet","You are unsubscribed"),T("Ich schreibe dir nicht mehr. Alles Gute für dein Buch.","I will not write to you again. All the best for your book."))},
 absagen:{frage:[T("Möchtest du unser Gespräch absagen?","Would you like to cancel our call?"),T("Der Termin wird dann wieder frei.","The time will then become available again."),T("Ja, absagen","Yes, cancel")],fertig:()=>zeige(T("Dein Termin ist abgesagt","Your call is cancelled"),T("Danke, dass du Bescheid gibst. Du kannst dir jederzeit einen neuen aussuchen.","Thank you for letting me know. You can choose a new time whenever you like."),buchen(false))}
};
const w=Object.hasOwn(W,a||"")&&t?W[a]:null;
async function los(){try{await sende(a,{t});w.fertig();app.querySelector("h2").focus()}catch(e){zeige(T("Das hat nicht geklappt","That did not work"),esc(meldung(e)),`<button type="button" class="knopf" id="ja">${T("Noch einmal versuchen","Try again")}</button>`);document.getElementById("ja").onclick=los}}
if(!w) zeige(T("Hier fehlt etwas","Something is missing"),T("Bitte öffne den Link direkt aus deiner E-Mail.","Please open the link directly from your email."));
else if(w.frage){const [h,p,k]=w.frage;zeige(h,p,`<button type="button" class="knopf" id="ja">${k}</button>`);document.getElementById("ja").onclick=e=>{e.target.disabled=true;los()}}
else los();
