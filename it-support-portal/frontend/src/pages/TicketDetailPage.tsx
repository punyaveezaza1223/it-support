import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { apiClient } from "../lib/api";
import {
  formatDate,
  priorityLabels,
  statusLabels,
  type Ticket,
  type TicketActivity,
} from "../lib/tickets";
import { PriorityBadge, StatusBadge } from "../components/ui/TicketBadges";

type TicketDetail = Ticket & { activities: TicketActivity[] };
export const TicketDetailPage = (): JSX.Element => {
  const { id } = useParams();
  const location = useLocation();
  const [ticket, setTicket] = useState<TicketDetail | null>(null);
  const [form, setForm] = useState({
    status: "OPEN",
    priority: "MEDIUM",
    assignee: "",
  });
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(
    location.state?.created ? "สร้างใบแจ้งซ่อมเรียบร้อยแล้ว" : "",
  );
  const load = useCallback(async () => {
    const response = await apiClient.get<{ data: TicketDetail }>(
      `/tickets/${id}`,
    );
    const data = response.data.data;
    setTicket(data);
    setForm({
      status: data.status,
      priority: data.priority,
      assignee: data.assignee || "",
    });
  }, [id]);
  useEffect(() => {
    load()
      .catch(() => setError("ไม่พบรายการหรือไม่สามารถโหลดข้อมูลได้"))
      .finally(() => setLoading(false));
  }, [load]);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      await apiClient.patch(`/tickets/${id}`, form);
      await load();
      setSuccess("บันทึกการเปลี่ยนแปลงแล้ว");
    } catch {
      setError("ไม่สามารถบันทึกได้ กรุณาลองอีกครั้ง");
    } finally {
      setBusy(false);
    }
  };
  const addComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      await apiClient.post(`/tickets/${id}/comments`, { message: comment });
      setComment("");
      await load();
      setSuccess("บันทึกข้อความแล้ว");
    } catch {
      setError("ไม่สามารถบันทึกข้อความได้");
    } finally {
      setBusy(false);
    }
  };
  if (loading)
    return <div className="panel empty-panel">กำลังโหลดรายละเอียด...</div>;
  if (!ticket)
    return (
      <div className="panel empty-panel">
        <p role="alert">{error}</p>
        <Link className="text-link" to="/tickets">
          กลับไปยังรายการ
        </Link>
      </div>
    );
  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">
            SUPPORT / TICKET #{String(ticket.id).padStart(5, "0")}
          </p>
          <h1>{ticket.title}</h1>
          <div className="badge-row">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>
        <Link className="button-secondary" to="/tickets">
          กลับไปยังรายการ
        </Link>
      </div>
      {error && (
        <p className="notice-error" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="notice-success" role="status">
          {success}
        </p>
      )}
      <div className="detail-grid">
        <div className="page-stack">
          <section className="panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">REQUEST DETAILS</p>
                <h2>รายละเอียดปัญหา</h2>
              </div>
            </div>
            <div className="detail-body">
              <p className="detail-description">{ticket.description}</p>
              <dl className="detail-meta">
                <div>
                  <dt>ผู้แจ้ง</dt>
                  <dd>{ticket.requester}</dd>
                </div>
                <div>
                  <dt>วันที่สร้าง</dt>
                  <dd>{formatDate(ticket.createdAt)}</dd>
                </div>
                <div>
                  <dt>ผู้รับผิดชอบ</dt>
                  <dd>{ticket.assignee || "ยังไม่ระบุ"}</dd>
                </div>
              </dl>
            </div>
          </section>
          <section className="panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">ACTIVITY</p>
                <h2>ประวัติและข้อความ</h2>
                <p>บันทึกความคืบหน้าของรายการนี้</p>
              </div>
            </div>
            <div className="detail-body">
              <form onSubmit={addComment} className="comment-form">
                <label className="form-label">
                  เพิ่มข้อความ
                  <textarea
                    rows={3}
                    required
                    maxLength={5000}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="พิมพ์ข้อความหรือความคืบหน้า"
                  />
                </label>
                <button className="button-primary" disabled={busy}>
                  บันทึกข้อความ
                </button>
              </form>
              <div className="timeline">
                {ticket.activities.map((activity) => (
                  <div className="timeline-item" key={activity.id}>
                    <span className="timeline-dot" />
                    <div>
                      <p>{activity.message}</p>
                      <small>{formatDate(activity.createdAt)}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
        <form onSubmit={save} className="panel update-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">MANAGE TICKET</p>
              <h2>จัดการรายการ</h2>
              <p>อัปเดตสถานะและผู้รับผิดชอบ</p>
            </div>
          </div>
          <div className="detail-body stacked-fields">
            <label className="form-label">
              สถานะ
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {Object.entries(statusLabels).map(([key, value]) => (
                  <option key={key} value={key}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-label">
              ความเร่งด่วน
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                {Object.entries(priorityLabels).map(([key, value]) => (
                  <option key={key} value={key}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-label">
              ชื่อผู้รับผิดชอบ
              <input
                maxLength={191}
                value={form.assignee}
                onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                placeholder="ระบุชื่อช่างหรือทีม"
              />
            </label>
            <button disabled={busy} className="button-primary">
              บันทึกการเปลี่ยนแปลง
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
