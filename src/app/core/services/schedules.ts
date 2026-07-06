import { HttpClient } from "@angular/common/http";
import { computed, inject, Injectable, signal } from "@angular/core";
import {
  GenerateScheduleResponse,
  ScheduleSlot,
  ScheduleTruckDto,
  Truck,
} from "../models";

@Injectable({ providedIn: "root" })
export class ScheduleService {
  private http = inject(HttpClient);
  // base url for the API
  private readonly API = "http://localhost:3000";

  private _result = signal<ScheduleSlot[]>([]);
  private _loading = signal(false);
  private _error = signal("");

  readonly result = this._result.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  // total loading time = latest finish across all slots
  readonly makespanInMins = computed(() =>
    this._result().reduce((max, s) => Math.max(max, s.endTime), 0),
  );

  // generate a schedule for the selected trucks
  generate(trucks: Truck[]): void {
    if (!trucks.length) return;
    this._loading.set(true);
    this._error.set("");

    // map the app's trucks to the shape the endpoint expects
    const payload: ScheduleTruckDto[] = trucks.map((t) => ({
      id: t.id|| 0,
      name: t.modelName,
      type: t.type.name.toLowerCase(),
    }));
    console.log("Generating schedule for trucks:", payload);
    this.http
      .post<GenerateScheduleResponse>(
        `${this.API}/api/v2/scheduler/schedule`,
        { trucks: payload },
      )
      .subscribe({
        next: (res) => {
          this._result.set(res.result ?? []);
          this._loading.set(false);
        },
        error: (err) => {
          console.error("Generate schedule error:", err);
          this._error.set("Could not generate the schedule. Please try again.");
          this._loading.set(false);
        },
      });
  }

  clear(): void {
    this._result.set([]);
    this._error.set("");
  }
}
