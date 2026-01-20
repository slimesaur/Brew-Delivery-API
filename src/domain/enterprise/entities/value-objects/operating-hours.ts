import { ValueObject } from '@/core/entities/value-object';

export interface TimeSlot {
  startHour: number; // 0-23
  startMin: number; // 0-59
  endHour: number; // 0-23
  endMin: number; // 0-59
}

export type DayOfWeek = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

export type DaySchedule = TimeSlot[] | null;

export interface DaysOfWeek {
  sun?: DaySchedule;
  mon?: DaySchedule;
  tue?: DaySchedule;
  wed?: DaySchedule;
  thu?: DaySchedule;
  fri?: DaySchedule;
  sat?: DaySchedule;
}

export interface OperatingHoursProps {
  daysOfWeek: DaysOfWeek;
  custom?: Record<string, DaySchedule>; // "2026-01-18" -> DaySchedule
}

export class OperatingHours extends ValueObject<OperatingHoursProps> {
  static create(props: OperatingHoursProps): OperatingHours {
    return new OperatingHours(props);
  }

  static fromJSON(json: unknown): OperatingHours | null {
    if (!json || typeof json !== 'object') {
      return null;
    }

    const data = json as Record<string, unknown>;

    if (!data.daysOfWeek || typeof data.daysOfWeek !== 'object') {
      return null;
    }

    return OperatingHours.create({
      daysOfWeek: data.daysOfWeek as DaysOfWeek,
      custom: (data.custom as Record<string, DaySchedule>) ?? undefined,
    });
  }

  get daysOfWeek(): DaysOfWeek {
    return this.props.daysOfWeek;
  }

  get custom(): Record<string, DaySchedule> | undefined {
    return this.props.custom;
  }

  /**
   * Get all time slots for a day of the week.
   * Returns null if closed, undefined if not configured.
   */
  getTimeSlotsForDay(day: DayOfWeek): TimeSlot[] | null | undefined {
    const schedule = this.props.daysOfWeek[day];
    if (schedule === undefined) {
      return undefined;
    }
    if (schedule === null || schedule.length === 0) {
      return null;
    }
    return schedule;
  }

  /**
   * Get all time slots for a specific date.
   * Returns null if explicitly closed, undefined if no custom date.
   */
  getTimeSlotsForDate(dateStr: string): TimeSlot[] | null | undefined {
    const schedule = this.props.custom?.[dateStr];
    if (schedule === undefined) {
      return undefined;
    }
    if (schedule === null || schedule.length === 0) {
      return null;
    }
    return schedule;
  }

  hasCustomDate(dateStr: string): boolean {
    return this.props.custom !== undefined && dateStr in this.props.custom;
  }
}
