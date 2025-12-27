import Redis from 'ioredis';
import { sendPasswordResetEmail, sendPasswordChangedEmail, sendPasskeyRegisteredEmail } from '../mailer';
import QueuesModel from '../../models/queues';

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD,
  db: 0,
});

export const processEmailQueue = async () => {
  try {
    const pendingEmails = await QueuesModel.find({
      type: 'email',
      status: 'pending',
      deleted_at: null
    })
    .sort({ created_at: 1 })
    .limit(10)
    .lean()
    .exec();

    for (const emailJob of pendingEmails) {
      try {
        const { data } = emailJob;
        
        if (data.action === 'password_changed') {
          await sendPasswordChangedEmail(data.email, data.name);
        } else if (data.action === 'passkey_registered') {
          await sendPasskeyRegisteredEmail(data.email, data.name, data.device_name || 'Unknown Device');
        }
        
        // Update queue status
        await QueuesModel.updateOne(
          { _id: emailJob._id },
          { 
            status: 'completed',
            processed_at: Date.now(),
            updated_at: Date.now()
          }
        );
        
        console.log(`Email sent successfully to ${data.email}`);
      } catch (error) {
        console.error(`Failed to send email to ${emailJob.data.email}:`, error);
        
        // Update queue status to failed
        await QueuesModel.updateOne(
          { _id: emailJob._id },
          { 
            status: 'failed',
            error_message: String(error),
            attempts: emailJob.attempts + 1,
            updated_at: Date.now()
          }
        );
      }
    }
  } catch (error) {
    console.error('Error processing email queue:', error);
  }
};

export const processPasswordResetQueue = async () => {
  try {
    const pendingResets = await QueuesModel.find({
      type: 'password_reset',
      status: 'pending',
      deleted_at: null
    })
    .sort({ created_at: 1 })
    .limit(10)
    .lean()
    .exec();

    for (const resetJob of pendingResets) {
      try {
        const { data } = resetJob;
        await sendPasswordResetEmail(data.email, data.name, data.reset_token);
        
        // Update queue status
        await QueuesModel.updateOne(
          { _id: resetJob._id },
          { 
            status: 'completed',
            processed_at: Date.now(),
            updated_at: Date.now()
          }
        );
        
        console.log(`Password reset email sent successfully to ${data.email}`);
      } catch (error) {
        console.error(`Failed to send password reset email to ${resetJob.data.email}:`, error);
        
        // Update queue status to failed
        await QueuesModel.updateOne(
          { _id: resetJob._id },
          { 
            status: 'failed',
            error_message: String(error),
            attempts: resetJob.attempts + 1,
            updated_at: Date.now()
          }
        );
      }
    }
  } catch (error) {
    console.error('Error processing password reset queue:', error);
  }
};

export const addToQueue = async (type: string, data: any) => {
  try {
    await QueuesModel.create({
      type,
      data,
      status: 'pending',
      created_at: Date.now()
    });
  } catch (error) {
    console.error('Error adding to queue:', error);
    throw error;
  }
};