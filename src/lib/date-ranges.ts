export interface DateRange {
  start: Date;
  end: Date;
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Computes consistent local-timezone date ranges for revenue reporting:
 * - Today: 00:00 today until now
 * - Yesterday: 00:00 yesterday to 00:00 today
 * - This Week: Monday 00:00 of the current week until now
 * - Last Week: Full previous Monday 00:00 to current Monday 00:00
 */
export function getRevenueDateRanges(now = new Date()): {
  today: DateRange;
  yesterday: DateRange;
  thisWeek: DateRange;
  lastWeek: DateRange;
  thisMonth: DateRange;
} {
  const todayStart = startOfDay(now);

  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);

  // Monday = 1, Sunday = 0 -> convert Sunday to 7
  const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay();
  const thisWeekStart = new Date(todayStart);
  thisWeekStart.setDate(thisWeekStart.getDate() - (dayOfWeek - 1));

  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);

  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);

  return {
    today: { start: todayStart, end: now },
    yesterday: { start: yesterdayStart, end: todayStart },
    thisWeek: { start: thisWeekStart, end: now },
    lastWeek: { start: lastWeekStart, end: thisWeekStart },
    thisMonth: { start: thisMonthStart, end: now },
  };
}
