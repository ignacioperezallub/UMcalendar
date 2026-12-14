import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  Check,
  Download,
  Filter,
  List,
  Share2
} from 'lucide-react';
import rawDataset from './data/calendarData.json';
import type { CalendarDataset, EventCategory, Lang } from './types/calendar';
import { CATEGORY_LABELS, UI_TEXT } from './i18n/translations';
import {
  buildDayEventMap,
  formatShortDate,
  getEventsForMonth,
  resolveFacultyEvents
} from './utils/calendarUtils';
import { downloadIcsFile, generateIcsContent } from './utils/icsExport';
import { Header } from './components/Header';
import { FacultyTabs } from './components/FacultyTabs';
import { CalendarGrid } from './components/CalendarGrid';
import { SidebarNotes } from './components/SidebarNotes';
import { ScheduleListView } from './components/ScheduleListView';
import { TbdActivities } from './components/TbdActivities';

const dataset = rawDataset as CalendarDataset;
const ALL_CATEGORIES: EventCategory[] = ['mesas', 'clases', 'feriados', 'actividades'];

function getInitialLang(): Lang {
  const params = new URLSearchParams(window.location.search);
  const qLang = params.get('lang');
  if (qLang === 'en' || qLang === 'es') return qLang;
  return navigator.language.toLowerCase().startsWith('en') ? 'en' : 'es';
}

function getInitialFacultyId(): string {
  const params = new URLSearchParams(window.location.search);
  const qFaculty = params.get('faculty');
  if (qFaculty && dataset.faculties.some((f) => f.id === qFaculty)) {
    return qFaculty;
  }
  return dataset.faculties[0].id;
}

function getInitialMonth(): number {
  const params = new URLSearchParams(window.location.search);
  const qMonth = Number(params.get('month'));
  if (dataset.meta.months.includes(qMonth)) {
    return qMonth;
  }
  return dataset.meta.months[0];
}

function getInitialView(): 'calendar' | 'list' {
  const params = new URLSearchParams(window.location.search);
  return params.get('view') === 'list' ? 'list' : 'calendar';
}

