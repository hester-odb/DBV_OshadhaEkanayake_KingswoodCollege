export declare class AppError extends Error {
    #private;
    constructor(message: string, statusCode: number, code: string);
    get statusCode(): number;
    get code(): string;
    toJSON(): {
        error: {
            code: string;
            message: string;
        };
    };
}
export declare class ValidationError extends AppError {
    constructor(message: string);
}
export declare class NotFoundError extends AppError {
    constructor(message: string);
}
