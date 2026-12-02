import { useCallback, useEffect, useState, type FormEvent } from "react";
import { apiClient } from "../lib/api";

type RecordData = {
  date: string;
  name: string;
  setName: string;
  status: "standby" | "room";
  room: string;
  note: string;
  department: string;
};
type Device = RecordData & { id: number };
type History = {
  id: number;
  action: string;
  createdAt: string;
  before: Device | null;
  after: Device | null;
};
const actionName: Record<string, string> = {
  create: "เพิ่มอุปกรณ์",
  update: "แก้ไขข้อมูล",
  transfer_to_room: "ย้ายไปห้องพัก",
  return_to_standby: "กลับ Standby",
  delete: "ลบรายการ",
};
const describe = (item: Device | null) =>
  item
    ? `${item.name} · ชุด ${item.setName} · ${item.status === "room" ? `ห้อง ${item.room || "—"} · แผนก ${item.department || "ไม่ระบุ"}` : "Standby"}${item.note ? ` · หมายเหตุ: ${item.note}` : ""}`
    : "—";
const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
const blank = (date: string): RecordData => ({
  date,
  name: "",
  setName: "",
  status: "standby",
  room: "",
  note: "",
  department: "",
});
const inputClass = "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100";
const summaryText = (date: string, records: Device[]) => {
  const [year, month, day] = date.split("-");
  const groups = new Map<string, Device[]>();
  records
    .filter((item) => item.status === "standby")
    .forEach((item) =>
      groups.set(item.name, [...(groups.get(item.name) || []), item]),
    );
  const standby =
    [...groups.entries()]
      .map(
        ([name, items]) =>
          `• ${name} ${items.length} ${items.length === 1 ? "Set" : "set"} name list set ${items.map((item) => item.setName).join(" ")}${
            items.some((item) => item.note)
              ? ` — ${items
                  .filter((item) => item.note)
                  .map((item) => `${item.setName}: ${item.note}`)
                  .join(", ")}`
              : ""
          }`,
      )
      .join("\n") || "ไม่มีรายการ";
  const room =
    records
      .filter((item) => item.status === "room")
      .map(
        (item) =>
          `• ${item.name} ${item.setName === "IT Conrad Samui" ? "name IT Conrad Samui" : `name list set ${item.setName}`} Room ${item.room || "—"}${item.note === "***" ? "***" : item.note ? ` — ${item.note}` : ""}${item.department ? ` (${item.department})` : ""}`,
      )
      .join("\n") || "ไม่มีรายการ";
  return `Date ${day}/${month}/${year}\n\nDevices Standby\n\n${standby}\n\n***Note\n\n\nDevices in room guest\n\n${room}`;
};

