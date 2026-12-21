// Maximum bipartite matching berkapasitas (augmenting path)
export function plot(students: { id: number; slots: string[] }[], cap: Record<string, number>) {
  const isi: Record<string, number[]> = {};
  const byId = new Map(students.map(s => [s.id, s]));
  function place(id: number, seen: Set<string>): boolean {
    for (const k of byId.get(id)!.slots) {
      if (seen.has(k) || !cap[k]) continue;
      seen.add(k);
      const list = (isi[k] ??= []);
      if (list.length < cap[k]) { list.push(id); return true; }
      for (let i = 0; i < list.length; i++)
        if (place(list[i], seen)) { list[i] = id; return true; }
    }
    return false;
  }
  [...students].sort((a, b) => a.slots.length - b.slots.length).forEach(s => place(s.id, new Set()));
  return isi;
}
