import { ServiceModel } from './models/service.model.js';

export default class ServicesDAO {
    async getAll() {
        return ServiceModel.find().lean();
    }

    async getById(idService) {
        return ServiceModel.findById(idService).lean();
    }

    async create(serviceData) {
        const newService = await ServiceModel.create(serviceData);
        return newService.toObject();
    }

    async update(idService, serviceData = {}) {
        const updatedService = await ServiceModel.findByIdAndUpdate(
            idService,
            serviceData,
            { new: true, runValidators: true },
        ).lean();

        return updatedService ?? null;
    }

    async delete(idService) {
        const serviceToDelete =
            await ServiceModel.findByIdAndDelete(idService).lean();

        return serviceToDelete ?? null;
    }
}