export const AssetsPage = (): JSX.Element => {
  const [date, setDate] = useState(today);
  const [form, setForm] = useState<RecordData>(() => blank(today()));
  const [editing, setEditing] = useState<number | null>(null);
  const [records, setRecords] = useState<Device[]>([]);
  const [history, setHistory] = useState<History[]>([]);
  const [error, setError] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [room, setRoom] = useState("");
  const [department, setDepartment] = useState("");
  const load = useCallback(async () => {
    try {
      await apiClient.post("/assets/days/initialize", { date });
      const [response, events] = await Promise.all([
        apiClient.get<{ data: Device[] }>("/assets/records", {
          params: { date },
        }),
        apiClient.get<{ data: History[] }>("/assets/history", {
          params: { date },
        }),
      ]);
      setRecords(response.data.data);
      setHistory(events.data.data);
      setError("");
    } catch {
      setRecords([]);
      setHistory([]);
      setError("โหลดข้อมูลไม่สำเร็จ กรุณาตรวจสอบการเชื่อมต่อและฐานข้อมูล");
    }
  }, [date]);
  useEffect(() => {
    void load();
  }, [load]);
  const changeDate = (value: string) => {
    setDate(value);
    setEditing(null);
    setSelected(null);
    setRoom("");
    setDepartment("");
    setCopyMessage("");
    setForm(blank(value));
  };
  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText(date, records));
      setCopyMessage("คัดลอกข้อความแล้ว");
    } catch {
      setCopyMessage("คัดลอกไม่สำเร็จ กรุณาตรวจสอบสิทธิ์คลิปบอร์ดของเบราว์เซอร์");
    }
  };
  const chosen = records.find((row) => row.id === selected);
  const transfer = async (status: "standby" | "room") => {
    if (!chosen || chosen.status === status) return;
    if (status === "room" && (!room.trim() || !department)) {
      setError("กรุณาระบุห้องพักและแผนกที่นำอุปกรณ์ไป");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await apiClient.put(`/assets/records/${chosen.id}`, {
        ...chosen,
        status,
        room: status === "room" ? room.trim() : "",
        department: status === "room" ? department : "",
      });
      setSelected(null);
      setRoom("");
      setDepartment("");
      setEditing(null);
      setForm(blank(date));
      await load();
    } catch {
      setError("ย้ายอุปกรณ์ไม่สำเร็จ กรุณาลองอีกครั้ง");
    } finally {
      setBusy(false);
    }
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (editing !== null)
        await apiClient.put(`/assets/records/${editing}`, form);
      else await apiClient.post("/assets/records", form);
      setEditing(null);
      setForm(blank(date));
      await load();
    } catch {
      setError("บันทึกไม่สำเร็จ กรุณาตรวจสอบข้อมูลและลองอีกครั้ง");
    } finally {
      setBusy(false);
    }
  };
  const remove = async (id: number) => {
    if (!window.confirm("ต้องการลบรายการนี้ใช่หรือไม่?")) return;
    try {
      await apiClient.delete(`/assets/records/${id}`);
      if (editing === id) {
        setEditing(null);
        setForm(blank(date));
      }
      await load();
    } catch {
      setError("ลบรายการไม่สำเร็จ กรุณาลองอีกครั้ง");
    }
  };
  return (
    <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <p className="eyebrow">WORKSPACE / IT ASSETS</p>
        <h2 className="text-3xl font-semibold text-slate-900">จัดการอุปกรณ์</h2>
        <p className="mt-2 text-ink/75">
          วันที่ใหม่จะนำรายการจากวันก่อนหน้าล่าสุดมาให้ และแก้ไขแยกกันในแต่ละวัน
        </p>
      </div>
      <label className="block max-w-xs font-medium">
        วันที่{" "}
        <input
          className={inputClass}
          type="date"
          required
          value={date}
          onChange={(e) => changeDate(e.target.value)}
        />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!date || busy}
          onClick={() => void copySummary()}
          className="rounded-lg bg-sky-700 px-4 py-2 text-white disabled:opacity-40"
        >
          คัดลอกสรุปอุปกรณ์
        </button>
        {copyMessage && (
          <span role="status" className="text-sm text-ink">
            {copyMessage}
          </span>
        )}
      </div>
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">
          {error}
        </p>
      )}
      <form
        onSubmit={submit}
        className="grid gap-4 rounded-xl bg-slate-50 p-4 md:grid-cols-2 lg:grid-cols-3"
      >
        <label>
          ชื่ออุปกรณ์
          <input
            className={inputClass}
            required
            maxLength={191}
            placeholder="เช่น HDMI + USB Port Type C"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>
        <label>
          ชื่อ / รหัสชุด
          <input
            className={inputClass}
            required
            maxLength={191}
            placeholder="เช่น 1, C4 หรือ @4"
            value={form.setName}
            onChange={(e) => setForm({ ...form, setName: e.target.value })}
          />
        </label>
        <label>
          สถานะ
          <select
            className={inputClass}
            value={form.status}
            onChange={(e) =>
              setForm({
                ...form,
                status: e.target.value as RecordData["status"],
              })
            }
          >
            <option value="standby">Standby</option>
            <option value="room">อยู่ในห้องพัก</option>
          </select>
        </label>
        {form.status === "room" && (
          <label>
            ห้องพัก
            <input
              className={inputClass}
              required
              maxLength={191}
              placeholder="เช่น 703"
              value={form.room}
              onChange={(e) => setForm({ ...form, room: e.target.value })}
            />
          </label>
        )}
        {form.status === "room" && (
          <label>
            แผนกที่นำไป
            <select
              className={inputClass}
              value={form.department || ""}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            >
              <option value="">ไม่ระบุ</option>
              <option>HK</option>
              <option>IT</option>
              <option>ENG</option>
            </select>
          </label>
        )}
        <label>
          หมายเหตุ
          <input
            className={inputClass}
            value={form.note ?? ""}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
          />
        </label>
        <div className="flex items-end gap-2">
          <button
            disabled={busy || !date}
            className="rounded-lg bg-sky-700 px-4 py-2 text-white disabled:opacity-50"
          >
            {editing === null ? "เพิ่มรายการ" : "บันทึกการแก้ไข"}
          </button>
          {editing !== null && (
            <button
              type="button"
              className="rounded-lg border px-4 py-2"
              onClick={() => {
                setEditing(null);
                setForm(blank(date));
              }}
            >
              ยกเลิก
            </button>
          )}
        </div>
      </form>
      <div className="grid gap-4 lg:grid-cols-2">
        {(["standby", "room"] as const).map((status) => {
          const rows = records.filter((row) => row.status === status);
          return (
            <div
              key={status}
              className="rounded-xl border border-slate-200 p-4"
            >
              <h3 className="mb-3 text-xl font-semibold">
                {status === "standby"
                  ? "Devices Standby"
                  : "Devices in room guest"}{" "}
                <span className="text-sm font-normal">
                  ({rows.length} รายการ)
                </span>
              </h3>
              <div className="space-y-2">
                {rows.map((row) => (
                  <div
                    key={row.id}
                    className={`rounded-lg border p-3 ${selected === row.id ? "border-sky-600 bg-sky-50" : "border-slate-200"}`}
                  >
                    <label className="flex cursor-pointer gap-2">
                      <input
                        type="radio"
                        name="selected-device"
                        checked={selected === row.id}
                        onChange={() => {
                          setSelected(row.id);
                          setRoom("");
                          setDepartment("");
                        }}
                      />
                      <span>
                        <strong>{row.name}</strong>
                        <br />
                        ชุด: {row.setName}
                        {row.room && <> · ห้อง: {row.room}</>}
                        {row.status === "room" && (
                          <> · แผนก: {row.department || "ไม่ระบุ"}</>
                        )}
                        {row.note && (
                          <>
                            <br />
                            หมายเหตุ: {row.note}
                          </>
                        )}
                      </span>
                    </label>
                    <div className="mt-2 flex flex-wrap gap-4 pl-5 text-sm">
                      <button
                        type="button"
                        className="text-sky-700 underline"
                        onClick={() => {
                          setEditing(row.id);
                          setForm({
                            ...row,
                            room: row.room || "",
                            note: row.note || "",
                            department: row.department || "",
                          });
                        }}
                      >
                        แก้ไข
                      </button>
                      <button
                        type="button"
                        className="text-red-700 underline"
                        onClick={() => void remove(row.id)}
                      >
                        ลบ
                      </button>
                    </div>
                    {selected === row.id && (
                      <div className="mt-3 space-y-3 rounded-lg bg-white p-3">
                        <p className="font-medium">
                          Transfer อุปกรณ์ชุด {row.setName}
                        </p>
                        {row.status === "standby" && (
                          <>
                            <label className="block text-sm">
                              ห้องพัก
                              <input
                                className={inputClass}
                                maxLength={191}
                                value={room}
                                onChange={(e) => setRoom(e.target.value)}
                              />
                            </label>
                            <label className="block text-sm">
                              แผนกที่นำไป
                              <select
                                className={inputClass}
                                value={department}
                                onChange={(e) => setDepartment(e.target.value)}
                              >
                                <option value="">เลือกแผนก</option>
                                <option>HK</option>
                                <option>IT</option>
                                <option>ENG</option>
                              </select>
                            </label>
                          </>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void transfer(
                              row.status === "standby" ? "room" : "standby",
                            )
                          }
                          className="rounded-lg bg-sky-700 px-4 py-2 text-white disabled:opacity-40"
                        >
                          {row.status === "standby"
                            ? "Transfer ไปห้องพัก →"
                            : "← Transfer กลับ Standby"}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                {rows.length === 0 && (
                  <p className="p-4 text-center text-slate-500">
                    ไม่มีรายการในวันที่เลือก
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <section className="space-y-3 rounded-xl border border-slate-200 p-4">
        <h3 className="text-xl font-semibold">ประวัติการเปลี่ยนแปลง</h3>
        <p className="text-sm text-slate-500">
          แสดงประวัติของวันที่เลือก เริ่มบันทึกตั้งแต่เปิดใช้ฟังก์ชันนี้
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th scope="col" className="p-3">
                  วันและเวลา
                </th>
                <th scope="col" className="p-3">
                  การดำเนินการ
                </th>
                <th scope="col" className="p-3">
                  ก่อนเปลี่ยนแปลง
                </th>
                <th scope="col" className="p-3">
                  หลังเปลี่ยนแปลง
                </th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-slate-500">
                    ยังไม่มีประวัติในวันที่เลือก
                  </td>
                </tr>
              ) : (
                history.map((event) => (
                  <tr
                    key={event.id}
                    className="border-b border-slate-200 align-top"
                  >
                    <td className="whitespace-nowrap p-3">
                      {new Intl.DateTimeFormat("th-TH", {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Asia/Bangkok",
                      }).format(new Date(event.createdAt))}
                    </td>
                    <td className="p-3 font-medium">
                      {actionName[event.action] || event.action}
                    </td>
                    <td className="p-3">{describe(event.before)}</td>
                    <td className="p-3">{describe(event.after)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
};
