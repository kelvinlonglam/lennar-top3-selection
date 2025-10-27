import { ScheduleLink, Candidate, Requisition } from './types';
import { addDays, format, isWeekend, addHours, startOfDay } from 'date-fns';

function generateToken(): string {
  return Math.random().toString(36).substring(2, 15) +
         Math.random().toString(36).substring(2, 15);
}

export function createScheduleLink(
  req: Requisition,
  cand: Candidate,
  hmName: string,
  durationMin = 45
): ScheduleLink {
  const id = `SCH_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const token = generateToken();

  return {
    id,
    token,
    reqId: req.reqId,
    candId: cand.candId,
    hmName,
    durationMin,
    createdAt: new Date().toISOString(),
    status: 'OPEN',
    hmWindows: generateDefaultWindows() // Generate some default availability windows
  };
}

function generateDefaultWindows(): { startISO: string; endISO: string }[] {
  const windows: { startISO: string; endISO: string }[] = [];
  const now = new Date();

  // Generate windows for next 3 business days
  let daysAdded = 0;
  let currentDate = addDays(now, 1); // Start from tomorrow

  while (windows.length < 6 && daysAdded < 7) {
    if (!isWeekend(currentDate)) {
      // Morning slot: 9:00 AM - 12:00 PM
      windows.push({
        startISO: format(addHours(startOfDay(currentDate), 9), "yyyy-MM-dd'T'HH:mm:ss"),
        endISO: format(addHours(startOfDay(currentDate), 12), "yyyy-MM-dd'T'HH:mm:ss")
      });

      // Afternoon slot: 1:00 PM - 5:00 PM
      windows.push({
        startISO: format(addHours(startOfDay(currentDate), 13), "yyyy-MM-dd'T'HH:mm:ss"),
        endISO: format(addHours(startOfDay(currentDate), 17), "yyyy-MM-dd'T'HH:mm:ss")
      });
    }

    currentDate = addDays(currentDate, 1);
    daysAdded++;
  }

  return windows;
}

export function submitScheduleResponses(
  link: ScheduleLink,
  responses: { startISO: string; endISO: string; note?: string }[]
): ScheduleLink {
  if (link.status !== 'OPEN') {
    throw new Error('This scheduling link is no longer open');
  }

  return {
    ...link,
    status: 'SUBMITTED',
    responses
  };
}

export function expireScheduleLink(link: ScheduleLink): ScheduleLink {
  return {
    ...link,
    status: 'EXPIRED'
  };
}

export function getScheduleLinkByToken(
  links: ScheduleLink[],
  token: string
): ScheduleLink | undefined {
  return links.find(link => link.token === token);
}

export function getScheduleUrl(token: string): string {
  return `/schedule/${token}`;
}

export function validateScheduleLink(link: ScheduleLink): {
  valid: boolean;
  message: string;
} {
  if (link.status === 'SUBMITTED') {
    return {
      valid: false,
      message: 'Your interview preferences have already been submitted. Thank you!'
    };
  }

  if (link.status === 'EXPIRED') {
    return {
      valid: false,
      message: 'This scheduling link has expired. Please contact the recruiter for assistance.'
    };
  }

  // Check if link is older than 7 days
  const createdAt = new Date(link.createdAt);
  const now = new Date();
  const daysSinceCreation = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24);

  if (daysSinceCreation > 7) {
    return {
      valid: false,
      message: 'This scheduling link has expired after 7 days. Please contact the recruiter for a new link.'
    };
  }

  return {
    valid: true,
    message: 'Link is valid'
  };
}