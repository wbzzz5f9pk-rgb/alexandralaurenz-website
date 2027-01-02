import {FRAGEN,FORMEN,auswerten} from "./richtung.js";
import {lang,i,T,esc,meldung,zeigeOben} from "./hilfen.js";
import {sende} from "./api.js";
// "kaestchen" = leeres Häkchen für den Newsletter · "knoepfe" = zwei Knöpfe, mit oder ohne Newsletter
const NEWSLETTER="kaestchen";
const app=document.getElementById("fragebogen"), termin=document.getElementById("zum-termin").getAttribute("href"), datenschutz=document.getElementById("zum-datenschutz").getAttribute("href");
const KEY="buchrichtung-1"; let z={schritt:0,a:{}};
try{const s=JSON.parse(sessionStorage.getItem(KEY)); if(s&&s.a&&s.schritt<=FRAGEN.length) z=s}catch(e){}
const merke=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(z))}catch(e){}};
const ZUSTIMMUNG=T("Ja, schick mir auch deinen Newsletter: Gedanken zum Schreiben und Neues zu deinen Angeboten, höchstens zweimal im Monat. Dazu eine Erinnerung an das kostenlose Gespräch, falls ich noch keinen Termin habe.","Yes, send me your newsletter too: thoughts on writing and news about your services, no more than twice a month. Plus one reminder about the free call if I have not booked yet.");

function frage(fokus){
  const f=FRAGEN[z.schritt], w=z.a[f.id]||[], n=FRAGEN.length;
  app.innerHTML=`<div class="fb-balken" role="progressbar" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${z.schritt+1}" aria-label="${T("Fortschritt","Progress")}"><i style="width:${(z.schritt+1)/n*100}%"></i></div>
  <p class="fb-zahl">${T("Frage","Question")} ${z.schritt+1} ${T("von","of")} ${n}</p>
  <h2 class="fb-frage" tabindex="-1" id="fb-f">${esc(f.q[i])}</h2>
  <p class="fb-hinweis">${f.max>1?T("Wähle bis zu zwei Antworten.","Choose up to two."):T("Wähle, was am ehesten passt.","Choose what fits best.")}</p>
  <div class="fb-opts" role="group" aria-labelledby="fb-f">${f.opts.map(o=>`<button type="button" class="fb-opt" data-o="${o.id}" aria-pressed="${w.includes(o.id)}">${esc(o.l[i])}</button>`).join("")}</div>
  <div class="fb-nav">${z.schritt?`<button type="button" class="fb-zurueck" data-zurueck>${T("Zurück","Back")}</button>`:"<span></span>"}<button type="button" class="knopf" data-weiter ${w.length?"":"disabled"}>${z.schritt===n-1?T("Ergebnis ansehen","See my result"):T("Weiter","Continue")}</button></div>`;
  if(fokus){document.getElementById("fb-f").focus({preventScroll:true});zeigeOben(app)}
}
const AUSBLICK=[
  [T("Warum das zu dir passt","Why this suits you"),T("Welche deiner Antworten den Ausschlag geben und was sie über dein Buch verraten.","Which of your answers tip the balance and what they say about your book.")],
  [T("Deine Leser","Your readers"),T("Was sie brauchen, womit du sie gewinnst und was sie überblättern würden.","What they need, what wins them over and what they would skip.")],
  [T("So könnte es aufgebaut sein","How it could be built"),T("Ein erster Aufbau in fünf Teilen, vom Einstieg bis zum letzten Kapitel.","A first structure in five parts, from the opening to the final chapter.")],
  [T("Drei Fragen zum Weiterdenken","Three questions to take with you"),T("Sie führen dich zu den Geschichten, mit denen dein Buch beginnt.","They lead you to the stories your book begins with.")]];
