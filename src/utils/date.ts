export interface MonthSelection {
  year: number;
  month: number; // 0-11
}

export function getCurrentMonth(): MonthSelection {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

export function formatMonthLabel({ year, month }: MonthSelection): string {
  return new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function getMonthDateRange({ year, month }: MonthSelection): {
  startDate: string;
  endDate: string;
} {
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0);

  const toIsoDate = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  return {
    startDate: toIsoDate(start),
    endDate: toIsoDate(end),
  };
}

function parseDateParts(value: string | Date): { year: number; month: number; day: number } | null {
  if (value instanceof Date) {
    return {
      year: value.getFullYear(),
      month: value.getMonth(),
      day: value.getDate(),
    };
  }

  const dateOnly = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (dateOnly) {
    return {
      year: Number(dateOnly[1]),
      month: Number(dateOnly[2]) - 1,
      day: Number(dateOnly[3]),
    };
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return {
    year: parsed.getFullYear(),
    month: parsed.getMonth(),
    day: parsed.getDate(),
  };
}

export function formatDisplayDate(value: string | Date | null | undefined): string {
  if (!value) return 'N/A';

  const parts = parseDateParts(value);
  if (!parts) return 'N/A';

  return new Date(parts.year, parts.month, parts.day).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDisplayDateTime(value: string | Date | null | undefined): string {
  if (!value) return 'N/A';

  const str = typeof value === 'string' ? value : value.toISOString();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return formatDisplayDate(str);
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'N/A';

  return parsed.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatHeaderDate(date: Date = new Date()): string {
  const day = date.getDate();
  const suffix =
    day === 1 || day === 21 || day === 31
      ? 'st'
      : day === 2 || day === 22
        ? 'nd'
        : day === 3 || day === 23
          ? 'rd'
          : 'th';

  const month = date.toLocaleDateString('en-US', { month: 'long' });
  const year = date.getFullYear();

  return `${day}${suffix}, ${month} ${year}`;
}

export function toMonthInputValue({ year, month }: MonthSelection): string {
  return `${year}-${String(month + 1).padStart(2, '0')}`;
}

export function fromMonthInputValue(value: string): MonthSelection {
  const [year, month] = value.split('-').map(Number);
  return { year, month: month - 1 };
}
