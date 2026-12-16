import { z } from "zod";
import type { PortalDB } from "./storage.ts";

// Development sessions never leave this server process except for the random session ID.
const sessions = new Map<
  string,
  { owner: string; expires: number; salt: string }
>();
function authenticated(key: string | undefined, owner: string, salt: string) {
  if (!key) return false;
  const session = sessions.get(key);
  if (
    !session ||
    session.owner !== owner ||
    session.salt !== salt ||
    session.expires <= Date.now()
  )
    return false;
  return true;
}
function invalidate(owner: string) {
  for (const [id, session] of sessions)
    if (session.owner === owner || session.expires <= Date.now())
      sessions.delete(id);
}

const encode = (s: string) => new TextEncoder().encode(s);
function toHex(data: ArrayBuffer) {
  return Array.from(new Uint8Array(data), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
}
function random() {
  return toHex(crypto.getRandomValues(new Uint8Array(32)).buffer);
}
async function derive(secret: string, salt: string) {
  const material = await crypto.subtle.importKey(
    "raw",
    encode(secret),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return toHex(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        hash: "SHA-256",
        salt: encode(salt),
        iterations: 600000,
      },
      material,
      256,
    ),
  );
}
function equal(a: string, b: string) {
  if (a.length !== b.length) return false;
  let v = 0;
  for (let i = 0; i < a.length; i++) v |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return v === 0;
}
const fields = z
  .object({
    id: z.string().min(1).max(60),
    name: z.string().min(1).max(160),
    type: z.enum([
      "classes",
      "teachers",
      "students",
      "schedule",
      "journal",
      "library",
      "news",
      "plans",
    ]),
  })
  .catchall(z.string().max(6000));
