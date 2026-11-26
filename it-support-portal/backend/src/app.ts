import cors from "cors";
import express, { type Request, type Response } from "express";
import { prisma } from "./config/database";
import { authRouter } from "./modules/auth/auth.routes";
import { usersRouter } from "./modules/users/users.routes";
import { ticketsRouter } from "./modules/tickets/tickets.routes";
import { assetsRouter } from "./modules/assets/assets.routes";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", async (_req: Request, res: Response) => {
  try {
    // ตรวจสอบการเชื่อมต่อฐานข้อมูลแบบ lightweight ก่อนส่งสถานะพร้อมใช้งาน
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "Backend and database are healthy",
      data: {
        service: "it-support-backend"
      }
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: "Database is not ready",
      data: {
        error: error instanceof Error ? error.message : "unknown"
      }
    });
  }
});

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/tickets", ticketsRouter);
app.use("/api/assets", assetsRouter);
