import { Component, inject, signal } from "@angular/core";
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
  //injection of the ScheduleService and TrucksService using Angular's inject function
  svc = inject(ScheduleService);
  trucksService = inject(TrucksService);
  //signals to hold the state of the component
  result = this.svc.result;
  loading = this.svc.loading;
  error = this.svc.error;
  makespanInMins = this.svc.makespanInMins;

  laneHeight = 38;
  labelWidth = 140;
  //signal to hold the state of the selected trucks
  picked = signal<Record<string, boolean>>({});

  // all the trucks we can choose from
  activeTrucks() {
    return this.trucksService.trucks();
  }
  // how many minutes is this value as a percentage of the total makespan
  pct(value: number) {
    let totalTime = this.makespanInMins();
    if (totalTime == 0) {
      totalTime = 1;
    }
    return (value / totalTime) * 100;
  }

  // generate an array of time ticks for the x-axis of the schedule chart
  timeTicks() {
    let marks = [];
    for (let time = 0; time <= this.makespanInMins(); time = time + 10) {
      marks.push(time);
    }
    return marks;
  }

  // generate a list of rows, one for each station, with the slots assigned to lanes
  stationRows() {
    let slotsByStation = new Map<string, any[]>();

    // group the slots by station
    let allSlots = this.result();
    for (let i = 0; i < allSlots.length; i++) {
      let slot = allSlots[i];
      let stationName = slot.station.type;
      if (!slotsByStation.has(stationName)) {
        slotsByStation.set(stationName, []);
      }
      slotsByStation.get(stationName)!.push(slot);
    }

    // for each station, assign the slots to lanes so that they don't overlap
    let rows = [];
    for (let [stationName, stationSlots] of slotsByStation) {
      // sort the slots by start time so we can assign them to lanes in order
      stationSlots.sort((a, b) => a.startTime - b.startTime);
      // add the station row to the list of rows, including the station name, slots, and number of lanes
      rows.push({
        name: stationName,
        slots: stationSlots,
      });
    }

    return rows;
  }

  // toggle the picked state of a truck when the checkbox is clicked
  togglePick(truckId: string, checked: boolean) {
    this.picked.update((current) => ({ ...current, [truckId]: checked }));
  }

  // count how many trucks are currently picked by iterating over the picked signal and counting the true values
  pickedCount() {
    let selected = this.picked();
    let count = 0;
    for (let truckId in selected) {
      if (selected[truckId]) {
        count++;
      }
    }
    return count;
  }

  // return the first letter of the truck type in lowercase, e.g. "Small" -> "s"
  typeKey(type: string) {
    return type.charAt(0).toLowerCase();
  }

  // return the truck type with the first letter capitalized, e.g. "small" -> "Small"
  cap(word: string) {
    return word.charAt(0).toUpperCase() + word.slice(1);
  }

  // generate the schedule by calling the generate method of the ScheduleService with the selected trucks
  generate() {
    let selected = this.picked();
    let allTrucks = this.activeTrucks();

    let chosenTrucks = [];
    for (let i = 0; i < allTrucks.length; i++) {
      let truck = allTrucks[i];
      if (selected[truck.id]) {
        chosenTrucks.push(truck);
      }
    }

    if (chosenTrucks.length == 0) {
      return;
    }

    this.svc.generate(chosenTrucks);
  }
}
