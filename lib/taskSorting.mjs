const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

function dateValue(value) {
  if (!value) return null;
  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

function compareDates(a, b, newestFirst = false) {
  const aTime = dateValue(a);
  const bTime = dateValue(b);

  // Missing or invalid dates go last, regardless of sort direction.
  if (aTime === null && bTime === null) return 0;
  if (aTime === null) return 1;
  if (bTime === null) return -1;

  return newestFirst ? bTime - aTime : aTime - bTime;
}

function createdDate(task) {
  return task.createdAt ?? task.created_at;
}

/**
 * Returns a sorted copy so callers never reorder React state in place.
 * Unknown sort values retain the deadline behavior.
 */
export function sortTasks(tasks, sortBy) {
  return [...tasks].sort((a, b) => {
    switch (sortBy) {
      case 'priority': {
        const aRank = PRIORITY_ORDER[String(a.priority ?? '').toLowerCase()];
        const bRank = PRIORITY_ORDER[String(b.priority ?? '').toLowerCase()];
        return (
          (aRank ?? Number.MAX_SAFE_INTEGER) -
          (bRank ?? Number.MAX_SAFE_INTEGER)
        );
      }
      case 'created':
        return compareDates(createdDate(a), createdDate(b), true);
      case 'alphabetical':
        return String(a.title ?? '').localeCompare(
          String(b.title ?? ''),
          undefined,
          {
            sensitivity: 'base',
            numeric: true,
          }
        );
      case 'category':
        return String(a.category ?? '').localeCompare(String(b.category ?? ''));
      case 'deadline':
      default:
        return compareDates(a.deadline, b.deadline);
    }
  });
}