const shape = z.object({
  action: z.enum([
    "register",
    "login",
    "read",
    "write",
    "password",
    "reset",
    "logout",
  ]),
  campus: z.number().int().min(0).max(2),
  username: z.string().trim().min(3).max(40),
  password: z.string().min(1).max(128).optional(),
  recovery: z.string().max(100).optional(),
  key: z.string().length(64).optional(),
  revision: z.number().int().nonnegative().optional(),
  records: z.array(fields).max(4000).optional(),
});
type Account = {
  recovery: string | null;
  username: string;
  credential: string;
  salt: string;
  last_failure: number;
  failures: number;
};
function send(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
function fail(error: string, status = 400) {
  return send({ error }, status);
}
export async function servePortal(req: Request, db: PortalDB) {
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail("Yêu cầu không hợp lệ.", 403);
  const raw = await req.text();
  if (encode(raw).length > 1600000)
    return fail("Dữ liệu đã vượt giới hạn lưu của một điểm trường.");
  let input;
  try {
    input = shape.parse(JSON.parse(raw));
  } catch {
    return fail("Kiểm tra lại tên đăng nhập và các trường dữ liệu.");
  }
  const { username, password, key, campus, action, revision, records } = input;
  const owner = username.toLowerCase();
  if (!/^[a-z0-9._-]{3,40}$/.test(owner) || owner === "giaovien")
    return fail("Tên tài khoản không hợp lệ hoặc đã dành cho bản mẫu.");
  if (action === "logout") {
    if (key && sessions.get(key)?.owner === owner) sessions.delete(key);
    return send({ ok: true });
  }
  const user = await db
    .prepare(
      "SELECT recovery,username,credential,salt,last_failure,failures FROM accounts WHERE owner=?",
    )
    .bind(owner)
    .first<Account>();
  if (action === "register" || action === "password" || action === "reset") {
    if (
      !password ||
      password.length < 10 ||
      !/^[a-z0-9._-]{3,40}$/i.test(username) ||
      username.toLowerCase() === "giaovien"
    )
      return fail(
        "Tên tài khoản cần từ 3–40 ký tự (a–z, 0–9, dấu chấm, gạch dưới hoặc gạch ngang), mật khẩu từ 10 ký tự. Tên giaovien dành cho bản mẫu.",
      );
    const salt = random();
    if (action === "reset" || action === "register") {
      const recovery = random().slice(0, 24);
      const hash = await derive(recovery, owner);
      if (action === "reset") {
        if (
          !user?.recovery ||
          user.username !== username ||
          !input.recovery ||
          !equal(await derive(input.recovery.trim(), owner), user.recovery)
        )
          return fail("Tên tài khoản hoặc mã khôi phục chưa đúng.");
        const result = await db
          .prepare(
            "UPDATE accounts SET salt=?,credential=?,failures=0,recovery=? WHERE owner=? AND recovery=?",
          )
          .bind(salt, await derive(password, salt), hash, owner, user.recovery)
          .run();
        if (!result.meta.changes)
          return fail("Mã khôi phục này không còn hiệu lực.");
        invalidate(owner);
        return send({ ok: true, recovery });
      }
      if (user)
        return fail(
          "Tên đăng nhập đã được sử dụng. Vui lòng chọn tên khác hoặc đăng nhập.",
        );
      const info = await db
        .prepare(
          "INSERT OR IGNORE INTO accounts(owner,username,salt,credential,recovery) VALUES(?,?,?,?,?)",
        )
        .bind(owner, username, salt, await derive(password, salt), hash)
        .run();
      if (!info.meta.changes) return fail("Tài khoản đã tồn tại.");
      return send({ ok: true, recovery });
    } else {
      if (
        !user ||
        user.username !== username ||
        !key ||
        !authenticated(key, owner, user.salt)
      )
        return fail("Phiên làm việc đã hết hạn.", 401);
      await db
        .prepare(
          "UPDATE accounts SET salt=?,credential=?,failures=0 WHERE owner=?",
        )
        .bind(salt, await derive(password, salt), owner)
        .run();
      invalidate(owner);
    }
    return send({ ok: true });
  }
  if (!user)
    return fail(
      "Chưa có tài khoản riêng. Thầy cô có thể tạo tài khoản trong phần Hỗ trợ đăng nhập.",
      401,
    );
  let unlock: string | undefined;
  if (action === "login") {
    if (user.failures >= 6 && Date.now() - user.last_failure < 300000)
      return fail(
        "Đã đăng nhập sai nhiều lần. Vui lòng thử lại sau 5 phút.",
        429,
      );
    if (
      !password ||
      !equal(await derive(password, user.salt), user.credential) ||
      username !== user.username
    ) {
      const now = Date.now();
      await db
        .prepare(
          "UPDATE accounts SET failures=CASE WHEN last_failure<? THEN 1 ELSE failures+1 END, last_failure=? WHERE owner=?",
        )
        .bind(now - 300000, now, owner)
        .run();
      return fail("Tên đăng nhập hoặc mật khẩu chưa đúng.", 401);
    }
    await db
      .prepare("UPDATE accounts SET failures=0 WHERE owner=?")
      .bind(owner)
      .run();
    for (const [id, session] of sessions)
      if (session.expires <= Date.now()) sessions.delete(id);
    unlock = random();
    sessions.set(unlock, {
      owner,
      expires: Date.now() + 8 * 60 * 60 * 1000,
      salt: user.salt,
    });
  } else if (
    !key ||
    !authenticated(key, owner, user.salt) ||
    user.username !== username
  )
    return fail("Vui lòng đăng nhập lại.", 401);
  if (action === "write") {
    if (!records || revision === undefined) return fail("Thiếu dữ liệu.");
    const json = JSON.stringify(records);
    const updated =
      revision === 0
        ? await db
            .prepare(
              "INSERT OR IGNORE INTO records (owner,campus,data,revision) VALUES(?,?,?,1)",
            )
            .bind(owner, campus, json)
            .run()
        : await db
            .prepare(
              "UPDATE records SET data=?,revision=revision+1 WHERE owner=? AND campus=? AND revision=?",
            )
            .bind(json, owner, campus, revision)
            .run();
    if (!updated.meta.changes)
      return fail(
        "Dữ liệu đã thay đổi ở cửa sổ khác. Hãy tải lại trang và đăng nhập để cập nhật.",
        409,
      );
    return send({ revision: revision + 1 });
  }
  const row = await db
    .prepare("SELECT revision,data FROM records WHERE owner=? AND campus=?")
    .bind(owner, campus)
    .first<{ revision: number; data: string }>();
  return send({
    key: unlock,
    records: row ? JSON.parse(row.data) : [],
    revision: row?.revision || 0,
  });
}
