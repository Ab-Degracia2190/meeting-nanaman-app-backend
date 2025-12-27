import { Meetings as MeetingModel, Users as UserModel } from '../../models';
// import { canJoinMeeting } from '../middlewares/meeting';
// import { sendNotification, sendMeetingInvitation } from '../utils/notifications';

class Meetings {
  /**
   * Create a new meeting
   */
  public static async create(req: any, res: any): Promise<void> {
   try {
     const { title, description, meeting_type = 'video', scheduled_at, participants, max_participants = 50 } = req.body;
     const userId = req.user.userId;

     // Generate unique meeting URL
     const meeting_url = `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;

      // Process participants - handle both user IDs and email objects
      const participantsArray: any[] = [];
      if (Array.isArray(participants)) {
        for (const participant of participants) {
          if (typeof participant === 'string') {
            // Check if it's an email or user ID
            if (participant.includes('@')) {
              // Email provided - try to find user or store email
              const user = await UserModel.findOne({ email: participant.toLowerCase(), deleted_at: null }).lean().exec();
              if (user) {
                participantsArray.push({
                  user_id: user._id,
                  is_active: false
                });
              } else {
                // User doesn't exist - store as pending invitation
                participantsArray.push({
                  email: participant,
                  is_active: false,
                  status: 'pending'
                });
              }
            } else {
              // Direct user ID
              participantsArray.push({
                user_id: participant,
                is_active: false
              });
            }
          } else if (typeof participant === 'object' && participant !== null) {
           // Object with id or email
           if (participant.id) {
             participantsArray.push({
               user_id: participant.id,
               is_active: false
             });
           } else if (participant.email) {
             // Email provided - try to find user or store email
             const user = await UserModel.findOne({ email: participant.email.toLowerCase(), deleted_at: null }).lean().exec();
             if (user) {
               participantsArray.push({
                 user_id: user._id,
                 is_active: false
               });
             } else {
               // User doesn't exist - store as pending invitation (could be enhanced later)
               participantsArray.push({
                 email: participant.email,
                 is_active: false,
                 status: 'pending'
               });
             }
           }
         }
       }
     }

     const meeting = new MeetingModel({
       title,
       description,
       host_id: userId,
       meeting_type,
       scheduled_at: scheduled_at ? new Date(scheduled_at).getTime() : Date.now(),
       max_participants,
       meeting_url,
       participants: participantsArray
     });

     await meeting.save();
     await meeting.populate('host_id', 'first_name last_name email');
     await meeting.populate('participants.user_id', 'first_name last_name email');

     // Send notifications to participants
     // if (participants && participants.length > 0) {
     //   await sendMeetingInvitation(meeting._id, participants, title, description, userId);
     // }

     res.status(201).json({ success: true, meeting });
   } catch (error) {
     console.error('Error creating meeting:', error);
     res.status(500).json({ error: 'Failed to create meeting' });
   }
 }

  /**
   * Join a meeting
   */
  public static async join(req: any, res: any): Promise<void> {
  try {
    const { meetingId } = req.params;
    const userId = req.user.userId;

    const meeting = req.meeting;

    // Mark user as active participant
    const participantIndex = meeting.participants.findIndex((p: any) => p.user_id.toString() === userId);
    if (participantIndex !== -1) {
      meeting.participants[participantIndex].is_active = true;
      meeting.participants[participantIndex].joined_at = Date.now();
    }

    // Start meeting if not started
    if (!meeting.started_at) {
      meeting.started_at = Date.now();
    }

    await meeting.save();

    // Notify other participants
    const otherParticipants = meeting.participants
      .filter((p: any) => p.user_id.toString() !== userId && p.is_active)
      .map((p: any) => p.user_id.toString());

    // if (otherParticipants.length > 0) {
    //   await sendNotification(
    //     otherParticipants,
    //     'User Joined Meeting',
    //     `${req.user.email} has joined the meeting`,
    //     { type: 'user_joined', userId, meetingId },
    //     'meeting_update'
    //   );
    // }

    res.json({ success: true, meeting_url: meeting.meeting_url });
  } catch (error) {
    console.error('Error joining meeting:', error);
    res.status(500).json({ error: 'Failed to join meeting' });
  }
  }

  /**
   * Leave a meeting
   */
  public static async leave(req: any, res: any): Promise<void> {
  try {
    const { meetingId } = req.params;
    const userId = req.user.userId;

    const meeting = req.meeting;

    // Mark user as inactive participant
    const participantIndex = meeting.participants.findIndex((p: any) => p.user_id.toString() === userId);
    if (participantIndex !== -1) {
      meeting.participants[participantIndex].is_active = false;
      meeting.participants[participantIndex].left_at = Date.now();
    }

    // Check if meeting should end (only host left or no active participants)
    const isHost = meeting.host_id.toString() === userId;
    const activeParticipants = meeting.participants.filter((p: any) => p.is_active);

    if (isHost || activeParticipants.length === 0) {
      meeting.ended_at = Date.now();
      meeting.is_active = false;
    }

    await meeting.save();

    // Notify other participants
    const remainingParticipants = activeParticipants
      .filter((p: any) => p.user_id.toString() !== userId)
      .map((p: any) => p.user_id.toString());

    // if (remainingParticipants.length > 0) {
    //   await sendNotification(
    //     remainingParticipants,
    //     'User Left Meeting',
    //     `${req.user.email} has left the meeting`,
    //     { type: 'user_left', userId, meetingId },
    //     'meeting_update'
    //   );
    // }

    res.json({ success: true });
  } catch (error) {
    console.error('Error leaving meeting:', error);
    res.status(500).json({ error: 'Failed to leave meeting' });
  }
  }

  /**
   * Get user's meetings
   */
  public static async getMyMeetings(req: any, res: any): Promise<void> {
  try {
    const userId = req.user.userId;
    const { status = 'upcoming' } = req.query;

    let filter: any = {
      $or: [
        { host_id: userId },
        { 'participants.user_id': userId }
      ]
    };

    if (status === 'upcoming') {
      filter.scheduled_at = { $gt: Date.now() };
    } else if (status === 'ongoing') {
      filter.started_at = { $ne: null };
      filter.ended_at = null;
      filter.is_active = true;
    } else if (status === 'completed') {
      filter.ended_at = { $ne: null };
    }

    const meetings = await MeetingModel.find(filter)
      .populate('host_id', 'first_name last_name email')
      .populate('participants.user_id', 'first_name last_name email')
      .sort({ scheduled_at: -1 });

    res.json({ success: true, meetings });
  } catch (error) {
    console.error('Error fetching meetings:', error);
    res.status(500).json({ error: 'Failed to fetch meetings' });
  }
  }

  /**
   * Get meeting details
   */
  public static async getMeeting(req: any, res: any): Promise<void> {
  try {
    const meeting = req.meeting;
    
    await meeting.populate('host_id', 'first_name last_name email');
    await meeting.populate('participants.user_id', 'first_name last_name email');

    res.json({ success: true, meeting });
  } catch (error) {
    console.error('Error fetching meeting:', error);
    res.status(500).json({ error: 'Failed to fetch meeting' });
  }
  }
}
export default Meetings;