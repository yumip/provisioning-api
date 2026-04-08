import { Request, Response, NextFunction } from "express";
import { AppError, HTTP_STATUS } from "../errors/error";

const API_KEY = process.env.API_KEY ?? "dev-placeholder-api-key";

export function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const provided = req.headers["x-api-key"];
  if (provided !== API_KEY) {
    next(new AppError(HTTP_STATUS.UNAUTHORIZED, "Invalid or missing API key"));
    return;
  }
  next();
}
