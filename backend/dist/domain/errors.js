export class AppError extends Error {
    #statusCode;
    #code;
    constructor(message, statusCode, code) {
        super(message);
        this.name = new.target.name;
        this.#statusCode = statusCode;
        this.#code = code;
    }
    get statusCode() {
        return this.#statusCode;
    }
    get code() {
        return this.#code;
    }
    toJSON() {
        return {
            error: {
                code: this.#code,
                message: this.message,
            },
        };
    }
}
export class ValidationError extends AppError {
    constructor(message) {
        super(message, 400, 'VALIDATION_ERROR');
    }
}
export class NotFoundError extends AppError {
    constructor(message) {
        super(message, 404, 'NOT_FOUND');
    }
}
