import { Router } from 'express';
import { ResilienceController } from '../controllers/ResilienceController.js';

export function createApiRouter(controller: ResilienceController): Router {
  const router = Router();

  router.get('/health', controller.getHealth);

  router.get('/scenarios/forensics', controller.listForensicCases);
  router.post('/scenarios/forensics/:id/verify', controller.verifyForensicCase);

  router.get('/pledges', controller.listPledges);
  router.post('/pledges', controller.createPledge);
  router.patch('/pledges/:id/cheer', controller.cheerPledge);

  router.post('/charters', controller.createCharter);
  router.get('/charters/:shareCode', controller.getCharter);

  router.post('/habits/evaluate', controller.evaluateHabits);

  router.get('/detox/challenges', controller.listDetoxChallenges);

  return router;
}
