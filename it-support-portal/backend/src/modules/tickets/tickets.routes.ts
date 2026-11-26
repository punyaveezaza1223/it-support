import { Router, type Request, type Response } from "express";
import type { ApiResponse } from "../../shared/http";

interface TicketSummary {
  module: string;
  total: number;
}

const router = Router();

router.get("/summary", (_req: Request, res: Response<ApiResponse<TicketSummary>>) => {
  res.json({
    success: true,
    message: "Ticket module bootstrap",
    data: {
      module: "tickets",
      total: 0
    }
  });
});

export { router as ticketsRouter };
