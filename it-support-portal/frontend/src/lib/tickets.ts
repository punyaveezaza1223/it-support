export type TicketStatus = "OPEN" | "IN_PROGRESS" | "PENDING" | "RESOLVED";
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type Ticket = {
  id: number;
  title: string;
  description: string;
  requester: string;
  assignee: string | null;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
  updatedAt: string;
};
export type TicketActivity = { id: number; message: string; createdAt: string };
export const statusLabels: Record<TicketStatus, string> = {
  OPEN: "เปิดใหม่",
  IN_PROGRESS: "กำลังดำเนินการ",
  PENDING: "รอดำเนินการ",
  RESOLVED: "เสร็จสิ้น",
};
export const priorityLabels: Record<TicketPriority, string> = {
  LOW: "ต่ำ",
  MEDIUM: "ปานกลาง",
  HIGH: "สูง",
  URGENT: "เร่งด่วน",
};
export const formatDate = (value: string) =>
  new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Bangkok",
  }).format(new Date(value));
