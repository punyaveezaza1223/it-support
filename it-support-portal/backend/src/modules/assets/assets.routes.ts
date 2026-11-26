import { Router, type Request, type Response } from "express";
import type { ApiResponse } from "../../shared/http";
import { prisma } from "../../config/database";

interface AssetSummary {
  module: string;
  total: number;
}

const router = Router();

router.post("/days/initialize", async (req, res) => {
  const date = req.body?.date;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`)) || new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) !== date) {
    res.status(400).json({ success: false, message: "Invalid date" }); return;
  }
  try {
    await prisma.$transaction(async tx => {
      if (await tx.deviceDay.findUnique({ where: { date } })) return;
      await tx.deviceDay.create({ data: { date } });
      const previous = await tx.deviceDay.findFirst({ where: { date: { lt: date } }, orderBy: { date: "desc" } });
      if (!previous) return;
      const records = await tx.deviceRecord.findMany({ where: { date: previous.date } });
      if (records.length) await tx.deviceRecord.createMany({ data: records.map(({ name, setName, status, room, department, note }) => ({ date, name, setName, status, room, department, note })) });
    });
    res.json({ success: true });
  } catch (error: any) {
    if (error?.code === "P2002") { res.json({ success: true }); return; }
    res.status(500).json({ success: false, message: "Unable to initialize date" });
  }
});

router.get("/records", async (req, res) => {
  try {
    const date = typeof req.query.date === "string" ? req.query.date : "";
    const records = await prisma.deviceRecord.findMany({ where: date ? { date } : {}, orderBy: { id: "asc" } });
    res.json({ success: true, data: records });
  } catch { res.status(500).json({ success: false, message: "ไม่สามารถโหลดข้อมูลอุปกรณ์ได้" }); }
});

router.get("/history", async (req, res) => {
  try {
    const date = typeof req.query.date === "string" ? req.query.date : "";
    const history = await prisma.deviceHistory.findMany({ where: date ? { date } : {}, orderBy: { id: "desc" } });
    res.json({ success: true, data: history.map(item => ({ ...item, before: item.before ? JSON.parse(item.before) : null, after: item.after ? JSON.parse(item.after) : null })) });
  } catch { res.status(500).json({ success: false, message: "ไม่สามารถโหลดประวัติได้" }); }
});

const recordData = (body: any) => {
  const { date, name, setName, status, room, note, department } = body ?? {};
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || typeof name !== "string" || !name.trim() || typeof setName !== "string" || !setName.trim() || !["standby", "room"].includes(status) || (status === "room" && (typeof room !== "string" || !room.trim())) || (note != null && typeof note !== "string")) return null;
  if (department != null && department !== "" && !["HK", "IT", "ENG"].includes(department)) return null;
  return { date, name: name.trim(), setName: setName.trim(), status, room: status === "room" ? room.trim() : null, department: status === "room" ? department || null : null, note: note?.trim() || null };
};

router.post("/records", async (req, res) => {
  const data = recordData(req.body);
  if (!data) { res.status(400).json({ success: false, message: "กรุณากรอกข้อมูลให้ครบถ้วน" }); return; }
  try {
    const record = await prisma.$transaction(async tx => {
      const created = await tx.deviceRecord.create({ data });
      await tx.deviceHistory.create({ data: { recordId: created.id, date: created.date, action: "create", after: JSON.stringify(created) } });
      return created;
    });
    res.status(201).json({ success: true, data: record });
  }
  catch { res.status(500).json({ success: false, message: "ไม่สามารถบันทึกข้อมูลได้" }); }
});

router.put("/records/:id", async (req, res) => {
  const data = recordData(req.body);
  const id = Number(req.params.id);
  if (!data || !Number.isInteger(id) || id < 1) { res.status(400).json({ success: false, message: "ข้อมูลไม่ถูกต้อง" }); return; }
  try {
    const updated = await prisma.$transaction(async tx => {
      const before = await tx.deviceRecord.findUnique({ where: { id } });
      if (!before) return false;
      const after = await tx.deviceRecord.update({ where: { id }, data });
      const action = before.status !== after.status ? (after.status === "room" ? "transfer_to_room" : "return_to_standby") : "update";
      await tx.deviceHistory.create({ data: { recordId: id, date: after.date, action, before: JSON.stringify(before), after: JSON.stringify(after) } });
      return true;
    });
    if (!updated) { res.status(404).json({ success: false, message: "ไม่พบรายการ" }); return; }
    res.json({ success: true });
  } catch { res.status(500).json({ success: false, message: "ไม่สามารถแก้ไขข้อมูลได้" }); }
});

router.delete("/records/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) { res.status(400).json({ success: false }); return; }
  try {
    const deleted = await prisma.$transaction(async tx => {
      const before = await tx.deviceRecord.findUnique({ where: { id } });
      if (!before) return false;
      await tx.deviceRecord.delete({ where: { id } });
      await tx.deviceHistory.create({ data: { recordId: id, date: before.date, action: "delete", before: JSON.stringify(before) } });
      return true;
    });
    if (!deleted) { res.status(404).json({ success: false, message: "ไม่พบรายการ" }); return; }
    res.json({ success: true });
  } catch { res.status(500).json({ success: false, message: "ไม่สามารถลบข้อมูลได้" }); }
});

router.get("/summary", (_req: Request, res: Response<ApiResponse<AssetSummary>>) => {
  res.json({
    success: true,
    message: "Asset module bootstrap",
    data: {
      module: "assets",
      total: 0
    }
  });
});

export { router as assetsRouter };
