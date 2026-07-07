/*
 * Station - describes a loading bay (Heavy, Medium, Light, or Tiny) and
 * the time it takes to load each truck size. Times are in minutes.
 */

export type LoadingStationType = 'Heavy' | 'Medium' | 'Light' | 'Tiny';

export type Station = {
  id: string;
  type: LoadingStationType;
  loadingTimes: {
    small: number;
    medium: number;
    large: number;
  };
};