export function App() {
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [facultyId, setFacultyId] = useState<string>(getInitialFacultyId);
  const [activeMonth, setActiveMonth] = useState<number>(getInitialMonth);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>(getInitialView);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [examsOnly, setExamsOnly] = useState<boolean>(false);
  const [activeCategories, setActiveCategories] = useState<Set<EventCategory>>(
    () => new Set(ALL_CATEGORIES)
  );
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const t = UI_TEXT[lang];

  const selectedFaculty = useMemo(
    () => dataset.faculties.find((f) => f.id === facultyId) ?? dataset.faculties[0],
    [facultyId]
  );

  // Sync URL query params for shareable faculty + language links
  useEffect(() => {
    const params = new URLSearchParams();
    params.set('faculty', selectedFaculty.id);
    params.set('lang', lang);
    params.set('month', String(activeMonth));
    params.set('view', viewMode);
    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', nextUrl);
  }, [selectedFaculty.id, lang, activeMonth, viewMode]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const effectiveCategories = useMemo(() => {
    if (examsOnly) {
      return new Set<EventCategory>(['mesas']);
    }
    return activeCategories;
  }, [examsOnly, activeCategories]);

  const resolvedEvents = useMemo(
    () => resolveFacultyEvents(dataset, selectedFaculty),
    [selectedFaculty]
  );

  const dayEventsMap = useMemo(
    () => buildDayEventMap(resolvedEvents, effectiveCategories),
    [resolvedEvents, effectiveCategories]
  );

  const monthEvents = useMemo(
    () =>
      getEventsForMonth(
        resolvedEvents,
        dataset.meta.year,
        activeMonth,
        effectiveCategories
      ),
    [resolvedEvents, activeMonth, effectiveCategories]
  );

  const selectedDayEvents = useMemo(() => {
    if (!selectedDate) return [];
    return dayEventsMap.get(selectedDate) ?? [];
  }, [dayEventsMap, selectedDate]);

  // Quick faculty stats
  const examCount = useMemo(
    () => selectedFaculty.events.filter((ev) => ev.category === 'mesas').length,
    [selectedFaculty]
  );

  const classStartEvents = useMemo(
    () =>
      selectedFaculty.events.filter(
        (ev) => ev.category === 'clases' && /inicio|inician/i.test(ev.title.es)
      ),
    [selectedFaculty]
  );

  const classEndEvent = useMemo(
    () =>
      selectedFaculty.events.find(
        (ev) =>
          ev.category === 'clases' &&
          /fin|finaliza|finalizan|cierre/i.test(ev.title.es)
      ),
    [selectedFaculty]
  );

  const handleSelectFaculty = (nextId: string) => {
    setFacultyId(nextId);
    setSelectedDate(null);
  };

  const handleSelectMonth = (nextMonth: number) => {
    setActiveMonth(nextMonth);
    setSelectedDate(null);
  };

  const handleSelectDate = (isoDate: string) => {
    setSelectedDate((prev) => (prev === isoDate ? null : isoDate));
  };

  const handleToggleCategory = (cat: EventCategory) => {
    if (examsOnly) {
      setExamsOnly(false);
    }
    setActiveCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) {
        if (next.size > 1) {
          next.delete(cat);
        }
      } else {
        next.add(cat);
      }
      return next;
    });
  };

  const handleToggleExamsOnly = () => {
    setExamsOnly((prev) => !prev);
  };

  const handleExportFaculty = () => {
    const ics = generateIcsContent(resolvedEvents, selectedFaculty, lang);
    downloadIcsFile(`UM-2027-${selectedFaculty.id}.ics`, ics);
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts; fail quietly.
    }
  };

  return (
    <div className="app-shell">
      <Header
        lang={lang}
        semesterLabel={dataset.meta.semester[lang]}
        onToggleLang={setLang}
      />

      <main className="container main-content">
        <div className="disclaimer-banner" role="note">
          <AlertTriangle size={18} className="disclaimer-icon" aria-hidden="true" />
          <p>{dataset.meta.disclaimer[lang]}</p>
        </div>

        <FacultyTabs
          faculties={dataset.faculties}
          selectedId={selectedFaculty.id}
          lang={lang}
          onSelectFaculty={handleSelectFaculty}
        />

        <section className="faculty-card" aria-label={selectedFaculty.name[lang]}>
          <div className="faculty-card-top">
            <div className="faculty-heading-group">
              <h2 className="faculty-full-name">{selectedFaculty.name[lang]}</h2>
              {selectedFaculty.track && (
                <p className="faculty-track-subtitle">{selectedFaculty.track[lang]}</p>
              )}
            </div>

            <div className="faculty-actions">
              <button
                type="button"
                className="action-btn"
                onClick={handleCopyShareLink}
              >
                {copiedLink ? <Check size={15} /> : <Share2 size={15} />}
                <span>{copiedLink ? t.shareLinkCopied : t.copyShareLink}</span>
              </button>
              <button
                type="button"
                className="action-btn is-primary"
                onClick={handleExportFaculty}
              >
                <Download size={15} aria-hidden="true" />
                <span>{t.exportFacultyIcs}</span>
              </button>
            </div>
          </div>

          <div className="faculty-stats-row">
            <div className="stat-pill">
              <span className="stat-label">{t.summaryExamsCount}</span>
              <span className="stat-value">{examCount}</span>
            </div>
            <div className="stat-pill">
              <span className="stat-label">{t.summaryClassStart}</span>
              <span className="stat-value">
                {classStartEvents.length > 0
                  ? classStartEvents
                      .map((ev) => formatShortDate(ev.startDate, lang))
                      .join(' / ')
                  : t.summaryNotApplicable}
              </span>
            </div>
            <div className="stat-pill">
              <span className="stat-label">{t.summaryClassEnd}</span>
              <span className="stat-value">
                {classEndEvent
                  ? formatShortDate(classEndEvent.startDate, lang)
                  : t.summaryNotApplicable}
              </span>
            </div>
          </div>

          <div className="controls-toolbar">
            <div className="filter-chips-group">
              <button
                type="button"
                className={`exams-only-toggle ${examsOnly ? 'is-active' : ''}`}
                onClick={handleToggleExamsOnly}
                aria-pressed={examsOnly}
              >
                <Filter size={13} aria-hidden="true" />
                <span>{t.examsOnly}</span>
              </button>

              {ALL_CATEGORIES.map((cat) => {
                const isActive = effectiveCategories.has(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-chip ${isActive ? `is-active cat-bg-${cat}` : ''}`}
                    onClick={() => handleToggleCategory(cat)}
                    aria-pressed={isActive}
                  >
                    {CATEGORY_LABELS[cat][lang]}
                  </button>
                );
              })}
            </div>

            <div className="view-mode-switch" role="group" aria-label="View mode">
              <button
                type="button"
                className={`view-mode-btn ${viewMode === 'calendar' ? 'is-active' : ''}`}
                onClick={() => setViewMode('calendar')}
                aria-pressed={viewMode === 'calendar'}
              >
                <CalendarDays size={15} aria-hidden="true" />
                <span>{t.viewCalendar}</span>
              </button>
              <button
                type="button"
                className={`view-mode-btn ${viewMode === 'list' ? 'is-active' : ''}`}
                onClick={() => setViewMode('list')}
                aria-pressed={viewMode === 'list'}
              >
                <List size={15} aria-hidden="true" />
                <span>{t.viewList}</span>
              </button>
            </div>
          </div>
        </section>

        {viewMode === 'calendar' ? (
          <div className="calendar-workspace">
            <CalendarGrid
              year={dataset.meta.year}
              month={activeMonth}
              months={dataset.meta.months}
              lang={lang}
              dayEventsMap={dayEventsMap}
              selectedDate={selectedDate}
              onSelectMonth={handleSelectMonth}
              onSelectDate={handleSelectDate}
            />

            <SidebarNotes
              lang={lang}
              year={dataset.meta.year}
              month={activeMonth}
              faculty={selectedFaculty}
              monthEvents={monthEvents}
              selectedDate={selectedDate}
              selectedDayEvents={selectedDayEvents}
              activeCategories={effectiveCategories}
              onToggleCategory={handleToggleCategory}
              onClearSelectedDate={() => setSelectedDate(null)}
            />
          </div>
        ) : (
          <ScheduleListView
            year={dataset.meta.year}
            months={dataset.meta.months}
            lang={lang}
            faculty={selectedFaculty}
            events={resolvedEvents}
            visibleCategories={effectiveCategories}
          />
        )}

        <TbdActivities activities={dataset.tbdActivities} lang={lang} />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>{t.footerReadOnly}</p>
          <p>
            {t.footerUpdated} <strong>{dataset.meta.lastUpdated}</strong> ·{' '}
            {t.footerEditableHint}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
