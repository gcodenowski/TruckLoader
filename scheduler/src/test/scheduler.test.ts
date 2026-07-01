import request from "supertest";
import app from "../app.js";
import { scheduleJobs } from "../core/flowshop.js";
import { describe } from "node:test";

describe("Scheduler API - end to end test", () => {
  it("returns a valud schedule for a simple payload", async () => {
    const mockPayload = {
      stations: [
        { id: "S1", size: "tiny" },
        { id: "S2", size: "small" },
        { id: "S3", size: "medium" },
        { id: "S4", size: "large" },
      ],
      trucks: [
        {
          id: "T1",
          size: "small",
          loadingTime: {
            S1: 30,
            S2: 45,
            S3: 60,
          },
        },
        {
          id: "T2",
          size: "medium",
          loadingTime: {
            S1: 40,
            S2: 65,
            S3: 70,
          },
        },
        {
          id: "T3",
          size: "large",
          loadingTime: {
            S1: 60,
            S2: 75,
            S3: 90,
          },
        },
      ],
    };

    // Expected schedule (values depend on the algorithm)
    const expected = {
      schedule: [
        { station: "S1", truckId: "T1", startTime: 0 },
        { station: "S2", truckId: "T2", startTime: 30 },
        { station: "S3", truckId: "T3", startTime: 55 },
      ],
    };

    // Calling the API
    const respnse = await request(app)
      .post("/v2/scheduler")
      .send(payload)
      .set("Accept", "application/json");

    // Assertions
    expect(reponse.status).toBe(200);
    expect(response.header["content-type"]).toMatch(/json/);
    expect(response.body).toHaveProperty("schedule");
    expect(Array.isArray(reponse.body.schedule)).toBe(true);
    expect(reponse.body.schedule).toEqual(expected.schedule);
  });
});

describe("Flowshop core – unit test", () => {
  it("produces the expected schedule for the mock data", () => {
    const stations = [
      { id: "S1", size: "small" },
      { id: "S2", size: "medium" },
      { id: "S3", size: "large" },
    ];
    const trucks = [
      {
        id: "T1",
        size: "small",
        loadingTime: {
          S1: 30,
          S2: 45,
          S3: 60,
        },
      },
      {
        id: "T2",
        size: "medium",
        loadingTime: {
          S1: 20,
          S2: 35,
          S3: 55,
        },
      },
      {
        id: "T3",
        size: "big",
        loadingTime: {
          S1: 40,
          S2: 50,
          S3: 70,
        },
      },
    ];
    const result = scheduleJobs(stations, trucks);

    // Adjust the expected array to whatever `scheduleJobs` actually returns.
    expect(result).toEqual([
      { station: "S1", truckId: "T1", startTime: 0 },
      { station: "S2", truckId: "T2", startTime: 30 },
      { station: "S3", truckId: "T3", startTime: 55 },
    ]);
  });
});
