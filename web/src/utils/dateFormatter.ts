/**
 * Enterprise Date & Time Slot Formatter for ServiceHub Web Client
 * Formats dates and time slots into natural, human-friendly bilingual representations (Hindi/English).
 * Prevents raw ISO strings (e.g. "2026-09-28") or raw millisecond/numeric values from confusing users.
 */

export function formatLocalDateToYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatDisplayDateDMY(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return '';
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    const [y, m, d] = dateInput.split('-');
    return `${d}/${m}/${y}`;
  }
  const dateObj = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (!dateObj || isNaN(dateObj.getTime())) return typeof dateInput === 'string' ? dateInput : '';
  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const year = dateObj.getFullYear();
  return `${day}/${month}/${year}`;
}

const NATURAL_MONTH_MAP: Record<string, number> = {
  jan: 0, 'jan.': 0, january: 0, 'जनवरी': 0,
  feb: 1, 'feb.': 1, february: 1, 'फ़रवरी': 1, 'फरवरी': 1,
  mar: 2, 'mar.': 2, march: 2, 'मार्च': 2,
  apr: 3, 'apr.': 3, april: 3, 'अप्रैल': 3,
  may: 4, 'मई': 4,
  jun: 5, 'jun.': 5, june: 5, 'जून': 5,
  jul: 6, 'jul.': 6, july: 6, 'जुलाई': 6,
  aug: 7, 'aug.': 7, august: 7, 'अगस्त': 7,
  sep: 8, 'sep.': 8, sept: 8, september: 8, 'सितंबर': 8, 'सितम्बर': 8,
  oct: 9, 'oct.': 9, october: 9, 'अक्टूबर': 9, 'अक्तूबर': 9,
  nov: 10, 'nov.': 10, november: 10, 'नवंबर': 10, 'नवम्बर': 10,
  dec: 11, 'dec.': 11, december: 11, 'दिसंबर': 11, 'दिसम्बर': 11
};

const NATURAL_DAY_MAP: Record<string, number> = {
  sunday: 0, sun: 0, 'रविवार': 0, 'इतवार': 0, raviwar: 0, itwar: 0,
  monday: 1, mon: 1, 'सोमवार': 1, somwar: 1, somvaar: 1,
  tuesday: 2, tue: 2, 'मंगलवार': 2, mangalwar: 2, mangalvaar: 2,
  wednesday: 3, wed: 3, 'बुधवार': 3, budhwar: 3, budhvaar: 3,
  thursday: 4, thu: 4, 'गुरुवार': 4, 'बृहस्पतिवार': 4, guruwar: 4, veervar: 4,
  friday: 5, fri: 5, 'शुक्रवार': 5, 'जुमा': 5, shukrawar: 5, shukravaar: 5, juma: 5, jumma: 5,
  saturday: 6, sat: 6, 'शनिवार': 6, 'सनीचर': 6, shaniwar: 6, shanivar: 6
};