function ergebnis(fokus){
  const top=auswerten(z.a), h=FORMEN[top[0].k];
  app.innerHTML=`<p class="fb-zahl">${T("Dein Ergebnis","Your result")}</p><h2 class="fb-form" tabindex="-1" id="fb-f">${esc(h.t[i])}</h2><p class="fb-kurz">${esc(h.d[i])}</p>
  <p class="fb-auch">${T("Auch denkbar:","Also possible:")} ${top.slice(1).map(t=>`<b>${esc(FORMEN[t.k].t[i])}</b>`).join(T(" und "," and "))}</p>
  <div class="fb-lang"><div class="fb-grau">${AUSBLICK.map(([t,d])=>`<h3>${t}</h3><p>${d}</p>`).join("")}</div>
  <form class="fb-mail" novalidate><h3>${T("Hol dir dein ganzes Ergebnis per E-Mail","Get your full result via email")}</h3>
   <p>${T("Oben siehst du, was noch darin steht. Dazu bekommst du den Link zu deinem kostenlosen Probegespräch.","Above you can see what else is in it. It comes with the link to your free introductory call.")}</p>
   <label for="fb-e">${T("Deine E-Mail-Adresse","Your email address")}</label><input id="fb-e" type="email" name="email" autocomplete="email" maxlength="200" required aria-describedby="fb-m">
   <input class="fb-leer" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
   ${NEWSLETTER==="knoepfe"?`<p class="fb-klein">${ZUSTIMMUNG.replace(/^(Ja, schick|Yes, send)/,T("Mit Newsletter: Schick","With newsletter: Send"))}</p><div class="fb-zwei"><button class="knopf hell" value="ja">${T("Ergebnis und Newsletter","Result and newsletter")}</button><button class="knopf rand" value="nein">${T("Nur das Ergebnis","Just the result")}</button></div>`
   :`<label class="fb-haken"><input type="checkbox" name="nl"><span>${ZUSTIMMUNG}</span></label><button class="knopf hell">${T("Ganzes Ergebnis schicken","Send me my full result")}</button>`}
   <p class="fb-meldung" id="fb-m" role="alert"></p>
   <p class="fb-klein">${T("Du kannst dich jederzeit abmelden. Wie ich mit deinen Daten umgehe, steht in der","You can unsubscribe at any time. How I handle your data is explained in the")} <a href="${datenschutz}">${T("Datenschutzerklärung","privacy policy")}</a>.</p></form></div>
  <div class="fb-nav"><button type="button" class="fb-zurueck" data-zurueck>${T("Zurück","Back")}</button><button type="button" class="fb-zurueck" data-neu>${T("Neu beginnen","Start over")}</button></div>`;
  if(fokus){document.getElementById("fb-f").focus({preventScroll:true});zeigeOben(app)}
}
const zeige=f=>{merke(); z.schritt>=FRAGEN.length?ergebnis(f):frage(f)};
app.addEventListener("click",e=>{
  const b=e.target.closest("button"); if(!b) return;
  if(b.dataset.o){
    const f=FRAGEN[z.schritt], o=f.opts.find(x=>x.id===b.dataset.o); let w=(z.a[f.id]||[]).slice();
    if(w.includes(o.id)) w=w.filter(x=>x!==o.id);
    else if(f.max===1||o.solo) w=[o.id];
    else{w=w.filter(x=>!f.opts.find(y=>y.id===x).solo);w.push(o.id);if(w.length>f.max)w.shift()}
    z.a[f.id]=w; merke();
    app.querySelectorAll("[data-o]").forEach(x=>x.setAttribute("aria-pressed",w.includes(x.dataset.o)));
    app.querySelector("[data-weiter]").disabled=!w.length;
  }else if("weiter" in b.dataset){z.schritt++;zeige(true)}
  else if("zurueck" in b.dataset){z.schritt--;zeige(true)}
  else if("neu" in b.dataset){z={schritt:0,a:{}};zeige(true)}
});
app.addEventListener("submit",async e=>{
  e.preventDefault(); const f=e.target, m=f.querySelector("#fb-m"), email=f.email.value.trim();
  const nl=NEWSLETTER==="knoepfe"?!!e.submitter&&e.submitter.value==="ja":f.nl.checked;
  m.textContent=""; if(!/^\S+@\S+\.\S{2,}$/.test(email)){m.textContent=meldung({message:"email"});f.email.focus();return}
  const ks=f.querySelectorAll("button"); ks.forEach(k=>k.disabled=true);
  try{
    const r=await sende("anfordern",{antworten:z.a,email,lang,newsletter:nl,zustimmung:nl?ZUSTIMMUNG:"",website:f.website.value});
    f.innerHTML=r.weg==="bestaetigen"?`<h3 tabindex="-1">${T("Noch ein Klick","One more click")}</h3><p>${T(`Ich habe dir eine E-Mail an <b>${esc(email)}</b> geschickt. Bestätige darin kurz deine Adresse, dann kommt deine lange Fassung sofort.`,`I have sent an email to <b>${esc(email)}</b>. Confirm your address there and your long version will follow right away.`)}</p><p class="fb-klein">${T("Nichts angekommen? Schau bitte auch im Spam-Ordner nach.","Nothing there? Please check your spam folder too.")}</p>`
    :`<h3 tabindex="-1">${T("Deine lange Fassung ist unterwegs","Your long version is on its way")}</h3><p>${T(`Schau in dein Postfach <b>${esc(email)}</b>, auch in den Spam-Ordner. Du kannst deinen Termin auch gleich hier aussuchen.`,`Check your inbox <b>${esc(email)}</b>, and your spam folder too. You can also choose a time for our call right here.`)}</p><a class="knopf hell" href="${termin}">${T("Probegespräch buchen","Book your call")}</a>`;
    f.querySelector("h3").focus();
  }catch(err){m.textContent=meldung(err);ks.forEach(k=>k.disabled=false)}
});
const start=document.getElementById("start"), einleitung=document.getElementById("einleitung");
const oeffne=f=>{einleitung.hidden=true;app.hidden=false;zeige(f)};
start.addEventListener("click",()=>oeffne(true));
if(z.schritt>0) oeffne(false); // angefangen: dort weitermachen
