import type { Request } from "express";
import { scheduleJobs } from "../../core/flowshop.js";
import type { Truck } from "../../types/truck.js";
import type { Station } from "../../types/station.js";

// station list, one bay per loading type, in order: Heavy, Medium, Light, Tiny
const stations: Station[] = [
  {
    id: "station-heavy",
    type: "Heavy",
    loadingTimes: { small: 10, medium: 20, large: 40 },
  },
  {
    id: "station-medium",
    type: "Medium",
    loadingTimes: { small: 7, medium: 14, large: 28 },
  },
  {
    id: "station-light",
    type: "Light",
    loadingTimes: { small: 4, medium: 8, large: 16 },
  },
  {
    id: "station-tiny",
    type: "Tiny",
    loadingTimes: { small: 2, medium: 4, large: 8 },
  },
];

interface ControllerResponse {
  statusCode: number;
  message: string;
  result: unknown;
}

// Function to check whether the truck object is valid and has correct types
const VALID_TYPES = ["small", "medium", "large"] as const;

function isTruck(value: unknown): value is Truck {
  if (!value || typeof value !== "object") return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === "number" &&
    typeof t.name === "string" &&
    typeof t.type === "string" &&
    (VALID_TYPES as readonly string[]).includes(t.type)
  );
}

// Validating whether trucks are objects with an array body
function validatePayload(req: Request): { trucks: Truck[] } | null {
  if (
    !req.body ||
    typeof req.body !== "object" ||
    !Array.isArray(req.body.trucks) ||
    req.body.trucks.length === 0 ||
    !req.body.trucks.every(isTruck)
  ) {
    return null;
  }
  return { trucks: req.body.trucks as Truck[] };
}

export default class Scheduler {
  async schedule(req: Request): Promise<ControllerResponse> {
    const payload = validatePayload(req);
    if (!payload) {
      return {
        statusCode: 400,
        message: "Malformed request: 'trucks' array required",
        result: null,
      };
    }

    try {
      const schedule = scheduleJobs(stations, payload.trucks);
      return {
        statusCode: 200,
        message: "Schedule generated successfully",
        result: schedule,
      };
    } catch (err: any) {
      return {
        statusCode: 500,
        message: err.message ?? "Failed to generate schedule",
        result: null,
      };
    }
  }
}
