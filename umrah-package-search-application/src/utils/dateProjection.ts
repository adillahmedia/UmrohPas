import { travelDaysOptions } from '../data/constants';
import type { Package } from '../types';
import { addDays } from './format';

export interface ProjectedReturnWindow {
  start: string;
  end: string;
}

/** Turn the first and second calendar clicks into an inclusive departure-date window. */
export function createDepartureDateWindow(firstPick: string, secondPick: string) {
  return firstPick <= secondPick
    ? { start: firstPick, end: secondPick }
    : { start: secondPick, end: firstPick };
}

/**
 * Estimate the homecoming window from the shortest selected duration and earliest
 * departure through the longest selected duration and latest departure.
 * Durasi dihitung inklusif: paket N hari pulang pada tanggal berangkat + N - 1.
 */
export function getProjectedReturnWindow(
  departureStart: string,
  departureEnd: string,
  selectedDurationRanges: string[],
  matchingPackages: Package[],
): ProjectedReturnWindow | null {
  if (!departureStart && !departureEnd) return null;

  const selectedRanges = selectedDurationRanges
    .map((value) => travelDaysOptions.find((option) => option.value === value))
    .filter((option): option is (typeof travelDaysOptions)[number] => Boolean(option));

  const candidateDurations = matchingPackages.map((pkg) => pkg.travelDays);
  const minDuration = selectedRanges.length
    ? Math.min(...selectedRanges.map((option) => option.min))
    : candidateDurations.length
      ? Math.min(...candidateDurations)
      : null;
  const maxDuration = selectedRanges.length
    ? Math.max(...selectedRanges.map((option) => option.max))
    : candidateDurations.length
      ? Math.max(...candidateDurations)
      : null;

  if (minDuration === null || maxDuration === null) return null;

  const earliestDeparture = departureStart || departureEnd;
  const latestDeparture = departureEnd || departureStart;
  return {
    start: addDays(earliestDeparture, minDuration - 1),
    end: addDays(latestDeparture, maxDuration - 1),
  };
}
