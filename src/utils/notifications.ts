import axios from 'axios';

const NOTIFICATIONS_SERVICE_URL = process.env.NOTIFICATIONS_SERVICE_URL || 'http://localhost:3003';

export const sendNotification = async (
  userIds: string | string[],
  title: string,
  body: string,
  data: any = {},
  type: string = 'general'
) => {
  try {
    const payload = {
      title,
      body,
      data,
      type
    };

    const userIdsArray = Array.isArray(userIds) ? userIds : [userIds];

    // Send notification to each user
    for (const userId of userIdsArray) {
      await axios.post(`${NOTIFICATIONS_SERVICE_URL}/send-notification`, 
        { ...payload, userId },
        {
          headers: {
            'Authorization': `Bearer ${process.env.NOTIFICATIONS_SERVICE_TOKEN || 'service-token'}`
          }
        }
      );
    }

    console.log(`Notifications sent to users: ${userIdsArray.join(', ')}`);
  } catch (error) {
    console.error('Error sending notifications:', error);
  }
};

export const sendMeetingInvitation = async (
  meetingId: string,
  participants: string[],
  title: string,
  description: string,
  hostId: string
) => {
  try {
    await axios.post(`${NOTIFICATIONS_SERVICE_URL}/meeting-invitation`,
      {
        meetingId,
        participants,
        title,
        description
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.NOTIFICATIONS_SERVICE_TOKEN || 'service-token'}`
        }
      }
    );

    console.log(`Meeting invitations sent for meeting: ${meetingId}`);
  } catch (error) {
    console.error('Error sending meeting invitations:', error);
  }
};