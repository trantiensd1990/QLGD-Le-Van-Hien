import { useState, useEffect, useRef, type FormEvent } from "react";
import {
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  CircleHelp,
  Headset,
  MonitorPlay,
} from "lucide-react";
import { Campus, Logo, Modal } from "./shared";
import {
  year,
  localData,
  demo,
  pass,
  portal,
  message,
  type Session,
} from "./model";
import Dashboard from "./dashboard";

function Gallery() {
  const [slide, set] = useState(0);
  const start = useRef(0);
  return (
    <section
      className="gallery"
      aria-label="Hình ảnh nhà trường"
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (Math.abs(e.changedTouches[0].clientX - start.current) > 45)
          set(1 - slide);
      }}
    >
      <img
        className={slide === 0 ? "current" : ""}
        src="/team.webp"
        alt="Ảnh minh họa tập thể giáo viên trước sân trường"
        fetchPriority="high"
      />
      <img
        className={slide === 1 ? "current campusPhoto" : "campusPhoto"}
        src="/campus.jpg"
        alt="Khuôn viên Trường Tiểu học Lê Văn Hiến năm 2024"
      />
      <div className="caption">
        <h2>Hệ thống quản lý giáo dục</h2>
        <p>
          <CalendarDays size={19} />
          Năm học {year}
        </p>
        <div className="gallerybar">
          <div className="dots">
            {["Tập thể giáo viên (minh họa)", "Khuôn viên nhà trường"].map(
              (s, i) => (
                <button
                  key={s}
                  aria-label={s}
                  aria-pressed={i === slide}
                  onClick={() => set(i)}
                />
              ),
            )}
          </div>
          <div className="slidebuttons">
            <button aria-label="Ảnh trước" onClick={() => set(1 - slide)}>
              <ChevronLeft />
            </button>
            <button aria-label="Ảnh tiếp theo" onClick={() => set(1 - slide)}>
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
export default function App() {
  const [recovery, code] = useState("");
  const [session, enter] = useState<Session | null>(null);
  const [username, setName] = useState(""),
    [password, setPassword] = useState("");
  const [campus, setCampus] = useState(0),
    [save, remember] = useState(false),
    [visible, show] = useState(false);
  const [error, err] = useState(""),
    [busy, pending] = useState(false),
    [panel, open] = useState(""),
    [feedback, report] = useState("");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("lvh-hint");
      if (saved) {
        const s = JSON.parse(saved);
        setName(s.name);
        setCampus(s.campus);
        remember(true);
      }
    } catch {}
  }, []);
  function modal(p = "") {
    report("");
    if (!p) code("");
    open(p);
  }
  async function login(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    err("");
    pending(true);
    try {
      const name = username.trim();
      let data: Session;
      if (!name || !password)
        throw Error("Vui lòng nhập tên đăng nhập và mật khẩu.");
      if (name.toLowerCase() === demo) {
        if (password !== pass)
          throw Error(
            "Mật khẩu mẫu chưa đúng. Chọn “Dùng tài khoản mẫu” để vào xem.",
          );
        data = localData(campus);
      } else
        data = {
          username: name,
          campus,
          ...(await portal({
            action: "login",
            username: name,
            password,
            campus,
          })),
        };
      try {
        if (save)
          localStorage.setItem("lvh-hint", JSON.stringify({ name, campus }));
        else localStorage.removeItem("lvh-hint");
      } catch {}
      setPassword("");
      show(false);
      enter(data);
      window.scrollTo(0, 0);
    } catch (e) {
      err(message(e));
    } finally {
      pending(false);
    }
  }
  function sample() {
    if (busy) return;
    setPassword("");
    show(false);
    modal();
    err("");
    enter(localData(campus));
    window.scrollTo(0, 0);
  }
  async function register(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name")).trim(),
      secret = String(f.get("password"));
    if (f.get("again") !== secret) {
      report("Hai mật khẩu chưa trùng khớp.");
      return;
    }
    pending(true);
    report("");
    try {
      const data = await portal({
        action: panel === "reset" ? "reset" : "register",
        recovery: f.get("recovery") || undefined,
        username: name,
        password: secret,
        campus,
      });
      code(data.recovery || "");
      setName(name);
      setPassword("");
      err("");
      modal("success");
    } catch (e) {
      report(message(e));
    } finally {
      pending(false);
    }
  }
  if (session)
    return (
      <Dashboard
        session={session}
        setSession={enter}
        logout={() => {
          if (session.key) {
            void portal({
              action: "logout",
              username: session.username,
              campus: session.campus,
              key: session.key,
            }).catch(() => {});
          }
          setCampus(session.campus);
          if (!save) setName("");
          enter(null);
          window.scrollTo(0, 0);
        }}
      />
    );
  return (
    <main className="access">
      <header className="branding">
        <Logo />
        <div>
          <p>SỞ GIÁO DỤC VÀ ĐÀO TẠO TỈNH TUYÊN QUANG</p>
          <h1>
            TRƯỜNG TIỂU HỌC VÀ <span>TRUNG HỌC CƠ SỞ LÊ VĂN HIẾN</span>
          </h1>
        </div>
      </header>
      <div className="loginbox">
        <Gallery />
        <section className="login">
          <h2>Đăng nhập</h2>
          <p className="greeting">Chào mừng thầy cô trở lại hệ thống!</p>
          <form onSubmit={login}>
            <div className="field">
              <label htmlFor="username">Tên đăng nhập</label>
              <div className="control">
                <UserRound />
                <input
                  id="username"
                  required
                  autoComplete="username"
                  maxLength={40}
                  value={username}
                  onChange={(e) => {
                    setName(e.target.value);
                    err("");
                  }}
                  placeholder="Nhập tên đăng nhập"
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="password">Mật khẩu</label>
              <div className="control">
                <LockKeyhole />
                <input
                  id="password"
                  type={visible ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  maxLength={128}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    err("");
                  }}
                  placeholder="Nhập mật khẩu"
                />
                <button
                  className="icon"
                  type="button"
                  onClick={() => show(!visible)}
                  aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  {visible ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>
            <div className="field">
              <label htmlFor="campus">Điểm trường</label>
              <Campus value={campus} onChange={setCampus} />
            </div>
            <div className="remember">
              <label>
                <input
                  type="checkbox"
                  checked={save}
                  onChange={(e) => remember(e.target.checked)}
                />
                Ghi nhớ tài khoản
              </label>
              <button
                type="button"
                className="link"
                onClick={() => modal("forgot")}
              >
                Quên mật khẩu?
              </button>
            </div>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button className="primary submit" id="submit" disabled={busy}>
              {busy ? "Đang xác thực…" : "Đăng nhập"}
            </button>
            <button type="button" className="try" onClick={sample}>
              <MonitorPlay size={18} />
              Dùng tài khoản mẫu
            </button>
          </form>
        </section>
      </div>
      <footer>
        <span>© 2026 Trường TH &amp; THCS Lê Văn Hiến</span>
        <i />
        <button onClick={() => modal("help")}>
          <Headset size={17} />
          Hỗ trợ đăng nhập
        </button>
      </footer>
      {panel && (
        <Modal
          close={() => {
            if (!busy) modal();
          }}
          title={
            panel === "register"
              ? "Tạo tài khoản riêng"
              : panel === "reset"
                ? "Đặt lại mật khẩu"
                : panel === "forgot"
                  ? "Quên mật khẩu?"
                  : panel === "success"
                    ? "Tài khoản đã sẵn sàng"
                    : "Hỗ trợ đăng nhập"
          }
        >
          {panel === "register" || panel === "reset" ? (
            <form className="stack" onSubmit={register}>
              {panel === "reset" ? (
                <label>
                  Mã khôi phục
                  <input name="recovery" required autoComplete="off" />
                </label>
              ) : (
                <p>
                  Tài khoản thử nghiệm có vùng dữ liệu riêng cho ba điểm trường.
                  Chỉ dùng dữ liệu giả lập và mật khẩu mới dành cho bản thử.
                </p>
              )}
              <label>
                Tên đăng nhập
                <input
                  name="name"
                  required
                  minLength={3}
                  maxLength={40}
                  autoComplete="username"
                  placeholder="Từ 3 ký tự, không dấu, không có khoảng trắng"
                />
              </label>
              <label>
                Mật khẩu mới
                <input
                  name="password"
                  type="password"
                  required
                  minLength={10}
                  maxLength={128}
                  placeholder="Tối thiểu 10 ký tự"
                  autoComplete="new-password"
                />
              </label>
              <label>
                Xác nhận mật khẩu
                <input
                  name="again"
                  type="password"
                  required
                  autoComplete="new-password"
                />
              </label>
              {feedback && (
                <p className="error" role="alert">
                  {feedback}
                </p>
              )}
              <button className="primary" disabled={busy}>
                {panel === "reset" ? "Đặt mật khẩu mới" : "Tạo tài khoản"}
              </button>
            </form>
          ) : panel === "success" ? (
            <div className="stack">
              <p>
                Đăng nhập với tên <b>{username}</b> và mật khẩu mới.
              </p>
              <div className="tip">
                <b>Mã khôi phục dùng một lần</b>
                <strong>{recovery}</strong>
                <p>
                  Lưu mã này ở nơi an toàn để đặt lại mật khẩu khi cần. Mã chỉ
                  hiển thị một lần.
                </p>
              </div>
              <button className="primary" onClick={() => modal()}>
                Về trang đăng nhập
              </button>
            </div>
          ) : (
            <div className="stack">
              <div className="tip">
                <b>
                  <CircleHelp size={18} /> Tài khoản mẫu
                </b>
                <p>
                  Tên đăng nhập <strong>{demo}</strong>
                  <br />
                  Mật khẩu <strong>{pass}</strong>
                </p>
                <p>
                  Chọn điểm trường rồi nhấn Đăng nhập. Dữ liệu mẫu được lưu trên
                  trình duyệt này.
                </p>
                <button className="link" onClick={sample}>
                  Dùng tài khoản mẫu
                </button>
              </div>
              {panel === "forgot" ? (
                <>
                  <b>Tài khoản riêng</b>
                  <p>
                    Hãy dùng mã khôi phục đã lưu khi tạo tài khoản. Nếu còn đăng
                    nhập ở cửa sổ khác, thầy cô có thể đổi mật khẩu trong mục
                    Tài khoản.
                  </p>
                  <button className="primary" onClick={() => modal("reset")}>
                    Dùng mã khôi phục
                  </button>
                </>
              ) : (
                <>
                  <p>
                    Thầy cô có thể tạo tài khoản thử nghiệm để lưu riêng dữ liệu
                    của từng điểm trường trên máy chủ phát triển.
                  </p>
                  <button className="primary" onClick={() => modal("register")}>
                    Tạo tài khoản riêng
                  </button>
                  <small>
                    Ảnh tập thể giáo viên là hình minh họa. Ảnh khuôn viên năm
                    2024 từ{" "}
                    <a
                      href="https://www.tuyenquang.gov.vn/vi/post/san-sang-buoc-vao-nam-hoc-moi?id=123716&type=NEWS"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Cổng thông tin điện tử tỉnh Tuyên Quang
                    </a>
                    .
                  </small>
                </>
              )}
            </div>
          )}
        </Modal>
      )}
    </main>
  );
}
