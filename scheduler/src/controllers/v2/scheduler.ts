/*
 * This exposes the functionality of flowshop.ts as an API for
 * the ability to use it through HTTP
 *
 * exposes /v2/scheduler
 */

import type { Request, Response } from 'express';
import type { scheduleJobs } from '../../core/flowshop.ts' // import the scheduling function
import type { authenticator } from '../../'
