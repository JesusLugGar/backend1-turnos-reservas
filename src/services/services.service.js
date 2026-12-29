import ServicesRepository from '../repositories/services.repository.js';
import BookingsRepository from '../repositories/bookings.repository.js';

const SERVICE_FIELDS = [
    'name',
    'description',
    'duration',
    'price',
    'category',
    'available',
];

const NOT_FOUND_MESSAGE = 'Servicio no encontrado';

const error = (type, message) => ({ status: 'error', type, message });

const pickServiceFields = (data = {}) =>
    Object.fromEntries(
        SERVICE_FIELDS.filter((field) => data[field] !== undefined).map(
            (field) => [field, data[field]],
        ),
    );

export default class ServicesService {
    constructor(
        servicesRepository = new ServicesRepository(),
        bookingsRepository = new BookingsRepository(),
    ) {
        this.servicesRepository = servicesRepository;
        this.bookingsRepository = bookingsRepository;
    }

    async getServices(filters = {}) {
        let services = await this.servicesRepository.getAll();

        if (filters.category) {
            services = services.filter(
                (service) =>
                    service.category.toLowerCase() ===
                    filters.category.toLowerCase(),
            );
        }

        if (filters.available !== undefined) {
            const isAvailable = filters.available === 'true';
            services = services.filter(
                (service) => service.available === isAvailable,
            );
        }

        return { status: 'success', payload: services };
    }

    async getServiceById(idService) {
        const service = await this.servicesRepository.getById(idService);

        if (!service) return error('NOT_FOUND', NOT_FOUND_MESSAGE);

        return { status: 'success', payload: service };
    }

    async createService(serviceData) {
        const newService = await this.servicesRepository.create(
            pickServiceFields(serviceData),
        );

        return { status: 'success', payload: newService };
    }

    async updateService(idService, serviceData) {
        const updatedService = await this.servicesRepository.update(
            idService,
            pickServiceFields(serviceData),
        );

        if (!updatedService) return error('NOT_FOUND', NOT_FOUND_MESSAGE);

        return { status: 'success', payload: updatedService };
    }

    async deleteService(idService) {
        const service = await this.servicesRepository.getById(idService);
        if (!service) return error('NOT_FOUND', NOT_FOUND_MESSAGE);

        const bookings = await this.bookingsRepository.getAll();
        const inUse = bookings.some((booking) =>
            (booking.services ?? []).some(
                (item) => String(item.service) === String(service._id),
            ),
        );

        if (inUse) {
            return error(
                'CONFLICT',
                'No se puede eliminar: el servicio está incluido en una o más reservas',
            );
        }

        const deletedService = await this.servicesRepository.delete(idService);

        return { status: 'success', payload: deletedService };
    }
}
