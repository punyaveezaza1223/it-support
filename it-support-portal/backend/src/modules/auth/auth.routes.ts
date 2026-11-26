import { Router, type Request, type Response } from "express";
import type { ApiResponse } from "../../shared/http";

const router = Router();

router.get("/status", (_req: Request, res: Response<ApiResponse<{ module: string }>>) => {
  res.json({
    success: true,
    message: "Auth module is ready",
    data: { module: "auth" }
  });
});

export { router as authRouter };
