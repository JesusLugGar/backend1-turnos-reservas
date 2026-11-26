const REQUIRED_FIELDS = [
    'name',
    'description',
    'duration',
    'price',
    'category',
    'available',
];

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isPositiveNumber = (value) =>
    typeof value === 'number' && Number.isFinite(value) && value > 0;
const isBoolean = (value) => typeof value === 'boolean';

const VALIDATORS = {
    name: isText,
    description: isText,
    duration: isPositiveNumber,
    price: isPositiveNumber,
    category: isText,
    available: isBoolean,
};

export function validateService(req, res, next) {
    const missingFields = REQUIRED_FIELDS.filter(
        (field) =>
            req.body?.[field] === undefined ||
            req.body[field] === null ||
            req.body[field] === '',
    );

    if (missingFields.length > 0) {
        return res.status(400).json({
            status: 'error',
            message: 'Faltan campos obligatorios',
            missingFields,
        });
    }

    const invalidFields = REQUIRED_FIELDS.filter(
        (field) => !VALIDATORS[field](req.body[field]),
    );

    if (invalidFields.length > 0) {
        return res.status(400).json({
            status: 'error',
            message: 'Campos con tipo o valor inválido',
            invalidFields,
        });
    }

    next();
}

//actualización parcial
export function validateServiceUpdate(req, res, next) {
    const invalidFields = REQUIRED_FIELDS.filter(
        (field) =>
            req.body?.[field] !== undefined &&
            !VALIDATORS[field](req.body[field]),
    );

    if (invalidFields.length > 0) {
        return res.status(400).json({
            status: 'error',
            message: 'Campos con tipo o valor inválido',
            invalidFields,
        });
    }

    next();
}
