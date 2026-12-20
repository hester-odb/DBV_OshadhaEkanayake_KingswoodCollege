import { NextFunction, Request, Response } from 'express';
import { CharterService } from '../services/CharterService.js';
import { DetoxService } from '../services/DetoxService.js';
import { ForensicService } from '../services/ForensicService.js';
import { HabitAdvisorService } from '../services/HabitAdvisorService.js';
import { PledgeService } from '../services/PledgeService.js';
/**
 * Encapsulates HTTP request/response mapping for all RESILIA API endpoints.
 */
export declare class ResilienceController {
    #private;
    constructor(deps: {
        charters: CharterService;
        pledges: PledgeService;
        forensics: ForensicService;
        habits: HabitAdvisorService;
        detox: DetoxService;
    });
    getHealth: (_req: Request, res: Response) => void;
    listForensicCases: (_req: Request, res: Response, next: NextFunction) => Promise<void>;
    verifyForensicCase: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    listPledges: (_req: Request, res: Response, next: NextFunction) => Promise<void>;
    createPledge: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    cheerPledge: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    createCharter: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    getCharter: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    evaluateHabits: (req: Request, res: Response, next: NextFunction) => void;
    listDetoxChallenges: (_req: Request, res: Response, next: NextFunction) => Promise<void>;
}
