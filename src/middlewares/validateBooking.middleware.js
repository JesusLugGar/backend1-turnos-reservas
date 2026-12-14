const REQUIRED_FIELDS = ['clientName', 'clientEmail', 'date', 'time'];

const isEmpty = (value) =>
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '');

export function validateBooking(req, res, next) {
    const data = req.body ?? {};

    const missingFields = REQUIRED_FIELDS.filter((field) =>
        isEmpty(data[field]),
    );

    if (missingFields.length > 0) {
        return res.status(400).json({
            status: 'error',
            message: 'Faltan campos obligatorios',
            missingFields,
        });
    }

    const invalidFields = REQUIRED_FIELDS.filter(
        (field) => typeof data[field] !== 'string',
    );

    if (invalidFields.length > 0) {
        return res.status(400).json({
            status: 'error',
            message: 'Los campos deben ser texto',
            invalidFields,
        });
    }

    next();
}
