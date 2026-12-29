import app from './app.js';
import { env } from './config/env.config.js';
import { connectDB } from './config/database.config.js';

const PORT = env.PORT || 8080;

const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Server is running on port http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Error connecting to the database:', error.message);
        process.exit(1);
    }
};

startServer();
