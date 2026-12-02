import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiClient } from "../lib/api";
import {
  formatDate,
  statusLabels,
  type Ticket,
  type TicketStatus,
} from "../lib/tickets";
import { PriorityBadge, StatusBadge } from "../components/ui/TicketBadges";

type Activity = {
  id: number;
  message: string;
  createdAt: string;
  ticket: { id: number; title: string };
};

const cards: { status: TicketStatus; icon: string; subtitle: string }[] = [
  { status: "OPEN", icon: "◉", subtitle: "รอรับเรื่อง" },
  { status: "IN_PROGRESS", icon: "◷", subtitle: "กำลังดำเนินงาน" },
  { status: "PENDING", icon: "Ⅱ", subtitle: "รอข้อมูลหรือการดำเนินการ" },
  { status: "RESOLVED", icon: "✓", subtitle: "แก้ไขเรียบร้อยแล้ว" },
];

export const DashboardPage = (): JSX.Element => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([
      apiClient.get<{ data: Ticket[] }>("/tickets"),
      apiClient.get<{ data: Activity[] }>("/tickets/activity"),
    ])
      .then(([response, events]) => {
        setTickets(response.data.data);
        setActivities(events.data.data);
      })
      .catch(() => setError("ไม่สามารถโหลดข้อมูล Ticket ได้ กรุณาลองใหม่อีกครั้ง"))
      .finally(() => setLoading(false));
  }, []);
  const counts = Object.fromEntries(
    cards.map((card) => [
      card.status,
      tickets.filter((ticket) => ticket.status === card.status).length,
    ]),
  );
  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">OVERVIEW / ภาพรวม</p>
          <h1>ภาพรวมงาน IT Support</h1>
          <p className="page-description">
            ติดตามงานแจ้งซ่อมและจัดการอุปกรณ์จากพื้นที่เดียว
          </p>
        </div>
        <Link className="button-primary" to="/tickets/new">
          <span>＋</span> สร้างใบแจ้งซ่อม
        </Link>
      </div>
      <section className="welcome-banner">
        <div>
          <p className="welcome-kicker">YOUR SUPPORT WORKSPACE</p>
          <h2>ยินดีต้อนรับสู่ IT Support Portal</h2>
          <p>ทุกเรื่องที่ต้องดูแล อยู่ในที่เดียวกัน</p>
          <Link to="/tickets">
            ดูรายการแจ้งซ่อมทั้งหมด <span>›</span>
          </Link>
        </div>
        <div className="banner-art" aria-hidden="true">
          <span>✦</span>
          <div className="banner-screen">
            <div></div>
            <i></i>
            <i></i>
            <i></i>
          </div>
          <b>✓</b>
        </div>
      </section>
      {error && (
        <p className="notice-error" role="alert">
          {error}
        </p>
      )}
      <section className="metric-grid" aria-label="สถานะใบแจ้งซ่อม">
        {cards.map((card) => (
          <article className="metric-card" key={card.status}>
            <div className="metric-top">
              <span className={`metric-icon status-${card.status}`}>
                {card.icon}
              </span>
              <span className="metric-label">TICKETS</span>
            </div>
            <p className="metric-title">{statusLabels[card.status]}</p>
            <div className="metric-number">
              {loading ? "—" : error ? "—" : counts[card.status]}
            </div>
            <p className="metric-subtitle">{card.subtitle}</p>
          </article>
        ))}
      </section>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">RECENT ACTIVITY</p>
              <h2>รายการแจ้งซ่อมล่าสุด</h2>
              <p>ติดตามรายการล่าสุดในระบบ</p>
            </div>
            <Link className="text-link" to="/tickets">
              ดูทั้งหมด
            </Link>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>รายการ</th>
                  <th>ผู้แจ้ง</th>
                  <th>ความเร่งด่วน</th>
                  <th>สถานะ</th>
                  <th>วันที่สร้าง</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="table-empty">
                      กำลังโหลดข้อมูล...
                    </td>
                  </tr>
                ) : !tickets.length ? (
                  <tr>
                    <td colSpan={5} className="table-empty">
                      {error ? "ไม่สามารถแสดงข้อมูลได้" : "ยังไม่มีรายการแจ้งซ่อม"}
                    </td>
                  </tr>
                ) : (
                  tickets.slice(0, 5).map((ticket) => (
                    <tr key={ticket.id}>
                      <td>
                        <Link
                          className="ticket-link"
                          to={`/tickets/${ticket.id}`}
                        >
                          <small>#{String(ticket.id).padStart(5, "0")}</small>
                          {ticket.title}
                        </Link>
                      </td>
                      <td>{ticket.requester}</td>
                      <td>
                        <PriorityBadge priority={ticket.priority} />
                      </td>
                      <td>
                        <StatusBadge status={ticket.status} />
                      </td>
                      <td className="muted nowrap">
                        {formatDate(ticket.createdAt)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
        <section className="panel overview-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">AT A GLANCE</p>
              <h2>สถานะงานทั้งหมด</h2>
              <p>ภาพรวมตามสถานะปัจจุบัน</p>
            </div>
          </div>
          <div className="overview-total">
            <span>จำนวนรายการทั้งหมด</span>
            <strong>{loading || error ? "—" : tickets.length}</strong>
          </div>
          <div className="overview-list">
            {cards.map((card) => (
              <div key={card.status}>
                <span>
                  <i className={`overview-dot status-${card.status}`} />
                  {statusLabels[card.status]}
                </span>
                <strong>{loading || error ? "—" : counts[card.status]}</strong>
              </div>
            ))}
          </div>
          <Link to="/assets" className="overview-link">
            <span>▣</span>
            <div>
              <strong>จัดการอุปกรณ์</strong>
              <small>ดูสถานะและประวัติการย้ายอุปกรณ์</small>
            </div>
            <b>›</b>
          </Link>
        </section>
      </div>
      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">ACTIVITY TIMELINE</p>
            <h2>ความเคลื่อนไหวล่าสุด</h2>
            <p>ประวัติการดำเนินการบนใบแจ้งซ่อม</p>
          </div>
        </div>
        <div className="detail-body">
          <div className="timeline">
            {loading ? (
              <p className="muted">กำลังโหลดข้อมูล...</p>
            ) : error ? (
              <p className="muted">ไม่สามารถแสดงข้อมูลได้</p>
            ) : activities.length === 0 ? (
              <p className="muted">ยังไม่มีความเคลื่อนไหว</p>
            ) : (
              activities.map((activity) => (
                <div className="timeline-item" key={activity.id}>
                  <span className="timeline-dot" />
                  <div>
                    <Link
                      className="text-link"
                      to={`/tickets/${activity.ticket.id}`}
                    >
                      #{String(activity.ticket.id).padStart(5, "0")} ·{" "}
                      {activity.ticket.title}
                    </Link>
                    <p>{activity.message}</p>
                    <small>{formatDate(activity.createdAt)}</small>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
