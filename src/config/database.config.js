import mongoose from 'mongoose';
import { env } from './env.config.js';

export const connectDB = async () => {
    if (!env.MONGO_URI)
        throw new Error(
            'MONGO_URI no está definida en las variables de entorno',
        );
    await mongoose.connect(env.MONGO_URI);
    console.log('Conexion a MongoDB Exitosa');
};
