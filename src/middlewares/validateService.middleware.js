
const REQUIRED_FIELDS = ['name', 'description', 'duration', 'price', 'category', 'available'];

export function validateService(req, res, next) {
    const missingFields = REQUIRED_FIELDS.filter(
        (field) => req.body?.[field] === undefined || req.body[field] === null || req.body[field] === '',
    );

    if (missingFields.length > 0) {
        return res.status(400).json({
            status: 'error',
            message: 'Faltan campos obligatorios',
            missingFields
        });
    }

    const isText = (value) => typeof value === 'string' && value.trim() !== '';
    const isPositiveNumber = (value) => typeof value === 'number' && Number.isFinite(value) && value > 0;

    const invalidFields = [];
    if (!isText(req.body.name)) invalidFields.push('name');
    if (!isText(req.body.description)) invalidFields.push('description');
    if (!isPositiveNumber(req.body.duration)) invalidFields.push('duration');
    if (!isPositiveNumber(req.body.price)) invalidFields.push('price');
    if (!isText(req.body.category)) invalidFields.push('category');
    if (typeof req.body.available !== 'boolean') invalidFields.push('available');

    if (invalidFields.length > 0) {
        return res.status(400).json({
            status: 'error',
            message: 'Campos con tipo o valor inválido',
            invalidFields
        });
    }

    next();
}
