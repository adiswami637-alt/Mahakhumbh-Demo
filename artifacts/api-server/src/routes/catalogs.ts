import { Router, type IRouter } from "express";
import { asc, eq } from "drizzle-orm";
import { db, gotrasTable, tehsilsTable } from "@workspace/db";
import { ListPublicGotrasResponse, ListPublicTehsilsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/catalogs/gotras", async (_req, res): Promise<void> => {
  const rows = await db.select().from(gotrasTable).where(eq(gotrasTable.active, true)).orderBy(asc(gotrasTable.name));
  res.json(ListPublicGotrasResponse.parse(rows));
});

router.get("/catalogs/tehsils", async (_req, res): Promise<void> => {
  const rows = await db.select().from(tehsilsTable).where(eq(tehsilsTable.active, true)).orderBy(asc(tehsilsTable.name));
  res.json(ListPublicTehsilsResponse.parse(rows));
});

export default router;