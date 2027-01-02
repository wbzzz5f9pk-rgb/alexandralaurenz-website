// Tabellen legen sich beim ersten Aufruf selbst an.
const SCHEMA=[
`CREATE TABLE IF NOT EXISTS kontakte(id TEXT PRIMARY KEY,email TEXT NOT NULL UNIQUE,lang TEXT NOT NULL,antworten TEXT NOT NULL,angelegt INTEGER NOT NULL,
  newsletter_text TEXT,newsletter_angefragt INTEGER,newsletter_bestaetigt INTEGER,brevo_am INTEGER,
  ergebnis_offen INTEGER NOT NULL DEFAULT 0,ergebnis_am INTEGER,erinnert_am INTEGER,abgemeldet_am INTEGER,fehler INTEGER NOT NULL DEFAULT 0)`,
`CREATE TABLE IF NOT EXISTS termine(id TEXT PRIMARY KEY,start INTEGER NOT NULL,lang TEXT NOT NULL,name TEXT NOT NULL,email TEXT NOT NULL,mode TEXT NOT NULL,phone TEXT,kontakt TEXT,status TEXT NOT NULL DEFAULT 'gebucht',created INTEGER NOT NULL)`,
// Ein Zeitpunkt kann nur einmal gebucht sein, egal aus welchem Kalender.
`CREATE UNIQUE INDEX IF NOT EXISTS ein_termin ON termine(start) WHERE status='gebucht'`,
`CREATE TABLE IF NOT EXISTS anfragen(id TEXT PRIMARY KEY,start INTEGER NOT NULL,lang TEXT NOT NULL,name TEXT NOT NULL,email TEXT NOT NULL,mode TEXT NOT NULL,phone TEXT,nachricht TEXT,created INTEGER NOT NULL)`,
`CREATE TABLE IF NOT EXISTS sperren(id TEXT PRIMARY KEY,von INTEGER NOT NULL,bis INTEGER NOT NULL,notiz TEXT)`,
`CREATE TABLE IF NOT EXISTS einstellungen(k TEXT PRIMARY KEY,v TEXT NOT NULL)`,
`CREATE TABLE IF NOT EXISTS zugriffe(k TEXT NOT NULL,am INTEGER NOT NULL)`,
`CREATE INDEX IF NOT EXISTS zugriffe_k ON zugriffe(k,am)`];
const fertig=new WeakSet();
export async function db(env){
  if(!fertig.has(env.DB)){await env.DB.batch(SCHEMA.map(s=>env.DB.prepare(s)));fertig.add(env.DB)}
  const q=(sql,...a)=>env.DB.prepare(sql).bind(...a);
  return {
    alle:async(sql,...a)=>(await q(sql,...a).all()).results,
    eins:(sql,...a)=>q(sql,...a).first(),
    los:async(sql,...a)=>(await q(sql,...a).run()).meta.changes
  };
}
