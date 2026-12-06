import type { Request, Response } from "express";
import * as service from "./payment.service.js";

export async function createOrder(req: Request, res: Response) {
  const data = await service.createOrder(req.user!.id, req.body.courseId);
  res.status(201).json(data);
}

export async function verify(req: Request, res: Response) {
  res.json(await service.verifyPayment(req.user!.id, req.body));
}

// Mounted in app.ts with express.raw, so req.body is a Buffer
export async function webhook(req: Request, res: Response) {
  await service.handleWebhook(
    req.body as Buffer,
    req.headers["x-razorpay-signature"] as string
  );
  res.json({ ok: true });
}