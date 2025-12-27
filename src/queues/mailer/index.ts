import { Queue, Worker } from 'bullmq';
import { Redis } from 'ioredis';
import { sendPasswordResetEmail, sendPasswordChangedEmail, sendPasskeyRegisteredEmail } from '../../jobs/mailer';

// Redis connection
const redisConnection = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || (process.env.NODE_ENV === 'production' ? undefined : ''),
  maxRetriesPerRequest: null, // Required for BullMQ
  lazyConnect: true,
});

// Email queue - create only when needed to avoid connection issues
let emailQueue: Queue | null = null;

const getEmailQueue = () => {
  if (!emailQueue) {
    emailQueue = new Queue('email', {
      connection: redisConnection,
      defaultJobOptions: {
        removeOnComplete: 50,
        removeOnFail: 100,
      },
    });
  }
  return emailQueue;
};

// Worker will be created only when explicitly started
let emailWorker: Worker | null = null;

export const startEmailWorker = () => {
  if (emailWorker) return emailWorker;

  emailWorker = new Worker('email', async (job) => {
    const { type, data } = job.data;

    try {
      switch (type) {
        case 'password_reset':
          await sendPasswordResetEmail(data.email, data.name, data.reset_token);
          break;
        case 'password_changed':
          await sendPasswordChangedEmail(data.email, data.name);
          break;
        case 'passkey':
          await sendPasskeyRegisteredEmail(data.email, data.name, data.device_name);
          break;
        default:
          throw new Error(`Unknown email type: ${type}`);
      }

      console.log(`Email job ${job.id} processed successfully`);
    } catch (error) {
      console.error(`Email job ${job.id} failed:`, error);
      throw error;
    }
  }, {
    connection: redisConnection,
    concurrency: 5, // Process up to 5 emails concurrently
    limiter: {
      max: 10, // Max 10 jobs per duration
      duration: 1000, // Per 1 second
    },
  });

  // Event listeners
  emailWorker.on('completed', (job) => {
    console.log(`Email job ${job.id} completed`);
  });

  emailWorker.on('failed', (job, err) => {
    console.error(`Email job ${job?.id} failed:`, err);
  });

  return emailWorker;
};

export { getEmailQueue };