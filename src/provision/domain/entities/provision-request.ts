export type Environment = "dev" | "test" | "prod";
export type ProvisionStatus = "RECEIVED" | "VALIDATED" | "QUEUED" | "FAILED";

export interface ProvisionRequest {
  requestId: string;
  idempotencyKey: string;
  requestor: string;
  environment: Environment;
  workloadName: string;
  components: string[];
  status: ProvisionStatus;
  createdAt: string;
}

export interface CreateProvisionInput {
  idempotencyKey: string;
  requestor: string;
  environment: Environment;
  workloadName: string;
  components: string[];
}
