import { Injectable, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { GenerateScheduleResponse, ScheduleSlot, Truck } from "../models";

@Injectable({ providedIn: "root" })
export class ScheduleService {
  // signals to hold the schedule state
  result = signal<ScheduleSlot[]>([]);
  loading = signal(false);
  error = signal("");
  makespanInMins = signal(0);

  API = "http://localhost:3000";

  constructor(private http: HttpClient) {}

  // generate the schedule for the selected trucks
  generate(trucks: Truck[]) {
    if (trucks.length == 0) {
      return;
    }

    this.loading.set(true);
    this.error.set("");

    // build the trucks list for the api
    let payload = [];
    for (let i = 0; i < trucks.length; i++) {
      payload.push({
        id: trucks[i].id,
        name: trucks[i].name,
        type: trucks[i].type,
      });
    }
//api to generate schedule for the selected trucks and update the signals accordingly
    this.http
      .post<GenerateScheduleResponse>(this.API + "/api/v2/scheduler/schedule", {
        trucks: payload,
      })
      .subscribe({
        next: (res) => {
          this.result.set(res.result);

          // find the total loading time (biggest end time)
          let max = 0;
          for (let i = 0; i < res.result.length; i++) {
            if (res.result[i].endTime > max) {
              max = res.result[i].endTime;
            }
          }
          this.makespanInMins.set(max);

          this.loading.set(false);
        },
        error: (err) => {
          console.log("error", err);
          this.error.set("Could not generate the schedule. Please try again.");
          this.loading.set(false);
        },
      });
  }

  clear() {
    this.result.set([]);
    this.error.set("");
    this.makespanInMins.set(0);
  }
}
