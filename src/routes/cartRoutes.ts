import { Router } from "express";

import {
    get,
    add,
    update,
    remove,
} from "../controllers/cartController.js";

import { authenticate } from "../middlewares/authenticate.js";
import { requirePermission } from "../middlewares/requirePermission.js";

const router = Router();

router
    .get(
        "/",
        authenticate,
        requirePermission("cart.read"),
        get
    )
    .post(
        "/",
        authenticate,
        requirePermission("cart.add"),
        add
    )
    .put(
        "/:id",
        authenticate,
        requirePermission("cart.update"),
        update
    )
    .delete(
        "/:id",
        authenticate,
        requirePermission("cart.delete"),
        remove
    );

export default router;