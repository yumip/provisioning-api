import { AppError, HTTP_STATUS } from "../errors/error";
import { CreateProvisionInput } from "./entities/provision-request";

const KEBAB_CASE = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

export function validateDomainRules(input: CreateProvisionInput): void {
  if (!KEBAB_CASE.test(input.workloadName)) {
    throw new AppError(
      HTTP_STATUS.BAD_REQUEST,
      "workloadName must be kebab-case",
    );
  }

  if (input.environment === "prod" && !input.components.includes("key-vault")) {
    throw new AppError(
      HTTP_STATUS.BAD_REQUEST,
      'prod environment requires "key-vault" in components',
    );
  }
}
