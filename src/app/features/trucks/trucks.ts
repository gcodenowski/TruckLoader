import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { TrucksService } from "../../core/services/trucks";

@Component({
  selector: "app-trucks",
  standalone: true,
  imports: [FormsModule],
  templateUrl: "./trucks.html",
  styleUrl: "./trucks.scss",
})
export class TrucksComponent {
  private svc = inject(TrucksService);

  readonly trucks = this.svc.trucks;
  readonly types = this.svc.types;

  showAdd = signal(false);
  newModel = signal("");
  newReg = signal("");
  newTypeId = signal(this.svc.types[0].id);

  toggle(id: number) {
    this.svc.toggleStatus(id);
  }

  add() {
    const name = this.newModel().trim();
    if (!name) return;
    this.svc.add(name, this.newTypeId(), this.newReg());
    this.newModel.set("");
    this.newReg.set("");
    this.newTypeId.set(this.svc.types[0].id);
    this.showAdd.set(false);
  }
}
