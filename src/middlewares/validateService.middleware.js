import mongoose from 'mongoose';

const REQUIRED_FIELDS = [
    'name',
    'description',
    'duration',
    'price',
    'category',
    'available',
];

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isAtLeastOne = (value) =>
    typeof value === 'number' && Number.isFinite(value) && value >= 1;
const isBoolean = (value) => typeof value === 'boolean';

const VALIDATORS = {
    name: isText,
    description: isText,
    duration: isAtLeastOne,
    price: isAtLeastOne,
    category: isText,
    available: isBoolean,
};

// Para router.param: valida los ids de la URL (:sid, :bid)
export function validateObjectId(req, res, next, id) {
    if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json({
            status: 'error',
            message: `El id no es válido: ${id}`,
        });
    }

    next();
}

export function validateServiceFilters(req, res, next) {
    const { category, available } = req.query;

    if (Array.isArray(category)) {
        return res.status(400).json({
            status: 'error',
            message: 'El filtro category solo se puede enviar una vez',
        });
    }

    if (available !== undefined && !['true', 'false'].includes(available)) {
        return res.status(400).json({
            status: 'error',
            message: 'El filtro available debe ser true o false',
        });
    }

    next();
}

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
    const hasFields = REQUIRED_FIELDS.some(
        (field) => req.body?.[field] !== undefined,
    );

    if (!hasFields) {
        return res.status(400).json({
            status: 'error',
            message: 'Debes enviar al menos un campo para actualizar',
            allowedFields: REQUIRED_FIELDS,
        });
    }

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
