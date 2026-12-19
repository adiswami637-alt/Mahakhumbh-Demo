import { Router, type IRouter } from "express";
import { createClerkClient } from "@clerk/backend";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import {
  auditLogsTable,
  db,
  dynamicFieldsTable,
  familiesTable,
  gotrasTable,
  membersTable,
  tehsilsTable,
} from "@workspace/db";
import {
  CreateDynamicFieldBody,
  CreateDynamicFieldResponse,
  CreateGotraBody,
  CreateGotraResponse,
  CreateTehsilBody,
  CreateTehsilResponse,
  DeleteDynamicFieldParams,
  DeleteGotraParams,
  DeleteTehsilParams,
  GetAdminFamilyParams,
  GetAdminFamilyResponse,
  GetAdminOverviewResponse,
  GetReportSummaryResponse,
  ListAdminDynamicFieldsResponse,
  ListAdminFamiliesQueryParams,
  ListAdminFamiliesResponse,
  ListAdminGotrasResponse,
  ListAdminTehsilsResponse,
  ListAdminUsersResponse,
  ListAuditLogsResponse,
  UpdateAdminFamilyBody,
  UpdateAdminFamilyParams,
  UpdateAdminFamilyResponse,
  UpdateDynamicFieldBody,
  UpdateDynamicFieldParams,
  UpdateDynamicFieldResponse,
  UpdateGotraBody,
  UpdateGotraParams,
  UpdateGotraResponse,
  UpdateTehsilBody,
  UpdateTehsilParams,
  UpdateTehsilResponse,
} from "@workspace/api-zod";
import { actorFor, requireSuperadmin } from "../middlewares/auth";
import { familySearch, findFamily, writeAudit } from "../lib/domain";

const router: IRouter = Router();
router.use("/admin", requireSuperadmin);

const count = async (table: any, condition?: any) => {
  const [row] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(table)
    .where(condition);
  return row?.value ?? 0;
};

router.get("/admin/overview", async (_req, res): Promise<void> => {
  const families = await count(familiesTable);
  const pending = await count(familiesTable, eq(familiesTable.status, "Pending review"));
  const approvedIds = await db
    .select({ id: familiesTable.id })
    .from(familiesTable)
    .where(eq(familiesTable.status, "Approved"));
  const people = approvedIds.length
    ? await count(membersTable, inArray(membersTable.familyId, approvedIds.map(row => row.id)))
    : 0;
  const references =
    (await count(gotrasTable, eq(gotrasTable.active, true))) +
    (await count(tehsilsTable, eq(tehsilsTable.active, true))) +
    (await count(dynamicFieldsTable, eq(dynamicFieldsTable.active, true)));
  res.json(GetAdminOverviewResponse.parse({ families, pending, people, references }));
});

router.get("/admin/families", async (req, res): Promise<void> => {
  const query = ListAdminFamiliesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }
  const families = await db
    .select()
    .from(familiesTable)
    .where(and(familySearch(query.data.q), query.data.status ? eq(familiesTable.status, query.data.status) : undefined))
    .orderBy(desc(familiesTable.createdAt));
  const rows = await Promise.all(families.map(family => findFamily(family.id, true)));
  res.json(ListAdminFamiliesResponse.parse(rows.filter(Boolean)));
});

router.get("/admin/families/:id", async (req, res): Promise<void> => {
  const params = GetAdminFamilyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const family = await findFamily(params.data.id, true);
  if (!family) {
    res.status(404).json({ error: "Family not found" });
    return;
  }
  res.json(GetAdminFamilyResponse.parse(family));
});

