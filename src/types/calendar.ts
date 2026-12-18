export type Lang = 'es' | 'en';

export type EventCategory = 'mesas' | 'clases' | 'feriados' | 'actividades';

export type HolidaySubtype = 'inamovible' | 'trasladable' | 'no_laborable' | 'institucional';

export interface LocalizedText {
  es: string;
  en: string;
}

export interface FacultyEvent {
  id: string;
  category: 'mesas' | 'clases';
  title: LocalizedText;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  tentative: boolean;
  callLabel?: LocalizedText;
  note?: LocalizedText;
}

export interface Faculty {
  id: string;
  shortName: string;
  tabLabel: LocalizedText;
  name: LocalizedText;
  track?: LocalizedText;
  accentNote?: LocalizedText;
  events: FacultyEvent[];
}

export interface Holiday {
  id: string;
  date: string; // YYYY-MM-DD
  subtype: HolidaySubtype;
  title: LocalizedText;
  tentative: boolean;
  note?: LocalizedText;
}

export interface Activity {
  id: string;
  date: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  title: LocalizedText;
  description: LocalizedText;
  tentative: boolean;
  dateHint?: LocalizedText;
}

export interface TbdActivity {
  id: string;
  title: LocalizedText;
  timing: LocalizedText;
  description?: LocalizedText;
}

export interface CalendarMeta {
  semester: LocalizedText;
  lastUpdated: string;
  readOnlyNotice: LocalizedText;
  disclaimer: LocalizedText;
  months: number[]; // e.g. [3, 4, 5, 6, 7, 8]
  year: number;
}

export interface CalendarDataset {
  meta: CalendarMeta;
  faculties: Faculty[];
  holidays: Holiday[];
  activities: Activity[];
  tbdActivities: TbdActivity[];
}

export interface ResolvedCalendarEvent {
  id: string;
  category: EventCategory;
  title: LocalizedText;
  description?: LocalizedText;
  startDate: string;
  endDate: string;
  tentative: boolean;
  callLabel?: LocalizedText;
  note?: LocalizedText;
  holidaySubtype?: HolidaySubtype;
  source: 'faculty' | 'holiday' | 'activity';
}
