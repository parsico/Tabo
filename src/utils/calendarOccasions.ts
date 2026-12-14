import officialData from './officialCalendarData.json';

export interface DayOccasion {
  titleFa: string;
  titleEn: string;
  isHoliday: boolean;
  category: 'jalali' | 'hijri' | 'world';
}

export interface JalaliBasic {
  year: number;
  month: number;
  day: number;
}

const JALALI_OCCASIONS: Record<string, Omit<DayOccasion, 'category'>[]> = {
  '1-1': [{ titleFa: 'آغاز نوروز (جشن سال نو)', titleEn: 'Nowruz (Persian New Year)', isHoliday: true }],
  '1-2': [{ titleFa: 'جشن نوروز', titleEn: 'Nowruz Holiday', isHoliday: true }],
  '1-3': [{ titleFa: 'جشن نوروز', titleEn: 'Nowruz Holiday', isHoliday: true }],
  '1-4': [{ titleFa: 'جشن نوروز', titleEn: 'Nowruz Holiday', isHoliday: true }],
  '1-6': [{ titleFa: 'روز امید و روز شادباش‌نویسی', titleEn: 'Day of Hope (Khordadgan)', isHoliday: false }],
  '1-12': [{ titleFa: 'روز جمهوری اسلامی ایران', titleEn: 'Islamic Republic Day', isHoliday: true }],
  '1-13': [{ titleFa: 'روز طبیعت (سیزده‌بدر)', titleEn: 'Nature Day (Sizdah Bedar)', isHoliday: true }],
  '1-20': [{ titleFa: 'روز ملی فناوری هسته‌ای', titleEn: 'National Nuclear Technology Day', isHoliday: false }],
  '1-25': [{ titleFa: 'روز بزرگداشت عطار نیشابوری', titleEn: 'Attar of Nishapur Day', isHoliday: false }],
  '2-1': [{ titleFa: 'روز بزرگداشت سعدی', titleEn: 'Saadi Day', isHoliday: false }],
  '2-3': [{ titleFa: 'روز بزرگداشت شیخ بهایی و روز معمار', titleEn: 'Architect Day', isHoliday: false }],
  '2-10': [{ titleFa: 'روز ملی خلیج فارس', titleEn: 'Persian Gulf National Day', isHoliday: false }],
  '2-12': [{ titleFa: 'روز معلم', titleEn: "Teachers' Day (Iran)", isHoliday: false }],
  '2-25': [{ titleFa: 'روز پاسداشت زبان فارسی و بزرگداشت فردوسی', titleEn: 'Ferdowsi & Persian Language Day', isHoliday: false }],
  '2-28': [{ titleFa: 'روز بزرگداشت حکیم عمر خیام', titleEn: 'Omar Khayyam Day', isHoliday: false }],
  '3-1': [{ titleFa: 'روز بزرگداشت ملاصدرا', titleEn: 'Mulla Sadra Day', isHoliday: false }],
  '3-14': [{ titleFa: 'رحلت امام خمینی (ره)', titleEn: 'Passing of Imam Khomeini', isHoliday: true }],
  '3-15': [{ titleFa: 'قیام ۱۵ خرداد', titleEn: '15 Khordad Uprising', isHoliday: true }],
  '4-1': [{ titleFa: 'روز اصناف', titleEn: 'Guilds Day', isHoliday: false }],
  '4-10': [{ titleFa: 'جشن تیرگان و روز صنعت و معدن', titleEn: 'Tirgan Festival & Industry Day', isHoliday: false }],
  '4-14': [{ titleFa: 'روز قلم', titleEn: 'Pen Day', isHoliday: false }],
  '4-22': [{ titleFa: 'روز فناوری اطلاعات (زادروز خوارزمی)', titleEn: 'IT Day (Khwarizmi)', isHoliday: false }],
  '5-7': [{ titleFa: 'جشن امردادگان', titleEn: 'Amordadgan Festival', isHoliday: false }],
  '5-14': [{ titleFa: 'روز صدور فرمان مشروطیت', titleEn: 'Constitutional Revolution Day', isHoliday: false }],
  '5-17': [{ titleFa: 'روز خبرنگار', titleEn: "Journalists' Day", isHoliday: false }],
  '6-1': [{ titleFa: 'روز پزشک (بزرگداشت بوعلی‌سینا)', titleEn: "Doctors' Day (Avicenna)", isHoliday: false }],
  '6-4': [{ titleFa: 'روز کارمند', titleEn: "Employees' Day", isHoliday: false }],
  '6-5': [{ titleFa: 'روز داروسازی (بزرگداشت زکریای رازی)', titleEn: 'Pharmacy Day (Razi)', isHoliday: false }],
  '6-13': [{ titleFa: 'روز بزرگداشت ابوریحان بیرونی و روز تعاون', titleEn: 'Biruni Day', isHoliday: false }],
  '6-21': [{ titleFa: 'روز ملی سینما', titleEn: 'National Cinema Day', isHoliday: false }],
  '6-27': [{ titleFa: 'روز شعر و ادب فارسی (بزرگداشت شهریار)', titleEn: 'Persian Poetry Day (Shahriar)', isHoliday: false }],
  '7-5': [{ titleFa: 'روز جهانی جهانگردی', titleEn: 'World Tourism Day', isHoliday: false }],
  '7-7': [{ titleFa: 'روز آتش‌نشانی و ایمنی', titleEn: 'Firefighters Day', isHoliday: false }],
  '7-8': [{ titleFa: 'روز بزرگداشت مولوی', titleEn: 'Rumi (Molavi) Day', isHoliday: false }],
  '7-10': [{ titleFa: 'جشن مهرگان', titleEn: 'Mehregan Festival', isHoliday: false }],
  '7-16': [{ titleFa: 'روز ملی کودک', titleEn: "National Children's Day", isHoliday: false }],
  '7-20': [{ titleFa: 'روز بزرگداشت حافظ', titleEn: 'Hafez Day', isHoliday: false }],
  '7-26': [{ titleFa: 'روز تربیت بدنی و ورزش', titleEn: 'Sports Day', isHoliday: false }],
  '8-7': [{ titleFa: 'روز بزرگداشت کوروش بزرگ', titleEn: 'Cyrus the Great Day', isHoliday: false }],
  '8-10': [{ titleFa: 'جشن آبانگان', titleEn: 'Abangan Festival', isHoliday: false }],
  '8-13': [{ titleFa: 'روز دانش‌آموز', titleEn: 'Student Day (School)', isHoliday: false }],
  '8-24': [{ titleFa: 'روز کتاب، کتابخوانی و کتابدار', titleEn: 'Book & Reading Day', isHoliday: false }],
  '9-9': [{ titleFa: 'جشن آذرگان', titleEn: 'Azargan Festival', isHoliday: false }],
  '9-13': [{ titleFa: 'روز بیمه', titleEn: 'Insurance Day', isHoliday: false }],
  '9-16': [{ titleFa: 'روز دانشجو', titleEn: 'University Student Day', isHoliday: false }],
  '9-25': [{ titleFa: 'روز پژوهش', titleEn: 'Research Day', isHoliday: false }],
  '9-30': [{ titleFa: 'شب یلدا (جشن شب چله)', titleEn: 'Yalda Night', isHoliday: false }],
  '10-5': [{ titleFa: 'روز ایمنی در برابر زلزله', titleEn: 'Earthquake Safety Day', isHoliday: false }],
  '10-10': [{ titleFa: 'جشن دی‌گان', titleEn: 'Deygan Festival', isHoliday: false }],
  '10-29': [{ titleFa: 'روز هوای پاک', titleEn: 'Clean Air Day', isHoliday: false }],
  '11-10': [{ titleFa: 'جشن سده', titleEn: 'Sadeh Festival', isHoliday: false }],
  '11-19': [{ titleFa: 'روز نیروی هوایی', titleEn: 'Air Force Day', isHoliday: false }],
  '11-22': [{ titleFa: 'پیروزی انقلاب اسلامی', titleEn: 'Islamic Revolution Day', isHoliday: true }],
  '11-29': [{ titleFa: 'جشن سپندارمذگان (روز عشق ایرانی)', titleEn: 'Sepandarmazgan', isHoliday: false }],
  '12-5': [{ titleFa: 'روز مهندس (بزرگداشت خواجه نصیرالدین طوسی)', titleEn: "Engineers' Day", isHoliday: false }],
  '12-15': [{ titleFa: 'روز درختکاری', titleEn: 'Arbor Day (Tree Planting)', isHoliday: false }],
  '12-29': [{ titleFa: 'روز ملی شدن صنعت نفت ایران', titleEn: 'Oil Nationalization Day', isHoliday: true }],
};

