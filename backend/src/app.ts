import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import routes from '@routes/index';
import { loggerMiddleware } from '@middleware/logger.middleware';
import { errorHandler } from '@middleware/error-handler.middleware';

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use(loggerMiddleware);

app.use('/api', routes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use(errorHandler);

export default app;
