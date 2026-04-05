/**
 * Standardized API response helpers.
 * All responses follow the shape: { success, data|error, message? }
 */

function success(res, data, message = null, status = 200) {
  return res.status(status).json({
    success: true,
    ...(message && { message }),
    data,
  });
}

function created(res, data, message = "Resource created successfully") {
  return success(res, data, message, 201);
}

function error(res, message, status = 400, details = null) {
  return res.status(status).json({
    success: false,
    error: message,
    ...(details && { details }),
  });
}

function notFound(res, resource = "Resource") {
  return error(res, `${resource} not found`, 404);
}

function forbidden(res, message = "You do not have permission to perform this action") {
  return error(res, message, 403);
}

function unauthorized(res, message = "Authentication required") {
  return error(res, message, 401);
}

function validationError(res, errors) {
  return res.status(422).json({
    success: false,
    error: "Validation failed",
    details: errors,
  });
}

module.exports = { success, created, error, notFound, forbidden, unauthorized, validationError };
