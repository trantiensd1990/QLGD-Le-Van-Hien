import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import type { SQLInputValue } from "node:sqlite";

// Keep local accounts and records outside the project and Vite's public file tree.
export function openDatabase(file?: string) {
  const native = process.getBuiltinModule("node:sqlite") as
    | typeof import("node:sqlite")
    | undefined;
  if (!native) throw new Error("Node.js >=22.13 required");
  if (!file) {
    const home = join(homedir(), ".le-van-hien-ai-studio");
    mkdirSync(home, { recursive: true, mode: 0o700 });
    file = join(home, "portal.sqlite");
  }
  const sqlite = new native.DatabaseSync(file);
  const migrations = join(process.cwd(), "server", "migrations");
  sqlite.exec("PRAGMA busy_timeout = 3000; BEGIN IMMEDIATE;");
  try {
    sqlite.exec("CREATE TABLE IF NOT EXISTS migrations(name TEXT PRIMARY KEY)");
    for (const name of readdirSync(migrations)
      .filter((n) => n.endsWith(".sql"))
      .sort()) {
      if (sqlite.prepare("SELECT name FROM migrations WHERE name=?").get(name))
        continue;
      sqlite.exec(readFileSync(join(migrations, name), "utf8"));
      sqlite.prepare("INSERT INTO migrations(name) VALUES (?)").run(name);
    }
    sqlite.exec("COMMIT");
  } catch (error) {
    sqlite.exec("ROLLBACK");
    sqlite.close();
    throw error;
  }
  return {
    prepare(sql: string) {
      const statement = sqlite.prepare(sql);
      return {
        bind(...args: SQLInputValue[]) {
          return {
            first<T>() {
              return statement.get(...args) as T | undefined;
            },
            run() {
              return { meta: statement.run(...args) };
            },
          };
        },
      };
    },
    close() {
      sqlite.close();
    },
  };
}
export type PortalDB = ReturnType<typeof openDatabase>;
