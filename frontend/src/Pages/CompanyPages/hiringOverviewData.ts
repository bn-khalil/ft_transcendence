import { eachDayOfInterval, format, isValid, startOfDay, subDays } from 'date-fns';
import type { ApplicationsCompany, OfferList, Page } from '../../Services/Types';
import { getApplicationsByCompany } from '../../Services/ApplicationServices';
import { getOffersByCompany } from '../../Services/OfferServices';
import { applicationStages } from '../../utils/applicationPresentation';

type HiringPage<T> = Page & { content: T[] };

async function readPages<T>(fetchPage: (page: number) => Promise<HiringPage<T>>, getId: (item: T) => string) {
  const first = await fetchPage(0);
  const items = new Map(first.content.map((item) => [getId(item), item]));

  for (let index = 1; index < first.totalPages; index += 1) {
    const { content } = await fetchPage(index);
    content.forEach((item) => items.set(getId(item), item));
  }

  return [...items.values()];
}

export function readHiringApplications(companyId: string) {
  return readPages(
    async (page) => (await getApplicationsByCompany(companyId, { page, size: 100 })).data,
    (application) => application.applicationId,
  );
}

export function readHiringOffers(companyId: string) {
  return readPages(
    async (page) => (await getOffersByCompany(companyId, { page, size: 100 })).data,
    (offer) => offer.offerId,
  );
}

export function hiringDate(value?: Date | string | null) {
  if (!value) return undefined;
  const date = new Date(typeof value === 'string' ? value.replace(' ', 'T') : value);
  return isValid(date) ? date : undefined;
}

export function getApplicationCounts(applications: ApplicationsCompany[]) {
  const counts = Object.fromEntries(applicationStages.map(({ value }) => [value, 0])) as Record<ApplicationsCompany['status'], number>;
  for (const application of applications) {
    if (application.status in counts) counts[application.status] += 1;
  }
  return counts;
}

export function getApplicationTrend(applications: ApplicationsCompany[], days: number, now: Date) {
  const today = startOfDay(now);
  const dates = eachDayOfInterval({ start: subDays(today, days * 2 - 1), end: today });
  const counts = new Map(dates.map((date) => [format(date, 'yyyy-MM-dd'), 0]));

  applications.forEach(({ appliedDate }) => {
    const date = hiringDate(appliedDate);
    if (!date) return;
    const key = format(date, 'yyyy-MM-dd');
    const count = counts.get(key);
    if (count !== undefined) counts.set(key, count + 1);
  });

  const previous = [...counts.values()].slice(0, days).reduce((sum, count) => sum + count, 0);
  const series = dates.slice(days).map((date) => {
    const key = format(date, 'yyyy-MM-dd');
    return { key, date, count: counts.get(key) ?? 0 };
  });
  const total = series.reduce((sum, { count }) => sum + count, 0);
  return { series, total, previous };
}

export function countLabel(value: number, singular: string, plural = `${singular}s`) {
  return `${value.toLocaleString()} ${value === 1 ? singular : plural}`;
}

export function applicationListHref(stage?: string, offerId?: string) {
  const params = new URLSearchParams();
  if (stage) params.set('stage', stage);
  if (offerId) params.set('offer', offerId);
  const query = params.toString();
  return query ? `/applications?${query}` : '/applications';
}

export function openOffers(offers: OfferList[], now: Date) {
  return offers.filter(({ dueDate }) => {
    const deadline = hiringDate(dueDate);
    return deadline && deadline > now;
  });
}
