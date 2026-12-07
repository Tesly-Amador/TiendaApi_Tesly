import type { RequestHandler } from "express";
import { productSchema } from "../validators/productSchema.js";
import {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
} from "../services/productService.js";
import { AppError } from "../errors/index.js";

export const getAll: RequestHandler = async (req, res) => {
    const products = await getProducts();

    res.status(200).json({
        success: true,
        data: products,
    });
};

export const getById: RequestHandler = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new AppError("Identificador no válido", 400);
    }

    const product = await getProductById(id);

    if (!product) {
        throw new AppError("Producto no encontrado", 404);
    }

    res.status(200).json({
        success: true,
        data: product,
    });
};

export const create: RequestHandler = async (req, res) => {
    const input = productSchema.parse(req.body);

    const product = await createProduct(input);

    res.status(201).json({
        success: true,
        data: product,
    });
};

export const update: RequestHandler = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new AppError("Identificador no válido", 400);
    }

    const input = productSchema.parse(req.body);

    const product = await updateProduct(id, input);

    res.status(200).json({
        success: true,
        data: product,
    });
};

export const remove: RequestHandler = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new AppError("Identificador no válido", 400);
    }

    await deleteProduct(id);

    res.status(200).json({
        success: true,
        message: "Producto eliminado correctamente",
    });
};