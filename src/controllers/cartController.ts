import type { RequestHandler } from "express";

import {
    addCartSchema,
    updateCartSchema,
} from "../validators/cartSchema.js";

import {
    getCart,
    addToCart,
    updateCart,
    removeFromCart,
} from "../services/cartService.js";

import { AppError } from "../errors/index.js";

export const get: RequestHandler = async (req, res) => {
    const userId = res.locals.authenticatedUserId;

    const cart = await getCart(userId);

    res.status(200).json({
        success: true,
        data: cart,
    });
};

export const add: RequestHandler = async (req, res) => {
    const userId = res.locals.authenticatedUserId;

    const input = addCartSchema.parse(req.body);

    const cart = await addToCart(userId, input);

    res.status(200).json({
        success: true,
        data: cart,
    });
};

export const update: RequestHandler = async (req, res) => {
    const userId = res.locals.authenticatedUserId;

    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
        throw new AppError("Identificador no válido", 400);
    }

    const input = updateCartSchema.parse(req.body);

    const cart = await updateCart(userId, id, input);

    res.status(200).json({
        success: true,
        data: cart,
    });
};

export const remove: RequestHandler = async (req, res) => {
    const userId = res.locals.authenticatedUserId;

    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
        throw new AppError("Identificador no válido", 400);
    }

    const cart = await removeFromCart(userId, id);

    res.status(200).json({
        success: true,
        data: cart,
    });
};