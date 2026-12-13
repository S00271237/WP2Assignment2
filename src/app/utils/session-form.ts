import { AbstractControl, ValidationErrors } from '@angular/forms';
import { formatDate } from '@angular/common';

// Converts a Date object to a string suitable for the value of an <input type="datetime-local">
export function toLocalInput(date: Date): string {
  return formatDate(date, "yyyy-MM-dd'T'HH:mm", 'en-US');
}

// checks the end time is after the start time
export function endAfterStart(group: AbstractControl): ValidationErrors | null {
  const start = group.get('startTime')?.value;
  const end = group.get('endTime')?.value;
  if (!start || !end) return null;
  return new Date(end) > new Date(start) ? null : { endBeforeStart: true };
}

export const WATER_BODIES = ['Lake', 'River', 'Sea'];