// import { Component, inject, signal } from "@angular/core";
// import { FormsModule } from "@angular/forms";
// import { StationLoadingTime } from "../../core/models";
// import { LoadingTimeService } from "../../core/services/loading_times";

// @Component({
//   selector: "app-loading-times",
//   standalone: true,
//   imports: [FormsModule],
//   templateUrl: "./loading-times.html",
//   styleUrl: "./loading-times.scss",
// })
// export class LoadingTimesComponent {
//   private lts = inject(LoadingTimeService);

//   readonly rows = this.lts.stationsWithLoadingTimes;
//   readonly types = this.lts.truckTypes;

//   // Add station modal
//   showAddStation = signal(false);
//   newName = signal("");
//   newCode = signal("");
//   newDurations = signal<Record<string, number | null>>({});

//   // Edit station modal
//   editingId = signal<number | null>(null);
//   editName = signal("");
//   editCode = signal("");
//   editActive = signal(true);
//   editDurations = signal<Record<string, number | null>>({});

//   durationFor(row: StationLoadingTime, typeId: string): number | null {
//     return (
//       row.loadingTimes.find((lt) => lt.truckType.id === typeId)
//         ?.durationInMins ?? null
//     );
//   }

//   private parse(value: string | number): number | null {
//     if (value === "" || value === null || value === undefined) return null;
//     const n = Number(value);
//     return Number.isFinite(n) && n >= 0 ? n : null;
//   }

//   setNewDuration(typeId: string, value: string | number) {
//     this.newDurations.update((d) => ({ ...d, [typeId]: this.parse(value) }));
//   }

//   setEditDuration(typeId: string, value: string | number) {
//     this.editDurations.update((d) => ({ ...d, [typeId]: this.parse(value) }));
//   }

//   openAdd() {
//     this.newName.set("");
//     this.newCode.set("");
//     this.newDurations.set({});
//     this.showAddStation.set(true);
//   }

//   addStation() {
//     const name = this.newName().trim();
//     const code = this.newCode().trim();
//     if (!name || !code) return;
//     const durations = this.types
//       .map((t) => ({ truckTypeId: t.id, durationInMins: this.newDurations()[t.id] }))
//       .filter(
//         (d): d is { truckTypeId: string; durationInMins: number } =>
//           d.durationInMins != null,
//       );
//     this.lts.addStationWithTimes(name, code, durations);
//     this.showAddStation.set(false);
//   }

//   openEdit(row: StationLoadingTime) {
//     this.editName.set(row.station.name);
//     this.editCode.set(row.station.code);
//     this.editActive.set(row.station.isActive);
//     const durations: Record<string, number | null> = {};
//     for (const t of this.types) durations[t.id] = this.durationFor(row, t.id);
//     this.editDurations.set(durations);
//     this.editingId.set(row.station.id);
//   }

//   saveEdit() {
//     const id = this.editingId();
//     if (!id) return;
//     const name = this.editName().trim();
//     const code = this.editCode().trim();
//     if (!name || !code) return;

//     this.lts.updateStation(id, name, code);
//     for (const t of this.types) {
//       const mins = this.editDurations()[t.id];
//       if (mins != null) this.lts.setLoadingTime(id, t.id, mins);
//     }
//     const current = this.rows().find((r) => r.station.id === id);
//     if (current && current.station.isActive !== this.editActive()) {
//       this.lts.toggleStationStatus(id);
//     }
//     this.editingId.set(null);
//   }
// }
