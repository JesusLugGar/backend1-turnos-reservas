import ServicesDAO from '../dao/services.dao.js';

export default class ServicesRepository {
    constructor(dao = new ServicesDAO()) {
        this.dao = dao;
    }

    async getAll() {
        return this.dao.getAll();
    }

    async getById(idService) {
        return this.dao.getById(idService);
    }

    async create(serviceData) {
        return this.dao.create(serviceData);
    }

    async update(idService, serviceData) {
        return this.dao.update(idService, serviceData);
    }

    async delete(idService) {
        return this.dao.delete(idService);
    }
}