export function parseNaturalDateString(raw: string): { scheduledDate: string; hasExplicitDate: boolean } {
  if (!raw) {
    return { scheduledDate: formatLocalDateToYMD(new Date()), hasExplicitDate: false };
  }
  const text = raw.trim();
  const lower = text.toLowerCase();
  const now = new Date();

  // 1. Relative keywords
  if (/\b(today|aaj|आज)\b/i.test(lower)) {
    return { scheduledDate: formatLocalDateToYMD(now), hasExplicitDate: true };
  }
  if (/\b(tomorrow|kal|कल)\b/i.test(lower)) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    return { scheduledDate: formatLocalDateToYMD(d), hasExplicitDate: true };
  }
  if (/\b(day after tomorrow|day after|parso|परसों)\b/i.test(lower)) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2);
    return { scheduledDate: formatLocalDateToYMD(d), hasExplicitDate: true };
  }

  // 2. YYYY-MM-DD
  const ymdMatch = lower.match(/\b(202\d)[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\d|3[01])\b/);
  if (ymdMatch) {
    const d = new Date(parseInt(ymdMatch[1], 10), parseInt(ymdMatch[2], 10) - 1, parseInt(ymdMatch[3], 10));
    return { scheduledDate: formatLocalDateToYMD(d), hasExplicitDate: true };
  }

  // 3. DD-MM-YYYY or DD/MM/YYYY
  const dmyMatch = lower.match(/\b(0?[1-9]|[12]\d|3[01])[-/](0?[1-9]|1[0-2])[-/](202\d)\b/);
  if (dmyMatch) {
    const d = new Date(parseInt(dmyMatch[3], 10), parseInt(dmyMatch[2], 10) - 1, parseInt(dmyMatch[1], 10));
    return { scheduledDate: formatLocalDateToYMD(d), hasExplicitDate: true };
  }

  // 4. Day + MonthName (e.g., "2 October", "2nd Oct", "2nd of October", "2 अक्टूबर")
  const monthsPattern = Object.keys(NATURAL_MONTH_MAP).join('|');
  const dayMonthRegex = new RegExp('(?:^|[\\s,])(0?[1-9]|[12]\\d|3[01])(?:st|nd|rd|th)?\\s+(?:of\\s+)?(' + monthsPattern + ')(?:\\s+(202\\d))?(?:$|[\\s,])', 'i');
  const dmMatch = lower.match(dayMonthRegex);
  if (dmMatch) {
    const day = parseInt(dmMatch[1], 10);
    const mIdx = NATURAL_MONTH_MAP[dmMatch[2].toLowerCase()];
    let year = dmMatch[3] ? parseInt(dmMatch[3], 10) : now.getFullYear();
    // If no year specified and month has already passed this year, roll forward to next year
    if (!dmMatch[3] && (mIdx < now.getMonth() || (mIdx === now.getMonth() && day < now.getDate()))) {
      year += 1;
    }
    const d = new Date(year, mIdx, day);
    return { scheduledDate: formatLocalDateToYMD(d), hasExplicitDate: true };
  }

  // 5. MonthName + Day (e.g., "October 2", "Oct 2nd", "अक्टूबर 2")
  const monthDayRegex = new RegExp('(?:^|[\\s,])(' + monthsPattern + ')\\s+(0?[1-9]|[12]\\d|3[01])(?:st|nd|rd|th)?(?:\\s+(202\\d))?(?:$|[\\s,])', 'i');
  const mdMatch = lower.match(monthDayRegex);
  if (mdMatch) {
    const mIdx = NATURAL_MONTH_MAP[mdMatch[1].toLowerCase()];
    const day = parseInt(mdMatch[2], 10);
    let year = mdMatch[3] ? parseInt(mdMatch[3], 10) : now.getFullYear();
    if (!mdMatch[3] && (mIdx < now.getMonth() || (mIdx === now.getMonth() && day < now.getDate()))) {
      year += 1;
    }
    const d = new Date(year, mIdx, day);
    return { scheduledDate: formatLocalDateToYMD(d), hasExplicitDate: true };
  }

  // 5b. Day + Tarikh/Tareekh/तारीख/दिनांक (e.g. "2 tarikh ko", "2 तारीख", "5 tareekh ko", "tarikh 2")
  const tarikhMatch =
    lower.match(/(?:^|[\s,])(?:tarikh|tareekh|तारीख|दिनांक)\s+(0?[1-9]|[12]\d|3[01])(?:$|[\s,])/i) ||
    lower.match(/(?:^|[\s,])(0?[1-9]|[12]\d|3[01])\s*(?:st|nd|rd|th)?\s*(?:tarikh|tareekh|tareek|तारीख|दिनांक)(?:$|[\s,])/i);
  if (tarikhMatch) {
    const day = parseInt(tarikhMatch[1], 10);
    let targetYear = now.getFullYear();
    let targetMonth = now.getMonth();
    if (day < now.getDate()) {
      targetMonth += 1;
      if (targetMonth > 11) {
        targetMonth = 0;
        targetYear += 1;
      }
    }
    const d = new Date(targetYear, targetMonth, day);
    return { scheduledDate: formatLocalDateToYMD(d), hasExplicitDate: true };
  }

  // 5c. Day number + "ko" (e.g. "2 ko plumber book karo", "5 ko") excluding time markers like "2 baje ko"
  const dayKoMatch = lower.match(/(?:^|[\s,])(0?[1-9]|[12]\d|3[01])\s*(?:st|nd|rd|th)?\s*ko\b/i);
  if (dayKoMatch && !lower.match(/\b\d{1,2}\s*(?:am|pm|baje|बजे)\s*ko\b/i)) {
    const day = parseInt(dayKoMatch[1], 10);
    let targetYear = now.getFullYear();
    let targetMonth = now.getMonth();
    if (day < now.getDate()) {
      targetMonth += 1;
      if (targetMonth > 11) {
        targetMonth = 0;
        targetYear += 1;
      }
    }
    const d = new Date(targetYear, targetMonth, day);
    return { scheduledDate: formatLocalDateToYMD(d), hasExplicitDate: true };
  }

  // 6. Day of the Week (e.g. "this Friday", "next Monday", "शुक्रवार", "somwar ko")
  const daysPattern = Object.keys(NATURAL_DAY_MAP).join('|');
  const dowRegex = new RegExp('(?:^|[\\s,])(?:(this|next|coming)\\s+)?(' + daysPattern + ')(?:$|[\\s,])', 'i');
  const dowMatch = lower.match(dowRegex);
  if (dowMatch) {
    const prefix = (dowMatch[1] || '').toLowerCase();
    const targetDay = NATURAL_DAY_MAP[dowMatch[2].toLowerCase()];
    const currentDay = now.getDay();
    let diff = (targetDay - currentDay + 7) % 7;
    if (diff === 0 && prefix === 'next') {
      diff = 7;
    } else if (diff === 0) {
      diff = 0; // Today
    }
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
    return { scheduledDate: formatLocalDateToYMD(d), hasExplicitDate: true };
  }

  return { scheduledDate: formatLocalDateToYMD(now), hasExplicitDate: false };
}

