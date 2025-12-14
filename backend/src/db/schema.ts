import initSqlJs, { Database as SqlJsDatabase } from "sql.js";
import fs from "fs";
import path from "path";

const dataDir = path.join(__dirname, "../../data");
const dbPath = path.join(dataDir, "ads.db");

let db: SqlJsDatabase;

export async function initializeDatabase(): Promise<void> {
  // Ensure data directory exists
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const SQL = await initSqlJs();

  // Load existing database or create new one
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS advertisements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      image_url TEXT,
      client_name TEXT,
      client_email TEXT,
      start_date TEXT,
      end_date TEXT,
      budget REAL,
      status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'active', 'paused', 'expired')),
      target_audience TEXT,
      placement_zone TEXT,
      raw_email TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    )
  `);

  db.run(`CREATE INDEX IF NOT EXISTS idx_ads_status ON advertisements(status)`);
  db.run(
    `CREATE INDEX IF NOT EXISTS idx_ads_client ON advertisements(client_name)`,
  );
  db.run(
    `CREATE INDEX IF NOT EXISTS idx_ads_dates ON advertisements(start_date, end_date)`,
  );

  // Initialize default settings
  db.run(`INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`, [
    "preferred_ai_provider",
    "openai",
  ]);

  saveDatabase();
}

export function saveDatabase(): void {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

export function getDb(): SqlJsDatabase {
  if (!db) {
    throw new Error(
      "Database not initialized. Call initializeDatabase() first.",
    );
  }
  return db;
}
