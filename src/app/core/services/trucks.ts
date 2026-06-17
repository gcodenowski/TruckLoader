import { Injectable, signal } from "@angular/core";
import { Truck, TruckType } from "../models";

const TYPES: TruckType[] = [
  { id: "t1", name: "Small" },
  { id: "t2", name: "Medium" },
  { id: "t3", name: "Large" },
];

const INITIAL: Truck[] = [
  {
    id: "tr1",
    modelName: "Suzuki Supercarry",
    registration: "BA-1-1234",
    type: TYPES[0],
    isActive: true,
  },
  {
    id: "tr2",
    modelName: "Ford Transit",
    registration: "BA-2-5678",
    type: TYPES[1],
    isActive: true,
  },
  {
    id: "tr3",
    modelName: "MAN TGX",
    registration: "BA-3-9012",
    type: TYPES[2],
    isActive: true,
  },
  { id: "tr4", modelName: "Iveco Daily", type: TYPES[0], isActive: false },
];

@Injectable({ providedIn: "root" })
export class TrucksService {
  private _trucks = signal<Truck[]>(INITIAL);
  readonly trucks = this._trucks.asReadonly();
  readonly types = TYPES;

  get activeTrucks() {
    return this._trucks().filter((t) => t.isActive);
  }

  toggleStatus(id: string) {
    this._trucks.update((list) =>
      list.map((t) => (t.id === id ? { ...t, isActive: !t.isActive } : t)),
    );
  }
  update(id: string, modelName: string) {
    this._trucks.update((list) =>
      list.map((t) => (t.id === id ? { ...t, modelName } : t)),
    );
  }
  add(modelName: string, typeId: string, registration?: string) {
    const type = TYPES.find((t) => t.id === typeId)!;
    const reg = registration?.trim() || undefined;
    this._trucks.update((list) => [
      ...list,
      {
        id: "tr" + Date.now(),
        modelName,
        registration: reg,
        type,
        isActive: true,
      },
    ]);
  }
}
