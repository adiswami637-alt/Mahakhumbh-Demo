import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import {
  auditLogsTable,
  db,
  familiesTable,
  membersTable,
  type Family,
} from "@workspace/db";

export async function familyWithMembers(family: Family) {
  const members = await db
    .select()
    .from(membersTable)
    .where(eq(membersTable.familyId, family.id))
    .orderBy(asc(membersTable.sortOrder), asc(membersTable.id));
  return { ...family, members };
}

export async function findFamily(id: number, includeAll = false) {
  const [family] = await db
    .select()
    .from(familiesTable)
    .where(and(eq(familiesTable.id, id), includeAll ? undefined : eq(familiesTable.status, "Approved")));
  return family ? familyWithMembers(family) : null;
}

export function familySearch(q: string | undefined) {
  if (!q?.trim()) return undefined;
  const value = `%${q.trim()}%`;
  return or(
    ilike(familiesTable.head, value),
    ilike(familiesTable.location, value),
    ilike(familiesTable.gotra, value),
    ilike(familiesTable.code, value),
  );
}

export async function writeAudit(
  actor: { id: string; email: string },
  action: string,
  entity: string,
  entityId: string | number | null,
  metadata: Record<string, unknown> = {},
) {
  await db.insert(auditLogsTable).values({
    actorId: actor.id,
    actorEmail: actor.email,
    action,
    entity,
    entityId: entityId == null ? null : String(entityId),
    metadata,
  });
}

export function countExpression(column: any) {
  return sql<number>`count(${column})::int`;
}

export const newestFirst = desc;