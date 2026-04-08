import { ProvisionRequest } from "../domain/entities/provision-request";

export type { CreateProvisionInput } from "../domain/entities/provision-request";

export interface ProvisionRepository {
  findByRequestId(requestId: string): ProvisionRequest | undefined;
  findByIdempotencyKey(key: string): ProvisionRequest | undefined;
  save(request: ProvisionRequest): void;
}

const byRequestId = new Map<string, ProvisionRequest>();
const byIdempotencyKey = new Map<string, string>();

// In-memory repository implementation. A DB-backed version can replace this
// without changing the layers above it.
export const provisionRepository: ProvisionRepository = {
  findByRequestId(requestId: string): ProvisionRequest | undefined {
    return byRequestId.get(requestId);
  },

  findByIdempotencyKey(key: string): ProvisionRequest | undefined {
    const requestId = byIdempotencyKey.get(key);
    if (!requestId) return undefined;
    return byRequestId.get(requestId);
  },

  save(request: ProvisionRequest): void {
    byRequestId.set(request.requestId, request);
    byIdempotencyKey.set(request.idempotencyKey, request.requestId);
  },
};
