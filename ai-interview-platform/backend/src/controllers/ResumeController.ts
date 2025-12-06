import { Response } from 'express';
import { ResumeService } from '../services/ResumeService';
import { AuthRequest } from '../middleware/authMiddleware';

export class ResumeController {
  static async upload(req: AuthRequest, res: Response) {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
      }
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const interview = await ResumeService.parseAndSave(req.user.userId, req.file.path);
      res.status(201).json(interview);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
