import { AppError } from "../errors.js";

export function parseBody(schema, body) {
  const result = schema.safeParse(body ?? {});
  if (!result.success) throw new AppError("invalid_request", result.error.issues[0]?.message);
  return result.data;
}
