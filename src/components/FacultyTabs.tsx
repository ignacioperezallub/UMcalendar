import type { Faculty, Lang } from '../types/calendar';
import { UI_TEXT } from '../i18n/translations';

interface FacultyTabsProps {
  faculties: Faculty[];
  selectedId: string;
  lang: Lang;
  onSelectFaculty: (facultyId: string) => void;
}

export function FacultyTabs({
  faculties,
  selectedId,
  lang,
  onSelectFaculty
}: FacultyTabsProps) {
  const t = UI_TEXT[lang];

  return (
    <section className="faculty-selector" aria-label={t.selectFacultyLabel}>
      <div className="faculty-selector-header">
        <span className="faculty-selector-label">{t.selectFacultyLabel}</span>
        <span className="faculty-selector-hint">{t.facultyTabHint}</span>
      </div>

      <div className="faculty-tabs" role="tablist" aria-label={t.selectFacultyLabel}>
        {faculties.map((faculty) => {
          const isActive = faculty.id === selectedId;
          return (
            <button
              key={faculty.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`faculty-tab ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectFaculty(faculty.id)}
            >
              <span className="faculty-tab-short">{faculty.shortName}</span>
              {faculty.track && (
                <span className="faculty-tab-track">{faculty.track[lang]}</span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
