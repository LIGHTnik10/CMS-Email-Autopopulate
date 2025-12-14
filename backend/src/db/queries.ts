import { getDb, saveDatabase } from "./schema";
import { Advertisement, Settings } from "../types";

function rowToObject(columns: string[], values: any[]): Record<string, any> {
  const obj: Record<string, any> = {};
  columns.forEach((col, i) => {
    obj[col] = values[i];
  });
  return obj;
}

function queryAll(sql: string, params: any[] = []): any[] {
  const db = getDb();
  const stmt = db.prepare(sql);
  if (params.length > 0) {
    stmt.bind(params);
  }
  const results: any[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    results.push(row);
  }
  stmt.free();
  return results;
}

function queryOne(sql: string, params: any[] = []): any | undefined {
  const results = queryAll(sql, params);
  return results[0];
}

function runQuery(
  sql: string,
  params: any[] = [],
): { changes: number; lastId: number } {
  const db = getDb();
  db.run(sql, params);
  const changes = db.getRowsModified();
  const lastIdResult = db.exec("SELECT last_insert_rowid() as id");
  const lastId = (lastIdResult[0]?.values[0]?.[0] as number) || 0;
  saveDatabase();
  return { changes, lastId };
}

// Advertisement queries
export function getAllAds(filters?: {
  status?: string;
  search?: string;
}): Advertisement[] {
  let query = "SELECT * FROM advertisements WHERE 1=1";
  const params: any[] = [];

  if (filters?.status) {
    query += " AND status = ?";
    params.push(filters.status);
  }

  if (filters?.search) {
    query += " AND (title LIKE ? OR client_name LIKE ? OR description LIKE ?)";
    const searchTerm = `%${filters.search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  query += " ORDER BY created_at DESC";

  return queryAll(query, params) as Advertisement[];
}

export function getAdById(id: number): Advertisement | undefined {
  return queryOne("SELECT * FROM advertisements WHERE id = ?", [id]) as
    | Advertisement
    | undefined;
}

export function createAd(
  ad: Omit<Advertisement, "id" | "created_at" | "updated_at">,
): Advertisement {
  const now = new Date().toISOString();
  const { lastId } = runQuery(
    `
    INSERT INTO advertisements (
      title, description, image_url, client_name, client_email,
      start_date, end_date, budget, status, target_audience,
      placement_zone, raw_email, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `,
    [
      ad.title,
      ad.description,
      ad.image_url,
      ad.client_name,
      ad.client_email,
      ad.start_date,
      ad.end_date,
      ad.budget,
      ad.status || "draft",
      ad.target_audience,
      ad.placement_zone,
      ad.raw_email,
      now,
      now,
    ],
  );

  return getAdById(lastId) as Advertisement;
}

export function updateAd(
  id: number,
  ad: Partial<Advertisement>,
): Advertisement | undefined {
  const fields: string[] = [];
  const values: any[] = [];

  const allowedFields = [
    "title",
    "description",
    "image_url",
    "client_name",
    "client_email",
    "start_date",
    "end_date",
    "budget",
    "status",
    "target_audience",
    "placement_zone",
    "raw_email",
  ];

  for (const field of allowedFields) {
    if (field in ad) {
      fields.push(`${field} = ?`);
      values.push((ad as any)[field]);
    }
  }

  if (fields.length === 0) {
    return getAdById(id);
  }

  fields.push("updated_at = ?");
  values.push(new Date().toISOString());
  values.push(id);

  const query = `UPDATE advertisements SET ${fields.join(", ")} WHERE id = ?`;
  runQuery(query, values);

  return getAdById(id);
}

export function deleteAd(id: number): boolean {
  const { changes } = runQuery("DELETE FROM advertisements WHERE id = ?", [id]);
  return changes > 0;
}

// Settings queries
export function getSettings(): Settings {
  const rows = queryAll("SELECT key, value FROM settings") as {
    key: string;
    value: string;
  }[];
  const settings: Settings = { preferred_ai_provider: "openai" };

  for (const row of rows) {
    (settings as any)[row.key] = row.value;
  }

  return settings;
}

export function updateSettings(settings: Partial<Settings>): Settings {
  for (const [key, value] of Object.entries(settings)) {
    if (value !== undefined) {
      runQuery(
        `
        INSERT INTO settings (key, value) VALUES (?, ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value
      `,
        [key, value],
      );
    }
  }

  return getSettings();
}

export function getSetting(key: string): string | undefined {
  const row = queryOne("SELECT value FROM settings WHERE key = ?", [key]) as
    | { value: string }
    | undefined;
  return row?.value;
}
