import express from 'express';
import cookieParser from 'cookie-parser';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {PORT} from './config/env.js'

import userRouter from './routes/user.routes.js';
import authRouter from './routes/auth.routes.js';
import appointmentRouter from './routes/appointment.routes.js';
import connectToDatabase from './database/sqlite.js';

import errorMiddleware from './middlewares/error.middleware.js';

const app = express();
const __dirname = dirname(fileURLToPath(import.meta.url));

app.use(express.json()); // use(path(optional), callback(required))
app.use(express.urlencoded({extended: false})); // helps data sent via html froms as simple format
app.use(cookieParser()); //  reads cookies from incoming requests
app.use(express.static(join(__dirname, 'public')));

app.use('/api/v1/auth', authRouter); // api/v1/auth is parent directory, so same path across different route files are actually different so are fine
app.use('/api/v1/users', userRouter);
app.use('/api/v1/appointments', appointmentRouter);

app.get('/', (req, res) => {
  res.sendFile(join(__dirname, 'public', 'index.html'));
});

app.use(errorMiddleware);

const startServer = async () => {
    await connectToDatabase();

    app.listen(PORT, async() => {
        console.log(`Appointment booker is running on http://localhost:${PORT}`);
    })
};

startServer();

export default app;
