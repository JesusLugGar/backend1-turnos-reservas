import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DEFAULT_PATH = path.join(
    import.meta.dirname,
    '..',
    'data',
    'services.json',
);

export default class ServicesDAO {
    constructor(databasePath = DEFAULT_PATH) {
        this.databasePath = databasePath;
    }

    async #save(services) {
        await writeFile(this.databasePath, JSON.stringify(services, null, 2));
    }

    async getAll() {
        try {
            const data = await readFile(this.databasePath, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            if (error.code === 'ENOENT') return [];
            throw new Error(`Error al leer servicios: ${error.message}`, {
                cause: error,
            });
        }
    }

    async getById(idService) {
        const services = await this.getAll();

        const service = services.find(
            (service) => service.id === Number(idService),
        );

        return service ?? null;
    }

    async create(serviceData) {
        const services = await this.getAll();

        const id =
            services.length > 0
                ? Math.max(...services.map((service) => service.id)) + 1
                : 1;

        const { id: ignoredId, ...data } = serviceData;
        const newService = { id, ...data };

        services.push(newService);
        await this.#save(services);

        return newService;
    }

    async update(idService, serviceData = {}) {
        const services = await this.getAll();

        const position = services.findIndex(
            (service) => service.id === Number(idService),
        );

        if (position === -1) return null;

        services[position] = {
            ...services[position],
            ...serviceData,
            id: services[position].id,
        };

        await this.#save(services);

        return services[position];
    }

    async delete(idService) {
        const services = await this.getAll();

        const serviceToDelete = services.find(
            (service) => service.id === Number(idService),
        );

        if (!serviceToDelete) return null;

        const filteredServices = services.filter(
            (service) => service.id !== serviceToDelete.id,
        );

        await this.#save(filteredServices);

        return serviceToDelete;
    }
}
