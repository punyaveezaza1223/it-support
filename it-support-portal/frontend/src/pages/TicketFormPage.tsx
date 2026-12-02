import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiClient } from "../lib/api";
import { priorityLabels, type Ticket } from "../lib/tickets";

export const TicketFormPage = (): JSX.Element => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    requester: "",
    description: "",
    priority: "MEDIUM",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (
      !form.title.trim() ||
      !form.requester.trim() ||
      !form.description.trim()
    ) {
      setError("กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน");
      return;
    }
    setBusy(true);
    try {
      const response = await apiClient.post<{ data: Ticket }>("/tickets", form);
      navigate(`/tickets/${response.data.data.id}`, {
        state: { created: true },
      });
    } catch {
      setError("บันทึกรายการไม่สำเร็จ กรุณาลองอีกครั้ง");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">SUPPORT / NEW TICKET</p>
          <h1>สร้างใบแจ้งซ่อม</h1>
          <p className="page-description">
            กรอกรายละเอียดเพื่อให้ทีม IT ตรวจสอบและดำเนินการ
          </p>
        </div>
        <Link className="button-secondary" to="/tickets">
          กลับไปยังรายการ
        </Link>
      </div>
      <form onSubmit={submit} className="panel form-panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">NEW REQUEST</p>
            <h2>รายละเอียดการแจ้ง</h2>
            <p>ช่องที่มีเครื่องหมาย * จำเป็นต้องกรอก</p>
          </div>
        </div>
        <div className="form-grid">
          {error && (
            <p className="notice-error form-span" role="alert">
              {error}
            </p>
          )}
          <label className="form-label form-span">
            หัวข้อปัญหา *
            <input
              required
              maxLength={191}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="ระบุหัวข้อที่ต้องการให้ช่วยเหลือ"
            />
          </label>
          <label className="form-label">
            ชื่อผู้แจ้ง *
            <input
              required
              maxLength={191}
              value={form.requester}
              onChange={(e) => setForm({ ...form, requester: e.target.value })}
              placeholder="ชื่อผู้แจ้งหรือแผนก"
            />
          </label>
          <label className="form-label">
            ความเร่งด่วน *
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              {Object.entries(priorityLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="form-label form-span">
            รายละเอียดปัญหา *
            <textarea
              required
              maxLength={10000}
              rows={6}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="อธิบายปัญหาและรายละเอียดที่เกี่ยวข้อง"
            />
          </label>
        </div>
        <div className="form-actions">
          <Link to="/tickets" className="button-secondary">
            ยกเลิก
          </Link>
          <button disabled={busy} className="button-primary">
            {busy ? "กำลังบันทึก..." : "สร้างใบแจ้งซ่อม"}
          </button>
        </div>
      </form>
    </div>
  );
};
