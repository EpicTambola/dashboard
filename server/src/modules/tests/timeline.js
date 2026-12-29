import { addDays, dateString, dayNumber } from '../../utils/dates.js';

/** One entry per test day: submitted, open (today), missed or upcoming. */
export function buildTimeline({ startDate }, totalDays, submissions) {
  const today = dayNumber(startDate);
  const byDay = new Map(submissions.map((s) => [s.day, s]));

  return Array.from({ length: totalDays }, (_, i) => {
    const day = i + 1;
    const submission = byDay.get(day);
    let status = 'upcoming';
    if (submission) status = 'submitted';
    else if (day === today) status = 'open';
    else if (day < today) status = 'missed';

    return {
      day,
      date: addDays(startDate, i),
      status,
      submission: submission && {
        id: submission.id,
        rating: submission.rating,
        bug: submission.bug,
        manual: Boolean(submission.markedByAdmin),
        imageCount: submission.images.length,
        approved: Boolean(submission.approvedBy),
      },
    };
  });
}

export function phase({ startDate }, totalDays) {
  const today = dateString();
  if (today < startDate) return 'upcoming';
  return dayNumber(startDate, today) > totalDays ? 'ended' : 'active';
}
