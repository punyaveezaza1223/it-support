import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiClient } from "../lib/api";
import {
  formatDate,
  priorityLabels,
  statusLabels,
  type Ticket,
  type TicketPriority,
  type TicketStatus,
} from "../lib/tickets";
import { PriorityBadge, StatusBadge } from "../components/ui/TicketBadges";

const PAGE_SIZE = 10;
export const TicketsPage = (): JSX.Element => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => {
    apiClient
      .get<{ data: Ticket[] }>("/tickets")
      .then((response) => setTickets(response.data.data))
      .catch(() => setError("ไม่สามารถโหลดรายการได้ กรุณาลองใหม่"))
      .finally(() => setLoading(false));
  }, []);
  const filtered = useMemo(
    () =>
      tickets.filter((ticket) => {
        const query = search.trim().toLowerCase();
        const day = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Bangkok",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date(ticket.createdAt));
        return (
          (!query ||
            `${ticket.id} ${ticket.title} ${ticket.requester}`
              .toLowerCase()
              .includes(query)) &&
          (!status || ticket.status === status) &&
          (!priority || ticket.priority === priority) &&
          (!date || day === date)
        );
      }),
    [tickets, search, status, priority, date],
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">SUPPORT / TICKETS</p>
          <h1>รายการแจ้งซ่อม</h1>
          <p className="page-description">
            ติดตาม จัดลำดับ และจัดการงานแจ้งซ่อมทั้งหมด
          </p>
        </div>
        <Link className="button-primary" to="/tickets/new">
          ＋ สร้างใบแจ้งซ่อม
        </Link>
      </div>
      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">TICKET MANAGEMENT</p>
            <h2>
              รายการทั้งหมด <span className="count-pill">{filtered.length}</span>
            </h2>
            <p>ค้นหาและกรองรายการที่ต้องการ</p>
          </div>
        </div>
        <div className="filter-bar">
          <label className="filter-search">
            <span>⌕</span>
            <span className="sr-only">ค้นหา Ticket</span>
            <input
              placeholder="ค้นหาหัวข้อ ผู้แจ้ง หรือเลข Ticket"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </label>
          <label>
            <span className="sr-only">สถานะ</span>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">ทุกสถานะ</option>
              {Object.entries(statusLabels).map(([key, value]) => (
                <option key={key} value={key}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">ความเร่งด่วน</span>
            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                setPage(1);
              }}
            >
              <option value="">ทุกความเร่งด่วน</option>
              {Object.entries(priorityLabels).map(([key, value]) => (
                <option key={key} value={key}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">วันที่สร้าง</span>
            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setPage(1);
              }}
            />
          </label>
        </div>
        {error && (
          <p className="notice-error" role="alert">
            {error}
          </p>
        )}
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ticket / หัวข้อ</th>
                <th>ผู้แจ้ง</th>
                <th>ความเร่งด่วน</th>
                <th>สถานะ</th>
                <th>วันที่สร้าง</th>
                <th>
                  <span className="sr-only">ดูรายละเอียด</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="table-empty">
                    กำลังโหลดข้อมูล...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="table-empty">
                    {error
                      ? "ไม่สามารถแสดงรายการได้"
                      : "ไม่พบรายการแจ้งซ่อมที่ตรงกับเงื่อนไข"}
                  </td>
                </tr>
              ) : (
                filtered
                  .slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
                  .map((ticket) => (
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
                        <PriorityBadge
                          priority={ticket.priority as TicketPriority}
                        />
                      </td>
                      <td>
                        <StatusBadge status={ticket.status as TicketStatus} />
                      </td>
                      <td className="muted nowrap">
                        {formatDate(ticket.createdAt)}
                      </td>
                      <td>
                        <Link
                          className="text-link nowrap"
                          to={`/tickets/${ticket.id}`}
                        >
                          ดูรายละเอียด
                        </Link>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          <span>
            แสดง {filtered.length ? (current - 1) * PAGE_SIZE + 1 : 0}–
            {Math.min(current * PAGE_SIZE, filtered.length)} จาก{" "}
            {filtered.length} รายการ
          </span>
          <div>
            <button
              disabled={current === 1}
              onClick={() => setPage(current - 1)}
            >
              ก่อนหน้า
            </button>
            <span>
              {" "}
              {current} / {pages}{" "}
            </span>
            <button
              disabled={current === pages}
              onClick={() => setPage(current + 1)}
            >
              ถัดไป
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
