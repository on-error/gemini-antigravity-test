import { Request, Response, NextFunction } from 'express';
import { OAuthService } from '../services/OAuthService';

const oauthService = new OAuthService();

export class OAuthController {
  async startAuth(req: Request, res: Response, next: NextFunction) {
    try {
      const { provider } = req.params;
      // Assuming user is authenticated and userId is attached to req (need auth middleware)
      // For now, we'll expect userId in query for testing or implement auth middleware usage
      const userId = req.user?.userId; 
      
      if (!userId) {
         // Temporary fallback for testing without full auth middleware integration in this snippet
         // In real app, use req.user.id from JWT middleware
         return res.status(401).json({ message: 'Unauthorized' });
      }

      const url = await oauthService.getAuthUrl(provider, userId);
      res.status(200).json({ url });
    } catch (error) {
      next(error);
    }
  }

  async callback(req: Request, res: Response, next: NextFunction) {
    try {
      const { provider } = req.params;
      const { code, state } = req.query;
      
      // State should contain userId to link token
      if (!code || !state) {
        throw new Error('Invalid callback parameters');
      }

      await oauthService.handleCallback(provider, code as string, state as string);
      
      // Redirect to frontend success page
      res.redirect('http://localhost:5173/integrations?status=success');
    } catch (error) {
      next(error);
    }
  }
}
