/**
 * Encapsulates HTTP request/response mapping for all RESILIA API endpoints.
 */
export class ResilienceController {
    #charters;
    #pledges;
    #forensics;
    #habits;
    #detox;
    #startedAt = Date.now();
    constructor(deps) {
        this.#charters = deps.charters;
        this.#pledges = deps.pledges;
        this.#forensics = deps.forensics;
        this.#habits = deps.habits;
        this.#detox = deps.detox;
    }
    getHealth = (_req, res) => {
        res.json({
            status: 'ok',
            service: 'resilia-api',
            uptimeSeconds: Math.round((Date.now() - this.#startedAt) / 1000),
        });
    };
    listForensicCases = async (_req, res, next) => {
        try {
            const cases = await this.#forensics.listCases();
            res.json({ cases });
        }
        catch (error) {
            next(error);
        }
    };
    verifyForensicCase = async (req, res, next) => {
        try {
            const result = await this.#forensics.verifyCase(String(req.params.id), req.body?.selectedSegmentIds);
            res.json({ result });
        }
        catch (error) {
            next(error);
        }
    };
    listPledges = async (_req, res, next) => {
        try {
            const pledges = await this.#pledges.listPledges();
            res.json({ pledges });
        }
        catch (error) {
            next(error);
        }
    };
    createPledge = async (req, res, next) => {
        try {
            const pledge = await this.#pledges.createPledge({
                author: String(req.body?.author ?? ''),
                message: String(req.body?.message ?? ''),
                category: String(req.body?.category ?? ''),
            });
            res.status(201).json({ pledge });
        }
        catch (error) {
            next(error);
        }
    };
    cheerPledge = async (req, res, next) => {
        try {
            const pledge = await this.#pledges.cheerPledge(String(req.params.id));
            res.json({ pledge });
        }
        catch (error) {
            next(error);
        }
    };
    createCharter = async (req, res, next) => {
        try {
            const charter = await this.#charters.createCharter({
                ownerAlias: String(req.body?.ownerAlias ?? ''),
                rules: Array.isArray(req.body?.rules) ? req.body.rules : [],
            });
            res.status(201).json({ charter });
        }
        catch (error) {
            next(error);
        }
    };
    getCharter = async (req, res, next) => {
        try {
            const charter = await this.#charters.getByShareCode(String(req.params.shareCode));
            res.json({ charter });
        }
        catch (error) {
            next(error);
        }
    };
    evaluateHabits = (req, res, next) => {
        try {
            const evaluation = this.#habits.evaluate({
                studyWorkHours: req.body?.studyWorkHours,
                socialHours: req.body?.socialHours,
                entertainmentHours: req.body?.entertainmentHours,
                lateNightMinutes: req.body?.lateNightMinutes,
                breaksPerHour: req.body?.breaksPerHour,
            });
            res.json({ evaluation });
        }
        catch (error) {
            next(error);
        }
    };
    listDetoxChallenges = async (_req, res, next) => {
        try {
            const challenges = await this.#detox.listChallenges();
            res.json({ challenges });
        }
        catch (error) {
            next(error);
        }
    };
}
