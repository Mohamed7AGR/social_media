export abstract class AppExeption extends Error {
  constructor(
    message: string,
    public status: number,
    cause?: any,
  ) {
    super(message, { cause });
    this.name = this.constructor.name as string;
  }
}

export class NotFoundExeption extends AppExeption {
  constructor(message?: string, cause?: any) {
    super(message || "Not found", 404, cause);
  }
}
export class InternalExeption extends AppExeption {
  constructor(message?: string, cause?: any) {
    super(message || "Internal server error", 500, cause);
  }
}

export class UnauthorizedExeption extends AppExeption {
  constructor(message?: string, cause?: any) {
    super(message || "Unauthorized", 401, cause);
  }
}

export class BadRequestExeption extends AppExeption {
  constructor(message?: string, cause?: any) {
    super(message || "Bad request", 400, cause);
  }
}

export class ForbiddenExeption extends AppExeption {
  constructor(message?: string, cause?: any) {
    super(message || "Forbidden", 403, cause);
  }
}
export class ConflictExeption extends AppExeption {
  constructor(message?: string, cause?: any) {
    super(message || "Conflict", 409, cause);
  }
}
export class TooManyRequests extends AppExeption {
  constructor(message?: string, cause?: any) {
    super(message || "Too many requests", 429, cause);
  }
}
