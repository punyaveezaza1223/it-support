import {
  priorityLabels,
  statusLabels,
  type TicketPriority,
  type TicketStatus,
} from "../../lib/tickets";

export const StatusBadge = ({ status }: { status: TicketStatus }) => (
  <span className={`badge status-${status}`}>
    {statusLabels[status] || status}
  </span>
);
export const PriorityBadge = ({ priority }: { priority: TicketPriority }) => (
  <span className={`badge priority-${priority}`}>
    {priorityLabels[priority] || priority}
  </span>
);
