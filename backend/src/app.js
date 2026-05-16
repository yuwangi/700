const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const logger = require('./utils/logger');

const app = express();
const prisma = new PrismaClient();
const port = process.env.PORT || 8700;

app.use(cors());
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

const deliveryRoutes = require('./routes/deliveryRoutes');
app.use('/api/delivery-notes', deliveryRoutes);

app.listen(port, () => {
  logger.info(`Server running on port ${port}`);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
