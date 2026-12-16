import type { IncomingMessage, ServerResponse } from "node:http";
import { servePortal } from "./portal.ts";
import { openDatabase, type PortalDB } from "./storage.ts";

export function portalEndpoint() {
  let db: PortalDB | undefined;
  return async (req: IncomingMessage, res: ServerResponse) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    function fail(status: number, error: string) {
      res.statusCode = status;
      res.end(JSON.stringify({ error }));
    }
    if (req.method !== "POST") return fail(405, "Yêu cầu không hợp lệ.");
    try {
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 1600000) return fail(413, "Dung lượng dữ liệu quá lớn.");
        chunks.push(chunk);
      }
      const request = new Request("http://localhost/api/portal", {
        method: "POST",
        body: Buffer.concat(chunks).toString("utf8"),
        headers: {
          "content-type": req.headers["content-type"] || "",
          "sec-fetch-site": String(req.headers["sec-fetch-site"] || ""),
        },
      });
      db ??= openDatabase();
      const answer = await servePortal(request, db);
      res.statusCode = answer.status;
      res.end(await answer.text());
    } catch {
      fail(
        503,
        "Chưa mở được dữ liệu tài khoản. Dùng Node.js 22.13 trở lên và kiểm tra quyền ghi thư mục cá nhân. Thầy cô vẫn có thể dùng tài khoản mẫu.",
      );
    }
  };
}
