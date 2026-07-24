import { PrismaClient } from '@prisma/client';
import logger from './logger';

const prisma = new PrismaClient();

prisma.$connect()
  .then(() => {
    logger.info('Database connected successfully');
  })
  .catch((error: Error) => {
    logger.error('Failed to connect to database:', error);
    process.exit(1);
  });

process.on('SIGINT', async () => {
  logger.info('Graceful shutdown: disconnecting database');
  await prisma.$disconnect();
  process.exit(0);
});

export default prisma;
