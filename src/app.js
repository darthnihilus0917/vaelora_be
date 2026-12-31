require('dotenv').config();

const express = require('express');
const cors = require('cors');

const resources = require('./config/resources');
const buildResourceRouter = require('./routes/resourceRoutes');
const reportsRoutes = require('./routes/reportsRoutes');
const inventoryItemExtraRoutes = require('./routes/inventoryItemExtraRoutes');
const brandsRoutes = require('./routes/brandsRoutes');
const productsRoutes = require('./routes/productsRoutes');
const publicRoutes = require('./routes/publicRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const reviewsRoutes = require('./routes/reviewsRoutes');
const transactionsRoutes = require('./routes/transactionsRoutes');
const authRoutes = require('./routes/authRoutes');
const usersRoutes = require('./routes/usersRoutes');
const rolesRoutes = require('./routes/rolesRoutes');
const openapiSpec = require('./config/openapiSpec');
const apiDocsPage = require('./config/apiDocsPage');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();

// Runs behind Vercel's proxy -- without this, req.ip is the proxy's address
// (breaks per-IP rate limiting) and express-rate-limit refuses to start
// since X-Forwarded-For would be attacker-controlled otherwise.
app.set('trust proxy', 1);

// Core middleware
// Extra allowed origins (e.g. the custom domain) come from CORS_ORIGINS, a
// comma-separated list -- so pointing a new domain at the frontend only needs
// an env change on Vercel, not a code change.
const allowedOrigins = [
  'https://vaelorafe.netlify.app',
  'https://vaeloramanila.com',
  'https://www.vaeloramanila.com',
  'http://localhost:4000',
  'http://localhost:5173',
  ...(process.env.CORS_ORIGINS || '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean),
];

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Server is up' });
});

// API docs
app.get('/api-docs', (req, res) => res.type('html').send(apiDocsPage));
app.get('/api-docs.json', (req, res) => res.json(openapiSpec));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/roles', rolesRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/inventory-items', inventoryItemExtraRoutes);
app.use('/api/brands', brandsRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/transactions', transactionsRoutes);

resources.forEach(({ table, path, writable, softDelete, fields }) => {
  app.use(`/api/${path}`, buildResourceRouter(table, { writable, softDelete, fields }));
});

// 404 + error handling (must be registered last)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
