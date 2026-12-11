import express from 'express'
import router from './routes/userRoutes.js';
import adminRouter from './routes/adminRoutes.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();
app.use(express.json());

app.use('/user', router);
app.use('/admin', adminRouter);

app.use(express.static('public'));

app.use(errorHandler);



export default app;