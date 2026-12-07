import { Router } from "express";

import {
    getAll,
    getById,
    create,
    update,
    remove,
} from "../controllers/productController.js";

import { authenticate } from "../middlewares/authenticate.js";
import { requirePermission } from "../middlewares/requirePermission.js";

const router = Router();

router
    .get(
        "/",
        authenticate,
        requirePermission("products.read"),
        getAll
    )
    .get(
        "/:id",
        authenticate,
        requirePermission("products.read"),
        getById
    )
    .post(
        "/",
        authenticate,
        requirePermission("products.create"),
        create
    )
    .put(
        "/:id",
        authenticate,
        requirePermission("products.update"),
        update
    )
    .delete(
        "/:id",
        authenticate,
        requirePermission("products.delete"),
        remove
    );

export default router;