const HIJRI_OCCASIONS: Record<string, Omit<DayOccasion, 'category'>[]> = {
  '1-1': [{ titleFa: 'آغاز سال هجری قمری', titleEn: 'Islamic New Year', isHoliday: false }],
  '1-9': [{ titleFa: 'تاسوعای حسینی', titleEn: 'Tasu’a', isHoliday: true }],
  '1-10': [{ titleFa: 'عاشورای حسینی', titleEn: 'Ashura', isHoliday: true }],
  '2-20': [{ titleFa: 'اربعین حسینی', titleEn: 'Arbaeen', isHoliday: true }],
  '2-28': [{ titleFa: 'رحلت پیامبر اکرم (ص) و شهادت امام حسن (ع)', titleEn: 'Demise of Prophet Muhammad (PBUH)', isHoliday: true }],
  '2-30': [{ titleFa: 'شهادت امام رضا (ع)', titleEn: 'Martyrdom of Imam Reza (AS)', isHoliday: true }],
  '3-8': [{ titleFa: 'شهادت امام حسن عسکری (ع)', titleEn: 'Martyrdom of Imam Hasan Askari (AS)', isHoliday: true }],
  '3-17': [{ titleFa: 'میلاد پیامبر اکرم (ص) و امام صادق (ع)', titleEn: 'Birth of Prophet Muhammad (PBUH)', isHoliday: true }],
  '6-3': [{ titleFa: 'شهادت حضرت فاطمه زهرا (س)', titleEn: 'Martyrdom of Lady Fatima (SA)', isHoliday: true }],
  '7-13': [{ titleFa: 'ولادت امام علی (ع) و روز پدر', titleEn: "Birth of Imam Ali (AS) & Father's Day", isHoliday: true }],
  '7-27': [{ titleFa: 'مبعث پیامبر اکرم (ص)', titleEn: 'Mab’ath', isHoliday: true }],
  '8-15': [{ titleFa: 'نیمه شعبان (ولادت امام زمان عج)', titleEn: 'Mid-Sha’ban', isHoliday: true }],
  '9-1': [{ titleFa: 'آغاز ماه مبارک رمضان', titleEn: 'Start of Ramadan', isHoliday: false }],
  '9-21': [{ titleFa: 'شهادت امام علی (ع)', titleEn: 'Martyrdom of Imam Ali (AS)', isHoliday: true }],
  '10-1': [{ titleFa: 'عید سعید فطر', titleEn: 'Eid al-Fitr', isHoliday: true }],
  '10-2': [{ titleFa: 'تعطیلات عید سعید فطر', titleEn: 'Eid al-Fitr Holiday', isHoliday: true }],
  '10-25': [{ titleFa: 'شهادت امام جعفر صادق (ع)', titleEn: 'Martyrdom of Imam Sadiq (AS)', isHoliday: true }],
  '12-10': [{ titleFa: 'عید سعید قربان', titleEn: 'Eid al-Adha', isHoliday: true }],
  '12-18': [{ titleFa: 'عید سعید غدیر خم', titleEn: 'Eid al-Ghadir', isHoliday: true }],
};

