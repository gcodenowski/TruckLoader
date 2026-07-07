// login models
export interface AuthResponse {
  message: string;
  result: AuthResult;
}
export interface AuthResult {
  token: string;
  user: User;
}
export interface User {
  id: number;
  username: string;
}
//truck type
export type TruckTypeKey = "small" | "medium" | "large";
export interface TruckType {
  id: TruckTypeKey;
  name: "Small" | "Medium" | "Large";
}
//truck
export interface Truck {
  id: number;
  name: string;
  type: TruckTypeKey;
}
//trucks list response
export interface TrucksListResponse {
  message: string;
  result: { trucks: Truck[] };
}
// truck response for add/ edit/ delete
export interface TruckResponse {
  message: string;
  result: { truck: Truck };
}
//station
export interface Station {
  id: number;
  name: string;
  code: string;
  isActive: boolean;
}
//loading time
export interface LoadingTime {
  id: string;
  stationId: number;
  truckTypeId: string;
  durationInMins: number;
}
//station loading time
export interface StationLoadingTime {
  station: Station;
  loadingTimes: {
    truckType: TruckType;
    durationInMins: number;
  }[];
}

// truck as sent to / returned from the generate endpoint
export interface ScheduleTruckDto {
  id: number;
  name: string;
  type: string; // "small" | "medium" | "large"
}
// station as returned in each schedule slot
export interface ScheduleStationDto {
  id: string;
  type: string; // "Heavy" | "Medium" | "Light" | "Tiny"
  loadingTimes: {
    small: number;
    medium: number;
    large: number;
  };
}
// one loading slot: a truck at a station over a relative-minute window
export interface ScheduleSlot {
  truck: ScheduleTruckDto;
  station: ScheduleStationDto;
  startTime: number;
  endTime: number;
}
// full response from the generate endpoint
export interface GenerateScheduleResponse {
  message: string;
  result: ScheduleSlot[];
}
