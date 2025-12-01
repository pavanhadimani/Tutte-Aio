import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes.js';
import nocRoutes from './routes/noc.routes.js';
import userRoutes from './routes/user.routes.js';
import timetableRoutes from './routes/timetable.routes.js';
import academicsRoutes from './routes/academics.routes.js';
import materialsRoutes from './routes/materials.routes.js';
import feesRoutes from './routes/fees.routes.js';
import documentsRoutes from './routes/documents.routes.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5050;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static files for uploads
app.use('/uploads', express.static('uploads'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'CITNC ERP Backend is running' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/noc', nocRoutes);
app.use('/api/users', userRoutes);
app.use('/api', timetableRoutes);
app.use('/api/academics', academicsRoutes);
app.use('/api/materials', materialsRoutes);
app.use('/api/fees', feesRoutes);
app.use('/api/documents', documentsRoutes);

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV}`);
});

export default app;
