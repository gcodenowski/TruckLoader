import { Routes } from "@angular/router";
import { authGuard } from "./core/guards/auth.guard";

export const routes: Routes = [
  {
    path: "login",
    loadComponent: () =>
      import("./features/auth/login/login").then((m) => m.LoginComponent),
  },
  {
    path: "",
    loadComponent: () =>
      import("./layout/shell/shell").then((m) => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      // {
      //   path: "dashboard",
      //   loadComponent: () =>
      //     import("./features/dashboard/dashboard").then(
      //       (m) => m.DashboardComponent,
      //     ),
      // },
      {
        path: "trucks",
        loadComponent: () =>
          import("./features/trucks/trucks").then((m) => m.TrucksComponent),
      },
      // {
      //   path: "loading-times",
      //   loadComponent: () =>
      //     import("./features/loading-times/loading-times").then(
      //       (m) => m.LoadingTimesComponent,
      //     ),
      // },
      {
        path: "schedules",
        loadComponent: () =>
          import("./features/schedules/schedules").then(
            (m) => m.SchedulesComponent,
          ),
      },
      { path: "", redirectTo: "trucks", pathMatch: "full" },
    ],
  },
  { path: "**", redirectTo: "/login" },
];
