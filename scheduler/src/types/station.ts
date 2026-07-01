/*
 * Station - describes a loading bay and the time it takes
 * to load each truck size. Times are in minutes.
 */

export type Station = {
  id: string;
  loadingTimes: {
    tiny: number;
    small: number;
    medium: number;
    large: number;
  };
};
