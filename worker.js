import { Worker } from 'bullmq';
import { redisConnection } from './config/redis.js';
import { sendWelcomeEmail } from './services/mail.js';

const emailWorker = new Worker(
    'emailQueue',
    async (job) => {
        console.log(`Processing job ${job.id} of type ${job.name} with data:`, job.data);
        if (job.name === 'send-welcome-email') {
            const { email, otp } = job.data;
            await sendWelcomeEmail(email, otp);
            console.log(`Welcome email sent to ${email} with OTP ${otp}`);
        } else {
            console.warn(`Unknown job type: ${job.name}`);
        }
    },
    { connection: redisConnection }
);

emailWorker.on('completed', (job) => {
    console.log(`Job ${job.id} completed successfully`);
});

emailWorker.on('failed', (job, err) => {
    console.error(`Job ${job.id} failed with error:`, err);
});

console.log('Email Worker is ready to process jobs.');
