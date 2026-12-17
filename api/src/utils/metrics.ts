import { Metric } from '../models/Metric.js';

export function getBelemDateString(date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Belem',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export async function incrementMetric(
  field: 'postsCriados' | 'cadastros' | 'views' | 'clicks',
): Promise<void> {
  const dia = getBelemDateString();
  await Metric.updateOne(
    { dia },
    { $inc: { [field]: 1 } },
    { upsert: true },
  );
}
