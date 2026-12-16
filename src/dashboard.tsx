import { useState, useEffect, type FormEvent, type ReactNode } from "react";
import {
  CalendarDays,
  Menu,
  X,
  Bell,
  UserRound,
  LogOut,
  CalendarCheck,
  ChevronRight,
  ChevronLeft,
  Plus,
  FileDown,
  Pencil,
  Trash2,
  Search,
  MapPin,
  Inbox,
  Settings,
  CheckCircle2,
} from "lucide-react";
import { Campus, Logo, Modal } from "./shared";
import {
  schools,
  year,
  type Session,
  type Row,
  isDemo,
  localData,
  localKey,
  subset,
  portal,
  downloadCSV,
  dateAt,
  nice,
  message,
} from "./model";
import {
  sections,
  highlights,
  quick,
  blank,
  sorted,
  simplify,
  label,
  value,
  verify,
  stats,
  statLabels,
} from "./sections";
type Props = {
  session: Session;
  setSession: (s: Session) => void;
  logout: () => void;
};
const pageSize = 9;
function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="empty">
      <Inbox size={31} />
      <span>{children}</span>
    </div>
  );
}
function readable(d: string) {
  const day = new Date(d + "T00:00:00Z").getUTCDay();
  return (
    (day
      ? "Thứ " + ["", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy"][day]
      : "Chủ nhật") +
    ", ngày " +
    nice(d)
  );
}
function Summary({ records, go }: { records: Row[]; go: (k: string) => void }) {
  return (
    <div className="metrics">
      {highlights.map((k) => {
        const meta = sections[k],
          Icon = meta.icon;
        const count = subset(records, k).filter(
          (r) => k !== "journal" || r.date === dateAt(),
        ).length;
        return (
          <button key={k} onClick={() => go(k)}>
            <span className={"bubble " + k}>
              <Icon />
            </span>
            <span>
              {k === "journal" ? "Tiết đã ghi hôm nay" : meta.title}
              <strong>{count}</strong>
            </span>
          </button>
        );
      })}
    </div>
  );
}
type OverviewProps = {
  rows: Row[];
  go: (k: string) => void;
  detail: (r: Row) => void;
  create: (k: string) => void;
};
function Overview({ rows, go, detail, create }: OverviewProps) {
  const [offset, choose] = useState(0),
    day = dateAt(offset),
    events = sorted(rows, "schedule").filter((r) => r.date === day);
  return (
    <>
      <Summary records={rows} go={go} />
      <div className="quick panel">
        <h2>Truy cập nhanh</h2>
        <div>
          {quick.map((k) => {
            const s = sections[k],
              Icon = s.icon;
            return (
              <button
                key={k}
                onClick={() => (k === "journal" ? create(k) : go(k))}
              >
                <span className={"bubble " + k}>
                  <Icon />
                </span>
                {k === "journal" ? s.add : s.title}
                <ChevronRight className="tail" size={16} />
              </button>
            );
          })}
        </div>
      </div>
      <div className="overviewgrid">
        <section className="panel">
          <div className="paneltop">
            <h2>
              <CalendarCheck />
              Lịch công tác
            </h2>
            <button className="link" onClick={() => go("schedule")}>
              Xem tất cả
            </button>
          </div>
          <div className="days">
            {Array.from({ length: 7 }, (_, i) => {
              const day = dateAt(i),
                dow = new Date(day).getUTCDay();
              return (
                <button
                  key={i}
                  aria-pressed={i === offset}
                  aria-label={nice(day)}
                  onClick={() => choose(i)}
                >
                  {dow === 0 ? "CN" : "T" + (dow + 1)}
                  <b>{day.slice(-2)}</b>
                </button>
              );
            })}
          </div>
          {events.map((r) => (
            <button className="event" key={r.id} onClick={() => detail(r)}>
              <span>{r.time}</span>
              <div>
                <b>{r.name}</b>
                <small>
                  <MapPin />
                  {r.place}
                </small>
              </div>
            </button>
          ))}
          {!events.length && <Empty>Chưa có lịch ngày {nice(day)}</Empty>}
        </section>
        <section className="panel">
          <div className="paneltop">
            <h2>
              <Bell />
              Thông báo mới
            </h2>
            <button className="link" onClick={() => go("news")}>
              Xem tất cả
            </button>
          </div>
          {sorted(rows, "news")
            .slice(0, 4)
            .map((r) => (
              <button className="notice" key={r.id} onClick={() => detail(r)}>
                <div>
                  <span className="tag">{r.category}</span>
                  <small>{nice(r.date)}</small>
                </div>
                <b>{r.name}</b>
              </button>
            ))}
          {!subset(rows, "news").length && <Empty>Chưa có thông báo</Empty>}
        </section>
      </div>
    </>
  );
}
function Reports({ rows, campus }: { rows: Row[]; campus: number }) {
  const [day, select] = useState(dateAt);
  const data = stats(rows, day),
    total = [2, 3, 4, 5].map((i) => data.reduce((a, r) => a + Number(r[i]), 0));
  const all = [...data, ["Tổng cộng", "", ...total.map(String)]];
  const max = Math.max(...data.map((r) => +r[2]), 1);
  return (
    <div className="panel report">
      <div className="paneltop">
        <h2>Sĩ số và chuyên cần</h2>
        <div>
          <input
            aria-label="Ngày thống kê"
            type="date"
            value={day}
            onChange={(e) => select(e.target.value || dateAt())}
          />
          <button
            className="secondary"
            onClick={() =>
              downloadCSV("thong-ke-" + day, [
                [schools[campus], nice(day)],
                statLabels,
                ...all,
              ])
            }
          >
            <FileDown size={17} /> Xuất CSV
          </button>
        </div>
      </div>
      {data.length ? (
        <>
          <div className="chart" aria-label="Biểu đồ sĩ số từng lớp">
            {data.map((r) => (
              <div key={r[0]}>
                <div
                  className="bar"
                  style={{
                    height: Math.max(1, (100 * Number(r[2])) / max) + "%",
                  }}
                >
                  <b>{r[2]}</b>
                </div>
                <span>{r[0]}</span>
              </div>
            ))}
          </div>
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  {statLabels.map((n) => (
                    <th key={n}>{n}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {all.map((r, i) => (
                  <tr key={i}>
                    {r.map((v, j) => (
                      <td key={j}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hint">
            Lượt vắng được cộng theo từng tiết đã ghi trong sổ đầu bài ngày{" "}
            {nice(day)}.
          </p>
        </>
      ) : (
        <Empty>Thêm lớp học để xem thống kê.</Empty>
      )}
    </div>
  );
}
function EntryForm({
  row,
  all,
  submit,
  busy,
  back,
  problem,
}: {
  row: Row;
  all: Row[];
  submit: (e: FormEvent<HTMLFormElement>) => void;
  busy: boolean;
  back: () => void;
  problem: string;
}) {
  const list = sections[row.type].fields;
  const [cls, setCls] = useState(row.cls || "");
  const size = all.filter((r) => r.type === "students" && r.cls === cls).length;
  return (
    <form onSubmit={submit} className="entry">
      {list.map((f) => {
        const data = sorted(all, f.kind || "").map((r) => r.name),
          values =
            f.values ||
            (["classes", "teachers"].includes(f.kind || "") ? data : undefined);
        const props = {
          name: f.key,
          required: !f.optional,
          defaultValue: row[f.key] || "",
        };
        return (
          <label
            className={["name", "note", "url"].includes(f.key) ? "span" : ""}
            key={f.key}
          >
            {f.label}
            {f.optional && <small> (tùy chọn)</small>}
            {values ? (
              <select
                {...props}
                onChange={(e) => {
                  if (f.key === "cls") setCls(e.target.value);
                }}
              >
                <option value="">Chọn {f.label.toLowerCase()}</option>
                {values.map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </select>
            ) : f.kind === "area" ? (
              <textarea {...props} rows={4} maxLength={5000} />
            ) : (
              <input
                {...props}
                type={f.kind || "text"}
                maxLength={f.kind === "url" ? 1400 : 160}
                min={f.kind === "number" ? 0 : undefined}
                placeholder={f.kind === "url" ? "https://…" : ""}
              />
            )}
            {f.key === "absent" && cls && (
              <small>
                Sĩ số lớp {cls} là {size} học sinh.
              </small>
            )}
          </label>
        );
      })}
      {problem && (
        <p className="error span" role="alert">
          {problem}
        </p>
      )}
      <div className="actions span">
        <button
          type="button"
          className="secondary"
          disabled={busy}
          onClick={back}
        >
          Hủy
        </button>
        <button className="primary" disabled={busy}>
          {busy ? "Đang lưu…" : "Lưu thông tin"}
        </button>
      </div>
    </form>
  );
}
export default function Dashboard({ session: s, setSession, logout }: Props) {
  const rows = s.records,
    sample = isDemo(s),
    [page, change] = useState("home"),
    meta = sections[page];
  const [drawer, toggle] = useState(false),
    [modal, open] = useState(""),
    [row, pick] = useState<Row>(blank("news"));
  const [query, search] = useState(""),
    [filter, narrow] = useState(""),
    [current, showPage] = useState(1);
  const [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [toast, say] = useState("");
  const [need, requireItem] = useState("");
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => say(""), 3400);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (!drawer) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") toggle(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawer]);
  const auth = { campus: s.campus, username: s.username, key: s.key };
  function close() {
    if (!busy) {
      open("");
      fail("");
    }
  }
  function go(next: string) {
    change(next);
    toggle(false);
    open("");
    search("");
    narrow("");
    showPage(1);
    fail("");
    window.scrollTo(0, 0);
  }
  function launch(mode: string, item?: Row) {
    if (item) pick(item);
    toggle(false);
    fail("");
    open(mode);
  }
  function create(k: string) {
    const missing = sections[k].fields.find(
      (f) =>
        f.kind &&
        ["classes", "teachers"].includes(f.kind) &&
        !f.optional &&
        !subset(rows, f.kind).length,
    );
    if (missing) {
      requireItem(missing.kind!);
      launch("required");
      return;
    }
    const item = blank(k);
    if (page === k && filter && meta.filter) item[meta.filter] = filter;
    launch("edit", item);
  }
  async function switchSchool(campus: number) {
    wait(true);
    fail("");
    try {
      const next = sample
        ? localData(campus)
        : {
            ...s,
            campus,
            ...(await portal({ ...auth, campus, action: "read" })),
          };
      setSession(next);
      go("home");
      say("Đã chuyển sang " + schools[campus]);
    } catch (e) {
      fail(message(e));
    } finally {
      wait(false);
    }
  }
  async function save(records: Row[], info: string) {
    if (busy) return;
    wait(true);
    fail("");
    try {
      let revision = s.revision;
      if (sample)
        localStorage.setItem(localKey(s.campus), JSON.stringify(records));
      else
        revision = (
          await portal({ ...auth, action: "write", revision, records })
        ).revision;
      setSession({ ...s, records, revision });
      open("");
      say(info);
      if (!row.id || !records.some((r) => r.id === row.id)) {
        search("");
        narrow("");
        showPage(1);
      }
    } catch (e) {
      fail(message(e));
    } finally {
      wait(false);
    }
  }
  function remove() {
    const key =
      row.type === "classes" ? "cls" : row.type === "teachers" ? "teacher" : "";
    if (key && rows.some((r) => r[key] === row.name)) {
      fail(
        "Đang có dữ liệu liên kết. Hãy cập nhật các bản ghi liên quan trước khi xóa.",
      );
      return;
    }
    save(
      rows.filter((r) => r.id !== row.id),
      "Đã xóa bản ghi.",
    );
  }
  function update(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const item: Row = { id: row.id || crypto.randomUUID(), type: row.type };
    for (const f of sections[row.type].fields)
      item[f.key] = String(form.get(f.key) || "").trim();
    const invalid = verify(item, rows);
    if (invalid) {
      fail(invalid);
      return;
    }
    const key =
      row.type === "classes" ? "cls" : row.type === "teachers" ? "teacher" : "";
    const next = row.id
      ? rows.map((r) =>
          r.id === row.id
            ? item
            : key && r[key] === row.name
              ? { ...r, [key]: item.name }
              : r,
        )
      : [item, ...rows];
    save(next, row.id ? "Đã cập nhật thông tin." : "Đã lưu thông tin.");
  }
  async function password(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget),
      password = String(form.get("password"));
    if (password !== form.get("confirm")) {
      fail("Hai mật khẩu chưa trùng khớp.");
      return;
    }
    wait(true);
    try {
      await portal({ ...auth, action: "password", password });
      open("changed");
    } catch (e) {
      fail(message(e));
    } finally {
      wait(false);
    }
  }
  const set = sorted(rows, page),
    key = meta.filter;
  const options = key
    ? [
        ...new Set([...set.map((r) => r[key]), ...(filter ? [filter] : [])]),
      ].sort((a, b) => a.localeCompare(b, "vi", { numeric: true }))
    : [];
  const results = set.filter(
    (r) =>
      (!filter || !key || r[key] === filter) &&
      (!query.trim() ||
        simplify(
          meta.fields.map((f) => value(r, f.key, rows)).join(" "),
        ).includes(simplify(query.trim()))),
  );
  const last = Math.max(1, Math.ceil(results.length / pageSize)),
    cur = Math.min(last, current),
    start = (cur - 1) * pageSize;
  const today = readable(dateAt());
  function exportList() {
    const keys = meta.fields.map((f) => f.key);
    if (page === "classes") keys.push("count");
    downloadCSV(page + "-" + s.campus, [
      [meta.title, schools[s.campus]],
      keys.map((k) => label(page, k)),
      ...results.map((r) => keys.map((k) => value(r, k, rows))),
    ]);
  }
  const titles: Record<string, string> = {
    edit: row.id ? "Chỉnh sửa thông tin" : sections[row.type].add,
    detail: sections[row.type].title,
    remove: "Xóa bản ghi?",
    account: "Tài khoản",
    required: "Cần bổ sung thông tin",
    changed: "Đã đổi mật khẩu",
  };
  return (
    <div className="workspace">
      {drawer && (
        <button
          className="shade"
          aria-label="Đóng danh mục"
          onClick={() => toggle(false)}
        />
      )}
      <aside className={drawer ? "shown" : ""}>
        <div className="school">
          <Logo />
          <div>
            TH &amp; THCS<b>Lê Văn Hiến</b>
          </div>
          <button
            className="icon mobile"
            aria-label="Đóng menu"
            onClick={() => toggle(false)}
          >
            <X />
          </button>
        </div>
        <nav>
          {Object.entries(sections).map(([id, { title, icon: Icon }]) => (
            <div key={id}>
              {id === "classes" && <h3>Nhà trường</h3>}
              {id === "journal" && <h3>Chuyên môn</h3>}
              <button
                className={page === id ? "active" : ""}
                onClick={() => go(id)}
              >
                <Icon />
                {title}
              </button>
            </div>
          ))}
        </nav>
        <div className="bottomnav">
          <button onClick={() => launch("account")}>
            <Settings />
            Tài khoản
          </button>
          <button onClick={logout} disabled={busy}>
            <LogOut />
            Đăng xuất
          </button>
        </div>
      </aside>
      <div className="workmain">
        <header className="toolbar">
          <button
            className="icon mobile"
            aria-label="Mở danh mục"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          <Campus value={s.campus} onChange={switchSchool} disabled={busy} />
          <span className="schoolyear">
            <CalendarDays size={18} />
            Năm học {year}
          </span>
          <button
            className="icon bell"
            aria-label="Mở thông báo"
            onClick={() => go("news")}
          >
            <Bell />
          </button>
          <button
            className="person"
            aria-label="Tài khoản của tôi"
            onClick={() => launch("account")}
          >
            <span>
              <UserRound size={21} />
            </span>
            <div>
              <b>{sample ? "Giáo viên" : s.username}</b>
              <small>{sample ? "Tài khoản mẫu" : "Tài khoản riêng"}</small>
            </div>
          </button>
        </header>
        <main className="content">
          <div className="titleline">
            <div>
              <h1>{meta.title}</h1>
              <p>
                {page === "home"
                  ? today
                  : schools[s.campus] + " · Năm học " + year}
              </p>
            </div>
            {page === "home" ? (
              <button className="primary" onClick={() => create("schedule")}>
                <Plus size={19} />
                Thêm lịch
              </button>
            ) : (
              meta.add && (
                <button className="primary" onClick={() => create(page)}>
                  <Plus size={19} />
                  {meta.add}
                </button>
              )
            )}
          </div>
          {error && !modal && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          {page === "home" ? (
            <Overview
              key={s.campus}
              rows={rows}
              go={go}
              detail={(r) => launch("detail", r)}
              create={create}
            />
          ) : page === "reports" ? (
            <>
              <Summary records={rows} go={go} />
              <Reports rows={rows} campus={s.campus} />
            </>
          ) : (
            <div className="panel listpanel">
              <div className="listtools">
                <div className="control search">
                  <Search />
                  <input
                    aria-label="Tìm kiếm"
                    placeholder={"Tìm " + meta.title.toLowerCase() + "…"}
                    value={query}
                    type="search"
                    onChange={(e) => {
                      search(e.target.value);
                      showPage(1);
                    }}
                  />
                </div>
                {key && (
                  <select
                    aria-label={"Lọc theo " + label(page, key)}
                    value={filter}
                    onChange={(e) => {
                      narrow(e.target.value);
                      showPage(1);
                    }}
                  >
                    <option value="">
                      Tất cả {label(page, key).toLowerCase()}
                    </option>
                    {options.map((o) => (
                      <option key={o} value={o}>
                        {key === "date"
                          ? nice(o)
                          : key === "grade"
                            ? "Khối " + o
                            : o}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  className="secondary"
                  onClick={exportList}
                  disabled={!results.length}
                >
                  <FileDown size={17} />
                  Xuất CSV
                </button>
              </div>
              {results.length ? (
                <>
                  <div className="tablewrap">
                    <table>
                      <thead>
                        <tr>
                          {meta.columns.map((k) => (
                            <th key={k}>{label(page, k)}</th>
                          ))}
                          <th>Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {results.slice(start, start + pageSize).map((r) => (
                          <tr key={r.id}>
                            {meta.columns.map((k) => (
                              <td key={k}>
                                {k === "name" ? (
                                  <button
                                    className="rowtitle"
                                    onClick={() => launch("detail", r)}
                                  >
                                    {r.name}
                                  </button>
                                ) : [
                                    "cls",
                                    "grade",
                                    "status",
                                    "category",
                                  ].includes(k) ? (
                                  <span className="tag">
                                    {value(r, k, rows)}
                                  </span>
                                ) : (
                                  value(r, k, rows)
                                )}
                              </td>
                            ))}
                            <td>
                              <div className="rowbuttons">
                                <button
                                  className="icon"
                                  aria-label={"Sửa " + r.name}
                                  onClick={() => launch("edit", r)}
                                >
                                  <Pencil />
                                </button>
                                <button
                                  className="icon red"
                                  aria-label={"Xóa " + r.name}
                                  onClick={() => launch("remove", r)}
                                >
                                  <Trash2 />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="pager">
                    <span>
                      {start + 1} – {Math.min(results.length, start + pageSize)}{" "}
                      trong {results.length} bản ghi
                    </span>
                    <div>
                      <button
                        className="icon"
                        disabled={cur <= 1}
                        aria-label="Trang trước"
                        onClick={() => showPage(cur - 1)}
                      >
                        <ChevronLeft />
                      </button>
                      {cur} / {last}
                      <button
                        className="icon"
                        aria-label="Trang sau"
                        disabled={cur >= last}
                        onClick={() => showPage(cur + 1)}
                      >
                        <ChevronRight />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <Empty>
                  {set.length
                    ? "Không tìm thấy kết quả phù hợp."
                    : "Chưa có dữ liệu tại điểm trường này."}
                  {set.length > 0 && (
                    <button
                      className="link"
                      onClick={() => {
                        search("");
                        narrow("");
                      }}
                    >
                      Xóa bộ lọc
                    </button>
                  )}
                </Empty>
              )}
            </div>
          )}
          {sample && (
            <p className="demofoot">
              Dữ liệu mẫu được lưu trên trình duyệt này. Vui lòng không nhập
              thông tin học sinh thật.
            </p>
          )}
        </main>
      </div>
      {modal && (
        <Modal
          key={modal}
          title={titles[modal]}
          close={modal === "changed" ? logout : close}
          wide={modal === "edit" || modal === "detail"}
        >
          {modal === "edit" ? (
            <EntryForm
              row={row}
              all={rows}
              busy={busy}
              back={close}
              problem={error}
              submit={update}
            />
          ) : (
            <div className="stack">
              {modal === "required" && (
                <>
                  <p>
                    Hãy thêm {sections[need].title.toLowerCase()} cho{" "}
                    {schools[s.campus].toLowerCase()} trước khi tiếp tục.
                  </p>
                  <button
                    className="primary"
                    onClick={() => {
                      go(need);
                      create(need);
                    }}
                  >
                    {sections[need].add}
                  </button>
                </>
              )}
              {modal === "changed" && (
                <>
                  <p>Thầy cô vui lòng đăng nhập lại bằng mật khẩu mới.</p>
                  <button className="primary" onClick={logout}>
                    Đăng nhập lại
                  </button>
                </>
              )}
              {modal === "detail" && (
                <>
                  <h3>{row.name}</h3>
                  <dl>
                    {sections[row.type].fields
                      .filter((f) => f.key !== "name" && row[f.key])
                      .map((f) => (
                        <div key={f.key}>
                          <dt>{f.label}</dt>
                          <dd>
                            {f.key === "url" &&
                            /^https?:\/\//i.test(row.url) ? (
                              <a
                                target="_blank"
                                rel="noreferrer"
                                href={row.url}
                              >
                                Mở tài liệu
                              </a>
                            ) : (
                              value(row, f.key, rows)
                            )}
                          </dd>
                        </div>
                      ))}
                  </dl>
                  <div className="actions">
                    {row.type === "classes" && (
                      <button
                        className="secondary"
                        onClick={() => {
                          go("students");
                          narrow(row.name);
                        }}
                      >
                        Xem học sinh
                      </button>
                    )}
                    <button
                      className="primary"
                      onClick={() => launch("edit", row)}
                    >
                      <Pencil size={16} />
                      Chỉnh sửa
                    </button>
                  </div>
                </>
              )}
              {modal === "remove" && (
                <>
                  <p>
                    Thầy cô muốn xóa <b>{row.name}</b> khỏi{" "}
                    {schools[s.campus].toLowerCase()}?
                  </p>
                  <div className="actions">
                    <button
                      className="secondary"
                      disabled={busy}
                      onClick={close}
                    >
                      Hủy
                    </button>
                    <button
                      className="primary danger"
                      disabled={busy}
                      onClick={remove}
                    >
                      Xóa bản ghi
                    </button>
                  </div>
                </>
              )}
              {modal === "account" && (
                <>
                  <div className="tip">
                    <b>
                      <UserRound size={19} />
                      {s.username}
                    </b>
                    <p>
                      {schools[s.campus]} · Năm học {year}
                    </p>
                  </div>
                  {sample ? (
                    <p>
                      Tài khoản mẫu dùng để trải nghiệm trên trình duyệt này. Để
                      tạo không gian lưu riêng, hãy đăng xuất, chọn Hỗ trợ đăng
                      nhập rồi chọn Tạo tài khoản riêng.
                    </p>
                  ) : (
                    <form onSubmit={password} className="stack">
                      <label>
                        Mật khẩu mới
                        <input
                          type="password"
                          name="password"
                          autoComplete="new-password"
                          required
                          minLength={10}
                          maxLength={128}
                          placeholder="Tối thiểu 10 ký tự"
                        />
                      </label>
                      <label>
                        Nhập lại mật khẩu
                        <input
                          type="password"
                          name="confirm"
                          autoComplete="new-password"
                          required
                        />
                      </label>
                      <button className="primary" disabled={busy}>
                        Đổi mật khẩu
                      </button>
                    </form>
                  )}
                  <button
                    className="secondary"
                    disabled={busy}
                    onClick={logout}
                  >
                    <LogOut size={17} />
                    Đăng xuất
                  </button>
                </>
              )}
              {error && (
                <p role="alert" className="error">
                  {error}
                </p>
              )}
            </div>
          )}
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={20} />
          {toast}
        </div>
      )}
    </div>
  );
}
