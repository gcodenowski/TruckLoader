/*
 * ScheduleEntry - one step in the final schedule
 * which truck is at which station and start/finish times
 */

import type { Station } from "./station.js"
import type { Truck } from "./truck.js"

export type ScheduleEntry = {
    truck: Truck,
    station: Station,
    startTime: number;
    endTime: number;
}
