export default (err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const status = err.status || 'error';

    res.status(statusCode).json({
        status,
        message: err.message,
        errorCode: err.errorCode || 'INTERNAL_ERROR'
    });
};
