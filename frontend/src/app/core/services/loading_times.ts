// import { computed, inject, Injectable, signal } from "@angular/core";
// import { LoadingTime, Station, StationLoadingTime, TruckType } from "../models";
// import { TrucksService } from "./trucks";

// const STATIONS: Station[] = [
//   {
//     id: 1,
//     name: "Station A",
//     code: "Sat-B",
//     isActive: true,
//   },
//   {
//     id: 2,
//     name: "Station B",
//     code: "Sat-B",
//     isActive: true,
//   },
//   {
//     id: 3,
//     name: "Station C",
//     code: "Sat-C",
//     isActive: true,
//   },
// ];
// const LOADINGTIMES: LoadingTime[] = [
//   // Station A
//   {
//     id: "LT1",
//     stationId: 1,
//     truckTypeId: "t1",
//     durationInMins: 15,
//   },
//   {
//     id: "LT2",
//     stationId: 1,
//     truckTypeId: "t2",
//     durationInMins: 25,
//   },
//   {
//     id: "LT3",
//     stationId: 1,
//     truckTypeId: "t3",
//     durationInMins: 40,
//   },

//   // Station B
//   {
//     id: "LT4",
//     stationId: 2,
//     truckTypeId: "t1",
//     durationInMins: 20,
//   },
//   {
//     id: "LT5",
//     stationId: 2,
//     truckTypeId: "t2",
//     durationInMins: 30,
//   },
//   {
//     id: "LT6",
//     stationId: 2,
//     truckTypeId: "t3",
//     durationInMins: 45,
//   },

//   // Station C
//   {
//     id: "LT7",
//     stationId: 3,
//     truckTypeId: "t1",
//     durationInMins: 18,
//   },
//   {
//     id: "LT8",
//     stationId: 3,
//     truckTypeId: "t2",
//     durationInMins: 28,
//   },
//   {
//     id: "LT9",
//     stationId: 3,
//     truckTypeId: "t3",
//     durationInMins: 50,
//   },
// ];
// @Injectable({ providedIn: "root" })
// export class LoadingTimeService {
//   private trucksService = inject(TrucksService);
//   private _stations = signal<Station[]>(STATIONS);
//   readonly stations = this._stations.asReadonly();

//   private _loadingTimes = signal<LoadingTime[]>(LOADINGTIMES);

//   readonly truckTypes = this.trucksService.types;

//   readonly stationsWithLoadingTimes = computed<StationLoadingTime[]>(() =>
//     this.getStationsWithTheirLoadingTimes(),
//   );

//   getStationsWithTheirLoadingTimes(): StationLoadingTime[] {
//     return this._stations().map((station) => ({
//       station,
//       loadingTimes: this._loadingTimes()
//         .filter((lt) => lt.stationId === station.id)
//         .map((lt) => ({
//           truckType: this.trucksService.types.find(
//             (t) => t.id === lt.truckTypeId,
//           )!,
//           durationInMins: lt.durationInMins,
//         })),
//     }));
//   }
//   addStation(name: string, code: string) {
//     this._stations.update((list) => [
//       ...list,
//       {
//         id: Date.now(),
//         code: code,
//         isActive: true,
//         name: name,
//       },
//     ]);
//   }
//   addStationWithTimes(
//     name: string,
//     code: string,
//     durations: { truckTypeId: string; durationInMins: number }[],
//   ) {
//     const id = Date.now();
//     this._stations.update((list) => [
//       ...list,
//       { id, code, isActive: true, name },
//     ]);
//     for (const d of durations) {
//       this.setLoadingTime(id, d.truckTypeId, d.durationInMins);
//     }
//   }
//   updateStation(id: number, name: string, code: string) {
//     this._stations.update((list) =>
//       list.map((s) => (s.id === id ? { ...s, name, code } : s)),
//     );
//   }
//   toggleStationStatus(id: number) {
//     this._stations.update((list) =>
//       list.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s)),
//     );
//   }
//   addLoadingTime(
//     stationId: number,
//     truckTypeId: string,
//     durationInMins: number,
//   ) {
//     this._loadingTimes.update((list) => [
//       ...list,
//       {
//         id: Date.now().toString(),
//         stationId,
//         truckTypeId,
//         durationInMins,
//       },
//     ]);
//   }
//   setLoadingTime(stationId: number, truckTypeId: string, durationInMins: number) {
//     this._loadingTimes.update((list) => {
//       const exists = list.some(
//         (lt) => lt.stationId === stationId && lt.truckTypeId === truckTypeId,
//       );
//       if (exists) {
//         return list.map((lt) =>
//           lt.stationId === stationId && lt.truckTypeId === truckTypeId
//             ? { ...lt, durationInMins }
//             : lt,
//         );
//       }
//       return [
//         ...list,
//         {
//           id: Date.now().toString() + truckTypeId,
//           stationId,
//           truckTypeId,
//           durationInMins,
//         },
//       ];
//     });
//   }
// }
