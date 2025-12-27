import { Request, Response, NextFunction } from 'express';
import { Users as UserModel, Meetings as MeetingModel } from '../models';

export const canJoinMeeting = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { meetingId } = req.params;
    const userId = (req as any).user?._id;

    const meeting = await MeetingModel.findById(meetingId);
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }

    if (!meeting.is_active) {
      return res.status(403).json({ error: 'Meeting is not active' });
    }

    // Check if user is host or participant
    const isHost = meeting.host_id.toString() === userId;
    const isParticipant = meeting.participants.some((p: any) => p.user_id.toString() === userId);

    if (!isHost && !isParticipant) {
      return res.status(403).json({ error: 'You are not authorized to join this meeting' });
    }

    // Check meeting capacity
    if ((meeting as any).participant_count >= meeting.max_participants && !isHost) {
      return res.status(403).json({ error: 'Meeting is full' });
    }

    req.meeting = meeting;
    next();
  } catch (error) {
    console.error('Error in canJoinMeeting middleware:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

declare global {
  namespace Express {
    interface Request {
      meeting?: any;
    }
  }
}