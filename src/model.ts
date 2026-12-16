export type Row = Record<string, string> & { type: string; id: string };
export const schools = ["Điểm trường chính", "Điểm trường 1", "Điểm trường 2"];
export type Session = {
  username: string;
  campus: number;
  key?: string;
  revision: number;
  records: Row[];
};
export const demo = "giaovien",
  pass = "LVH2026";
export const year = "2026 – 2027";
export const isDemo = (s: Session) => s.username === demo;
export function dateAt(n = 0) {
  const d = new Date(Date.now() + 7 * 36e5 + n * 864e5);
  return d.toISOString().slice(0, 10);
}
export function nice(raw: string) {
  return raw?.split("-").reverse().join("/");
}
export function localKey(c: number) {
  return "lvh-demo-v3-" + c;
}
export function subset(rows: Row[], kind: string) {
  return rows.filter((r) => r.type === kind);
}
export function localData(c: number): Session {
  let rows: Row[] = [];
  try {
    const raw = localStorage.getItem(localKey(c));
    if (raw)
      return {
        username: demo,
        campus: c,
        records: JSON.parse(raw),
        revision: 0,
      };
  } catch {}
  const classes = [
    "1A",
    "2A",
    "3A",
    "4A",
    "5A",
    "6A1",
    "7A1",
    "8A1",
    "9A1",
  ].slice(0, [9, 5, 4][c]);
  const teachers = [
    "Nguyễn Thị Lan",
    "Trần Văn Bình",
    "Phạm Ngọc Hà",
    "Hoàng Thị Hạnh",
    "Lê Đức An",
    "Vũ Thị Thu",
    "Đỗ Minh Tuấn",
    "Bùi Mai Anh",
    "Nguyễn Văn Hải",
    "Đặng Văn Long",
    "Hà Thu Hương",
    "Ngô Thị Yến",
    "Lý Minh Sơn",
    "Trần Bích Ngọc",
    "Phan Văn Hùng",
    "Đinh Thu Trang",
  ].slice(c * 3);
  const subjects = [
    "Tiếng Việt",
    "Toán",
    "Mĩ thuật",
    "Âm nhạc",
    "Tin học",
    "Ngữ văn",
    "Toán",
    "Lịch sử và Địa lí",
    "Khoa học tự nhiên",
    "Giáo dục thể chất",
    "Tiếng Anh",
    "Công nghệ",
    "Tin học",
    "Ngoại ngữ",
    "Tiếng Việt",
    "Toán",
  ];
  let uid = 0;
  function add(type: string, row: Record<string, string>) {
    rows.push({ ...row, id: String(++uid), type });
  }
  const family = [
    "Phạm",
    "Bùi",
    "Trần",
    "Nguyễn",
    "Ma",
    "Đinh",
    "Hoàng",
    "Vũ",
    "Đặng",
    "Lê",
    "Ngô",
    "Hà",
    "Đoàn",
    "Phan",
    "Dương",
    "Trịnh",
    "Tạ",
    "Đỗ",
    "Nguyễn",
    "Hồ",
    "Vương",
    "Vi",
    "Vũ",
    "Đào",
    "Lê",
    "Trần",
    "Đinh",
    "Chu",
    "Nguyễn",
    "Dương",
    "Lý",
  ];
  const given = [
    "Ngọc Linh",
    "Bảo An",
    "Thùy Dương",
    "Anh Khoa",
    "Ngọc Hà",
    "Quốc Bảo",
    "Anh Thư",
    "Minh Khôi",
    "Hải Yến",
    "Tuấn Kiệt",
    "Kim Ngân",
    "Minh Đức",
    "Diệu Anh",
    "Quang Huy",
    "Phương Nhi",
    "Mạnh Cường",
    "Mai Chi",
    "Gia Minh",
    "Khánh Vy",
    "Đức Anh",
    "Thu Trang",
    "Việt Hoàng",
    "Bảo Ngọc",
    "Hải Đăng",
    "Thảo My",
    "Minh Tuấn",
    "Trà My",
    "Đăng Khoa",
    "Thuỳ Dung",
    "Nhật Nam",
    "Hà My",
    "Duy Anh",
  ];
  teachers.forEach((name, i) =>
    add("teachers", {
      name,
      subject: subjects[i],
      group: i < 5 ? "Tiểu học" : i < 10 ? "THCS" : "Liên cấp",
    }),
  );
  classes.forEach((name, i) => {
    const grade = name[0];
    add("classes", { name, grade, teacher: teachers[i] });
    for (let j = 0; j < 26 + ((i * 5 + c * 3) % 7); j++) {
      let k = (j + i * 2 + c) % given.length;
      add("students", {
        name: family[(j * 3 + 7 * i + c) % family.length] + " " + given[k],
        cls: name,
        sex: k % 2 ? "Nam" : "Nữ",
        code: "HS" + c + grade + String(j + 1).padStart(2, "0"),
      });
    }
  });
  const target = classes.at(-1)!;
  [
    ["07:30", "Sinh hoạt chuyên môn", "Phòng hội đồng"],
    ["09:15", "Dự giờ môn Toán lớp " + target, "Phòng học " + target],
    ["14:00", "Họp tổ Tiểu học", "Phòng họp"],
    ["08:00", "Ngày hội đọc sách", "Thư viện"],
    ["15:00", "Hoạt động trải nghiệm", "Sân trường"],
  ].forEach(([time, name, place], i) =>
    add("schedule", { time, name, place, date: dateAt(i > 2 ? i - 2 : 0) }),
  );
  [
    [
      "Kế hoạch kiểm tra cuối học kỳ I",
      "Chuyên môn",
      "Giáo viên rà soát nội dung ôn tập và cập nhật kế hoạch kiểm tra của từng lớp trước buổi họp tổ.",
    ],
    [
      "Lịch sinh hoạt chuyên môn tuần này",
      "Nhà trường",
      "Các tổ chuyên môn chuẩn bị một tiết dạy minh họa và nội dung thảo luận về phương pháp đánh giá học sinh.",
    ],
    [
      "Phát động ngày hội đọc sách",
      "Hoạt động Đội",
      "Mỗi lớp chọn một cuốn sách yêu thích và chuẩn bị bài giới thiệu trong ba phút tại thư viện.",
    ],
  ].forEach(([name, category, note], i) =>
    add("news", { name, category, note, date: dateAt(-i) }),
  );
  [
    [
      "Tranh làng Hồ",
      "Tiếng Việt",
      "Quan sát một bức tranh dân gian và nêu hai chi tiết em yêu thích. Viết ba câu giới thiệu màu sắc và chất liệu của tranh.",
    ],
    [
      "Tìm kiếm thông tin trên Internet",
      "Tin học",
      "Chọn từ khóa để tìm hiểu một di tích tại Tuyên Quang. So sánh thông tin từ hai nguồn, ghi lại tên tác giả và ngày đăng.",
    ],
    [
      "Ôn tập phân số",
      "Toán",
      "Viết ba phân số bằng 2/3. Sắp xếp 1/2, 2/3, 3/4 theo thứ tự tăng dần và giải thích cách làm.",
    ],
  ].forEach(([name, subject, note]) =>
    add("library", { name, subject, note, grade: "5", url: "" }),
  );
  [
    ["Kế hoạch dạy học tháng 12", "Tổ chuyên môn", "Đang thực hiện"],
    ["Tổ chức câu lạc bộ Tin học", "Giáo viên", "Đã hoàn thành"],
  ].forEach(([name, category, status], i) =>
    add("plans", {
      name,
      category,
      status,
      date: dateAt(i ? -2 : 5),
      note: i
        ? "Học sinh thực hành thiết kế thiệp chúc mừng."
        : "Kiểm tra tiến độ chương trình, thống nhất lịch ôn tập và hỗ trợ học sinh cần củng cố kiến thức.",
    }),
  );
  classes.forEach((cls, i) =>
    add("journal", {
      cls,
      teacher: teachers[i],
      date: dateAt(),
      period: "1",
      shift: "Sáng",
      subject: i > 4 ? "Toán" : "Tiếng Việt",
      name: i > 4 ? "Ôn tập số học" : "Luyện đọc và kể chuyện",
      absent: i === 2 ? "1" : "0",
      note: "Lớp tích cực tham gia các hoạt động.",
    }),
  );
  return { username: demo, campus: c, records: rows, revision: 0 };
}
export async function portal(body: Record<string, unknown>) {
  const r = await fetch("/api/portal", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await r.json().catch(() => null)) as
    | (Pick<Session, "revision" | "records" | "key"> & {
        error?: string;
        recovery?: string;
      })
    | null;
  if (!r.ok || !data)
    throw Error(data?.error || "Chưa kết nối được hệ thống. Vui lòng thử lại.");
  return data;
}
export function message(err: unknown) {
  return err instanceof TypeError
    ? "Chưa kết nối được máy chủ. Vui lòng thử lại."
    : err instanceof Error
      ? err.message
      : "Vui lòng thử lại.";
}
export function downloadCSV(file: string, rows: string[][]) {
  const csv = rows
    .map((r) =>
      r
        .map((v) => {
          const s = String(v ?? "");
          return (
            '"' +
            (/^[\s]*[=+@-]/.test(s) ? "'" : "") +
            s.replaceAll('"', '""') +
            '"'
          );
        })
        .join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = file + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
