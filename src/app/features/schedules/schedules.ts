import { Component, computed, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ScheduleService } from "../../core/services/schedules";
import { TrucksService } from "../../core/services/trucks";

@Component({
  selector: "app-schedules",
  standalone: true,
  imports: [FormsModule],
  templateUrl: "./schedules.html",
  styleUrl: "./schedules.scss",
})
export class SchedulesComponent {
  private svc = inject(ScheduleService);
  private trucksService = inject(TrucksService);

  readonly result = this.svc.result;
  readonly loading = this.svc.loading;
  readonly error = this.svc.error;
  readonly makespanInMins = this.svc.makespanInMins;

  readonly activeTrucks = computed(() =>
    this.trucksService.trucks().filter((t) => t.isActive),
  );
laneHeight = 38;

// px reserved for the station-name column on the left
labelWidth = 140;

// position/size as a percentage of the total makespan so the
// timeline always fills (and fits) the available width
pct(value: number): number {
  const span = this.makespanInMins() || 1;
  return (value / span) * 100;
}

timeTicks() {
  const ticks: number[] = [];

  for (let i = 0; i <= this.makespanInMins(); i += 10) {
    ticks.push(i);
  }

  return ticks;
}

stationRows() {
  const grouped = new Map<string, any[]>();

  for (const slot of this.result()) {
    const station = slot.station.type;

    if (!grouped.has(station)) {
      grouped.set(station, []);
    }

    grouped.get(station)!.push(slot);
  }

  return Array.from(grouped.entries()).map(([name, slots]) => {
    // pack overlapping slots into stacked lanes so bars never collide
    const sorted = [...slots].sort((a, b) => a.startTime - b.startTime);
    const laneEnds: number[] = [];

    const placed = sorted.map((slot) => {
      let lane = laneEnds.findIndex((end) => end <= slot.startTime);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(slot.endTime);
      } else {
        laneEnds[lane] = slot.endTime;
      }
      return { ...slot, lane };
    });

    return { name, slots: placed, lanes: laneEnds.length || 1 };
  });
}
  picked = signal<Record<string, boolean>>({});

  togglePick(id: string, value: boolean) {
    this.picked.update((p) => ({ ...p, [id]: value }));
  }

  pickedCount(): number {
    const p = this.picked();
    return Object.keys(p).filter((id) => p[id]).length;
  }

  // first letter keys the chip colour: s / m / l
  typeKey(type: string): string {
    return type.charAt(0).toLowerCase();
  }

  cap(s: string): string {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  generate() {
    const picked = this.picked();
    const trucks = this.activeTrucks().filter((t) => picked[t.id]);
    if (!trucks.length) return;
    this.svc.generate(trucks);
  }
}
