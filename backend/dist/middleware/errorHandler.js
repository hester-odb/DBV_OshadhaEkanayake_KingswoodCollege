import { AppError } from '../domain/errors.js';
export function errorHandler(err, _req, res, _next) {
    if (err instanceof AppError) {
        res.status(err.statusCode).json(err.toJSON());
        return;
    }
    if (err instanceof SyntaxError && 'body' in err) {
        res.status(400).json({
            error: {
                code: 'INVALID_JSON',
                message: 'Malformed JSON request payload.',
            },
        });
        return;
    }
    res.status(500).json({
        error: {
            code: 'INTERNAL_ERROR',
            message: 'An unexpected server error occurred.',
        },
    });
}
