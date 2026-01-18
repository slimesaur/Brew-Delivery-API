import {
  DayOfWeek,
  OperatingHours,
  TimeSlot,
} from '@/domain/enterprise/entities/value-objects/operating-hours';
import { Injectable } from '@nestjs/common';

const DAY_MAP: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export interface NextOpenTime {
  date: Date;
  timeSlot: TimeSlot;
}

function slotToMinutes(slot: TimeSlot): { start: number; end: number } {
  return {
    start: slot.startHour * 60 + slot.startMin,
    end: slot.endHour * 60 + slot.endMin,
  };
}

function sortSlotsByStartTime(slots: TimeSlot[]): TimeSlot[] {
  return [...slots].sort((a, b) => {
    const aStart = a.startHour * 60 + a.startMin;
    const bStart = b.startHour * 60 + b.startMin;
    return aStart - bStart;
  });
}

@Injectable()
export class OperatingHoursService {
  isCurrentlyOpen(
    operatingHours: OperatingHours | null | undefined,
    timezone: string = 'America/Sao_Paulo',
    now: Date = new Date(),
  ): boolean {
    if (!operatingHours) {
      return true;
    }

    const localTime = this.getLocalTime(now, timezone);
    const dateStr = this.formatDateStr(localTime);

    if (operatingHours.hasCustomDate(dateStr)) {
      const customSlots = operatingHours.getTimeSlotsForDate(dateStr);
      if (customSlots === null) {
        return false;
      }
      if (customSlots && customSlots.length > 0) {
        return customSlots.some((slot) =>
          this.isWithinTimeSlot(localTime, slot),
        );
      }
    }

    const dayOfWeek = DAY_MAP[localTime.getDay()];
    const daySlots = operatingHours.getTimeSlotsForDay(dayOfWeek);

    if (daySlots === null || daySlots === undefined) {
      return false;
    }

    return daySlots.some((slot) => this.isWithinTimeSlot(localTime, slot));
  }

  getNextOpenTime(
    operatingHours: OperatingHours | null | undefined,
    timezone: string = 'America/Sao_Paulo',
    now: Date = new Date(),
    maxDaysToSearch: number = 14,
  ): NextOpenTime | null {
    if (!operatingHours) {
      return null;
    }

    const localTime = this.getLocalTime(now, timezone);

    for (let daysAhead = 0; daysAhead < maxDaysToSearch; daysAhead++) {
      const checkDate = new Date(localTime);
      checkDate.setDate(checkDate.getDate() + daysAhead);
      checkDate.setHours(0, 0, 0, 0);

      const dateStr = this.formatDateStr(checkDate);
      let timeSlots: TimeSlot[] | null | undefined;

      if (operatingHours.hasCustomDate(dateStr)) {
        timeSlots = operatingHours.getTimeSlotsForDate(dateStr);
      } else {
        const dayOfWeek = DAY_MAP[checkDate.getDay()];
        timeSlots = operatingHours.getTimeSlotsForDay(dayOfWeek);
      }

      if (
        timeSlots === null ||
        timeSlots === undefined ||
        timeSlots.length === 0
      ) {
        continue;
      }

      const sortedSlots = sortSlotsByStartTime(timeSlots);

      if (daysAhead === 0) {
        const result = this.findNextSlotForToday(
          localTime,
          checkDate,
          sortedSlots,
        );
        if (result === 'already_open') {
          return null;
        }
        if (result !== null) {
          return result;
        }

        continue;
      } else {
        const firstSlot = sortedSlots[0];
        const openingTime = new Date(checkDate);
        openingTime.setHours(firstSlot.startHour, firstSlot.startMin, 0, 0);
        return {
          date: openingTime,
          timeSlot: firstSlot,
        };
      }
    }

    return null;
  }

  private findNextSlotForToday(
    localTime: Date,
    checkDate: Date,
    sortedSlots: TimeSlot[],
  ): NextOpenTime | 'already_open' | null {
    const currentMinutes = localTime.getHours() * 60 + localTime.getMinutes();

    for (const slot of sortedSlots) {
      if (this.isWithinTimeSlot(localTime, slot)) {
        return 'already_open';
      }

      const { start: startMinutes, end: endMinutes } = slotToMinutes(slot);

      const isOvernight = endMinutes < startMinutes;

      if (isOvernight) {
        if (currentMinutes < endMinutes) {
          return 'already_open';
        }
        if (currentMinutes < startMinutes) {
          const openingTime = new Date(checkDate);
          openingTime.setHours(slot.startHour, slot.startMin, 0, 0);
          return { date: openingTime, timeSlot: slot };
        }

        if (currentMinutes >= startMinutes) {
          return 'already_open';
        }
      } else {
        if (currentMinutes < startMinutes) {
          const openingTime = new Date(checkDate);
          openingTime.setHours(slot.startHour, slot.startMin, 0, 0);
          return { date: openingTime, timeSlot: slot };
        }

        if (currentMinutes >= endMinutes) {
          continue;
        }
      }
    }

    return null;
  }

  private getLocalTime(date: Date, timezone: string): Date {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

    const parts = formatter.formatToParts(date);
    const getPart = (type: string) =>
      parts.find((p) => p.type === type)?.value || '0';

    return new Date(
      parseInt(getPart('year')),
      parseInt(getPart('month')) - 1,
      parseInt(getPart('day')),
      parseInt(getPart('hour')),
      parseInt(getPart('minute')),
      parseInt(getPart('second')),
    );
  }

  private formatDateStr(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private isWithinTimeSlot(currentTime: Date, slot: TimeSlot): boolean {
    const currentMinutes =
      currentTime.getHours() * 60 + currentTime.getMinutes();
    const startMinutes = slot.startHour * 60 + slot.startMin;
    const endMinutes = slot.endHour * 60 + slot.endMin;

    if (endMinutes < startMinutes) {
      return currentMinutes >= startMinutes || currentMinutes < endMinutes;
    }

    return currentMinutes >= startMinutes && currentMinutes < endMinutes;
  }
}
