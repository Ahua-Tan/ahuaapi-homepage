import { DatabaseSync } from 'node:sqlite'

export function openQueue(file) {
  const db = new DatabaseSync(file)
  db.exec(`PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS jobs (id INTEGER PRIMARY KEY, conversation INTEGER NOT NULL, text TEXT NOT NULL,
      human INTEGER NOT NULL, handoff INTEGER DEFAULT 0, done INTEGER DEFAULT 0, attempts INTEGER DEFAULT 0, due INTEGER DEFAULT 0);
    CREATE INDEX IF NOT EXISTS ready ON jobs(done, due);`)
  const put = db.prepare('INSERT OR IGNORE INTO jobs(id, conversation, text, human) VALUES (?, ?, ?, ?)')
  return {
    add(job) { put.run(job.id, job.conversation, job.text, Number(job.human)) },
    next() { return db.prepare('SELECT * FROM jobs WHERE done=0 AND due<=? ORDER BY human DESC, handoff DESC, id LIMIT 1').get(Date.now()) },
    hasHuman(id) { return !!db.prepare('SELECT 1 FROM jobs WHERE conversation=? AND done=0 AND (human=1 OR handoff=1)').get(id) },
    markHandoff(id) { db.prepare('UPDATE jobs SET handoff=1 WHERE id=?').run(id) },
    finish(id) { db.prepare("UPDATE jobs SET text='',done=1,due=? WHERE id=?").run(Date.now(), id) },
    retry(job) { db.prepare('UPDATE jobs SET attempts=attempts+1,due=? WHERE id=?').run(Date.now() + Math.min(300000, 2000 * 2 ** Math.min(job.attempts, 8)), job.id) },
    prune() { db.prepare('DELETE FROM jobs WHERE done=1 AND due<?').run(Date.now() - 7 * 86400000) },
    close() { db.close() },
  }
}
