import { CalendarPlus, Info } from 'lucide-react';
import type { EventCategory, Faculty, Lang, ResolvedCalendarEvent } from '../types/calendar';
import {
  CATEGORY_LABELS,
  HOLIDAY_SUBTYPE_LABELS,
  MONTH_NAMES,
  UI_TEXT
} from '../i18n/translations';
import { formatDateRange, getEventsForMonth } from '../utils/calendarUtils';
import { downloadIcsFile, generateIcsContent } from '../utils/icsExport';

interface ScheduleListViewProps {
  year: number;
  months: number[];
  lang: Lang;
  faculty: Faculty;
  events: ResolvedCalendarEvent[];
  visibleCategories: Set<EventCategory>;
}

export function ScheduleListView({
  year,
  months,
  lang,
  faculty,
  events,
  visibleCategories
}: ScheduleListViewProps) {
  const t = UI_TEXT[lang];

  const handleExportSingle = (event: ResolvedCalendarEvent) => {
    const ics = generateIcsContent([event], faculty, lang);
    downloadIcsFile(`${event.id}.ics`, ics);
  };

  return (
    <div className="list-view-container">
      {months.map((m) => {
        const monthEvents = getEventsForMonth(events, year, m, visibleCategories);
        return (
          <section key={m} className="list-month-section">
            <div className="list-month-header">
              <h3 className="list-month-title">{MONTH_NAMES[lang][m - 1]}</h3>
              <span className="list-month-year">{year}</span>
            </div>

            {monthEvents.length === 0 ? (
              <p className="list-empty-msg">{t.noEventsInMonth}</p>
            ) : (
              <div className="list-events-stack">
                {monthEvents.map((event) => (
                  <article key={`${m}-${event.id}`} className={`list-event-card border-${event.category}`}>
                    <div className="list-event-date-col">
                      <span className="list-event-dates">
                        {formatDateRange(event.startDate, event.endDate, lang)}
                      </span>
                      <span className={`category-chip cat-bg-${event.category}`}>
                        {CATEGORY_LABELS[event.category][lang]}
                      </span>
                    </div>

                    <div className="list-event-body">
                      <div className="list-event-title-row">
                        <h4 className="list-event-title">{event.title[lang]}</h4>
                        <span
                          className={`status-chip ${
                            event.tentative ? 'is-tentative' : 'is-confirmed'
                          }`}
                        >
                          {event.tentative ? t.tentativeBadge : t.confirmedBadge}
                        </span>
                      </div>

                      {(event.callLabel || event.holidaySubtype) && (
                        <p className="list-event-submeta">
                          {event.callLabel
                            ? event.callLabel[lang]
                            : event.holidaySubtype
                              ? HOLIDAY_SUBTYPE_LABELS[event.holidaySubtype][lang]
                              : ''}
                        </p>
                      )}

                      {event.description && (
                        <p className="list-event-desc">{event.description[lang]}</p>
                      )}

                      {event.note && (
                        <p className="list-event-note">
                          <Info size={13} aria-hidden="true" />
                          <span>{event.note[lang]}</span>
                        </p>
                      )}
                    </div>

                    <div className="list-event-actions">
                      <button
                        type="button"
                        className="mini-ics-btn"
                        onClick={() => handleExportSingle(event)}
                        title={t.exportEventIcs}
                      >
                        <CalendarPlus size={14} aria-hidden="true" />
                        <span>.ics</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
