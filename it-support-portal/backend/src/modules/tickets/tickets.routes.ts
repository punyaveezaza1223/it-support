import { Router } from "express";
import { prisma } from "../../config/database";

const router = Router();
const statuses = ["OPEN", "IN_PROGRESS", "PENDING", "RESOLVED"];
const priorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];
const validId = (value: string) => /^\d+$/.test(value) && Number(value) > 0;

router.get("/summary", async (_req, res) => {
  try {
    const groups = await prisma.supportTicket.groupBy({
      by: ["status"],
      _count: { _all: true },
    });
    const counts: Record<string, number> = Object.fromEntries(
      statuses.map((status) => [status, 0]),
    );
    groups.forEach((group) => {
      counts[group.status] = group._count._all;
    });
    res.json({
      success: true,
      data: {
        module: "tickets",
        total: Object.values(counts).reduce((a, b) => a + b, 0),
        counts,
      },
    });
  } catch {
    res
      .status(500)
      .json({ success: false, message: "ไม่สามารถโหลดสรุปรายการได้" });
  }
});

router.get("/", async (_req, res) => {
  try {
    res.json({
      success: true,
      data: await prisma.supportTicket.findMany({
        orderBy: { createdAt: "desc" },
      }),
    });
  } catch {
    res
      .status(500)
      .json({ success: false, message: "ไม่สามารถโหลดรายการแจ้งซ่อมได้" });
  }
});

router.get("/activity", async (_req, res) => {
  try {
    const activities = await prisma.supportTicketActivity.findMany({
      take: 8,
      orderBy: { id: "desc" },
      include: { ticket: { select: { id: true, title: true } } },
    });
    res.json({ success: true, data: activities });
  } catch {
    res.status(500).json({ success: false, message: "ไม่สามารถโหลดประวัติได้" });
  }
});

router.get("/:id", async (req, res) => {
  if (!validId(req.params.id)) {
    res.status(400).json({ success: false });
    return;
  }
  try {
    const ticket = await prisma.supportTicket.findUnique({
      where: { id: Number(req.params.id) },
      include: { activities: { orderBy: { id: "desc" } } },
    });
    if (!ticket) {
      res.status(404).json({ success: false, message: "ไม่พบรายการ" });
      return;
    }
    res.json({ success: true, data: ticket });
  } catch {
    res.status(500).json({ success: false, message: "ไม่สามารถโหลดรายการได้" });
  }
});

router.post("/", async (req, res) => {
  const { title, description, requester, priority } = req.body ?? {};
  if (
    typeof title !== "string" ||
    !title.trim() ||
    title.trim().length > 191 ||
    typeof requester !== "string" ||
    !requester.trim() ||
    requester.trim().length > 191 ||
    typeof description !== "string" ||
    !description.trim() ||
    description.length > 10000 ||
    !priorities.includes(priority)
  ) {
    res.status(400).json({ success: false, message: "กรุณากรอกข้อมูลให้ครบถ้วน" });
    return;
  }
  try {
    const ticket = await prisma.supportTicket.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        requester: requester.trim(),
        priority,
        activities: { create: { message: "สร้างรายการแจ้งซ่อม" } },
      },
    });
    res.status(201).json({ success: true, data: ticket });
  } catch {
    res.status(500).json({ success: false, message: "ไม่สามารถสร้างรายการได้" });
  }
});

router.patch("/:id", async (req, res) => {
  if (!validId(req.params.id)) {
    res.status(400).json({ success: false });
    return;
  }
  const { status, priority, assignee } = req.body ?? {};
  if (
    !statuses.includes(status) ||
    !priorities.includes(priority) ||
    (assignee != null &&
      (typeof assignee !== "string" || assignee.length > 191))
  ) {
    res.status(400).json({ success: false, message: "ข้อมูลไม่ถูกต้อง" });
    return;
  }
  try {
    const id = Number(req.params.id);
    const ticket = await prisma.$transaction(async (tx) => {
      const previous = await tx.supportTicket.findUnique({ where: { id } });
      if (!previous) return null;
      const changes: string[] = [];
      if (previous.status !== status)
        changes.push(`สถานะ: ${previous.status} → ${status}`);
      if (previous.priority !== priority)
        changes.push(`ความเร่งด่วน: ${previous.priority} → ${priority}`);
      const name = assignee?.trim() || null;
      if (previous.assignee !== name)
        changes.push(
          `ผู้รับผิดชอบ: ${previous.assignee || "ไม่ระบุ"} → ${name || "ไม่ระบุ"}`,
        );
      if (!changes.length) return previous;
      return tx.supportTicket.update({
        where: { id },
        data: {
          status,
          priority,
          assignee: name,
          activities: { create: { message: changes.join("; ") } },
        },
      });
    });
    if (!ticket) {
      res.status(404).json({ success: false, message: "ไม่พบรายการ" });
      return;
    }
    res.json({ success: true, data: ticket });
  } catch {
    res.status(500).json({ success: false, message: "ไม่สามารถอัปเดตรายการได้" });
  }
});

router.post("/:id/comments", async (req, res) => {
  const { message } = req.body ?? {};
  if (
    !validId(req.params.id) ||
    typeof message !== "string" ||
    !message.trim() ||
    message.length > 5000
  ) {
    res.status(400).json({ success: false, message: "กรุณากรอกข้อความ" });
    return;
  }
  try {
    const id = Number(req.params.id);
    if (!(await prisma.supportTicket.findUnique({ where: { id } }))) {
      res.status(404).json({ success: false, message: "ไม่พบรายการ" });
      return;
    }
    res
      .status(201)
      .json({
        success: true,
        data: await prisma.supportTicketActivity.create({
          data: { ticketId: id, message: message.trim() },
        }),
      });
  } catch {
    res.status(500).json({ success: false, message: "ไม่สามารถบันทึกข้อความได้" });
  }
});

export { router as ticketsRouter };
