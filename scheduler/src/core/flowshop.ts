/*
 * Core scheduling module
 * This module provides:
 *  - A type-safe representation of stations, trucks and loading times
 *  - The 'scheduleJobs' function that, given a fixed station order
 *  returns the minimal-time schedule according to the weight based greedy rule
 *  TODO: needs adding comments for clarity
 */

import type { Truck } from "../types/truck.js";
import type { Station } from "../types/station.js";
import type { ScheduleEntry } from "../types/scheduleEntry.js";

// functions to keep track of loading times and total loading times
function loadTime(truck: Truck, station: Station): number {
  return station.loadingTimes[truck.type];
}

function totalProcessingTime(truck: Truck, stations: Station[]): number {
  return stations.reduce((sum, s) => sum + loadTime(truck, s), 0);
}

// Functions to keep track of available trucks and stations, and to measure the makespan
function computeSchedule(stations: Station[], order: Truck[]): ScheduleEntry[] {
  const schedule: ScheduleEntry[] = [];
  const stationFreeAt = new Map<Station, number>(stations.map((s) => [s, 0]));
  const truckFinishedAt = new Map<Truck, number>(order.map((t) => [t, 0]));

  for (const station of stations) {
    for (const truck of order) {
      const duration = loadTime(truck, station);
      const start = Math.max(
        stationFreeAt.get(station)!,
        truckFinishedAt.get(truck)!,
      );
      const end = start + duration;

      schedule.push({ truck, station, startTime: start, endTime: end });

      stationFreeAt.set(station, end);
      truckFinishedAt.set(truck, end);
    }
  }

  return schedule;
}

function makespan(stations: Station[], order: Truck[]): number {
  const sched = computeSchedule(stations, order);
  return Math.max(...sched.map((e) => e.endTime));
}

function nehSchedule(stations: Station[], trucks: Truck[]): Truck[] {
  if (trucks.length <= 1) return [...trucks];

  const sorted = [...trucks].sort(
    (a, b) =>
      totalProcessingTime(b, stations) - totalProcessingTime(a, stations),
  );

  // first and second must be asserted with ! for the compiler to not throw an error
  const [first, second] = sorted;
  let sequence: Truck[] =
    makespan(stations, [first!, second!]) <=
      makespan(stations, [second!, first!])
      ? [first!, second!]
      : [second!, first!];

  for (let i = 2; i < sorted.length; i++) {
    const truckToInsert = sorted[i]!;
    let bestSequence: Truck[] | null = null;
    let bestMakespan = Infinity;

    for (let pos = 0; pos <= sequence.length; pos++) {
      const candidate = [
        ...sequence.slice(0, pos),
        truckToInsert,
        ...sequence.slice(pos),
      ];
      const ms = makespan(stations, candidate);
      if (ms < bestMakespan) {
        bestMakespan = ms;
        bestSequence = candidate;
      }
    }

    sequence = bestSequence!;
  }

  return sequence;
}

// POST /api/v2/scheduler/schedule
export function scheduleJobs(
  stations: Station[],
  trucks: Truck[],
): ScheduleEntry[] {
  const optimalOrder = nehSchedule(stations, trucks);
  return computeSchedule(stations, optimalOrder);
}
