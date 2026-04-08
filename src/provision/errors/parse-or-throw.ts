import { z } from "zod";
import { AppError } from "./error";

export function parseOrThrow<T>(
  schema: z.ZodSchema<T>,
  payload: unknown,
  fallbackMessage: string,
  statusCode = 400,
): T {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const message = result.error.issues[0]?.message ?? fallbackMessage;
    throw new AppError(statusCode, message);
  }
  return result.data;
}
