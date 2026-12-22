import express from 'express'
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'node:url';
import router from './routes/userRoutes.js';
import adminRouter from './routes/adminRoutes.js';
import { dashboardAuthMiddleware } from './middlewares/dashboardAuthMiddleware.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();
const dashboardPage = fileURLToPath(new URL('./views/dashboard.html', import.meta.url));
app.use(express.json());
app.use(cookieParser());

app.use('/user', router);
app.use('/admin', adminRouter);

app.get('/dashboard', dashboardAuthMiddleware, (req, res) => {
  res.sendFile(dashboardPage);
});

app.use(express.static('public'));

app.use(errorHandler);



export default app;