const GREGORIAN_OCCASIONS: Record<string, Omit<DayOccasion, 'category'>[]> = {
  '1-1': [{ titleFa: 'آغاز سال نو میلادی', titleEn: "New Year's Day", isHoliday: false }],
  '2-14': [{ titleFa: 'روز ولنتاین', titleEn: "Valentine's Day", isHoliday: false }],
  '3-8': [{ titleFa: 'روز جهانی زن', titleEn: "International Women's Day", isHoliday: false }],
  '3-20': [{ titleFa: 'روز جهانی شادی', titleEn: 'International Day of Happiness', isHoliday: false }],
  '4-22': [{ titleFa: 'روز زمین پاک', titleEn: 'Earth Day', isHoliday: false }],
  '5-1': [{ titleFa: 'روز جهانی کارگر', titleEn: "International Workers' Day", isHoliday: false }],
  '5-12': [{ titleFa: 'روز جهانی پرستار', titleEn: 'International Nurses Day', isHoliday: false }],
  '6-5': [{ titleFa: 'روز جهانی محیط زیست', titleEn: 'World Environment Day', isHoliday: false }],
  '9-13': [{ titleFa: 'روز برنامه‌نویس', titleEn: "Programmers' Day", isHoliday: false }],
  '10-5': [{ titleFa: 'روز جهانی معلم', titleEn: "World Teachers' Day", isHoliday: false }],
  '11-19': [{ titleFa: 'روز جهانی مرد', titleEn: "International Men's Day", isHoliday: false }],
  '12-25': [{ titleFa: 'جشن کریسمس', titleEn: 'Christmas Day', isHoliday: false }],
};

