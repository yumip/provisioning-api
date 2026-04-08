import type { NextFunction, Request, Response } from "express";
import { getProvisionById, submitProvision } from "../application/service";

export function submitProvisionHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const { request: provisionRequest, created } = submitProvision(req.body);
    res.status(created ? 201 : 200).json(provisionRequest);
  } catch (err) {
    next(err);
  }
}

export function getProvisionByIdHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const provisionRequest = getProvisionById(req.params.requestId as string);
    res.status(200).json(provisionRequest);
  } catch (err) {
    next(err);
  }
}
