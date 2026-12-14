import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Lang, ResolvedCalendarEvent } from '../types/calendar';
import { MONTH_NAMES, MONTH_SHORT_NAMES, WEEKDAY_NAMES, UI_TEXT } from '../i18n/translations';
import { buildMonthGrid, pickPrimaryEvent } from '../utils/calendarUtils';

interface CalendarGridProps {
  year: number;
  month: number;
  months: number[];
  lang: Lang;
  dayEventsMap: Map<string, ResolvedCalendarEvent[]>;
  selectedDate: string | null;
  onSelectMonth: (month: number) => void;
  onSelectDate: (isoDate: string) => void;
}

export function CalendarGrid({
  year,
  month,
  months,
  lang,
  dayEventsMap,
  selectedDate,
  onSelectMonth,
  onSelectDate
}: CalendarGridProps) {
  const t = UI_TEXT[lang];
  const cells = buildMonthGrid(year, month, dayEventsMap);
  const currentMonthIdx = months.indexOf(month);
  const canPrev = currentMonthIdx > 0;
  const canNext = currentMonthIdx >= 0 && currentMonthIdx < months.length - 1;

  const handlePrev = () => {
    if (canPrev) onSelectMonth(months[currentMonthIdx - 1]);
  };

  const handleNext = () => {
    if (canNext) onSelectMonth(months[currentMonthIdx + 1]);
  };

  return (
    <div className="calendar-panel">
      <div className="month-switcher-bar">
        <div className="month-pills" role="tablist" aria-label="Month selector">
          {months.map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={m === month}
              className={`month-pill ${m === month ? 'is-active' : ''}`}
              onClick={() => onSelectMonth(m)}
            >
              {MONTH_SHORT_NAMES[lang][m - 1]}
            </button>
          ))}
        </div>

        <div className="month-arrows">
          <button
            type="button"
            className="arrow-btn"
            onClick={handlePrev}
            disabled={!canPrev}
            aria-label={t.prevMonth}
            title={t.prevMonth}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="arrow-btn"
            onClick={handleNext}
            disabled={!canNext}
            aria-label={t.nextMonth}
            title={t.nextMonth}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="month-hero-row">
        <h2 className="month-hero-title">{MONTH_NAMES[lang][month - 1]}</h2>
        <span className="month-hero-year">{year}</span>
      </div>

      <div className="calendar-grid-wrapper">
        <div className="weekday-header-row" role="row">
          {WEEKDAY_NAMES[lang].map((dayName) => (
            <div key={dayName} className="weekday-header-cell" role="columnheader">
              {dayName}
            </div>
          ))}
        </div>

        <div className="calendar-days-grid" role="grid" aria-label={`${MONTH_NAMES[lang][month - 1]} ${year}`}>
          {cells.map((cell) => {
            const primary = pickPrimaryEvent(cell.events);
            const hasEvents = cell.events.length > 0;
            const secondaryEvents = primary
              ? cell.events.filter((e) => e.id !== primary.id)
              : [];
            const isSelected = selectedDate === cell.isoDate;
            const isTentative = cell.events.some((e) => e.tentative);

            const cellClasses = [
              'day-cell',
              cell.inCurrentMonth ? 'in-month' : 'out-month',
              primary ? `cat-bg-${primary.category}` : '',
              hasEvents ? 'has-events' : '',
              isSelected ? 'is-selected' : '',
              isTentative && cell.inCurrentMonth ? 'is-tentative' : ''
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <button
                key={cell.isoDate}
                type="button"
                className={cellClasses}
                onClick={() => onSelectDate(cell.isoDate)}
                aria-label={`${cell.isoDate}${primary ? `: ${primary.title[lang]}` : ''}`}
                aria-pressed={isSelected}
              >
                <div className="day-cell-top">
                  <span className="day-number">{cell.dayNumber}</span>
                  {secondaryEvents.length > 0 && (
                    <div className="secondary-dots" aria-hidden="true">
                      {secondaryEvents.slice(0, 3).map((ev) => (
                        <span
                          key={ev.id}
                          className={`secondary-dot cat-dot-${ev.category}`}
                          title={ev.title[lang]}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {primary && (
                  <div className="day-cell-label-wrap">
                    <span className="day-cell-title">{primary.title[lang]}</span>
                    {secondaryEvents.length > 0 && (
                      <span className="day-extra-count">+{secondaryEvents.length}</span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
