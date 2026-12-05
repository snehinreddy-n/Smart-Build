import { AuthUser, ConstructionTask, LabourRecord, LabourTrade } from '../types';

export const WORKER_ALLOWED_TABS = ['my_work', 'tasks', 'safety'] as const;

const TRADE_KEYWORDS: Record<LabourTrade, string[]> = {
  'Mason': ['mason', 'masonry', 'blockwork', 'plaster', 'concrete', 'slab', 'rcc'],
  'Carpenter / Shuttering': ['shuttering', 'formwork', 'carpenter', 'slab', 'beam'],
  'Steel Fixer / Barbender': ['rebar', 'steel', 'barbender', 'reinforcement', 'rcc'],
  'Electrician': ['electrical', 'conduit', 'wiring', 'switchgear', 'mep'],
  'Plumber & Pipe Fitter': ['plumbing', 'piping', 'pipe', 'sprinkler', 'riser', 'mep'],
  'Painter & Finisher': ['paint', 'plaster', 'finishing', 'interior', 'coating'],
  'Heavy Machine Operator': ['crane', 'pump', 'hoist', 'machinery', 'pour', 'concrete'],
  'General Labour / Helper': ['slab', 'concrete', 'safety', 'shuttering', 'blockwork'],
  'Site Welder': ['weld', 'steel', 'rebar', 'collar', 'anchor', 'crane']
};

export function findWorkerLabourRecord(
  labour: LabourRecord[],
  user: AuthUser | null
): LabourRecord | undefined {
  if (!user) return undefined;
  const cleanName = user.displayName.split('(')[0].trim().toLowerCase();
  return labour.find(l => {
    const lName = l.name.trim().toLowerCase();
    return (
      lName === cleanName ||
      lName.includes(cleanName) ||
      cleanName.includes(lName) ||
      (user.phone && l.contactNumber === user.phone)
    );
  });
}

export function getWorkerRelevantTasks(
  tasks: ConstructionTask[],
  user: AuthUser | null,
  labourRecord?: LabourRecord
): ConstructionTask[] {
  if (!user) return [];
  const cleanName = user.displayName.split('(')[0].trim().toLowerCase();
  const trade = labourRecord?.trade || user.trade;
  const area = (labourRecord?.assignedArea || user.assignedArea || '').toLowerCase();
  const keywords = trade ? TRADE_KEYWORDS[trade] || [] : [];

  const matched = tasks.filter(t => {
    const haystack = `${t.title} ${t.description} ${t.locationOnSite} ${t.tags.join(' ')} ${t.assignedTo}`.toLowerCase();
    const isExplicitlyAssigned =
      t.assignedRole === 'worker' ||
      (cleanName.length >= 3 && t.assignedTo.toLowerCase().includes(cleanName));
    const matchesTrade = keywords.some(k => haystack.includes(k));
    const matchesArea =
      area.length >= 4 &&
      area.split(/[-,\s]+/).some(part => part.length >= 4 && t.locationOnSite.toLowerCase().includes(part));
    return isExplicitlyAssigned || matchesTrade || matchesArea;
  });

  if (matched.length > 0) {
    return matched;
  }

  return tasks.filter(t => t.assignedRole === 'contractor' || t.assignedRole === 'site_supervisor');
}
