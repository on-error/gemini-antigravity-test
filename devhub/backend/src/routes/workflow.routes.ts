import { Router } from 'express';
import { WorkflowController } from '../controllers/WorkflowController';
import { authenticate } from '../middlewares/auth';

const router = Router();
const workflowController = new WorkflowController();

router.use(authenticate);

router.post('/', workflowController.createWorkflow);
router.get('/', workflowController.getWorkflows);
router.get('/definitions', workflowController.getDefinitions);

export default router;
