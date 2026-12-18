import type { EventCategory, HolidaySubtype, Lang } from '../types/calendar';

export const MONTH_NAMES: Record<Lang, string[]> = {
  es: [
    'ENERO',
    'FEBRERO',
    'MARZO',
    'ABRIL',
    'MAYO',
    'JUNIO',
    'JULIO',
    'AGOSTO',
    'SEPTIEMBRE',
    'OCTUBRE',
    'NOVIEMBRE',
    'DICIEMBRE'
  ],
  en: [
    'JANUARY',
    'FEBRUARY',
    'MARCH',
    'APRIL',
    'MAY',
    'JUNE',
    'JULY',
    'AUGUST',
    'SEPTEMBER',
    'OCTOBER',
    'NOVEMBER',
    'DECEMBER'
  ]
};

export const MONTH_SHORT_NAMES: Record<Lang, string[]> = {
  es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
};

export const WEEKDAY_NAMES: Record<Lang, string[]> = {
  es: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
};

export const CATEGORY_LABELS: Record<EventCategory, Record<Lang, string>> = {
  mesas: {
    es: 'Mesas / Llamados',
    en: 'Exam Boards / Calls'
  },
  clases: {
    es: 'Clases / Períodos',
    en: 'Classes / Terms'
  },
  feriados: {
    es: 'Feriados',
    en: 'Holidays'
  },
  actividades: {
    es: 'Actividades',
    en: 'Activities'
  }
};

export const HOLIDAY_SUBTYPE_LABELS: Record<HolidaySubtype, Record<Lang, string>> = {
  inamovible: {
    es: 'Feriado inamovible',
    en: 'Fixed national holiday'
  },
  trasladable: {
    es: 'Feriado trasladable',
    en: 'Movable holiday'
  },
  no_laborable: {
    es: 'Día no laborable',
    en: 'Non-working day'
  },
  institucional: {
    es: 'Feriado institucional UM',
    en: 'UM institutional holiday'
  }
};

export const UI_TEXT = {
  es: {
    pageTitle: 'Calendario Académico UM 2027 · Intercambistas',
    brandKicker: 'Universidad de Mendoza · Oficina de Intercambistas',
    brandTitle: 'Calendario Académico 2027',
    selectFacultyLabel: 'Elegí tu facultad',
    facultyTabHint: 'Cada facultad tiene su propio calendario de mesas, llamados e inicio de clases',
    viewCalendar: 'Vista Calendario',
    viewList: 'Vista Lista',
    examsOnly: 'Solo mesas y llamados',
    exportFacultyIcs: 'Exportar facultad (.ics)',
    exportEventIcs: 'Agregar al calendario (.ics)',
    referencesTitle: 'REFERENCIAS',
    notesTitle: 'NOTAS DEL MES',
    selectedDayTitle: 'DETALLE DEL DÍA',
    clearSelectedDay: 'Ver todo el mes',
    tentativeBadge: '~ Aprox.',
    confirmedBadge: 'Confirmado',
    tentativeLegend: 'Las fechas marcadas con ~ Aprox. son preliminares y pueden ajustarse.',
    allCategories: 'Todas las categorías',
    noEventsInMonth: 'No hay eventos registrados para los filtros seleccionados en este mes.',
    noEventsOnDay: 'Sin eventos programados para este día.',
    prevMonth: 'Mes anterior',
    nextMonth: 'Mes siguiente',
    summaryExamsCount: 'Turnos / Llamados',
    summaryClassStart: 'Inicio de clases',
    summaryClassEnd: 'Fin de cursado',
    summaryNotApplicable: 'Según año/carrera',
    tbdHeading: 'Actividades propuestas sin fecha fija',
    tbdSubtitle: 'Se coordinan durante el semestre según disponibilidad del grupo de intercambio',
    footerUpdated: 'Última actualización de datos:',
    footerEditableHint: 'Datos editables desde src/data/calendarData.json',
    footerReadOnly: 'Portal de Estudiantes de Intercambio · Universidad de Mendoza',
    dateRangeSeparator: 'al',
    shareLinkCopied: 'Enlace copiado',
    copyShareLink: 'Copiar enlace de esta facultad'
  },
  en: {
    pageTitle: 'UM Academic Calendar 2027 · Exchange Students',
    brandKicker: 'Universidad de Mendoza · Exchange Students Office',
    brandTitle: 'Academic Calendar 2027',
    selectFacultyLabel: 'Choose your school / faculty',
    facultyTabHint: 'Each school has its own exam boards, call windows, and term dates',
    viewCalendar: 'Calendar View',
    viewList: 'List View',
    examsOnly: 'Exams & calls only',
    exportFacultyIcs: 'Export school (.ics)',
    exportEventIcs: 'Add to calendar (.ics)',
    referencesTitle: 'LEGEND',
    notesTitle: 'MONTH NOTES',
    selectedDayTitle: 'SELECTED DAY',
    clearSelectedDay: 'Show full month',
    tentativeBadge: '~ Est.',
    confirmedBadge: 'Confirmed',
    tentativeLegend: 'Dates marked ~ Est. are preliminary and subject to final confirmation.',
    allCategories: 'All categories',
    noEventsInMonth: 'No events match the selected filters for this month.',
    noEventsOnDay: 'No scheduled events on this date.',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    summaryExamsCount: 'Exam Windows',
    summaryClassStart: 'Classes Start',
    summaryClassEnd: 'Classes End',
    summaryNotApplicable: 'Varies by year',
    tbdHeading: 'Proposed Activities (Dates TBD)',
    tbdSubtitle: 'Scheduled during the semester based on exchange student availability',
    footerUpdated: 'Data last updated:',
    footerEditableHint: 'Editable source: src/data/calendarData.json',
    footerReadOnly: 'Exchange Students Portal · Universidad de Mendoza',
    dateRangeSeparator: 'to',
    shareLinkCopied: 'Link copied',
    copyShareLink: 'Copy link to this school'
  }
} as const;