export function parseDateInput(input: string | number | Date | null | undefined): Date | null {
  if (!input) return null;
  if (input instanceof Date) {
    return isNaN(input.getTime()) ? null : input;
  }

  if (typeof input === 'number') {
    const ms = input < 10000000000 ? input * 1000 : input;
    const d = new Date(ms);
    return isNaN(d.getTime()) ? null : d;
  }

  const str = String(input).trim();
  if (!str) return null;

  // Numeric string timestamp
  if (/^\d{10,13}$/.test(str)) {
    const num = parseInt(str, 10);
    const ms = num < 10000000000 ? num * 1000 : num;
    const d = new Date(ms);
    return isNaN(d.getTime()) ? null : d;
  }

  // Handle YYYY-MM-DD
  const ymdMatch = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (ymdMatch) {
    const y = parseInt(ymdMatch[1], 10);
    const m = parseInt(ymdMatch[2], 10) - 1;
    const d = parseInt(ymdMatch[3], 10);
    const dateObj = new Date(y, m, d);
    return isNaN(dateObj.getTime()) ? null : dateObj;
  }

  // Natural language date check
  const natural = parseNaturalDateString(str);
  if (natural.hasExplicitDate) {
    const [y, m, d] = natural.scheduledDate.split('-').map((v) => parseInt(v, 10));
    const dateObj = new Date(y, m - 1, d);
    return isNaN(dateObj.getTime()) ? null : dateObj;
  }

  const parsed = new Date(str);
  return isNaN(parsed.getTime()) ? null : parsed;
}

