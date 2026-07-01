/*
 * This exposes the functionality of flowshop.ts as an API for
 * the ability to use it through HTTP
 *
 * exposes /v2/scheduler
 */

import type { Request, Response } from 'express';
import type { scheduleJobs } from '../../core/flowshop.ts' // import the scheduling function

// Expected request payload (POST)
interface SchedulerRequestPayload {
    jobs: any[];
}

interface SchedulerResponse {
    succes: boolean;
    message?: string;
    schedule?: any; // handled by scheduleJobs
    error?: string;
}

function validatePayload(req: Request): SchedulerRequestPayload | null {
    if(!req.body || typeof req.body !== 'object' || !('jobs' in req.body)) {
        return null; // malformed request
    }
}
