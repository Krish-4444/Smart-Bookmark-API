import { GraphQLError } from "graphql";
import { ZodError } from "zod";

export enum ErrorCode {
  BAD_USER_INPUT = "BAD_USER_INPUT",
  NOT_FOUND = "NOT_FOUND",
  INTERNAL_SERVER_ERROR = "INTERNAL_SERVER_ERROR",
}

export function createGraphQLError(
  message: string,
  code: ErrorCode = ErrorCode.BAD_USER_INPUT,
  extensions?: Record<string, any>
): GraphQLError {
  return new GraphQLError(message, {
    extensions: {
      code,
      ...extensions,
    },
  });
}

export function handleValidationError(error: ZodError): GraphQLError {
  const formattedErrors = error.errors.map((err) => ({
    field: err.path.join("."),
    message: err.message,
  }));

  return new GraphQLError("Validation failed", {
    extensions: {
      code: ErrorCode.BAD_USER_INPUT,
      invalidArgs: formattedErrors,
    },
  });
}
