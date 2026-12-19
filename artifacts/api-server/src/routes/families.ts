import { Router, type IRouter } from "express";
import { and, asc, eq } from "drizzle-orm";
import { db, familiesTable, membersTable } from "@workspace/db";
import {
  CreateFamilyBody,
  CreateFamilyResponse,
  GetPublicFamilyParams,
  GetPublicFamilyResponse,
  ListPublicFamiliesQueryParams,
  ListPublicFamiliesResponse,
} from "@workspace/api-zod";
import { familySearch, findFamily } from "../lib/domain";

const router: IRouter = Router();

router.get("/families", async (req, res): Promise<void> => {
  const query = ListPublicFamiliesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const families = await db
    .select()
    .from(familiesTable)
    .where(and(eq(familiesTable.status, "Approved"), familySearch(query.data.q)))
    .orderBy(asc(familiesTable.head));
  const rows = await Promise.all(families.map(family => findFamily(family.id)));
  res.json(ListPublicFamiliesResponse.parse(rows.filter(Boolean)));
});

router.post("/families", async (req, res): Promise<void> => {
  const parsed = CreateFamilyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  if (!parsed.data.consent) {
    res.status(400).json({ error: "Consent is required before submitting a family record" });
    return;
  }

  const family = await db.transaction(async tx => {
    const [created] = await tx
      .insert(familiesTable)
      .values({
        code: "PENDING",
        head: parsed.data.head.trim(),
        location: parsed.data.location.trim(),
        pincode: parsed.data.pincode,
        gotra: parsed.data.gotra?.trim() || null,
        consent: true,
      })
      .returning();
    const code = `PF-${new Date().getFullYear()}-${String(created.id).padStart(6, "0")}`;
    const [updated] = await tx
      .update(familiesTable)
      .set({ code, updatedAt: new Date() })
      .where(eq(familiesTable.id, created.id))
      .returning();
    await tx.insert(membersTable).values(
      parsed.data.members.map((member, index) => ({
        familyId: created.id,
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
    const members = await tx
      .select()
      .from(membersTable)
      .where(eq(membersTable.familyId, created.id))
      .orderBy(asc(membersTable.sortOrder));
    return { ...updated, members };
  });

  res.status(201).json(CreateFamilyResponse.parse(family));
});

router.get("/families/:id", async (req, res): Promise<void> => {
  const params = GetPublicFamilyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const family = await findFamily(params.data.id);
  if (!family) {
    res.status(404).json({ error: "Approved family not found" });
    return;
  }
  res.json(GetPublicFamilyResponse.parse(family));
});

export default router;