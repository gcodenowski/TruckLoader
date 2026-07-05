/*
    * Trucks controller, responsible for manipulating trucks in the db
*/

import type { Request } from "express";

const VALID_TYPES = [ "small", "medium", "large" ] as const;

interface TruckRecord {
    id: number,
    name: string,
    type: (typeof VALID_TYPES)[number];
}

let nextID = 1;
const trucks: TruckRecord[] = [];

export default class Trucks {
    // GET /api/v2/trucks/list
}