router.patch("/admin/families/:id", async (req, res): Promise<void> => {
  const params = UpdateAdminFamilyParams.safeParse(req.params);
  const parsed = UpdateAdminFamilyBody.safeParse(req.body);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await findFamily(params.data.id, true);
  if (!existing) {
    res.status(404).json({ error: "Family not found" });
    return;
  }

  await db.transaction(async tx => {
    const { members, ...familyPatch } = parsed.data;
    await tx
      .update(familiesTable)
      .set({ ...familyPatch, updatedAt: new Date() })
      .where(eq(familiesTable.id, params.data.id));
    if (members) {
      await tx.delete(membersTable).where(eq(membersTable.familyId, params.data.id));
      await tx.insert(membersTable).values(
        members.map((member, index) => ({
          familyId: params.data.id,
          name: member.name.trim(),
          gender: member.gender,
          age: member.age,
          relationship: member.relationship,
          occupation: member.occupation,
          employment: member.employment,
          qualification: member.qualification,
          marriedStatus: member.marriedStatus,
          sortOrder: index,
        })),
      );
    }
  });

  const updated = await findFamily(params.data.id, true);
  if (!updated) {
    res.status(404).json({ error: "Family not found" });
    return;
  }
  await writeAudit(actorFor(req), "update", "family", params.data.id, {
    status: parsed.data.status ?? existing.status,
  });
  res.json(UpdateAdminFamilyResponse.parse(updated));
});

router.get("/admin/catalogs/gotras", async (_req, res): Promise<void> => {
  const rows = await db.select().from(gotrasTable).orderBy(asc(gotrasTable.name));
  res.json(ListAdminGotrasResponse.parse(rows));
});

router.post("/admin/catalogs/gotras", async (req, res): Promise<void> => {
  const parsed = CreateGotraBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db.insert(gotrasTable).values(parsed.data).returning();
  await writeAudit(actorFor(req), "create", "gotra", row.id, { name: row.name });
  res.status(201).json(CreateGotraResponse.parse(row));
});

router.patch("/admin/catalogs/gotras/:id", async (req, res): Promise<void> => {
  const params = UpdateGotraParams.safeParse(req.params);
  const parsed = UpdateGotraBody.safeParse(req.body);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db.update(gotrasTable).set({ ...parsed.data, updatedAt: new Date() }).where(eq(gotrasTable.id, params.data.id)).returning();
  if (!row) {
    res.status(404).json({ error: "Gotra not found" });
    return;
  }
  await writeAudit(actorFor(req), "update", "gotra", row.id, { name: row.name });
  res.json(UpdateGotraResponse.parse(row));
});

router.delete("/admin/catalogs/gotras/:id", async (req, res): Promise<void> => {
  const params = DeleteGotraParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db.update(gotrasTable).set({ active: false, updatedAt: new Date() }).where(eq(gotrasTable.id, params.data.id)).returning();
  if (!row) {
    res.status(404).json({ error: "Gotra not found" });
    return;
  }
  await writeAudit(actorFor(req), "archive", "gotra", row.id, { name: row.name });
  res.sendStatus(204);
});

router.get("/admin/catalogs/tehsils", async (_req, res): Promise<void> => {
  const rows = await db.select().from(tehsilsTable).orderBy(asc(tehsilsTable.name));
  res.json(ListAdminTehsilsResponse.parse(rows));
});

router.post("/admin/catalogs/tehsils", async (req, res): Promise<void> => {
  const parsed = CreateTehsilBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db.insert(tehsilsTable).values({ ...parsed.data, abbreviation: parsed.data.abbreviation.trim().toUpperCase() }).returning();
  await writeAudit(actorFor(req), "create", "tehsil", row.id, { name: row.name });
  res.status(201).json(CreateTehsilResponse.parse(row));
});

router.patch("/admin/catalogs/tehsils/:id", async (req, res): Promise<void> => {
  const params = UpdateTehsilParams.safeParse(req.params);
  const parsed = UpdateTehsilBody.safeParse(req.body);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db.update(tehsilsTable).set({ ...parsed.data, abbreviation: parsed.data.abbreviation?.trim().toUpperCase(), updatedAt: new Date() }).where(eq(tehsilsTable.id, params.data.id)).returning();
  if (!row) {
    res.status(404).json({ error: "Tehsil not found" });
    return;
  }
  await writeAudit(actorFor(req), "update", "tehsil", row.id, { name: row.name });
  res.json(UpdateTehsilResponse.parse(row));
});

router.delete("/admin/catalogs/tehsils/:id", async (req, res): Promise<void> => {
  const params = DeleteTehsilParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db.update(tehsilsTable).set({ active: false, updatedAt: new Date() }).where(eq(tehsilsTable.id, params.data.id)).returning();
  if (!row) {
    res.status(404).json({ error: "Tehsil not found" });
    return;
  }
  await writeAudit(actorFor(req), "archive", "tehsil", row.id, { name: row.name });
  res.sendStatus(204);
});

