import { z } from "zod";
import { Request, Response, NextFunction } from "express";
import { parseOrThrow } from "../errors/parse-or-throw";

const provisionRequestSchema = z.object({
  idempotencyKey: z.string().min(1),
  requestor: z.string().min(1),
  environment: z.enum(["dev", "test", "prod"]),
  workloadName: z.string().min(3).max(30),
  components: z.array(z.string()).min(1),
});

export type ProvisionRequestBody = z.infer<typeof provisionRequestSchema>;

export function validationMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  req.body = parseOrThrow(
    provisionRequestSchema,
    req.body,
    "Invalid request body",
  );
  next();
}
