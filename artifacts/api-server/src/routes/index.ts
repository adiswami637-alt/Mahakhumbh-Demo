import { Router, type IRouter } from "express";
import healthRouter from "./health";
import familiesRouter from "./families";
import catalogsRouter from "./catalogs";
import adminRouter from "./admin";
import contactRouter from "./contact";

const router: IRouter = Router();

router.use(healthRouter);
router.use(familiesRouter);
router.use(catalogsRouter);
router.use(adminRouter);
router.use(contactRouter);

export default router;
