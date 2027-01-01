// Langes Ergebnis für die E-Mail. Jeder Text als [deutsch, englisch].
import {FORMEN, auswerten, label} from "../../js/richtung.js";

const LANG = {
 guide:{
  was:["Ein Leitfaden führt von einem Ausgangspunkt zu einem Ziel. Wer ihn liest, soll am Ende etwas können, was vorher nicht ging. Deshalb beginnt er beim Problem deiner Leser und nicht bei deinem Lebenslauf. Deine Erfahrung zeigt sich darin, dass du weißt, wo andere stolpern.",
       "A guide leads from a starting point to a goal. Whoever reads it should be able to do something at the end that they could not do before. That is why it begins with your readers' problem and not with your CV. Your experience shows in knowing exactly where others stumble."],
  bau:[["Der Ausgangspunkt: Wo stehen deine Leser, und was haben sie schon versucht?","Die Idee hinter deinem Weg, in einem kurzen Kapitel","Die einzelnen Schritte, je ein Kapitel mit Beispiel und Übung","Was tun, wenn es hakt?","Ein Ausblick: Wie geht es nach dem Buch weiter?"],
       ["The starting point: where are your readers, and what have they already tried?","The idea behind your approach, in one short chapter","The steps themselves, one chapter each, with an example and something to do","What to do when things get stuck","A look ahead: what comes after the book?"]],
  fragen:[["Welchen Schritt überspringen fast alle, und was passiert dann?","Was erklärst du immer wieder auf dieselbe Weise, weil es so am besten funktioniert?","Woran merkt jemand, dass es geklappt hat?"],
          ["Which step does almost everyone skip, and what happens then?","What do you always explain in the same way, because it works best like that?","How does someone know that it has worked?"]],
  wenn:["Passt besser, wenn es dir vor allem darum geht, dass andere etwas nachmachen können.","The better choice if what matters most is that others can do it themselves."]},
 companion:{
  was:["Ein Begleiter wird nicht von vorn nach hinten gelesen. Man schlägt ihn auf, wenn man ihn braucht. Jeder Text ist kurz, steht für sich und endet mit einem Gedanken, den man durch den Tag tragen kann. Die Kunst liegt im Weglassen.",
       "A companion is not read from front to back. You open it when you need it. Every piece is short, stands on its own and ends with a thought you can carry through the day. The craft lies in what is left out."],
  bau:[["Ein Vorwort, das sagt: Du bist hier richtig","Texte für den Anfang, wenn alles schwerfällt","Texte für die Mitte, wenn die Kraft nachlässt","Texte für gute Tage, damit sie bleiben","Ein leiser Schluss, der die Tür offen lässt"],
       ["A foreword that says: you are in the right place","Pieces for the beginning, when everything is hard","Pieces for the middle, when strength runs low","Pieces for good days, so that they last","A quiet ending that leaves the door open"]],
  fragen:[["Welchen Satz hättest du selbst an einem schweren Tag gebraucht?","In welchem Moment greift jemand nach diesem Buch?","Was sagst du Menschen, die kurz davor sind aufzugeben?"],
          ["Which sentence did you need yourself on a hard day?","At what moment does someone reach for this book?","What do you say to people who are about to give up?"]],
  wenn:["Passt besser, wenn dein Buch trösten und stärken soll, statt etwas zu erklären.","The better choice if your book should comfort and strengthen rather than explain."]},
 qa:{
  was:["Dieses Buch ist aus Fragen gebaut, und zwar aus den echten. Den vorsichtigen, den peinlichen, denen, die erst beim Hinausgehen kommen. Jede bekommt eine ehrliche Antwort. Wer wenig Zeit hat oder mitten in einer Sorge steckt, findet hier schnell, was er sucht.",
       "This book is built from questions, and from the real ones: the careful ones, the embarrassing ones, the ones that only come up on the way out of the door. Each gets an honest answer. A reader with little time or a pressing worry finds what they need quickly."],
  bau:[["Die Frage, mit der alle anfangen","Die Grundlagen: Was muss man wissen, um den Rest zu verstehen?","Die praktischen Fragen aus dem Alltag","Die Fragen, die sich kaum jemand zu stellen traut","Was du selbst noch nicht beantworten kannst"],
       ["The question everyone starts with","The basics: what do you need to know to understand the rest?","The practical questions of everyday life","The questions hardly anyone dares to ask","What you cannot answer yet yourself"]],
  fragen:[["Welche drei Fragen hörst du jede Woche?","Welche falsche Antwort hält sich am hartnäckigsten?","Welche Frage wird dir nie gestellt, obwohl sie wichtig wäre?"],
          ["Which three questions do you hear every week?","Which wrong answer is the hardest to get rid of?","Which important question does nobody ever ask you?"]],
  wenn:["Passt besser, wenn deine Leser konkrete Fragen mitbringen und schnell Klarheit wollen.","The better choice if your readers arrive with concrete questions and want clarity quickly."]},
 lessons:{
  was:["Hier verbinden sich Wissen und Leben. Jedes Kapitel beginnt mit etwas, das dir passiert ist, und endet mit dem, was du daraus mitgenommen hast. So liest man deine Einsichten nicht als Ratschlag, sondern versteht, woher sie kommen. Genau das macht sie glaubwürdig.",
       "This is where knowledge and life meet. Each chapter begins with something that happened to you and ends with what you took from it. Readers do not receive your insights as advice. They see where they come from, and that is what makes them credible."],
  bau:[["Der Moment, in dem du gemerkt hast, dass du umdenken musst","Sechs bis zehn Einsichten, jede mit ihrer Geschichte","Ein Kapitel über einen Irrtum, der dich viel gekostet hat","Was du heute anders machen würdest","Was du weitergeben möchtest"],
       ["The moment you realised you had to think differently","Six to ten insights, each with its story","A chapter about a mistake that cost you dearly","What you would do differently today","What you want to pass on"]],
  fragen:[["Welche Überzeugung hast du im Lauf der Jahre aufgegeben?","Welcher Fehler hat dir am meisten beigebracht?","Was würdest du jemandem sagen, der heute an deiner Stelle anfängt?"],
          ["Which belief have you given up over the years?","Which mistake taught you the most?","What would you tell someone starting out in your place today?"]],
  wenn:["Passt besser, wenn dein Wissen und dein Leben sich nicht trennen lassen.","The better choice if your knowledge and your life cannot be separated."]},
 casebook:{
  was:["Ein Fallbuch erzählt von Menschen und Situationen, denen du begegnet bist. Jeder Fall ist eine eigene kleine Geschichte mit Spannung, Wendung und Ende. Dein Fachwissen läuft leise mit. Namen und Details werden so verändert, dass niemand sich wiederfinden muss.",
       "A casebook tells of people and situations you have come across. Each case is a small story of its own, with tension, a turn and an ending. Your expertise runs quietly alongside. Names and details are changed so that nobody has to recognise themselves."],
  bau:[["Der Fall, der alles verändert hat","Fünf bis acht weitere Fälle, jeder mit einer anderen Frage","Dazwischen kurze Einblicke: Wie arbeitest du, was denkst du dabei?","Ein Fall, der offen geblieben ist","Was alle Fälle gemeinsam haben"],
       ["The case that changed everything","Five to eight more cases, each raising a different question","Short glimpses in between: how you work and what goes through your mind","A case that was never resolved","What all the cases have in common"]],
  fragen:[["Welcher Fall fällt dir als Erstes ein, und warum gerade der?","Wann hast du dich gründlich geirrt?","Was würden Außenstehende an deiner Arbeit nie vermuten?"],
          ["Which case comes to mind first, and why that one?","When were you thoroughly wrong?","What would outsiders never suspect about your work?"]],
  wenn:["Passt besser, wenn du lieber von anderen erzählst als von dir selbst.","The better choice if you would rather tell other people's stories than your own."]},
 memoir:{
  was:["Du erzählst nicht dein ganzes Leben, sondern die Zeit, die es verändert hat. Gerade durch diese Begrenzung entsteht Nähe: Wir sind mit dir im Raum, hören, was gesagt wurde, und spüren, was auf dem Spiel stand. Alles, was davor und danach war, kommt nur vor, wenn es diese Zeit erhellt.",
       "You do not tell your whole life, but the time that changed it. That limit is what creates closeness: we are in the room with you, we hear what was said and feel what was at stake. Whatever came before or after appears only where it sheds light on that time."],
  bau:[["Eine Szene mitten aus dem Geschehen","Das Davor: Wer warst du, bevor es begann?","Die Zuspitzung, Schritt für Schritt","Der Wendepunkt","Wo du heute stehst, und mit welchem Blick du zurückschaust"],
       ["A scene from the middle of it all","Before: who were you when it began?","The build-up, step by step","The turning point","Where you stand today, and how you look back on it"]],
  fragen:[["Welches Bild siehst du zuerst, wenn du an diese Zeit denkst?","Ab wann gab es kein Zurück mehr?","Wer außer dir kommt darin vor, und wie offen möchtest du über diese Menschen schreiben?"],
          ["Which image do you see first when you think of that time?","At what point was there no going back?","Who else appears in it, and how openly do you want to write about them?"]],
  wenn:["Passt besser, wenn es eine Zeit gibt, um die deine Gedanken immer wieder kreisen.","The better choice if there is one period your thoughts keep returning to."]},
 life:{
  was:["Eine Lebensgeschichte spannt den ganzen Bogen. Damit daraus kein Lebenslauf wird, braucht sie einen roten Faden: eine Frage, eine Sehnsucht, einen Ort, zu dem alles zurückführt. Wir wählen die Stationen aus, die diesen Faden sichtbar machen, und lassen die anderen in Ruhe.",
       "A life story spans the whole arc. To keep it from becoming a CV, it needs a thread: a question, a longing, a place that everything leads back to. We choose the stations that make this thread visible and leave the others in peace."],
  bau:[["Herkunft: das Haus, die Menschen, die Gerüche der Kindheit","Aufbruch: das erste Mal auf eigenen Füßen","Die großen Entscheidungen und ihr Preis","Verluste und Neuanfänge","Heute: Was bleibt, und was soll weitergehen?"],
       ["Origins: the house, the people, the smells of childhood","Setting out: on your own feet for the first time","The big decisions and what they cost","Losses and new beginnings","Today: what remains, and what should carry on?"]],
  fragen:[["Welche Geschichte erzählt man in deiner Familie immer wieder?","An welchen Ort würdest du noch einmal zurückgehen?","Was soll jemand über dich wissen, der dich nie kennengelernt hat?"],
          ["Which story is told again and again in your family?","Which place would you go back to one more time?","What should someone know about you who never had the chance to meet you?"]],
  wenn:["Passt besser, wenn die Menschen nach dir das Ganze kennen sollen.","The better choice if the people after you should know the whole of it."]},
 letters:{
  was:["Ein Brief hat immer ein Gegenüber. Deshalb klingt ein Buch aus Briefen sofort persönlich, auch für Leser, die gar nicht gemeint sind. Du kannst springen, zweifeln, etwas zurücknehmen. Und du kannst Dinge sagen, für die es am Küchentisch nie den richtigen Moment gab.",
       "A letter always has someone on the other side. That is why a book of letters sounds personal at once, even to readers it was not meant for. You can jump, doubt, take something back. And you can say things for which there was never a right moment at the kitchen table."],
  bau:[["Der erste Brief: Warum schreibe ich dir?","Briefe über das, was war","Briefe über das, was ich nie gesagt habe","Briefe über das, was ich dir wünsche","Der letzte Brief"],
       ["The first letter: why I am writing to you","Letters about what was","Letters about what I never said","Letters about what I wish for you","The last letter"]],
  fragen:[["An wen würdest du den ersten Brief schreiben?","Was hast du diesem Menschen nie gesagt?","Wann soll dieser Mensch das Buch lesen: jetzt oder in zwanzig Jahren?"],
          ["Who would you write the first letter to?","What have you never told this person?","When should they read the book: now, or in twenty years?"]],
  wenn:["Passt besser, wenn du beim Erzählen ein bestimmtes Gesicht vor dir siehst.","The better choice if you see one particular face before you when you tell your story."]},
 novel:{
  was:["Manche Geschichten lassen sich leichter erzählen, wenn man einen Schritt zurücktritt. Du bekommst einen anderen Namen, der Ort vielleicht auch, und die Wahrheit darunter bleibt. Das schützt dich und andere. Und es erlaubt Mittel, die ein Sachbericht nicht hat: Spannung, Dialoge, Perspektivwechsel.",
       "Some stories are easier to tell from one step back. You are given another name, perhaps the place is too, and the truth underneath remains. That protects you and others. It also allows for things a factual account cannot do: suspense, dialogue, a change of perspective."],
  bau:[["Ein Anfang, der sofort hineinzieht","Die Hauptfigur und was sie unbedingt will","Was sich ihr in den Weg stellt","Der Punkt, an dem alles kippt","Ein Ende, das wahr ist, auch wenn es erfunden sein darf"],
       ["An opening that draws the reader in at once","The main character and what they want above all","What stands in the way","The point where everything tips","An ending that is true, even if it may be invented"]],
  fragen:[["Was muss genau so bleiben, wie es war?","Was soll auf keinen Fall erkennbar sein?","Aus wessen Augen würdest du die Geschichte erzählen?"],
          ["What has to stay exactly as it was?","What must never be recognisable?","Through whose eyes would you tell the story?"]],
  wenn:["Passt besser, wenn du Abstand brauchst oder andere schützen möchtest.","The better choice if you need distance or want to protect others."]}
};
const LESER = {
 clients:["Deine Kunden kennen dich schon. Das Buch darf deshalb dort weitermachen, wo euer Gespräch aufhört, und muss dich nicht erst vorstellen.","Your clients already know you. The book can pick up where your conversations end and does not need to introduce you first."],
 mirror:["Dein Leser steckt mittendrin. Er braucht keine Belehrung, sondern jemanden, der weiß, wie sich das anfühlt. Deshalb zählt jedes ehrliche Detail mehr als jeder kluge Satz.","Your reader is in the middle of it. They do not need a lecture, but someone who knows what it feels like. Every honest detail counts for more than any clever sentence."],
 around:["Angehörige lesen mit Sorge und oft mit schlechtem Gewissen. Ein gutes Buch nimmt ihnen beides ein Stück ab und erklärt ohne Vorwurf.","Relatives read with worry and often with a guilty conscience. A good book eases both a little and explains without blame."],
 peers:["Menschen aus deinem Fach erkennen sofort, ob jemand wirklich weiß, wovon er spricht. Hier darfst du genau sein und Grundlagen voraussetzen.","People in your field can tell at once whether someone knows what they are talking about. Here you can be precise and take the basics for granted."],
 kids:["Für die Menschen, die dir am nächsten sind, zählen die kleinen Dinge: Redewendungen, Gerüche, der Name des Hundes. Was Fremde überblättern würden, ist hier der Schatz.","For the people closest to you, the small things matter: turns of phrase, smells, the name of the dog. What strangers would skip is the treasure here."],
 public:["Wer dich nicht kennt, bleibt nur, wenn die erste Seite ihn hält. Deshalb beginnen wir mit einer Szene und erklären später.","Readers who do not know you will only stay if the first page holds them. That is why we begin with a scene and explain later."]
};
const TIEFE = {
 broad:["Du möchtest den ganzen Bogen erzählen. Das gibt deinem Buch Weite. Der Preis dafür ist, dass wir an vielen Stellen nur kurz verweilen können. Umso wichtiger ist die Auswahl.","You want to tell the whole arc. That gives your book breadth. The price is that we can only pause briefly in many places, which makes the selection all the more important."],
 deep:["Du möchtest tief eintauchen statt viel abzudecken. Das ist oft die stärkere Wahl, denn Leser erinnern sich an Szenen und nicht an Zusammenfassungen.","You want to dive deep rather than cover a lot. That is often the stronger choice, because readers remember scenes and not summaries."],
 points:["Du denkst in einzelnen Momenten. Das macht das Lesen leicht und das Erzählen auch. Gemeinsam finden wir heraus, was diese Momente verbindet.","You think in single moments. That makes it easy to read and easy to tell. Together we find out what connects these moments."],
 open:["Wie weit der Bogen reichen soll, ist noch offen, und das darf es sein. Ein Buch kann viel abdecken oder tief gehen, selten beides zugleich. Im Gespräch merken wir schnell, wo du ins Erzählen kommst.","How wide the arc should be is still open, and that is fine. A book can cover a lot or go deep, rarely both at once. In conversation we will soon notice where your story starts to flow."]
};
const ICH = {
 none:["Du bleibst im Hintergrund. Trotzdem wird man hören, dass da ein Mensch mit Haltung spricht.","You stay in the background. Readers will still hear a person with a point of view."],
 some:["Ein paar persönliche Geschichten genügen, um Vertrauen zu schaffen. Sie stehen dort, wo sie dem Leser helfen.","A few personal stories are enough to build trust. They appear where they help the reader."],
 thread:["Deine Geschichte hält alles zusammen. Sie gibt dem Buch eine Bewegung, der man folgen möchte.","Your story holds everything together. It gives the book a movement that readers want to follow."],
 all:["Es ist deine Geschichte. Deshalb entscheidest du auch, was darin nicht vorkommt.","It is your story. That is why you also decide what is not in it."]
};
const DANACH = {
 private:["Da das Buch im privaten Kreis bleibt, kannst du offener erzählen und Namen stehen lassen.","As the book stays in a private circle, you can speak more openly and leave names as they are."],
 give:["Ein Buch, das du selbst überreichst, darf schlank sein. Es soll gelesen werden und nicht beeindrucken.","A book you hand over yourself can be slim. It is meant to be read, not to impress."],
 publish:["Für eine Veröffentlichung klären wir früh, wer erkennbar sein darf und wo das Buch später stehen soll.","For publication, we clarify early who may be recognisable and where the book should find its place."],
 open:["Ob du veröffentlichst, musst du jetzt nicht wissen. Wir schreiben so, dass dir beide Wege offenstehen.","You do not need to know yet whether you will publish. We write in a way that keeps both paths open."]
};
// Baut das lange Ergebnis als einfache Bausteine (Überschrift, Absatz, Liste). mails.js macht daraus HTML und Text.
export function langfassung(a,lang){
  const i=lang==="en"?1:0, top=auswerten(a), haupt=top[0], L=LANG[haupt.k];
  const gruende=haupt.gruende.map(g=>label(g.f,g.o,lang));
  const toene=(a.tone||[]).map(t=>label("tone",t,lang).toLowerCase());
  const b=[
   {h:FORMEN[haupt.k].t[i],gross:true},
   {p:FORMEN[haupt.k].d[i]},{p:L.was[i]}];
  if(gruende.length) b.push({h:["Warum das zu dir passt","Why this suits you"][i]},{p:["Dafür sprechen vor allem diese Antworten:","These answers point to it most clearly:"][i]},{ul:gruende});
  b.push({p:ICH[a.self[0]][i]},
   {h:["Deine Leser","Your readers"][i]},{p:LESER[a.who[0]][i]},{p:DANACH[a.after[0]][i]},
   {h:["Tiefe und Ton","Depth and tone"][i]},{p:TIEFE[a.span[0]][i]},
   {p:[`Klingen soll es ${toene.join(" und ")}. Das ist ein guter Anfang für die Stimme deines Buches.`,`It should sound ${toene.join(" and ")}. That is a good starting point for the voice of your book.`][i]},
   {h:["So könnte es aufgebaut sein","How it could be built"][i]},{ol:L.bau[i]},
   {h:["Zwei andere Wege","Two other paths"][i]});
  for(const t of top.slice(1)) b.push({b:FORMEN[t.k].t[i],p:FORMEN[t.k].d[i]+" "+LANG[t.k].wenn[i]});
  b.push({h:["Drei Fragen zum Weiterdenken","Three questions to take with you"][i]},
   {p:["Du musst sie nicht schriftlich beantworten. Nimm sie einfach mit in den Tag.","You do not need to write anything down. Just let them keep you company for a day."][i]},{ul:L.fragen[i]});
  return b;
}
