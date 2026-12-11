// packages
import 'dotenv/config';
import cors from 'cors';
import express, { type Express } from 'express';

// database
import { main as connectMongoDb } from './database/mongo.ts';

// middlewares
import { globalErrorHandler } from './core/middlewares/errorHandler.ts';
import { metadataMiddleware } from './core/middlewares/metadata.ts';

// router
import { buildRoutes } from './routes/router.ts';

const app: Express = express();
const PORT: number = Number(process.env.PORT) || 3000;

await connectMongoDb(process.env.MONGODB_URL);

app.use(express.json());
app.use(cors({
  origin: 'http://localhost:5173',
}));

app.use(metadataMiddleware);
app.use(buildRoutes());

// Global Error Handler
app.use(globalErrorHandler);

app.listen(PORT, function() {
  console.log(`ticket-reservation-system running at http://localhost:${PORT}`)
});
