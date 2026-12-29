import mongoose from 'mongoose';

const bookingServicesSchema = new mongoose.Schema(
    {
        service: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'services',
            required: true,
        },
        quantity: {
            type: Number,
            required: true,
            default: 1,
            min: 1,
        },
    },
    {
        _id: false,
    },
);

const bookingSchema = new mongoose.Schema(
    {
        clientName: { type: String, required: true, trim: true },
        clientEmail: { type: String, required: true, trim: true },
        date: { type: Date, required: true },
        time: { type: String, required: true, trim: true },
        status: {
            type: String,
            required: true,
            trim: true,
            enum: ['pending', 'confirmed', 'cancelled'],
            default: 'pending',
        },
        services: {
            type: [bookingServicesSchema],
            default: [],
        },
    },
    {
        timestamps: true,
        toJSON: {
            virtuals: true,
        },
    },
);

export const BookingModel = mongoose.model('bookings', bookingSchema);
