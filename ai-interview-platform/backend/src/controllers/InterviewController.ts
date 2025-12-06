import { Response } from 'express';
import { InterviewService } from '../services/InterviewService';
import { AuthRequest } from '../middleware/authMiddleware';

export class InterviewController {
  static async create(req: AuthRequest, res: Response) {
    try {
      const { resumeText, rounds } = req.body; 
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
      
      const interview = await InterviewService.createInterview(req.user.userId, resumeText || '', rounds);
      res.status(201).json(interview);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async configure(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { rounds } = req.body;
      
      if (!rounds || !Array.isArray(rounds)) {
        return res.status(400).json({ error: 'Invalid rounds configuration' });
      }

      const updatedInterview = await InterviewService.addRounds(id, rounds);
      res.status(200).json(updatedInterview);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async startRound(req: AuthRequest, res: Response) {
    try {
      const { roundId } = req.body;
      const questions = await InterviewService.startRound(roundId);
      res.status(200).json(questions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async submitAnswer(req: AuthRequest, res: Response) {
    try {
      const { questionId, answerText } = req.body;
      const result = await InterviewService.submitAnswer(questionId, answerText);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getResults(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const interview = await InterviewService.getInterview(id);
      res.status(200).json(interview);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
