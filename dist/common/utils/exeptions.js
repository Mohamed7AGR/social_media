"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TooManyRequests = exports.ConflictExeption = exports.ForbiddenExeption = exports.BadRequestExeption = exports.UnauthorizedExeption = exports.InternalExeption = exports.NotFoundExeption = exports.AppExeption = void 0;
class AppExeption extends Error {
    status;
    constructor(message, status, cause) {
        super(message, { cause });
        this.status = status;
        this.name = this.constructor.name;
    }
}
exports.AppExeption = AppExeption;
class NotFoundExeption extends AppExeption {
    constructor(message, cause) {
        super(message || "Not found", 404, cause);
    }
}
exports.NotFoundExeption = NotFoundExeption;
class InternalExeption extends AppExeption {
    constructor(message, cause) {
        super(message || "Internal server error", 500, cause);
    }
}
exports.InternalExeption = InternalExeption;
class UnauthorizedExeption extends AppExeption {
    constructor(message, cause) {
        super(message || "Unauthorized", 401, cause);
    }
}
exports.UnauthorizedExeption = UnauthorizedExeption;
class BadRequestExeption extends AppExeption {
    constructor(message, cause) {
        super(message || "Bad request", 400, cause);
    }
}
exports.BadRequestExeption = BadRequestExeption;
class ForbiddenExeption extends AppExeption {
    constructor(message, cause) {
        super(message || "Forbidden", 403, cause);
    }
}
exports.ForbiddenExeption = ForbiddenExeption;
class ConflictExeption extends AppExeption {
    constructor(message, cause) {
        super(message || "Conflict", 409, cause);
    }
}
exports.ConflictExeption = ConflictExeption;
class TooManyRequests extends AppExeption {
    constructor(message, cause) {
        super(message || "Too many requests", 429, cause);
    }
}
exports.TooManyRequests = TooManyRequests;
