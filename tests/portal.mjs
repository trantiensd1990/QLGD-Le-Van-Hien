import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openDatabase } from "../server/storage.ts";
import { servePortal } from "../server/portal.ts";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
const dir = mkdtempSync(join(tmpdir(), "lvh-tests-"));
const filename = join(dir, "test.sqlite");
let db = openDatabase(filename);
const pwd = crypto.randomUUID(),
  user = "teacher-a";
async function call(action, extra = {}, status = 200) {
  const request = new Request("http://localhost/api/portal", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username: user, campus: 0, action, ...extra }),
  });
  const res = await servePortal(request, db);
  assert.equal(res.status, status, action + " status " + res.status);
  return await res.json();
}
try {
  const { recovery } = await call("register", { password: pwd });
  assert.ok(recovery);
  await call("register", { password: pwd }, 400);
  await call("login", { password: crypto.randomUUID() }, 401);
  const { key } = await call("login", { password: pwd });
  assert.ok(key);
  const original = [{ type: "classes", id: "one", name: "5A", grade: "5" }];
  await call("write", { records: original, revision: 0 }, 401);
  assert.equal(
    (await call("write", { key, records: original, revision: 0 })).revision,
    1,
  );
  await call("write", { key, records: [], revision: 0 }, 409);
  db.close();
  db = openDatabase(filename);
  assert.deepEqual((await call("read", { key })).records, original);
  for (const campus of [1, 2])
    assert.deepEqual((await call("read", { key, campus })).records, []);
  await call("read", { key, campus: 3 }, 400);
  await call("register", {
    username: "teacher-b",
    password: crypto.randomUUID(),
  });
  await call("read", { username: "teacher-b", key }, 401);
  const next = crypto.randomUUID();
  await call("password", { key, password: next });
  await call("read", { key }, 401);
  const newer = await call("login", { password: next });
  await call("reset", { recovery, password: pwd });
  await call("read", { key: newer.key }, 401);
  await call("reset", { recovery, password: pwd }, 400);
  const renewed = await call("login", { password: pwd });
  assert.deepEqual(renewed.records, original);
  await call("logout", { key: renewed.key });
  await call("read", { key: renewed.key }, 401);
  console.log(
    "OK: SQLite persistence, accounts, conflict checks, campus isolation, password recovery, logout.",
  );
} finally {
  db.close();
  rmSync(dir, { recursive: true, force: true });
}
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: "custom",
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { default: App } = await vite.ssrLoadModule("/src/App.tsx");
  const opening = renderToStaticMarkup(createElement(App));
  assert.ok(
    opening.includes("LÊ VĂN HIẾN") && opening.includes("Dùng tài khoản mẫu"),
  );
  const { default: Dashboard } = await vite.ssrLoadModule("/src/dashboard.tsx");
  const { localData, schools } = await vite.ssrLoadModule("/src/model.ts");
  const { verify, stats, simplify } =
    await vite.ssrLoadModule("/src/sections.ts");
  assert.equal(schools.length, 3);
  assert.equal(simplify("Điểm trường"), "diem truong");
  for (const [campus, name] of schools.entries()) {
    assert.ok(opening.includes(name));
    const session = localData(campus);
    const dashboard = renderToStaticMarkup(
      createElement(Dashboard, { session, setSession() {}, logout() {} }),
    );
    assert.ok(
      dashboard.includes("Sổ đầu bài") &&
        dashboard.includes("Tổng quan") &&
        dashboard.includes("Thống kê"),
    );
    const lesson = session.records.find((r) => r.type === "journal");
    assert.ok(verify({ ...lesson, id: "test" }, session.records));
    assert.ok(
      verify(
        { ...lesson, id: "test", period: "4", absent: "999" },
        session.records,
      ),
    );
    assert.equal(
      verify(
        { ...lesson, id: "test", period: "4", absent: "0" },
        session.records,
      ),
      "",
    );
    assert.equal(
      stats(session.records, lesson.date).length,
      session.records.filter((r) => r.type === "classes").length,
    );
  }
  console.log(
    "OK: login page, dashboard for all three campuses, search, journal and attendance validation.",
  );
} finally {
  await vite.close();
}
