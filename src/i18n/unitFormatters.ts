import type { UnitSystem } from '../a11y/preferences';

export function kgToLbs(kg: number): number {
  return Math.round(kg * 2.20462 * 10) / 10;
}

export function lbsToKg(lbs: number): number {
  return Math.round((lbs / 2.20462) * 10) / 10;
}

export function metersToMiles(meters: number): number {
  return Math.round((meters / 1609.344) * 100) / 100;
}

export function formatMass(kg: number, unitSystem: UnitSystem): string {
  const safe = Number.isFinite(kg) ? kg : 0;
  if (unitSystem === 'imperial') {
    return `${kgToLbs(safe).toFixed(1)} lb`;
  }
  return `${(Math.round(safe * 10) / 10).toFixed(1)} kg`;
}

export function formatDistanceByUnit(meters: number, unitSystem: UnitSystem): string {
  const safe = Number.isFinite(meters) ? Math.max(0, meters) : 0;
  if (unitSystem === 'imperial') {
    return `${metersToMiles(safe).toFixed(2)} mi`;
  }
  if (safe >= 1000) {
    return `${(safe / 1000).toFixed(2)} km`;
  }
  return `${Math.round(safe)} m`;
}

export function formatPaceByUnit(paceMinPerKm: number, unitSystem: UnitSystem): string {
  const safe = Number.isFinite(paceMinPerKm) && paceMinPerKm > 0 ? paceMinPerKm : 0;
  const converted = unitSystem === 'imperial' ? safe * 1.609344 : safe;
  const wholeMinutes = Math.floor(converted);
  const seconds = Math.round((converted - wholeMinutes) * 60);
  const adjustedMin = seconds === 60 ? wholeMinutes + 1 : wholeMinutes;
  const adjustedSec = seconds === 60 ? 0 : seconds;
  const suffix = unitSystem === 'imperial' ? '/mi' : '/km';
  return `${adjustedMin}:${String(adjustedSec).padStart(2, '0')}${suffix}`;
}

export function formatNumberLocalized(value: number, locale = 'en-IN'): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat(locale).format(safe);
}
