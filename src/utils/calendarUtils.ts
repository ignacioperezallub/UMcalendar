import type {
  CalendarDataset,
  EventCategory,
  Faculty,
  Lang,
  ResolvedCalendarEvent
} from '../types/calendar';
import { MONTH_SHORT_NAMES } from '../i18n/translations';

export interface CalendarCell {
  isoDate: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isWeekend: boolean;
  events: ResolvedCalendarEvent[];
}

/**
 * Parse a YYYY-MM-DD string safely into local year, month (1-12), day without UTC timezone drift.
 */
export function parseIsoDate(isoDate: string): { year: number; month: number; day: number } {
  const [y, m, d] = isoDate.split('-').map(Number);
  return { year: y, month: m, day: d };
}

export function toIsoDate(year: number, month: number, day: number): string {
  const yyyy = String(year).padStart(4, '0');
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Return a Date object constructed strictly in local time at noon to avoid DST/UTC shifts.
 */
export function toLocalNoonDate(isoDate: string): Date {
  const { year, month, day } = parseIsoDate(isoDate);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function addDaysToIso(isoDate: string, days: number): string {
  const date = toLocalNoonDate(isoDate);
  date.setDate(date.getDate() + days);
  return toIsoDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function enumerateDateRange(startIso: string, endIso: string): string[] {
  const dates: string[] = [];
  let cursor = startIso;
  let guard = 0;
  while (cursor <= endIso && guard < 400) {
    dates.push(cursor);
    cursor = addDaysToIso(cursor, 1);
    guard += 1;
  }
  return dates;
}

export function formatDisplayDate(isoDate: string, lang: Lang): string {
  const { year, month, day } = parseIsoDate(isoDate);
  const monthShort = MONTH_SHORT_NAMES[lang][month - 1] ?? '';
  return lang === 'es' ? `${day} ${monthShort} ${year}` : `${monthShort} ${day}, ${year}`;
}

export function formatShortDate(isoDate: string, lang: Lang): string {
  const { month, day } = parseIsoDate(isoDate);
  const monthShort = MONTH_SHORT_NAMES[lang][month - 1] ?? '';
  return lang === 'es' ? `${day} ${monthShort}` : `${monthShort} ${day}`;
}

export function formatDateRange(startIso: string, endIso: string, lang: Lang): string {
  if (startIso === endIso) {
    return formatDisplayDate(startIso, lang);
  }
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  const sep = lang === 'es' ? 'al' : 'to';

  if (start.year === end.year && start.month === end.month) {
    const monthShort = MONTH_SHORT_NAMES[lang][start.month - 1] ?? '';
    return lang === 'es'
      ? `${start.day} ${sep} ${end.day} ${monthShort} ${start.year}`
      : `${monthShort} ${start.day}–${end.day}, ${start.year}`;
  }
  return `${formatShortDate(startIso, lang)} ${sep} ${formatShortDate(endIso, lang)}`;
}

/**
 * Merge a faculty's events with shared university holidays and exchange activities.
 */
export function resolveFacultyEvents(
  dataset: CalendarDataset,
  faculty: Faculty
): ResolvedCalendarEvent[] {
  const facultyEvents: ResolvedCalendarEvent[] = faculty.events.map((ev) => ({
    id: ev.id,
    category: ev.category,
    title: ev.title,
    startDate: ev.startDate,
    endDate: ev.endDate,
    tentative: ev.tentative,
    callLabel: ev.callLabel,
    note: ev.note,
    source: 'faculty'
  }));

  const holidayEvents: ResolvedCalendarEvent[] = dataset.holidays.map((h) => ({
    id: h.id,
    category: 'feriados',
    title: h.title,
    startDate: h.date,
    endDate: h.date,
    tentative: h.tentative,
    note: h.note,
    holidaySubtype: h.subtype,
    source: 'holiday'
  }));

  const activityEvents: ResolvedCalendarEvent[] = dataset.activities.map((act) => ({
    id: act.id,
    category: 'actividades',
    title: act.title,
    description: act.description,
    startDate: act.date,
    endDate: act.endDate ?? act.date,
    tentative: act.tentative,
    note: act.dateHint,
    source: 'activity'
  }));

  return [...facultyEvents, ...holidayEvents, ...activityEvents].sort((a, b) => {
    if (a.startDate !== b.startDate) {
      return a.startDate.localeCompare(b.startDate);
    }
    return getCategoryWeight(a.category) - getCategoryWeight(b.category);
  });
}

function getCategoryWeight(category: EventCategory): number {
  switch (category) {
    case 'feriados':
      return 1;
    case 'actividades':
      return 2;
    case 'clases':
      return 3;
    case 'mesas':
      return 4;
  }
}

/**
 * Determine which category sets the day cell's primary fill color.
 * National/non-working holidays stand out even during an exam week (e.g. May 25 inside May 24-28),
 * while classes/activities/exams show clearly with secondary dots for overlapping items.
 */
export function pickPrimaryEvent(events: ResolvedCalendarEvent[]): ResolvedCalendarEvent | null {
  if (events.length === 0) return null;

  const nonInstitutionalHoliday = events.find(
    (e) => e.category === 'feriados' && e.holidaySubtype !== 'institucional'
  );
  if (nonInstitutionalHoliday) return nonInstitutionalHoliday;

  const singleDayClass = events.find(
    (e) => e.category === 'clases' && e.startDate === e.endDate
  );
  if (singleDayClass) return singleDayClass;

  const activity = events.find((e) => e.category === 'actividades');
  if (activity) return activity;

  const exam = events.find((e) => e.category === 'mesas');
  if (exam) return exam;

  return events[0];
}

/**
 * Index all resolved events by YYYY-MM-DD for quick lookup inside calendar cells.
 */
export function buildDayEventMap(
  events: ResolvedCalendarEvent[],
  visibleCategories: Set<EventCategory>
): Map<string, ResolvedCalendarEvent[]> {
  const map = new Map<string, ResolvedCalendarEvent[]>();

  for (const event of events) {
    if (!visibleCategories.has(event.category)) continue;

    const days = enumerateDateRange(event.startDate, event.endDate);
    for (const dayIso of days) {
      const existing = map.get(dayIso) ?? [];
      existing.push(event);
      map.set(dayIso, existing);
    }
  }

  return map;
}

/**
 * Build a Sunday-first (Dom..Sab) monthly calendar grid matching the FCJS reference PDF.
 */
export function buildMonthGrid(
  year: number,
  month: number,
  dayEventsMap: Map<string, ResolvedCalendarEvent[]>
): CalendarCell[] {
  const firstOfMonth = new Date(year, month - 1, 1, 12, 0, 0, 0);
  const startDayOfWeek = firstOfMonth.getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month, 0, 12, 0, 0, 0).getDate();

  const totalCells = startDayOfWeek + daysInMonth > 35 ? 42 : 35;
  const startGridDate = new Date(year, month - 1, 1 - startDayOfWeek, 12, 0, 0, 0);

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalCells; i += 1) {
    const current = new Date(startGridDate);
    current.setDate(startGridDate.getDate() + i);

    const cellYear = current.getFullYear();
    const cellMonth = current.getMonth() + 1;
    const cellDay = current.getDate();
    const isoDate = toIsoDate(cellYear, cellMonth, cellDay);
    const dayOfWeek = current.getDay();

    cells.push({
      isoDate,
      dayNumber: cellDay,
      inCurrentMonth: cellYear === year && cellMonth === month,
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
      events: dayEventsMap.get(isoDate) ?? []
    });
  }

  return cells;
}

/**
 * Filter events that intersect a specific year/month.
 */
export function getEventsForMonth(
  events: ResolvedCalendarEvent[],
  year: number,
  month: number,
  visibleCategories: Set<EventCategory>
): ResolvedCalendarEvent[] {
  const monthStart = toIsoDate(year, month, 1);
  const lastDay = new Date(year, month, 0, 12, 0, 0, 0).getDate();
  const monthEnd = toIsoDate(year, month, lastDay);

  return events.filter(
    (ev) =>
      visibleCategories.has(ev.category) &&
      ev.startDate <= monthEnd &&
      ev.endDate >= monthStart
  );
}
