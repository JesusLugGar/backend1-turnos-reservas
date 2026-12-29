import ServicesService from '../services/services.service.js';

const servicesService = new ServicesService();

export const getServices = async (req, res) => {
    try {
        const { category, available } = req.query;
        const result = await servicesService.getServices({
            category,
            available,
        });
        res.status(200).json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Error al obtener los servicios',
        });
    }
};

export const getServiceById = async (req, res) => {
    try {
        const result = await servicesService.getServiceById(req.params.sid);
        if (result.status === 'error') {
            return res.status(404).json(result);
        }
        res.status(200).json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Error al obtener el servicio',
        });
    }
};

export const createService = async (req, res) => {
    try {
        const result = await servicesService.createService(req.body);
        res.status(201).json(result);
    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                status: 'error',
                message: error.message,
            });
        }

        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Error al agregar el servicio',
        });
    }
};

export const updateService = async (req, res) => {
    try {
        const result = await servicesService.updateService(
            req.params.sid,
            req.body,
        );
        if (result.status === 'error') {
            return res.status(404).json(result);
        }
        res.status(200).json(result);
    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                status: 'error',
                message: error.message,
            });
        }

        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Error al actualizar el servicio',
        });
    }
};

export const deleteService = async (req, res) => {
    try {
        const result = await servicesService.deleteService(req.params.sid);
        if (result.status === 'error') {
            const code = result.type === 'CONFLICT' ? 409 : 404;
            return res.status(code).json(result);
        }
        res.status(200).json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Error al eliminar el servicio',
        });
    }
};
