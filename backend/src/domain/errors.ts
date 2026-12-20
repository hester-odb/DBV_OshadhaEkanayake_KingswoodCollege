export class AppError extends Error {
  readonly #statusCode: number;
  readonly #code: string;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.name = new.target.name;
    this.#statusCode = statusCode;
    this.#code = code;
  }

  get statusCode(): number {
    return this.#statusCode;
  }

  get code(): string {
    return this.#code;
  }

  toJSON(): { error: { code: string; message: string } } {
    return {
      error: {
        code: this.#code,
        message: this.message,
      },
    };
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(message, 404, 'NOT_FOUND');
  }
}