export function formatHumanFriendlyDate(
  dateInput: string | number | Date | null | undefined,
  lang: 'hi' | 'en' = 'en'
): string {
  const dateObj = parseDateInput(dateInput);
  if (!dateObj) {
    return typeof dateInput === 'string' ? dateInput : '';
  }

  const now = new Date();
  const todayZero = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const targetZero = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate()).getTime();
  const diffDays = Math.round((targetZero - todayZero) / (1000 * 60 * 60 * 24));

  const isHindi = lang === 'hi';

  const hindiDays = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
  const hindiMonths = [
    'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
    'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'
  ];

  const dayOfWeek = dateObj.getDay();
  const dayOfMonth = dateObj.getDate();
  const month = dateObj.getMonth();
  const year = dateObj.getFullYear();

  let relativeSuffix = '';
  if (diffDays === 0) {
    relativeSuffix = isHindi ? ' (आज)' : ' (Today)';
  } else if (diffDays === 1) {
    relativeSuffix = isHindi ? ' (कल)' : ' (Tomorrow)';
  } else if (diffDays === 2) {
    relativeSuffix = isHindi ? ' (परसों)' : ' (Day After)';
  }

  if (isHindi) {
    const dayName = hindiDays[dayOfWeek];
    const monthName = hindiMonths[month];
    return `${dayName}, ${dayOfMonth} ${monthName} ${year}${relativeSuffix}`;
  }

  const englishDaysShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const englishMonthsShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${englishDaysShort[dayOfWeek]}, ${dayOfMonth} ${englishMonthsShort[month]} ${year}${relativeSuffix}`;
}

export function formatHumanFriendlyTimeSlot(slotStr: string, lang: 'hi' | 'en' = 'en'): string {
  if (!slotStr) return '';
  const isHindi = lang === 'hi';

  const convertTo12Hr = (part: string): string => {
    const trimmed = part.trim();
    if (/am|pm/i.test(trimmed)) return trimmed;
    const [hStr, mStr] = trimmed.split(':');
    let h = parseInt(hStr, 10);
    if (isNaN(h)) return trimmed;
    const m = mStr ? mStr.padStart(2, '0') : '00';
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    return `${String(h).padStart(2, '0')}:${m} ${ampm}`;
  };

  if (slotStr.includes('-')) {
    const [start, end] = slotStr.split('-');
    const formattedRange = `${convertTo12Hr(start)} - ${convertTo12Hr(end)}`;

    const firstHour = parseInt(start.trim().split(':')[0], 10);
    if (isNaN(firstHour)) return formattedRange;

    let period = '';
    if (isHindi) {
      if (firstHour >= 5 && firstHour < 12) period = 'सुबह ';
      else if (firstHour >= 12 && firstHour < 16) period = 'दोपहर ';
      else if (firstHour >= 16 && firstHour < 20) period = 'शाम ';
      else period = 'रात ';
      return `${period}${formattedRange}`;
    }

    if (firstHour >= 5 && firstHour < 12) period = ' (Morning)';
    else if (firstHour >= 12 && firstHour < 16) period = ' (Afternoon)';
    else if (firstHour >= 16 && firstHour < 20) period = ' (Evening)';
    else period = ' (Night)';
    return `${formattedRange}${period}`;
  }

  return convertTo12Hr(slotStr);
}

export function formatFriendlySchedule(
  dateInput: string | number | Date | null | undefined,
  slotStr: string,
  lang: 'hi' | 'en' = 'en'
): string {
  const friendlyDate = formatHumanFriendlyDate(dateInput, lang);
  const friendlySlot = formatHumanFriendlyTimeSlot(slotStr, lang);
  return `${friendlyDate} • ${friendlySlot}`;
}

/**
 * Enterprise Speech Sanitizer for Web Speech API (TTS)
 * Eliminates browser TTS pronunciation bugs:
 * - Prevents raw ISO dates (e.g. 2026-09-28) from being spoken as "20 million" (English) or "2 crore" (Hindi)
 * - Converts 24-hr time ranges (e.g. 14:00 - 15:00) to natural bilingual spoken phrases ("दोपहर 2 बजे से 3 बजे तक" / "2:00 PM to 3:00 PM")
 * - Converts Rupee symbols (₹618) to spoken currency words ("618 रुपये" / "618 rupees")
 * - Converts standalone years (2026) to words ("दो हज़ार छब्बीस" / "twenty twenty-six")
 * - Strips emojis and cleans markdown bullets without destroying hyphenated words or dates
 */
export function sanitizeTextForSpeech(rawText: string, isHindi: boolean): string {
  if (!rawText) return '';

  const hindiMonthNames = [
    'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
    'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'
  ];
  const englishMonthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const hindiYearWords: Record<string, string> = {
    '2024': 'दो हज़ार चौबीस',
    '2025': 'दो हज़ार पच्चीस',
    '2026': 'दो हज़ार छब्बीस',
    '2027': 'दो हज़ार सत्ताईस',
    '2028': 'दो हज़ार अट्ठाईस',
    '2029': 'दो हज़ार उनतीस',
    '2030': 'दो हज़ार तीस',
  };

  const englishYearWords: Record<string, string> = {
    '2024': 'twenty twenty-four',
    '2025': 'twenty twenty-five',
    '2026': 'twenty twenty-six',
    '2027': 'twenty twenty-seven',
    '2028': 'twenty twenty-eight',
    '2029': 'twenty twenty-nine',
    '2030': 'twenty thirty',
  };

  let text = rawText;

  // 1. Convert Currency: ₹618 -> "618 रुपये" / "618 rupees"
  text = text.replace(/₹\s*([0-9,]+)/g, (_m, amt) => (isHindi ? `${amt} रुपये` : `${amt} rupees`));

  // 2. Convert Time Slots like "14:00 - 15:00" or "09:00 - 10:00" or "14:00-15:00"
  text = text.replace(/\b(\d{1,2}):(\d{2})\s*[-–—to]+\s*(\d{1,2}):(\d{2})\b/gi, (_m, h1Str, m1Str, h2Str, m2Str) => {
    const h1 = parseInt(h1Str, 10);
    const h2 = parseInt(h2Str, 10);
    const m1 = parseInt(m1Str, 10);
    const m2 = parseInt(m2Str, 10);

    const period1 = h1 >= 12 ? 'PM' : 'AM';
    const period2 = h2 >= 12 ? 'PM' : 'AM';
    const h1_12 = h1 % 12 === 0 ? 12 : h1 % 12;
    const h2_12 = h2 % 12 === 0 ? 12 : h2 % 12;

    if (isHindi) {
      let hindiPeriod = 'सुबह';
      if (h1 >= 12 && h1 < 16) hindiPeriod = 'दोपहर';
      else if (h1 >= 16 && h1 < 20) hindiPeriod = 'शाम';
      else if (h1 >= 20 || h1 < 5) hindiPeriod = 'रात';

      const time1 = m1 > 0 ? `${h1_12}:${m1Str}` : `${h1_12}`;
      const time2 = m2 > 0 ? `${h2_12}:${m2Str}` : `${h2_12}`;
      return `${hindiPeriod} ${time1} बजे से ${time2} बजे तक`;
    } else {
      const time1 = m1 > 0 ? `${h1_12}:${m1Str} ${period1}` : `${h1_12}:00 ${period1}`;
      const time2 = m2 > 0 ? `${h2_12}:${m2Str} ${period2}` : `${h2_12}:00 ${period2}`;
      return `${time1} to ${time2}`;
    }
  });

  // 3. Convert ISO Dates: YYYY-MM-DD (e.g. 2026-09-28)
  text = text.replace(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g, (_m, yStr, mStr, dStr) => {
    const y = yStr;
    const m = parseInt(mStr, 10) - 1;
    const d = parseInt(dStr, 10);

    if (m >= 0 && m < 12) {
      if (isHindi) {
        const monthName = hindiMonthNames[m];
        const yearSpoken = hindiYearWords[y] || y;
        return `${d} ${monthName} ${yearSpoken}`;
      } else {
        const monthName = englishMonthNames[m];
        return `${monthName} ${d}, ${y}`;
      }
    }
    return _m;
  });

  // 4. Convert DD-MM-YYYY or DD/MM/YYYY
  text = text.replace(/\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\b/g, (_m, dStr, mStr, yStr) => {
    const y = yStr;
    const m = parseInt(mStr, 10) - 1;
    const d = parseInt(dStr, 10);

    if (m >= 0 && m < 12) {
      if (isHindi) {
        const monthName = hindiMonthNames[m];
        const yearSpoken = hindiYearWords[y] || y;
        return `${d} ${monthName} ${yearSpoken}`;
      } else {
        const monthName = englishMonthNames[m];
        return `${monthName} ${d}, ${y}`;
      }
    }
    return _m;
  });

  // 5. Convert standalone 4-digit years (2024-2030) so TTS doesn't speak "twenty thousand" or raw number
  if (isHindi) {
    for (const [yr, words] of Object.entries(hindiYearWords)) {
      text = text.replace(new RegExp(`\\b${yr}\\b`, 'g'), words);
    }
  } else {
    for (const [yr, words] of Object.entries(englishYearWords)) {
      text = text.replace(new RegExp(`\\b${yr}\\b`, 'g'), words);
    }
  }

  // 6. Fix hyphenated duration phrases like "30-दिन" or "30-day"
  text = text.replace(/(\d+)\s*[-–]\s*(दिन|घंटे|मिनट|day|days|hour|hours|min|mins)/gi, '$1 $2');

  // 7. Clean Emojis & Pictographs
  text = text.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '');

  // 8. Clean Markdown links [label](url) -> label
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

  // 9. Clean Markdown bold/italic/code/headers
  text = text.replace(/[*_`~>]/g, '');
  text = text.replace(/#+\s*/g, '');

  // 10. Clean Bullet prefixes without stripping hyphens inside words
  text = text.replace(/(?:^|\n)\s*[•\-\*]\s+/gm, '. ');
  text = text.replace(/^[0-9]+\.\s*/gm, '');
  text = text.replace(/[•]/g, ' ');

  // 11. Normalize full stops and whitespace
  text = text.replace(/\n+/g, '. ');
  text = text.replace(/\.{2,}/g, '.');
  text = text.replace(/\s+/g, ' ');

  return text.trim();
}