let hijriFormatter: Intl.DateTimeFormat | null = null;
let hijriFormatterFailed = false;

function getHijriMonthDay(date: Date): { month: number; day: number } | null {
  if (hijriFormatterFailed) return null;
  try {
    if (!hijriFormatter) {
      hijriFormatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
        month: 'numeric',
        day: 'numeric',
      });
    }
    const parts = hijriFormatter.formatToParts(date);
    let month = 0;
    let day = 0;
    for (const p of parts) {
      if (p.type === 'month') month = parseInt(p.value, 10);
      if (p.type === 'day') day = parseInt(p.value, 10);
    }
    if (month > 0 && day > 0) return { month, day };
    return null;
  } catch {
    hijriFormatterFailed = true;
    return null;
  }
}

export function getDayOccasions(date: Date, jp: JalaliBasic): DayOccasion[] {
  const result: DayOccasion[] = [];

  const officialYear = (officialData.years as Record<number, Record<string, number[]>>)[jp.year];
  const dayKey = [jp.month, jp.day].map((part) => String(part).padStart(2, '0')).join('-');
  for (const index of officialYear?.[dayKey] ?? []) {
    const [titleFa, titleEn, isHoliday, category] = officialData.titles[index] as
      [string, string, boolean, DayOccasion['category']];
    result.push({ titleFa, titleEn: titleEn || titleFa, isHoliday, category });
  }

  const jalaliItems = officialYear ? undefined : JALALI_OCCASIONS[`${jp.month}-${jp.day}`];
  if (jalaliItems) {
    for (const item of jalaliItems) {
      result.push({ ...item, category: 'jalali' });
    }
  }

  // Last Tuesday of Esfand (Chaharshanbe Suri)
  if (jp.month === 12 && jp.day >= 22 && date.getDay() === 2) {
    const nextWeek = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 7, 12, 0, 0);
    const nextParts = new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', { month: 'numeric' }).formatToParts(nextWeek);
    const nextMonth = parseInt(nextParts.find((p) => p.type === 'month')?.value || '12', 10);
    if (nextMonth === 1) {
      result.push({
        titleFa: 'چهارشنبه‌سوری',
        titleEn: 'Chaharshanbe Suri',
        isHoliday: false,
        category: 'jalali',
      });
    }
  }

  const hijri = getHijriMonthDay(date);
  if (hijri && !officialYear) {
    const hijriItems = HIJRI_OCCASIONS[`${hijri.month}-${hijri.day}`];
    if (hijriItems) {
      for (const item of hijriItems) {
        result.push({ ...item, category: 'hijri' });
      }
    }
  }

  const gregKey = `${date.getMonth() + 1}-${date.getDate()}`;
  const gregItems = GREGORIAN_OCCASIONS[gregKey];
  if (gregItems) {
    for (const item of gregItems) {
      if (!result.some((event) => event.titleFa === item.titleFa)) {
        result.push({ ...item, category: 'world' });
      }
    }
  }

  // Sort official holidays first
  result.sort((a, b) => Number(b.isHoliday) - Number(a.isHoliday));
  return result;
}
