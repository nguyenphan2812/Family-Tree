import { Person, Marriage } from "@/src/types/family";
import { sanitizeMarriages } from "./graph/sanitizeMarriages";

interface AncestorEntry {
  depth: number;
  path: string[]; // [startId, ..., ancestorId]
}

interface LcaMatch {
  ancestorId: string;
  depthA: number;
  depthB: number;
  pathA: string[];
  pathB: string[];
}

function isViLocale(locale?: string): boolean {
  return !locale || locale.toLowerCase().startsWith("vi");
}

function compareSeniority(a?: Person, b?: Person): number {
  if (!a || !b) return 0;
  if (a.birthOrder != null && b.birthOrder != null && a.birthOrder !== b.birthOrder) {
    return a.birthOrder - b.birthOrder;
  }
  if (a.birthDate && b.birthDate) {
    const cmp = a.birthDate.localeCompare(b.birthDate);
    if (cmp !== 0) return cmp;
  }
  if (a.createdAt != null && b.createdAt != null && a.createdAt !== b.createdAt) {
    return a.createdAt - b.createdAt;
  }
  return 0;
}

function buildAncestorMap(
  startId: string,
  parentMarriageByChild: Map<string, Marriage>
): Map<string, AncestorEntry> {
  const result = new Map<string, AncestorEntry>();
  const queue: AncestorEntry[] = [{ depth: 0, path: [startId] }];
  result.set(startId, { depth: 0, path: [startId] });

  while (queue.length > 0) {
    const current = queue.shift()!;
    const currentId = current.path[current.path.length - 1];
    const parentMarriage = parentMarriageByChild.get(currentId);
    if (!parentMarriage) continue;

    for (const parentId of parentMarriage.spouseIds) {
      if (!result.has(parentId)) {
        const entry: AncestorEntry = {
          depth: current.depth + 1,
          path: [...current.path, parentId],
        };
        result.set(parentId, entry);
        queue.push(entry);
      }
    }
  }

  return result;
}

function findBestLca(
  ancA: Map<string, AncestorEntry>,
  ancB: Map<string, AncestorEntry>
): LcaMatch | null {
  let best: LcaMatch | null = null;
  for (const [ancestorId, entryA] of ancA.entries()) {
    const entryB = ancB.get(ancestorId);
    if (!entryB) continue;
    const total = entryA.depth + entryB.depth;
    if (
      !best ||
      total < best.depthA + best.depthB ||
      (total === best.depthA + best.depthB && entryA.depth < best.depthA)
    ) {
      best = {
        ancestorId,
        depthA: entryA.depth,
        depthB: entryB.depth,
        pathA: entryA.path,
        pathB: entryB.path,
      };
    }
  }
  return best;
}

function getSideLabelVi(parent?: Person): "nội" | "ngoại" | "" {
  if (!parent) return "";
  if (parent.gender === "male") return "nội";
  if (parent.gender === "female") return "ngoại";
  return "";
}

function getSideLabelEn(parent?: Person): "Paternal " | "Maternal " | "" {
  if (!parent) return "";
  if (parent.gender === "male") return "Paternal ";
  if (parent.gender === "female") return "Maternal ";
  return "";
}

function formatAncestorTitle(
  depth: number,
  target: Person,
  viaParent: Person | undefined,
  vi: boolean
): string {
  const isMale = target.gender === "male";
  const isFemale = target.gender === "female";

  if (vi) {
    if (depth === 1) return isMale ? "Cha" : isFemale ? "Mẹ" : "Cha/Mẹ";
    const side = getSideLabelVi(viaParent);
    const suffix = side ? ` ${side}` : "";
    if (depth === 2) return `${isMale ? "Ông" : isFemale ? "Bà" : "Ông/Bà"}${suffix}`;
    if (depth === 3) return `Cụ${suffix}`;
    if (depth === 4) return `Kỵ${suffix}`;
    return "Tổ tiên";
  }

  if (depth === 1) return isMale ? "Father" : isFemale ? "Mother" : "Parent";
  const side = getSideLabelEn(viaParent);
  if (depth === 2) return `${side}${isMale ? "Grandfather" : isFemale ? "Grandmother" : "Grandparent"}`;
  if (depth === 3) return `${side}Great-Grandparent`;
  if (depth === 4) return `${side}Great-Great-Grandparent`;
  return "Ancestor";
}

