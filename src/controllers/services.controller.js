import path from 'path';
import ServiceManager from '../managers/ServiceManager.js';

const serviceManager = new ServiceManager(
    path.join(import.meta.dirname, '..', 'data', 'services.json'),
);

export const getServices = async (req, res) => {
    try {
        const { category, available } = req.query;
        const services = await serviceManager.getServices({
            category,
            available,
        });
        res.status(200).json({
            status: 'success',
            payload: services,
        });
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
        const service = await serviceManager.getServiceById(req.params.sid);
        if (!service) {
            return res.status(404).json({
                status: 'error',
                message: 'Servicio no encontrado',
            });
        }
        res.status(200).json({
            status: 'success',
            payload: service,
        });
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
        const result = await serviceManager.addService(req.body);
        if (result.status === 'error') {
            return res.status(400).json(result);
        }
        res.status(201).json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Error al agregar el servicio',
        });
    }
};

export const updateService = async (req, res) => {
    try {
        const result = await serviceManager.updateService(
            req.params.sid,
            req.body,
        );
        if (result.status === 'error') {
            return res.status(404).json(result);
        }
        res.status(200).json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Error al actualizar el servicio',
        });
    }
};

export const deleteService = async (req, res) => {
    try {
        const deletedService = await serviceManager.deleteService(
            req.params.sid,
        );
        if (!deletedService) {
            return res.status(404).json({
                status: 'error',
                message: 'Servicio no encontrado',
            });
        }
        res.status(200).json({
            status: 'success',
            payload: deletedService,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Error al eliminar el servicio',
        });
    }
};
