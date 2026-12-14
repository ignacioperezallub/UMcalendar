import { Sparkles } from 'lucide-react';
import type { Lang, TbdActivity } from '../types/calendar';
import { UI_TEXT } from '../i18n/translations';

interface TbdActivitiesProps {
  activities: TbdActivity[];
  lang: Lang;
}

export function TbdActivities({ activities, lang }: TbdActivitiesProps) {
  const t = UI_TEXT[lang];

  return (
    <section className="tbd-section" aria-label={t.tbdHeading}>
      <div className="tbd-header">
        <div className="tbd-title-wrap">
          <Sparkles size={18} className="tbd-icon" aria-hidden="true" />
          <h3 className="tbd-title">{t.tbdHeading}</h3>
        </div>
        <p className="tbd-subtitle">{t.tbdSubtitle}</p>
      </div>

      <div className="tbd-grid">
        {activities.map((item) => (
          <article key={item.id} className="tbd-card">
            <span className="tbd-timing">{item.timing[lang]}</span>
            <h4 className="tbd-card-title">{item.title[lang]}</h4>
            {item.description && (
              <p className="tbd-card-desc">{item.description[lang]}</p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
