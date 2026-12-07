import { prisma } from "../lib/prisma.js";
import type { ProductInput } from "../validators/productSchema.js";

export async function getProducts() {
    return prisma.productos.findMany({
        include: {
            categorias: true,
        },
        orderBy: {
            id_producto: "asc",
        },
    });
}

export async function getProductById(id: number) {
    return prisma.productos.findUnique({
        where: {
            id_producto: id,
        },
        include: {
            categorias: true,
        },
    });
}

export async function createProduct(input: ProductInput) {
    return prisma.productos.create({
        data: {
            id_categoria: input.id_categoria,
            codigo: input.codigo,
            nombre: input.nombre,
            precio: input.precio,
            stock: input.stock,
        },
    });
}

export async function updateProduct(
    id: number,
    input: ProductInput
) {
    return prisma.productos.update({
        where: {
            id_producto: id,
        },
        data: {
            id_categoria: input.id_categoria,
            codigo: input.codigo,
            nombre: input.nombre,
            precio: input.precio,
            stock: input.stock,
        },
    });
}

export async function deleteProduct(id: number) {
    return prisma.productos.delete({
        where: {
            id_producto: id,
        },
    });
}