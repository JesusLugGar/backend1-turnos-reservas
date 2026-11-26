const REQUIRED_FIELDS = ['clientName', 'clientEmail', 'date', 'time'];

export function validateBooking(req, res, next) {
    const data = req.body ?? {};
    if (req.method === 'POST') {
        const missingFileds = REQUIRED_FIELDS.filter(
            (field) =>
                data[field] === undefined ||
                data[field] === null ||
                (typeof data[field] === 'string' && data[field].trim() === ''),
        );

        if (missingFileds.length > 0) {
            return res.status(400).json({
                status: 'NotOk',
                message: 'Faltan campos obligatirios',
                missingFileds,
            });
        }

        const invalidFields = REQUIRED_FIELDS.filter(
            (field) => typeof data[field] !== 'string',
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                status: 'NotOk',
                message: 'Los campos deben ser texto',
                invalidFields,
            });
        }
    }
    next();
}
