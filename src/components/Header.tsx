import { Eye, Globe } from 'lucide-react';
import type { Lang } from '../types/calendar';
import { UI_TEXT } from '../i18n/translations';

interface HeaderProps {
  lang: Lang;
  semesterLabel: string;
  onToggleLang: (lang: Lang) => void;
}

export function Header({ lang, semesterLabel, onToggleLang }: HeaderProps) {
  const t = UI_TEXT[lang];

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand-block">
          <img
            src="/logo-placeholder.svg"
            alt="UM Intercambistas Logo"
            className="brand-logo"
            width={48}
            height={48}
          />
          <div className="brand-text">
            <span className="brand-kicker">{t.brandKicker}</span>
            <div className="brand-title-row">
              <h1 className="brand-title">{t.brandTitle}</h1>
              <span className="semester-pill">{semesterLabel}</span>
            </div>
          </div>
        </div>

        <div className="header-actions">
          <span className="readonly-badge" title={t.footerReadOnly}>
            <Eye size={14} aria-hidden="true" />
            <span>{lang === 'es' ? 'Solo lectura' : 'Read-only'}</span>
          </span>

          <div className="lang-toggle" role="group" aria-label="Language selector">
            <Globe size={14} className="lang-globe" aria-hidden="true" />
            <button
              type="button"
              className={`lang-btn ${lang === 'es' ? 'is-active' : ''}`}
              onClick={() => onToggleLang('es')}
              aria-pressed={lang === 'es'}
            >
              ES
            </button>
            <button
              type="button"
              className={`lang-btn ${lang === 'en' ? 'is-active' : ''}`}
              onClick={() => onToggleLang('en')}
              aria-pressed={lang === 'en'}
            >
              EN
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
