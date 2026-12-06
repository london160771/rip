import { AppError, toAppError } from "../errors.js";

export function notFoundHandler(_request, _response, next) {
  next(new AppError("not_found"));
}

export function errorHandler(logger) {
  return function handleError(error, _request, response, _next) {
    const appError = toAppError(error);
    if (appError.code === "internal_error") logger.error(error);
    response.status(appError.status).json(appError.toJSON());
  };
}
