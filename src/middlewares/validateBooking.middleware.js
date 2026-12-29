const REQUIRED_FIELDS = ['clientName', 'clientEmail', 'date', 'time'];

const isEmpty = (value) =>
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '');

const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Acepta 24 horas (16:30) o 12 horas (04:30 PM)
const TIME_FORMAT =
    /^(([01]?\d|2[0-3]):[0-5]\d|(0?[1-9]|1[0-2]):[0-5]\d\s?(AM|PM))$/i;
const DATE_FORMAT = /^(\d{2})-(\d{2})-(\d{4})$/;

// Convierte DD-MM-YYYY a YYYY-MM-DD. Devuelve null si la fecha no es válida
const toISODate = (value) => {
    const match = DATE_FORMAT.exec(value.trim());
    if (!match) return null;

    const [, day, month, year] = match;
    const isoDate = `${year}-${month}-${day}`;
    const date = new Date(isoDate);
    const isReal =
        !Number.isNaN(date.getTime()) && date.getUTCDate() === Number(day);

    return isReal ? isoDate : null;
};

// Fecha de hoy en formato YYYY-MM-DD, según la hora local del servidor
const getToday = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${now.getFullYear()}-${month}-${day}`;
};

const FORMAT_RULES = [
    {
        field: 'clientEmail',
        isValid: (value) => EMAIL_FORMAT.test(value),
        message: 'El email no es válido. Usa un formato como nombre@correo.com',
    },
    {
        field: 'date',
        isValid: (value) => toISODate(value) !== null,
        message:
            'La fecha no es válida. Usa el formato DD-MM-YYYY, por ejemplo 30-12-2026',
    },
    {
        field: 'date',
        isValid: (value) => toISODate(value) >= getToday(),
        message: 'La fecha no puede ser anterior a hoy',
    },
    {
        field: 'time',
        isValid: (value) => TIME_FORMAT.test(value),
        message: 'La hora no es válida. Usa un formato como 16:30 o 04:30 PM',
    },
];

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

    const failedRule = FORMAT_RULES.find(
        ({ field, isValid }) => !isValid(data[field].trim()),
    );

    if (failedRule) {
        return res.status(400).json({
            status: 'error',
            message: failedRule.message,
            field: failedRule.field,
            received: data[failedRule.field],
        });
    }

    req.body.date = toISODate(data.date);
    next();
}
