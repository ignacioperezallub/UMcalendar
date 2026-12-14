import { CalendarPlus, Info, RotateCcw } from 'lucide-react';
import type { EventCategory, Faculty, Lang, ResolvedCalendarEvent } from '../types/calendar';
import {
  CATEGORY_LABELS,
  HOLIDAY_SUBTYPE_LABELS,
  MONTH_NAMES,
  UI_TEXT
} from '../i18n/translations';
import { formatDateRange, formatDisplayDate } from '../utils/calendarUtils';
import { downloadIcsFile, generateIcsContent } from '../utils/icsExport';

interface SidebarNotesProps {
  lang: Lang;
  year: number;
  month: number;
  faculty: Faculty;
  monthEvents: ResolvedCalendarEvent[];
  selectedDate: string | null;
  selectedDayEvents: ResolvedCalendarEvent[];
  activeCategories: Set<EventCategory>;
  onToggleCategory: (category: EventCategory) => void;
  onClearSelectedDate: () => void;
}

const REFERENCE_ORDER: EventCategory[] = ['clases', 'mesas', 'feriados', 'actividades'];

export function SidebarNotes({
  lang,
  year,
  month,
  faculty,
  monthEvents,
  selectedDate,
  selectedDayEvents,
  activeCategories,
  onToggleCategory,
  onClearSelectedDate
}: SidebarNotesProps) {
  const t = UI_TEXT[lang];
  const isDayMode = selectedDate !== null;
  const eventsToShow = isDayMode ? selectedDayEvents : monthEvents;

  const handleExportSingle = (event: ResolvedCalendarEvent) => {
    const ics = generateIcsContent([event], faculty, lang);
    downloadIcsFile(`${event.id}.ics`, ics);
  };

  return (
    <aside className="sidebar-column">
      <div className="notes-box">
        <div className="notes-box-header">
          <div>
            <h3 className="notes-box-title">
              {isDayMode ? t.selectedDayTitle : t.notesTitle}
            </h3>
            <p className="notes-box-subtitle">
              {isDayMode
                ? formatDisplayDate(selectedDate, lang)
                : `${MONTH_NAMES[lang][month - 1]} ${year}`}
            </p>
          </div>

          {isDayMode && (
            <button
              type="button"
              className="clear-day-btn"
              onClick={onClearSelectedDate}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t.clearSelectedDay}</span>
            </button>
          )}
        </div>

        <div className="notes-list">
          {eventsToShow.length === 0 ? (
            <p className="notes-empty">
              {isDayMode ? t.noEventsOnDay : t.noEventsInMonth}
            </p>
          ) : (
            eventsToShow.map((event) => (
              <article key={event.id} className={`note-item border-${event.category}`}>
                <div className="note-item-badges">
                  <span className={`category-chip cat-bg-${event.category}`}>
                    {CATEGORY_LABELS[event.category][lang]}
                  </span>
                  <span
                    className={`status-chip ${
                      event.tentative ? 'is-tentative' : 'is-confirmed'
                    }`}
                  >
                    {event.tentative ? t.tentativeBadge : t.confirmedBadge}
                  </span>
                </div>

                <h4 className="note-item-title">{event.title[lang]}</h4>

                <div className="note-item-meta">
                  <span>{formatDateRange(event.startDate, event.endDate, lang)}</span>
                  {event.callLabel && (
                    <span className="note-call-label">· {event.callLabel[lang]}</span>
                  )}
                  {event.holidaySubtype && (
                    <span className="note-call-label">
                      · {HOLIDAY_SUBTYPE_LABELS[event.holidaySubtype][lang]}
                    </span>
                  )}
                </div>

                {event.description && (
                  <p className="note-item-desc">{event.description[lang]}</p>
                )}

                {event.note && (
                  <p className="note-item-extra">
                    <Info size={13} aria-hidden="true" />
                    <span>{event.note[lang]}</span>
                  </p>
                )}

                <button
                  type="button"
                  className="mini-ics-btn"
                  onClick={() => handleExportSingle(event)}
                >
                  <CalendarPlus size={13} aria-hidden="true" />
                  <span>{t.exportEventIcs}</span>
                </button>
              </article>
            ))
          )}
        </div>
      </div>

      <div className="references-box">
        <div className="references-banner">{t.referencesTitle}</div>
        <div className="references-grid">
          {REFERENCE_ORDER.map((cat) => {
            const isActive = activeCategories.has(cat);
            return (
              <button
                key={cat}
                type="button"
                className={`reference-pill cat-bg-${cat} ${isActive ? 'is-active' : 'is-muted'}`}
                onClick={() => onToggleCategory(cat)}
                aria-pressed={isActive}
              >
                {CATEGORY_LABELS[cat][lang].toUpperCase()}
              </button>
            );
          })}
        </div>
        <p className="references-footnote">{t.tentativeLegend}</p>
      </div>
    </aside>
  );
}
