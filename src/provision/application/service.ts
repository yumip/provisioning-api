import crypto from "crypto";
import type { ProvisionRequest } from "../domain/entities/provision-request";
import { validateDomainRules } from "../domain/rules";
import {
  provisionRepository,
  type CreateProvisionInput,
} from "../infrastructure/repository";
import { AppError, HTTP_STATUS } from "../errors/error";

// Stable hash over caller-supplied fields only. Components are sorted so that
// ["compute", "storage"] and ["storage", "compute"] are treated as identical.
function payloadHash(
  input: Omit<CreateProvisionInput, "idempotencyKey">,
): string {
  return JSON.stringify({
    requestor: input.requestor,
    environment: input.environment,
    workloadName: input.workloadName,
    components: [...input.components].sort(),
  });
}

export function submitProvision(input: CreateProvisionInput): {
  request: ProvisionRequest;
  created: boolean;
} {
  //If the exact same request is retried, it returns the original immediately.
  const existing = provisionRepository.findByIdempotencyKey(
    input.idempotencyKey,
  );
  if (existing) {
    if (payloadHash(existing) !== payloadHash(input)) {
      throw new AppError(
        HTTP_STATUS.CONFLICT,
        "idempotencyKey already used with a different payload",
      );
    }

    return { request: existing, created: false };
  }

  validateDomainRules(input);

  const request: ProvisionRequest = {
    requestId: crypto.randomUUID(),
    idempotencyKey: input.idempotencyKey,
    requestor: input.requestor,
    environment: input.environment,
    workloadName: input.workloadName,
    components: input.components,
    status: "RECEIVED",
    createdAt: new Date().toISOString(),
  };

  provisionRepository.save(request);
  return { request, created: true };
}

export function getProvisionById(requestId: string): ProvisionRequest {
  const request = provisionRepository.findByRequestId(requestId);

  if (!request) {
    throw new AppError(
      HTTP_STATUS.NOT_FOUND,
      `Provision request '${requestId}' not found`,
    );
  }

  return request;
}
