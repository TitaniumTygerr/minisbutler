export class UserFacingError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "UserFacingError";
    this.statusCode = statusCode;
  }
}
