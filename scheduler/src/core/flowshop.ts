/*
 * Core scheduling module
 * This module provides:
 *  - A type-safe representation of stations, trucks and loading times
 *  - The 'scheduleJobs' function that, given a fixed station order
 *  returns the minimal-time schedule according to the weight based greedy rule
 */

import type { Truck } from "../types/truck.js";
import type { Station } from "../types/station.js";
import type { ScheduleEntry } from "../types/scheduleEntry.js";

function loadTime(truck: Truck, station: Station): number {
  return station.loadingTimes[truck.type];
}

// Determine the minimum processing time for a truck
function minProcessingTime(truck: Truck, stations: Station[]): number {
  return Math.min(...Object.values(stations).map((s) => loadTime(truck, s)));
}

// TODO: fix the algorithm to implement the correct flow shop logic
export function scheduleJobs(
  stations: Station[],
  trucks: Truck[],
): ScheduleEntry[] {
  // Sort trucks by the smallest possible load time
  const sortedTrucks = [...trucks].sort(
    (a, b) => minProcessingTime(a, stations) - minProcessingTime(b, stations),
  );

  // Start time for the first truck at the first station
  let currentTime = 0;
  const schedule: ScheduleEntry[] = [];

  // Iterate over each station in order
  for (const station of stations) {
    for (const truck of sortedTrucks) {
      // How long this truck takes at the current station
      const duration = loadTime(truck, station);

      // Record the entry
      schedule.push({
        truck,
        station,
        startTime: currentTime,
        endTime: currentTime + duration,
      });

      // Advance the clock
      currentTime += duration;
    }
  }

  return schedule;
}
