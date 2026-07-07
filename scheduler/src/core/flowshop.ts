/*
 * NEH heuristic for the permutation flow shop scheduling problem.
 *
 * Goal: sequence trucks through a fixed chain of stations (Heavy,
 * Medium, Light, Tiny) to minimise the makespan - the time when the
 * last truck finishes the last station.
 *
 * How NEH works (three steps):
 *   1. Sort trucks by descending total processing time (sum across all
 *      stations) longer jobs first, since they are the hardest to place.
 *   2. Take the first two trucks and order them so that the partial makespan
 *      is minimised.
 *   3. For each remaining truck, try inserting it at every possible position
 *      in the current sequence; keep the position that produces the lowest
 *      makespan. Repeat until all trucks are placed.
 *
 * The result is a near-optimal permutation
 */

import type { Truck } from "../types/truck.js";
import type { Station } from "../types/station.js";
import type { ScheduleEntry } from "../types/scheduleEntry.js";

// Look up how long this truck type takes at a given station.
// Station.loadingTimes is a map: truck type, duration.
function loadTime(truck: Truck, station: Station): number {
  return station.loadingTimes[truck.type];
}

// Sum of a truck's processing time across all stations.
// Used as the weight in the initial sort (line 69).
function totalProcessingTime(truck: Truck, stations: Station[]): number {
  return stations.reduce((sum, s) => sum + loadTime(truck, s), 0);
}

// Build a full schedule (start & end times per truck per station) given a
// fixed station order and a truck sequence.
//
// This is a simple forward pass:
//   - Each station can only work on one truck at a time.
//   - Each truck can only be at one station at a time.
//   - A truck moves to the next station as soon as both are free.
//
// The resulting timeline respects these constraints via two clocks:
//   `stationFreeAt[t]` and `truckFinishedAt[s]`.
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

// Total completion time of a given sequence — the time when the very last
// truck exits the very last station.
// Used as the objective to minimise.
function makespan(stations: Station[], order: Truck[]): number {
  const sched = computeSchedule(stations, order);
  return Math.max(...sched.map((e) => e.endTime));
}

function nehSchedule(stations: Station[], trucks: Truck[]): Truck[] {
  if (trucks.length <= 1) return [...trucks];

  // Step 1 - sort trucks by descending total processing time (longest first).
  // These are the critical jobs that most constrain the schedule, so they
  // get placed early when there is still flexibility.
  const sorted = [...trucks].sort(
    (a, b) =>
      totalProcessingTime(b, stations) - totalProcessingTime(a, stations),
  );

  // Step 2 - take the first two trucks and pick the order that minimises the
  // 2 job makespan. This seeds the sequence.
  // (Non-null assertions (!) because sorted.length >= 2 at this point.)
  const [first, second] = sorted;
  let sequence: Truck[] =
    makespan(stations, [first!, second!]) <=
      makespan(stations, [second!, first!])
      ? [first!, second!]
      : [second!, first!];

  // Step 3 - iteratively insert each remaining truck into the position that
  // produces the lowest makespan.
  for (let i = 2; i < sorted.length; i++) {
    const truckToInsert = sorted[i]!;
    let bestSequence: Truck[] | null = null;
    let bestMakespan = Infinity;

    // Try every insertion position, including before the first and after the
    // last truck currently in the sequence.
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

    // Keep the best insertion for this truck before moving to the next.
    sequence = bestSequence!;
  }

  return sequence;
}

// Public entry point.
// Runs NEH to find a near-optimal truck order, then computes the detailed
// schedule for that order.
// Called by POST /api/v2/scheduler/schedule.
export function scheduleJobs(
  stations: Station[],
  trucks: Truck[],
): ScheduleEntry[] {
  const optimalOrder = nehSchedule(stations, trucks);
  return computeSchedule(stations, optimalOrder);
}
