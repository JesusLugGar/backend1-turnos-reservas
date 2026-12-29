import { Router } from 'express';
import {
    validateService,
    validateServiceUpdate,
    validateServiceFilters,
    validateObjectId,
} from '../middlewares/validateService.middleware.js';
import {
    getServices,
    getServiceById,
    createService,
    updateService,
    deleteService,
} from '../controllers/services.controller.js';

const router = Router();

router.param('sid', validateObjectId);

router.get('/', validateServiceFilters, getServices);

router.get('/:sid', getServiceById);

router.post('/', validateService, createService);

router.put('/:sid', validateServiceUpdate, updateService);

router.delete('/:sid', deleteService);

export default router;
