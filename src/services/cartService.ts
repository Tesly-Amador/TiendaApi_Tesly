import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/index.js";
import type {
    AddCartInput,
    UpdateCartInput,
} from "../validators/cartSchema.js";

async function getCustomerId(userId: number) {
    const customer = await prisma.clientes.findUnique({
        where: {
            id_usuario: userId,
        },
        select: {
            id_cliente: true,
        },
    });

    if (!customer) {
        throw new AppError("Cliente no encontrado", 404);
    }

    return customer.id_cliente;
}

export async function getCart(userId: number) {
    const customerId = await getCustomerId(userId);

    const cart = await prisma.carrito.findFirst({
        where: {
            id_cliente: customerId,
            estado: "activo",
        },
        orderBy: {
            id_carrito: "desc",
        },
        include: {
            detalle_carrito: {
                include: {
                    productos: true,
                },
            },
        },
    });

    if (!cart) {
        return {
            id_carrito: null,
            detalle_carrito: [],
            total: "0.00",
        };
    }

    const total = cart.detalle_carrito.reduce(
        (sum, detail) =>
            sum + Math.round(
                Number(detail.productos.precio) * 100
            ) * detail.cantidad,
        0
    );

    return {
        ...cart,
        total: (total / 100).toFixed(2),
    };
}

export async function addToCart(
    userId: number,
    input: AddCartInput
) {
    const customerId = await getCustomerId(userId);

    await prisma.$transaction(async (tx) => {

        await tx.$queryRaw`
            SELECT id_cliente
            FROM public.clientes
            WHERE id_cliente = ${customerId}
            FOR UPDATE
        `;

        const product = await tx.productos.findUnique({
            where: {
                id_producto: input.id_producto,
            },
        });

        if (!product) {
            throw new AppError("Producto no encontrado", 404);
        }

        let cart = await tx.carrito.findFirst({
            where: {
                id_cliente: customerId,
                estado: "activo",
            },
            orderBy: {
                id_carrito: "desc",
            },
        });

        if (!cart) {
            cart = await tx.carrito.create({
                data: {
                    id_cliente: customerId,
                    fecha: new Date(),
                    estado: "activo",
                },
            });
        }

        const detail = await tx.detalle_carrito.findUnique({
            where: {
                id_carrito_id_producto: {
                    id_carrito: cart.id_carrito,
                    id_producto: input.id_producto,
                },
            },
        });

        const quantity =
            (detail?.cantidad ?? 0) + input.cantidad;

        if (quantity > product.stock) {
            throw new AppError("Stock insuficiente", 400);
        }

        await tx.detalle_carrito.upsert({
            where: {
                id_carrito_id_producto: {
                    id_carrito: cart.id_carrito,
                    id_producto: input.id_producto,
                },
            },
            update: {
                cantidad: quantity,
            },
            create: {
                id_carrito: cart.id_carrito,
                id_producto: input.id_producto,
                cantidad: input.cantidad,
            },
        });
    });

    return getCart(userId);
}

export async function updateCart(
    userId: number,
    detailId: number,
    input: UpdateCartInput
) {
    const customerId = await getCustomerId(userId);

    await prisma.$transaction(async (tx) => {

        await tx.$queryRaw`
            SELECT id_cliente
            FROM public.clientes
            WHERE id_cliente = ${customerId}
            FOR UPDATE
        `;

        const detail = await tx.detalle_carrito.findFirst({
            where: {
                id_detalle_carrito: detailId,
                carrito: {
                    id_cliente: customerId,
                    estado: "activo",
                },
            },
            include: {
                productos: true,
            },
        });

        if (!detail) {
            throw new AppError(
                "Producto no encontrado en el carrito", 404
            );
        }

        if (input.cantidad > detail.productos.stock) {
            throw new AppError("Stock insuficiente", 400);
        }

        await tx.detalle_carrito.update({
            where: {
                id_detalle_carrito: detailId,
            },
            data: {
                cantidad: input.cantidad,
            },
        });
    });

    return getCart(userId);
}

export async function removeFromCart(
    userId: number,
    detailId: number
) {
    const customerId = await getCustomerId(userId);

    await prisma.$transaction(async (tx) => {

        await tx.$queryRaw`
            SELECT id_cliente
            FROM public.clientes
            WHERE id_cliente = ${customerId}
            FOR UPDATE
        `;

        const result = await tx.detalle_carrito.deleteMany({
            where: {
                id_detalle_carrito: detailId,
                carrito: {
                    id_cliente: customerId,
                    estado: "activo",
                },
            },
        });

        if (result.count === 0) {
            throw new AppError(
                "Producto no encontrado en el carrito", 404
            );
        }
    });

    return getCart(userId);
}