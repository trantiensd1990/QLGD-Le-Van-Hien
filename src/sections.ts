import {
  BookOpenCheck,
  Users,
  School,
  GraduationCap,
  CalendarDays,
  LayoutGrid,
  ChartColumn,
  LibraryBig,
  Megaphone,
  ClipboardList,
  type LucideIcon,
} from "lucide-react";
import { dateAt, nice, subset, type Row } from "./model";

export type Field = {
  key: string;
  label: string;
  kind?: string;
  values?: string[];
  optional?: boolean;
};
export type Section = {
  title: string;
  icon: LucideIcon;
  add: string;
  fields: Field[];
  filter?: string;
  columns: string[];
};
const grades = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
function field(
  key: string,
  label: string,
  kind?: string,
  optional = false,
): Field {
  return { key, label, kind, optional };
}
function choices(key: string, label: string, values: string[]): Field {
  return { key, label, values };
}
const name = (label: string) => field("name", label);
const cls = field("cls", "Lớp", "classes"),
  grade = choices("grade", "Khối", grades),
  teacher = field("teacher", "Giáo viên", "teachers");
const note = field("note", "Nội dung", "area"),
  subject = field("subject", "Môn học"),
  date = field("date", "Ngày", "date");
const same = ["name", "date", "category"];
export const sections: Record<string, Section> = {
  home: {
    title: "Tổng quan",
    icon: LayoutGrid,
    add: "",
    fields: [],
    columns: [],
  },
  schedule: {
    title: "Lịch công tác",
    icon: CalendarDays,
    add: "Thêm lịch",
    fields: [
      name("Công việc"),
      date,
      field("time", "Thời gian", "time"),
      field("place", "Địa điểm"),
      field("note", "Ghi chú", "area", true),
    ],
    filter: "date",
    columns: ["name", "date", "time", "place"],
  },
  news: {
    title: "Thông báo",
    icon: Megaphone,
    add: "Thêm thông báo",
    fields: [
      name("Tiêu đề"),
      date,
      choices("category", "Chuyên mục", [
        "Nhà trường",
        "Chuyên môn",
        "Hoạt động Đội",
        "Đoàn thanh niên",
        "Bán trú",
      ]),
      note,
    ],
    columns: same,
    filter: "category",
  },
  classes: {
    title: "Lớp học",
    icon: School,
    add: "Thêm lớp học",
    fields: [
      name("Tên lớp"),
      grade,
      field("teacher", "Giáo viên chủ nhiệm", "teachers", true),
    ],
    filter: "grade",
    columns: ["name", "grade", "teacher", "count"],
  },
  students: {
    title: "Học sinh",
    icon: GraduationCap,
    add: "Thêm học sinh",
    fields: [
      name("Họ và tên"),
      field("code", "Mã học sinh"),
      cls,
      choices("sex", "Giới tính", ["Nam", "Nữ", "Khác"]),
    ],
    filter: "cls",
    columns: ["name", "code", "cls", "sex"],
  },
  teachers: {
    title: "Giáo viên",
    icon: Users,
    add: "Thêm giáo viên",
    fields: [
      name("Họ và tên"),
      field("subject", "Chuyên môn"),
      choices("group", "Cấp học", ["Tiểu học", "THCS", "Liên cấp"]),
    ],
    filter: "group",
    columns: ["name", "subject", "group"],
  },
  journal: {
    title: "Sổ đầu bài",
    icon: BookOpenCheck,
    add: "Ghi sổ đầu bài",
    fields: [
      cls,
      date,
      choices("shift", "Buổi", ["Sáng", "Chiều"]),
      choices("period", "Tiết", ["1", "2", "3", "4", "5"]),
      subject,
      teacher,
      name("Tên bài dạy"),
      field("absent", "Số học sinh vắng", "number"),
      field("note", "Nhận xét", "area", true),
    ],
    columns: ["name", "cls", "date", "shift", "period", "subject", "absent"],
    filter: "cls",
  },
  plans: {
    title: "Kế hoạch giáo dục",
    icon: ClipboardList,
    add: "Thêm kế hoạch",
    fields: [
      name("Tên kế hoạch"),
      choices("category", "Phụ trách", [
        "Nhà trường",
        "Tổ chuyên môn",
        "Giáo viên",
      ]),
      field("date", "Hạn hoàn thành", "date"),
      choices("status", "Trạng thái", [
        "Chưa thực hiện",
        "Đang thực hiện",
        "Đã hoàn thành",
      ]),
      note,
    ],
    columns: ["name", "category", "date", "status"],
    filter: "status",
  },
  library: {
    title: "Kho học liệu số",
    icon: LibraryBig,
    add: "Thêm học liệu",
    fields: [
      name("Tên học liệu"),
      subject,
      grade,
      field("url", "Liên kết tài liệu", "url", true),
      field("note", "Nội dung học liệu", "area", true),
    ],
    columns: ["name", "subject", "grade"],
    filter: "grade",
  },
  reports: {
    title: "Thống kê",
    icon: ChartColumn,
    add: "",
    fields: [],
    columns: [],
  },
};
export const highlights = ["students", "teachers", "classes", "journal"];
export const quick = ["journal", "plans", "library", "reports"];
export function label(type: string, key: string) {
  return key === "count"
    ? "Sĩ số"
    : sections[type].fields.find((f) => f.key === key)!.label;
}
export function value(row: Row, k: string, rows: Row[]) {
  if (k === "count")
    return String(
      rows.filter((r) => r.type === "students" && r.cls === row.name).length,
    );
  if (k === "date") return nice(row[k]);
  return row[k] || "—";
}
export function sorted(rows: Row[], kind: string) {
  return subset(rows, kind).sort((a, b) =>
    kind === "schedule"
      ? (a.date + a.time).localeCompare(b.date + b.time)
      : a.date
        ? b.date.localeCompare(a.date)
        : kind === "classes"
          ? a.name.localeCompare(b.name, "vi", { numeric: true })
          : 0,
  );
}
export function simplify(str: string) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d");
}
export function verify(item: Row, rows: Row[]) {
  const others = subset(rows, item.type).filter((r) => r.id !== item.id);
  if (sections[item.type].fields.some((f) => !f.optional && !item[f.key]))
    return "Vui lòng điền đầy đủ thông tin bắt buộc.";
  if (
    item.type === "students" &&
    others.some((r) => r.code.toLowerCase() === item.code.toLowerCase())
  )
    return "Mã học sinh đã có trong danh sách.";
  if (
    ["teachers", "classes"].includes(item.type) &&
    others.some((r) => r.name.toLowerCase() === item.name.toLowerCase())
  )
    return "Tên đã có trong danh sách. Hãy thêm ký hiệu để phân biệt.";
  if (item.type === "journal") {
    if (
      others.some((r) =>
        ["cls", "shift", "date", "period"].every((k) => r[k] === item[k]),
      )
    )
      return "Đã có tiết học này trong sổ. Vui lòng chọn tiết khác hoặc sửa bản ghi cũ.";
    const size = rows.filter(
      (r) => r.type === "students" && r.cls === item.cls,
    ).length;
    if (+item.absent > size)
      return "Số học sinh vắng vượt quá sĩ số lớp (" + size + ").";
  }
  if (item.type === "library") {
    if (!item.note && !item.url)
      return "Hãy nhập nội dung hoặc liên kết đến tài liệu.";
    if (item.url && !/^https?:\/\//i.test(item.url))
      return "Liên kết cần bắt đầu bằng https:// hoặc http://.";
  }
  return "";
}
export function stats(rows: Row[], date: string) {
  return sorted(rows, "classes").map((r) => {
    const list = rows.filter((s) => s.type === "students" && s.cls === r.name);
    const lessons = rows.filter(
      (s) => s.type === "journal" && s.cls === r.name && s.date === date,
    );
    return [
      r.name,
      r.teacher || "—",
      String(list.length),
      String(list.filter((s) => s.sex === "Nữ").length),
      String(lessons.length),
      String(lessons.reduce((s, l) => s + Number(l.absent), 0)),
    ];
  });
}
export const statLabels = [
  "Lớp",
  "GVCN",
  "Sĩ số",
  "Nữ",
  "Số tiết đã ghi",
  "Lượt vắng",
];
export function blank(type: string): Row {
  return {
    id: "",
    type,
    date: dateAt(),
    shift: "Sáng",
    period: "1",
    absent: "0",
    time: "07:30",
  };
}
