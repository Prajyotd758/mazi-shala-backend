import type { Request, Response, NextFunction, RequestHandler } from "express";

// Forwards rejected promises to the error handler (needed on Express 4, harmless on Express 5).
export const asyncHandler =
  (
    fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
  ): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };
