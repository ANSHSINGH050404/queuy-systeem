import { Queue } from 'bullmq';
import { redisConnection } from './config/redis.js';



export const emailQueue = new Queue('emailQueue', { connection: redisConnection });


export const addWelcomeEmailJob = async (email, otp) => {
    await emailQueue.add('send-welcome-email', { email, otp }, {
        attempts: 3, // Retry 3 times if it fails
        backoff: {
            type: 'exponential',
            delay: 5000, // Wait 5s before first retry
        },
    });
};


