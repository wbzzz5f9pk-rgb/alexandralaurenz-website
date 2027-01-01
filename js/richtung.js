// Fragen, Auswertung und Kurzergebnis. Diese Datei nutzen die Website UND der Server (_buchung), damit beide gleich rechnen.
// Jeder Text steht als [deutsch, englisch]. w = Punkte für die neun Buchformen.
export const FORMEN = {
  guide:     {t:["Der Leitfaden","The Guide"], d:["Dein Weg, dein Verfahren, deine Methode: Schritt für Schritt erklärt, sodass andere sie nachgehen können.","Your way of doing things, explained step by step so that others can follow it."]},
  companion: {t:["Der Begleiter","The Companion"], d:["Kurze Texte, die man an schweren Tagen wieder aufschlägt. Jeder trägt einen einzigen Gedanken.","Short pieces a reader returns to on hard days. Each one carries a single thought."]},
  qa:        {t:["Klare Antworten","Straight Answers"], d:["Die Fragen, die man dir immer wieder stellt, endlich in Ruhe beantwortet.","The questions people keep asking you, finally answered properly."]},
  lessons:   {t:["Was ich gelernt habe","Lessons Learned"], d:["Die Einsichten aus deinem Beruf oder deinem Leben, jede getragen von einer Geschichte.","What your work or your life has taught you, each insight carried by one story."]},
  casebook:  {t:["Das Fallbuch","The Casebook"], d:["Begegnungen und Fälle, die dich nicht losgelassen haben, und was jeder von ihnen gezeigt hat.","The cases and encounters that stayed with you, and what each of them showed you."]},
  memoir:    {t:["Ein Kapitel deines Lebens","One Chapter of Your Life"], d:["Eine einzige prägende Zeit, in Szenen erzählt: das Davor, der Wendepunkt, das Danach.","A single defining period, told in scenes: before, the turning point, and after."]},
  life:      {t:["Die Lebensgeschichte","The Life Story"], d:["Von dort, wo du herkommst, bis dahin, wo du heute stehst.","From where you come from to where you stand today."]},
  letters:   {t:["Briefe an einen Menschen","Letters to One Person"], d:["Ein Buch, das sich an jemanden richtet: an dein Kind, einen Klienten oder dein jüngeres Ich.","A book addressed to someone: your child, a client, or your younger self."]},
  novel:     {t:["Wahre Geschichte, erzählt wie ein Roman","True Story, Told Like a Novel"], d:["Was wirklich geschehen ist, mit dem Sog eines Romans und so viel Abstand, wie du brauchst.","What really happened, with the pull of a novel and as much distance as you need."]}
};
export const FRAGEN = [
 {id:"why", max:2, q:["Was soll dieses Buch für dich tun?","What should this book do for you?"], opts:[
  {id:"clients", l:["Meinen Kunden etwas an die Hand geben","Give my clients something to hold on to"], w:{companion:2,guide:2,qa:1}},
  {id:"expert",  l:["Zeigen, was ich kann und weiß","Show what I know"], w:{guide:2,lessons:2,casebook:1}},
  {id:"family",  l:["Meiner Familie etwas hinterlassen","Leave something for my family"], w:{life:2,letters:2,memoir:1}},
  {id:"sense",   l:["Erlebtes in Worte fassen","Put what I have lived into words"], w:{memoir:2,life:1,novel:1}},
  {id:"help",    l:["Menschen helfen, die dort stehen, wo ich einmal stand","Help people who are where I once was"], w:{memoir:1,companion:1,guide:1,letters:1}},
  {id:"legacy",  l:["Das Beste aus meinem Berufsleben bewahren","Keep the best of my working life"], w:{casebook:2,lessons:2}},
  {id:"unsure",  l:["Das weiß ich noch nicht","I don't know yet"], w:{}, solo:true}]},
 {id:"who", max:1, q:["Wenn du dir das fertige Buch vorstellst: Wer hält es in der Hand?","Picture the finished book. Who is holding it?"], opts:[
  {id:"clients", l:["Meine Kunden oder Klienten","My clients or customers"], w:{guide:1,companion:1,qa:1}},
  {id:"mirror",  l:["Jemand, der gerade erlebt, was ich erlebt habe","Someone going through what I went through"], w:{memoir:1,companion:1,letters:1}},
  {id:"around",  l:["Angehörige, die verstehen möchten","A relative or partner who wants to understand"], w:{qa:1,guide:1}},
  {id:"peers",   l:["Menschen aus meinem Fach","People in my field"], w:{casebook:1,lessons:1}},
  {id:"kids",    l:["Meine Kinder, Enkel oder engsten Freunde","My children, grandchildren or closest friends"], w:{life:1,letters:1}},
  {id:"public",  l:["Alle, die gern wahre Geschichten lesen","Anyone who loves a true story"], w:{casebook:1,memoir:1,novel:1}}]},
 {id:"takeaway", max:1, q:["Was bleibt, wenn das Buch zugeklappt wird?","What remains when the book is closed?"], opts:[
  {id:"method",  l:["Ein Weg, dem man folgen kann","A way forward they can follow"], w:{guide:2}},
  {id:"seen",    l:["Das Gefühl, verstanden zu werden","The feeling of being understood"], w:{companion:1,memoir:1,letters:1}},
  {id:"clear",   l:["Ein klares Bild davon, wie etwas funktioniert","A clear picture of how something works"], w:{qa:2,guide:1}},
  {id:"stories", l:["Geschichten, die man weitererzählt","Stories they will retell"], w:{casebook:2,novel:1,memoir:1}},
  {id:"me",      l:["Ein Gefühl dafür, wer ich bin","A sense of who I am"], w:{life:2,letters:1}},
  {id:"courage", l:["Der Mut für einen ersten Schritt","The courage to take a first step"], w:{companion:1,lessons:1,memoir:1}}]},
 {id:"self", max:1, q:["Wie viel von dir steckt im Buch?","How much of you is in the book?"], opts:[
  {id:"none",   l:["Fast nichts. Mein Wissen spricht für sich.","Almost nothing. My knowledge speaks for itself."], w:{guide:1,qa:2,memoir:-2,life:-3,letters:-1}},
  {id:"some",   l:["Ein paar persönliche Geschichten als Beispiele","A few personal stories as examples"], w:{guide:1,lessons:1,companion:1,casebook:1,life:-2}},
  {id:"thread", l:["Meine Geschichte ist der rote Faden","My story is the thread that holds it together"], w:{lessons:2,memoir:1,letters:1}},
  {id:"all",    l:["Alles. Es ist meine Geschichte.","Everything. It is my story."], w:{life:2,memoir:2,novel:1,guide:-1,qa:-1}}]},
 {id:"span", max:1, q:["Stell dir einen Zeitstrahl vor. Wie viel davon soll ins Buch?","Imagine a timeline. How much of it belongs in the book?"], opts:[
  {id:"broad", l:["Der ganze Bogen, von Anfang bis heute","The whole arc, from the beginning until today"], w:{life:3,guide:1,lessons:1}},
  {id:"deep",  l:["Ein Abschnitt, dafür richtig tief","One stretch of it, in real depth"], w:{memoir:2,novel:1,companion:1}},
  {id:"points",l:["Einzelne Momente, die für sich stehen","Single moments that stand on their own"], w:{casebook:2,letters:1,qa:1,companion:1}},
  {id:"open",  l:["Da brauche ich deine Hilfe","This is where I need your help"], w:{}}]},
 {id:"tone", max:2, q:["Wie soll es klingen?","How should it sound?"], opts:[
  {id:"warm",   l:["Warm","Warm"], w:{companion:1,letters:1}},
  {id:"direct", l:["Direkt","Direct"], w:{guide:1,qa:1}},
  {id:"calm",   l:["Ruhig","Calm"], w:{companion:1,life:1}},
  {id:"funny",  l:["Humorvoll","Funny"], w:{casebook:1,lessons:1}},
  {id:"raw",    l:["Schonungslos ehrlich","Raw and honest"], w:{memoir:1,novel:1}},
  {id:"poetic", l:["Literarisch","Literary"], w:{novel:1,letters:1,memoir:1}}]},
 {id:"after", max:1, q:["Was geschieht mit dem fertigen Buch?","What happens to the finished book?"], opts:[
  {id:"private", l:["Es bleibt bei Familie und Freunden","It stays with family and friends"], w:{life:1,letters:1}},
  {id:"give",    l:["Ich gebe es meinen Kunden","I give it to my clients"], w:{guide:1,companion:1,qa:1}},
  {id:"publish", l:["Ich möchte es veröffentlichen","I want to publish it"], w:{memoir:1,lessons:1,casebook:1,novel:1}},
  {id:"open",    l:["Das entscheide ich später","I will decide later"], w:{}}]}
];
// Nur bekannte Antworten übernehmen. Gibt null zurück, wenn eine Frage fehlt.
export function pruefeAntworten(a){
  const out={};
  for(const f of FRAGEN){
    const roh=a&&Array.isArray(a[f.id])?a[f.id]:[];
    const ids=[...new Set(roh)].filter(id=>f.opts.some(o=>o.id===id)).slice(0,f.max);
    if(!ids.length) return null;
    out[f.id]=ids;
  }
  return out;
}
// Die drei besten Formen, jeweils mit den Antworten, die am stärksten dafür sprechen.
export function auswerten(a){
  const p={}, g={};
  for(const k in FORMEN){p[k]=0;g[k]=[]}
  for(const f of FRAGEN) for(const id of a[f.id]||[]){
    const o=f.opts.find(x=>x.id===id); if(!o) continue;
    for(const k in o.w){p[k]+=o.w[k]; if(o.w[k]>0&&f.id!=="tone") g[k].push({f:f.id,o:id,w:o.w[k]})}
  }
  return Object.keys(FORMEN).sort((x,y)=>p[y]-p[x]).slice(0,3)
    .map(k=>({k,gruende:g[k].sort((x,y)=>y.w-x.w).slice(0,3)}));
}
export function label(frage,option,lang){
  const o=FRAGEN.find(f=>f.id===frage).opts.find(x=>x.id===option);
  return o?o.l[lang==="en"?1:0]:"";
}