function formatDescendantTitle(depth: number, target: Person, vi: boolean): string {
  const isMale = target.gender === "male";
  const isFemale = target.gender === "female";

  if (vi) {
    if (depth === 1) return isMale ? "Con trai" : isFemale ? "Con gái" : "Con";
    if (depth === 2) return "Cháu";
    if (depth === 3) return "Chắt";
    if (depth === 4) return "Chút";
    return "Chít";
  }

  if (depth === 1) return isMale ? "Son" : isFemale ? "Daughter" : "Child";
  if (depth === 2) return isMale ? "Grandson" : isFemale ? "Granddaughter" : "Grandchild";
  if (depth === 3) return "Great-grandchild";
  if (depth === 4) return "Great-great-grandchild";
  return "Descendant";
}

function formatSiblingTitle(
  target: Person,
  seniority: number,
  cousin: boolean,
  vi: boolean
): string {
  const isMale = target.gender === "male";
  const isFemale = target.gender === "female";

  if (vi) {
    const suffix = cousin ? " họ" : "";
    if (seniority < 0) return `${isMale ? "Anh" : isFemale ? "Chị" : "Anh/Chị"}${suffix}`;
    if (seniority > 0) return `Em${suffix}`;
    return `${isMale ? "Anh/Em" : isFemale ? "Chị/Em" : "Anh/Chị/Em"}${suffix}`;
  }

  if (cousin) return "Cousin";
  if (seniority < 0) return isMale ? "Older Brother" : isFemale ? "Older Sister" : "Older Sibling";
  if (seniority > 0) return isMale ? "Younger Brother" : isFemale ? "Younger Sister" : "Younger Sibling";
  return isMale ? "Brother" : isFemale ? "Sister" : "Sibling";
}

function formatAuntUncleTitle(
  target: Person,
  parent: Person | undefined,
  seniorityVsParent: number,
  cousin: boolean,
  vi: boolean
): string {
  const isMale = target.gender === "male";
  const isFemale = target.gender === "female";

  if (vi) {
    const suffix = cousin ? " họ" : "";
    if (parent?.gender === "male") {
      if (seniorityVsParent < 0) return `Bác${suffix}`;
      if (seniorityVsParent > 0) return `${isMale ? "Chú" : isFemale ? "Cô" : "Chú/Cô"}${suffix}`;
      return `${isMale ? "Bác/Chú" : isFemale ? "Bác/Cô" : "Bác/Chú/Cô"}${suffix}`;
    }
    if (parent?.gender === "female") {
      if (seniorityVsParent < 0) return `Bác${suffix}`;
      if (seniorityVsParent > 0) return `${isMale ? "Cậu" : isFemale ? "Dì" : "Cậu/Dì"}${suffix}`;
      return `${isMale ? "Cậu" : isFemale ? "Dì" : "Cậu/Dì"}${suffix}`;
    }
    if (seniorityVsParent < 0) return `Bác${suffix}`;
    return `${isMale ? "Chú/Cậu" : isFemale ? "Cô/Dì" : "Bác/Chú/Cô"}${suffix}`;
  }

  return isMale ? "Uncle" : isFemale ? "Aunt" : "Aunt/Uncle";
}

function computeBloodlineTitle(
  lca: LcaMatch,
  personById: Map<string, Person>,
  vi: boolean
): string | null {
  const { depthA, depthB, pathA, pathB } = lca;
  const target = personById.get(pathB[0]);
  if (!target) return null;

  if (depthA === 0 && depthB === 0) return null;
  if (depthB === 0) {
    return formatAncestorTitle(depthA, target, personById.get(pathA[1]), vi);
  }
  if (depthA === 0) {
    return formatDescendantTitle(depthB, target, vi);
  }

  const diff = depthA - depthB;
  const branchA = personById.get(pathA[depthA - 1]);
  const branchB = personById.get(pathB[depthB - 1]);
  const seniority = compareSeniority(branchB, branchA);
  const isCousin = depthA > 1 && depthB > 1;

  if (diff === 0) {
    return formatSiblingTitle(target, seniority, isCousin, vi);
  }
  if (diff === 1) {
    const parentOfA = personById.get(pathA[1]);
    return formatAuntUncleTitle(target, parentOfA, seniority, isCousin, vi);
  }
  if (diff === -1) {
    if (vi) return isCousin ? "Cháu họ" : "Cháu";
    return target.gender === "male" ? "Nephew" : target.gender === "female" ? "Niece" : "Nephew/Niece";
  }
  if (diff >= 2) {
    if (vi) {
      const prefix = diff === 2 ? (target.gender === "female" ? "Bà" : "Ông") : "Cụ";
      return isCousin ? `${prefix} họ` : prefix;
    }
    return target.gender === "female" ? "Great-Aunt" : "Great-Uncle";
  }

  // diff <= -2
  if (vi) {
    if (diff === -2) return isCousin ? "Cháu họ" : "Cháu";
    return isCousin ? "Chắt họ" : "Chắt";
  }
  return "Grand-niece/nephew";
}

