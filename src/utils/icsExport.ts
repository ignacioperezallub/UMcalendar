import type { Faculty, Lang, ResolvedCalendarEvent } from '../types/calendar';
import { addDaysToIso } from './calendarUtils';

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toIcsDateCompact(isoDate: string): string {
  return isoDate.replace(/-/g, '');
}

function foldIcsLine(line: string): string {
  if (line.length <= 75) return line;
  const chunks: string[] = [];
  let remaining = line;
  chunks.push(remaining.slice(0, 75));
  remaining = remaining.slice(75);
  while (remaining.length > 0) {
    chunks.push(' ' + remaining.slice(0, 74));
    remaining = remaining.slice(74);
  }
  return chunks.join('\r\n');
}

function buildVEvent(
  event: ResolvedCalendarEvent,
  lang: Lang,
  facultyName: string,
  dtStamp: string
): string[] {
  const dtStart = toIcsDateCompact(event.startDate);
  // RFC 5545 all-day DTEND is exclusive, so add 1 day after endDate
  const dtEnd = toIcsDateCompact(addDaysToIso(event.endDate, 1));
  const prefix = event.tentative ? (lang === 'es' ? '[Aprox.] ' : '[Est.] ') : '';
  const summary = `${prefix}${event.title[lang]}`;

  const descParts: string[] = [];
  if (event.source === 'faculty') {
    descParts.push(facultyName);
  }
  if (event.callLabel) {
    descParts.push(event.callLabel[lang]);
  }
  if (event.description) {
    descParts.push(event.description[lang]);
  }
  if (event.note) {
    descParts.push(event.note[lang]);
  }
  if (event.tentative) {
    descParts.push(
      lang === 'es'
        ? 'Fecha aproximada sujeta a confirmación oficial.'
        : 'Approximate date subject to official confirmation.'
    );
  }

  const lines = [
    'BEGIN:VEVENT',
    `UID:${event.id}@umcalendar.um.edu.ar`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    foldIcsLine(`SUMMARY:${escapeIcsText(summary)}`),
    foldIcsLine(`DESCRIPTION:${escapeIcsText(descParts.join(' · '))}`),
    `CATEGORIES:${event.category.toUpperCase()}`,
    'END:VEVENT'
  ];

  return lines;
}

export function generateIcsContent(
  events: ResolvedCalendarEvent[],
  faculty: Faculty,
  lang: Lang
): string {
  const now = new Date();
  const dtStamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const facultyLabel = faculty.track
    ? `${faculty.name[lang]} (${faculty.track[lang]})`
    : faculty.name[lang];

  const calendarTitle = faculty.track
    ? `${faculty.shortName} ${faculty.track[lang]}`
    : faculty.shortName;

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Universidad de Mendoza//Intercambistas Calendar 2027//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    foldIcsLine(`X-WR-CALNAME:${escapeIcsText(`UM 2027 - ${calendarTitle}`)}`),
    'X-WR-TIMEZONE:America/Argentina/Mendoza'
  ];

  for (const event of events) {
    lines.push(...buildVEvent(event, lang, facultyLabel, dtStamp));
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

export function downloadIcsFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
