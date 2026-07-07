import { inject, Injectable, signal } from "@angular/core";
import {
  Truck,
  TruckType,
  TruckTypeKey,
  TruckResponse,
  TrucksListResponse,
} from "../models";
import { HttpClient } from "@angular/common/http";

const TYPES: TruckType[] = [
  { id: "small", name: "Small" },
  { id: "medium", name: "Medium" },
  { id: "large", name: "Large" },
];

@Injectable({ providedIn: "root" })
export class TrucksService {
  //injecting HttpClient to make API calls
  private http = inject(HttpClient);
  private readonly API = "http://localhost:3000";
  //signal to hold the state of the trucks list
  private _trucks = signal<Truck[]>([]);

  readonly trucks = this._trucks.asReadonly();
  readonly types = TYPES;
  //constructor to initialize the service and fetch the trucks list
  constructor() {
    this.getTrucks();
  }
  //method to fetch the list of trucks from the API and update the signal
  getTrucks() {
    this.http
      .get<TrucksListResponse>(`${this.API}/api/v2/trucks/list`)
      .subscribe({
        next: (res) => {
          this._trucks.set(res.result.trucks);
        },
        error: (err) => {
          console.error("Get trucks error:", err);
        },
      });
  }
  //method to delete a truck by id and refresh the trucks list
  delete(id: number) {
    this.http
      .delete<TruckResponse>(`${this.API}/api/v2/trucks/remove/${id}`)
      .subscribe({
        next: (res) => {
          this.getTrucks();
        },
        error: (err) => {
          console.error("Delete truck error:", err);
        },
      });
  }
  //method to update a truck's name and type by id and refresh the trucks list
  update(id: number, modelName: String, typeId?: TruckTypeKey) {
    this.http
      .put<TruckResponse>(`${this.API}/api/v2/trucks/update/${id}`, {
        name: modelName,
        type: typeId,
      })
      .subscribe({
        next: (res) => {
          this.getTrucks();
        },
        error: (err) => {
          console.error("Update truck error:", err);
        },
      });
  }
  //method to add a new truck with a name and type and refresh the trucks list
  add(modelName: string, typeId: TruckTypeKey) {
    const type = TYPES.find((t) => t.id === typeId)!;
    this.http
      .post<TruckResponse>(`${this.API}/api/v2/trucks/add`, {
        name: modelName,
        type: typeId,
      })
      .subscribe({
        next: (res) => {
          this.getTrucks();
        },
        error: (err) => {
          console.error("Add truck error:", err);
        },
      });
  }
}