function getSpouseOfBloodlineTitle(
  bloodTitleViOrEn: string,
  lca: LcaMatch,
  spouse: Person,
  vi: boolean
): string {
  const isMale = spouse.gender === "male";
  const isFemale = spouse.gender === "female";
  const diff = lca.depthA - lca.depthB;

  if (vi) {
    if (lca.depthA === 0 && lca.depthB === 1) {
      return isFemale ? "Con dâu" : isMale ? "Con rể" : "Con dâu/rể";
    }
    if (lca.depthA === 0 && lca.depthB >= 2) {
      return isFemale ? "Cháu dâu" : isMale ? "Cháu rể" : "Cháu dâu/rể";
    }
    if (diff === 0) {
      const base = bloodTitleViOrEn.replace(" họ", "");
      const suffix = lca.depthA > 1 ? " họ" : "";
      if (base.startsWith("Anh") || base.startsWith("Chị")) {
        return `${isMale ? "Anh rể" : isFemale ? "Chị dâu" : "Anh/Chị dâu/rể"}${suffix}`;
      }
      if (base.startsWith("Em")) {
        return `${isMale ? "Em rể" : isFemale ? "Em dâu" : "Em dâu/rể"}${suffix}`;
      }
      return `${isMale ? "Anh/Em rể" : isFemale ? "Chị/Em dâu" : "Dâu/Rể"}${suffix}`;
    }
    if (diff === 1) {
      const base = bloodTitleViOrEn.replace(" họ", "");
      const suffix = lca.depthA > 2 ? " họ" : "";
      if (base === "Bác") return `Bác${suffix}`;
      if (base === "Chú") return `Thím${suffix}`;
      if (base === "Cậu") return `Mợ${suffix}`;
      if (base === "Cô" || base === "Dì") return `Dượng${suffix}`;
      return `${isMale ? "Dượng" : isFemale ? "Thím/Mợ" : "Bác"}${suffix}`;
    }
    if (diff < 0) {
      return isFemale ? "Cháu dâu" : isMale ? "Cháu rể" : "Cháu";
    }
    if (diff >= 2) {
      return isFemale ? "Bà" : isMale ? "Ông" : "Ông/Bà";
    }
    return isFemale ? "Cháu dâu" : isMale ? "Cháu rể" : "Cháu";
  }

  if (lca.depthA === 0 && lca.depthB === 1) {
    return isFemale ? "Daughter-in-law" : isMale ? "Son-in-law" : "Child-in-law";
  }
  if (diff === 0) {
    return isMale ? "Brother-in-law" : isFemale ? "Sister-in-law" : "Sibling-in-law";
  }
  if (diff === 1) {
    return isMale ? "Uncle" : isFemale ? "Aunt" : "Aunt/Uncle";
  }
  if (diff < 0) return "Niece/Nephew-in-law";
  return isMale ? "Great-Uncle" : "Great-Aunt";
}

const EMPTY_KINSHIP_MAP = new Map<string, string>();

/**
 * Computes a map of kinship titles (`toPersonId -> title`) from `fromPersonId`'s perspective
 * across bloodline relatives, spouses, and in-laws.
 */
