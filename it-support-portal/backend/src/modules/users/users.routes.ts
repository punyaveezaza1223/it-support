import { Router, type Request, type Response } from "express";
import { prisma } from "../../config/database";
import type { ApiResponse } from "../../shared/http";

const router = Router();

router.get("/", async (_req: Request, res: Response<ApiResponse<unknown>>) => {
  const users = await prisma.user.findMany({
    orderBy: { id: "asc" },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true
    }
  });

  res.json({
    success: true,
    message: "Users fetched",
    data: users
  });
});

export { router as usersRouter };
