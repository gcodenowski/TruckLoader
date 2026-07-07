import { Component, computed, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { TrucksService } from "../../core/services/trucks";
import { Truck } from "../../core/models";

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

  showForm = signal(false);
  editingId = signal<number | null>(null);
  model = signal("");
  type = signal(this.svc.types[0].id);
  readonly isEditing = computed(() => this.editingId() !== null);

  // toggle(id: number) {
  //   this.svc.toggleStatus(id);
  // }
    remove(id: number) {
    this.svc.delete(id);
  }
    openEdit(truck: Truck) {
    this.editingId.set(truck.id);
    this.model.set(truck.name);     
    this.type.set(truck.type);
    this.showForm.set(true);
  }
  openAdd() {
  this.editingId.set(null);
  this.model.set("");
  this.type.set(this.svc.types[0].id);
  this.showForm.set(true);
}

 save() {
    const name = this.model().trim();
    if (!name) return;
    const id = this.editingId();
    if (id === null) this.svc.add(name, this.type());
    else this.svc.update(id, name, this.type());
    this.showForm.set(false);
  }
}