export function computeKinshipMap(
  fromPersonId: string | null,
  people: Person[],
  marriages: Marriage[],
  locale?: string
): Map<string, string> {
  if (!fromPersonId) return EMPTY_KINSHIP_MAP;

  const { allPeople, personById, marriagesBySpouse, parentMarriageByChild } = sanitizeMarriages(
    people,
    marriages
  );

  const fromPerson = personById.get(fromPersonId);
  if (!fromPerson) return EMPTY_KINSHIP_MAP;

  const result = new Map<string, string>();

  const vi = isViLocale(locale);
  const ancA = buildAncestorMap(fromPersonId, parentMarriageByChild);

  // Cache ancestor maps for other people
  const ancCache = new Map<string, Map<string, AncestorEntry>>();
  const getAncestors = (pid: string) => {
    let cached = ancCache.get(pid);
    if (!cached) {
      cached = buildAncestorMap(pid, parentMarriageByChild);
      ancCache.set(pid, cached);
    }
    return cached;
  };

  // 1. Direct spouses of A
  const directSpouseIds = new Set<string>();
  for (const m of marriagesBySpouse.get(fromPersonId) ?? []) {
    for (const sid of m.spouseIds) {
      if (sid === fromPersonId) continue;
      directSpouseIds.add(sid);
      const sp = personById.get(sid);
      if (!sp) continue;
      const title = vi
        ? sp.gender === "male"
          ? "Chồng"
          : sp.gender === "female"
          ? "Vợ"
          : "Vợ/Chồng"
        : sp.gender === "male"
        ? "Husband"
        : sp.gender === "female"
        ? "Wife"
        : "Spouse";
      result.set(sid, title);
    }
  }

  // 2. Bloodline relatives of A
  const bloodlineLca = new Map<string, LcaMatch>();
  for (const p of allPeople) {
    if (p.id === fromPersonId) continue;
    const ancB = getAncestors(p.id);
    const lca = findBestLca(ancA, ancB);
    if (!lca) continue;
    bloodlineLca.set(p.id, lca);
    if (!result.has(p.id)) {
      const title = computeBloodlineTitle(lca, personById, vi);
      if (title) result.set(p.id, title);
    }
  }

  // 3. Spouses of A's bloodline relatives (in-laws on A's side)
  for (const [relId, lca] of bloodlineLca.entries()) {
    const relPerson = personById.get(relId);
    const relTitle = result.get(relId);
    if (!relPerson || !relTitle) continue;
    // Skip A's direct ancestors (their spouses are already ancestors of A or step-parents)
    if (lca.depthB === 0) continue;

    for (const m of marriagesBySpouse.get(relId) ?? []) {
      for (const sid of m.spouseIds) {
        if (sid === relId || sid === fromPersonId || result.has(sid)) continue;
        const spouse = personById.get(sid);
        if (!spouse) continue;
        const title = getSpouseOfBloodlineTitle(relTitle, lca, spouse, vi);
        result.set(sid, title);
      }
    }
  }

  // 4. Bloodline relatives of A's spouse(s) (in-laws on spouse's side)
  for (const spId of directSpouseIds) {
    const sp = personById.get(spId);
    if (!sp) continue;
    const ancSp = getAncestors(spId);
    const inLawTag = vi
      ? sp.gender === "female"
        ? "vợ"
        : sp.gender === "male"
        ? "chồng"
        : "vợ/chồng"
      : "-in-law";

    for (const p of allPeople) {
      if (p.id === fromPersonId || p.id === spId || result.has(p.id)) continue;
      const ancP = getAncestors(p.id);
      const lca = findBestLca(ancSp, ancP);
      if (!lca) continue;

      if (lca.depthA === 1 && lca.depthB === 0) {
        const title = vi
          ? `${p.gender === "male" ? "Bố" : p.gender === "female" ? "Mẹ" : "Cha/Mẹ"} ${inLawTag}`
          : p.gender === "male"
          ? "Father-in-law"
          : p.gender === "female"
          ? "Mother-in-law"
          : "Parent-in-law";
        result.set(p.id, title);
      } else if (lca.depthA === 1 && lca.depthB === 1) {
        const seniority = compareSeniority(p, sp);
        const title = vi
          ? `${seniority < 0 ? (p.gender === "male" ? "Anh" : p.gender === "female" ? "Chị" : "Anh/Chị") : seniority > 0 ? "Em" : "Anh/Em"} ${inLawTag}`
          : p.gender === "male"
          ? "Brother-in-law"
          : p.gender === "female"
          ? "Sister-in-law"
          : "Sibling-in-law";
        result.set(p.id, title);
      } else {
        const title = computeBloodlineTitle(lca, personById, vi);
        if (title) result.set(p.id, title);
      }
    }
  }

  // 5. Co-parents-in-law (Thông gia): parents of A's children's spouses
  for (const m of marriagesBySpouse.get(fromPersonId) ?? []) {
    for (const childId of m.childrenIds) {
      for (const childM of marriagesBySpouse.get(childId) ?? []) {
        for (const childSpouseId of childM.spouseIds) {
          if (childSpouseId === childId) continue;
          const childSpouseParentM = parentMarriageByChild.get(childSpouseId);
          if (!childSpouseParentM) continue;
          for (const coParentId of childSpouseParentM.spouseIds) {
            if (coParentId !== fromPersonId && !result.has(coParentId)) {
              result.set(coParentId, vi ? "Thông gia" : "Co-parent-in-law");
            }
          }
        }
      }
    }
  }

  return result;
}
