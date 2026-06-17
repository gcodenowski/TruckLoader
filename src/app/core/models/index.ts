export interface TruckType {
  id: string;
  name: "Small" | "Medium" | "Large";
}
export interface Truck {
  id: string;
  modelName: string;
  registration?: string;
  type: TruckType;
  isActive: boolean;
}
export interface Station{
  id: string;
  name:string;
  code:string;
  isActive: boolean;
}
export interface LoadingTime{
  id:string;
  stationId:string;
  truckTypeId:string;
  durationInMins:number;
}
export interface StationLoadingTime {
  station: Station;
  loadingTimes: {
    truckType: TruckType;
    durationInMins: number;
  }[];
}