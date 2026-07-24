import { PrismaClient } from '@prisma/client';
import logger from './logger';

const prisma = new PrismaClient();

// Handle Prisma connection and errors
prisma.$connect()
  .then(() => {
    logger.info('Database connected successfully');
  })
  .catch((error: unknown) => {
    logger.error('Failed to connect to database:', error);
    process.exit(1);
  });

// Handle graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Graceful shutdown: disconnecting database');
  await prisma.$disconnect();
  process.exit(0);
});

export default prisma;
