import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.resolve(__dirname, '../src/data/calendarData.json');

const EXPECTED_FACULTY_IDS = ['fcjs', 'faud-arq', 'faud-diseno', 'fi', 'fcs', 'fce', 'fcm'];
const OFFICIAL_ACRONYMS = new Set(['FCJS', 'FAUD', 'FI', 'FCS', 'FCE', 'FCM']);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function isValidIsoDate(iso) {
  if (!ISO_DATE_RE.test(iso)) return false;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0, 0);
  return dt.getFullYear() === y && dt.getMonth() + 1 === m && dt.getDate() === d;
}

function checkLocalizedText(obj, label) {
  assert(obj && typeof obj === 'object', `${label}: missing localized object`);
  assert(typeof obj.es === 'string' && obj.es.trim().length > 0, `${label}: empty 'es'`);
  assert(typeof obj.en === 'string' && obj.en.trim().length > 0, `${label}: empty 'en'`);
}

function addOneDay(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0, 0);
  dt.setDate(dt.getDate() + 1);
  return [
    String(dt.getFullYear()).padStart(4, '0'),
    String(dt.getMonth() + 1).padStart(2, '0'),
    String(dt.getDate()).padStart(2, '0')
  ].join('');
}

const raw = fs.readFileSync(dataPath, 'utf8');
const dataset = JSON.parse(raw);

assert(dataset.meta && typeof dataset.meta === 'object', 'Missing meta');
checkLocalizedText(dataset.meta.semester, 'meta.semester');
checkLocalizedText(dataset.meta.disclaimer, 'meta.disclaimer');
assert(isValidIsoDate(dataset.meta.lastUpdated), 'meta.lastUpdated invalid ISO date');

assert(Array.isArray(dataset.faculties), 'faculties must be an array');
assert(
  dataset.faculties.length === EXPECTED_FACULTY_IDS.length,
  `Expected ${EXPECTED_FACULTY_IDS.length} faculties, found ${dataset.faculties.length}`
);

const seenIds = new Set();
let totalFacultyEvents = 0;

for (const expectedId of EXPECTED_FACULTY_IDS) {
  const fac = dataset.faculties.find((f) => f.id === expectedId);
  assert(fac, `Missing required faculty: ${expectedId}`);
  assert(
    OFFICIAL_ACRONYMS.has(fac.shortName),
    `faculty.${fac.id}.shortName must be an official UM acronym, got '${fac.shortName}'`
  );
  checkLocalizedText(fac.tabLabel, `faculty.${fac.id}.tabLabel`);
  checkLocalizedText(fac.name, `faculty.${fac.id}.name`);
  if (fac.track) {
    checkLocalizedText(fac.track, `faculty.${fac.id}.track`);
  }
  assert(Array.isArray(fac.events) && fac.events.length > 0, `faculty.${fac.id} has no events`);

  for (const ev of fac.events) {
    assert(!seenIds.has(ev.id), `Duplicate event id: ${ev.id}`);
    seenIds.add(ev.id);
    assert(ev.category === 'mesas' || ev.category === 'clases', `Invalid category on ${ev.id}`);
    checkLocalizedText(ev.title, `event.${ev.id}.title`);
    if (ev.callLabel) checkLocalizedText(ev.callLabel, `event.${ev.id}.callLabel`);
    if (ev.note) checkLocalizedText(ev.note, `event.${ev.id}.note`);
    assert(isValidIsoDate(ev.startDate), `Invalid startDate on ${ev.id}: ${ev.startDate}`);
    assert(isValidIsoDate(ev.endDate), `Invalid endDate on ${ev.id}: ${ev.endDate}`);
    assert(ev.startDate <= ev.endDate, `startDate > endDate on ${ev.id}`);
    assert(typeof ev.tentative === 'boolean', `tentative must be boolean on ${ev.id}`);
    totalFacultyEvents += 1;
  }
}

assert(Array.isArray(dataset.holidays) && dataset.holidays.length >= 11, 'Missing holidays');
for (const h of dataset.holidays) {
  assert(!seenIds.has(h.id), `Duplicate holiday id: ${h.id}`);
  seenIds.add(h.id);
  checkLocalizedText(h.title, `holiday.${h.id}.title`);
  assert(isValidIsoDate(h.date), `Invalid holiday date on ${h.id}: ${h.date}`);
  assert(typeof h.tentative === 'boolean', `tentative must be boolean on ${h.id}`);
}

assert(Array.isArray(dataset.activities) && dataset.activities.length >= 9, 'Missing activities');
for (const act of dataset.activities) {
  assert(!seenIds.has(act.id), `Duplicate activity id: ${act.id}`);
  seenIds.add(act.id);
  checkLocalizedText(act.title, `activity.${act.id}.title`);
  checkLocalizedText(act.description, `activity.${act.id}.description`);
  assert(isValidIsoDate(act.date), `Invalid activity date on ${act.id}: ${act.date}`);
  if (act.endDate) {
    assert(isValidIsoDate(act.endDate), `Invalid activity endDate on ${act.id}`);
    assert(act.date <= act.endDate, `activity date > endDate on ${act.id}`);
  }
  assert(typeof act.tentative === 'boolean', `tentative must be boolean on ${act.id}`);
}

assert(Array.isArray(dataset.tbdActivities) && dataset.tbdActivities.length >= 3, 'Missing tbdActivities');
for (const tbd of dataset.tbdActivities) {
  checkLocalizedText(tbd.title, `tbd.${tbd.id}.title`);
  checkLocalizedText(tbd.timing, `tbd.${tbd.id}.timing`);
}

// Verify RFC 5545 exclusive DTEND sanity check on a multi-day range
const sampleEndCheck = addOneDay('2027-06-30');
assert(sampleEndCheck === '20270701', `Expected 20270701, got ${sampleEndCheck}`);

console.log(
  `Validation OK: ${dataset.faculties.length} faculties, ${totalFacultyEvents} faculty events, ${dataset.holidays.length} holidays, ${dataset.activities.length} activities, ${dataset.tbdActivities.length} TBD items.`
);