router.get("/admin/catalogs/dynamic-fields", async (_req, res): Promise<void> => {
  const rows = await db.select().from(dynamicFieldsTable).orderBy(asc(dynamicFieldsTable.sortOrder), asc(dynamicFieldsTable.name));
  res.json(ListAdminDynamicFieldsResponse.parse(rows));
});

router.post("/admin/catalogs/dynamic-fields", async (req, res): Promise<void> => {
  const parsed = CreateDynamicFieldBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db.insert(dynamicFieldsTable).values(parsed.data).returning();
  await writeAudit(actorFor(req), "create", "dynamic_field", row.id, { name: row.name });
  res.status(201).json(CreateDynamicFieldResponse.parse(row));
});

router.patch("/admin/catalogs/dynamic-fields/:id", async (req, res): Promise<void> => {
  const params = UpdateDynamicFieldParams.safeParse(req.params);
  const parsed = UpdateDynamicFieldBody.safeParse(req.body);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db.update(dynamicFieldsTable).set({ ...parsed.data, updatedAt: new Date() }).where(eq(dynamicFieldsTable.id, params.data.id)).returning();
  if (!row) {
    res.status(404).json({ error: "Dynamic field not found" });
    return;
  }
  await writeAudit(actorFor(req), "update", "dynamic_field", row.id, { name: row.name });
  res.json(UpdateDynamicFieldResponse.parse(row));
});

router.delete("/admin/catalogs/dynamic-fields/:id", async (req, res): Promise<void> => {
  const params = DeleteDynamicFieldParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db.update(dynamicFieldsTable).set({ active: false, updatedAt: new Date() }).where(eq(dynamicFieldsTable.id, params.data.id)).returning();
  if (!row) {
    res.status(404).json({ error: "Dynamic field not found" });
    return;
  }
  await writeAudit(actorFor(req), "archive", "dynamic_field", row.id, { name: row.name });
  res.sendStatus(204);
});

router.get("/admin/reports/summary", async (_req, res): Promise<void> => {
  const approved = await db.select().from(familiesTable).where(eq(familiesTable.status, "Approved"));
  const ids = approved.map(family => family.id);
  const members = ids.length
    ? await db.select().from(membersTable).where(inArray(membersTable.familyId, ids))
    : [];
  const toCounts = (values: string[]) => {
    const counts = new Map<string, number>();
    values.forEach(value => counts.set(value || "Not provided", (counts.get(value || "Not provided") ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, count: value }));
  };
  res.json(GetReportSummaryResponse.parse({
    families: approved.length,
    people: members.length,
    locations: new Set(approved.map(family => family.location)).size,
    gotras: toCounts(approved.map(family => family.gotra ?? "")),
    employment: toCounts(members.map(member => member.employment)),
    qualification: toCounts(members.map(member => member.qualification)),
    marriedStatus: toCounts(members.map(member => member.marriedStatus)),
  }));
});

router.get("/admin/users", async (_req, res): Promise<void> => {
  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!secretKey) {
    res.status(500).json({ error: "Identity provider is not configured" });
    return;
  }
  const clerk = createClerkClient({ secretKey });
  const result = await clerk.users.getUserList({ limit: 100 });
  const users = result.data.map(user => ({
    id: user.id,
    name: [user.firstName, user.lastName].filter(Boolean).join(" ") || "Unnamed user",
    email: user.primaryEmailAddress?.emailAddress ?? "",
    role: user.publicMetadata?.role === "superadmin" ? "Super admin" : "Reviewer",
    status: user.banned ? "Banned" : "Active",
    login: user.lastSignInAt ? new Date(user.lastSignInAt).toISOString() : "Never",
  }));
  res.json(ListAdminUsersResponse.parse(users));
});

router.get("/admin/audit-logs", async (_req, res): Promise<void> => {
  const rows = await db.select().from(auditLogsTable).orderBy(desc(auditLogsTable.createdAt)).limit(200);
  res.json(ListAuditLogsResponse.parse(rows));
});

export default router;