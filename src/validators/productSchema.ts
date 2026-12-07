import { z } from "zod";

export const productSchema = z.strictObject({
    id_categoria: z.number().int().positive(),

    codigo: z.string().trim().min(1).max(50),

    nombre: z.string().trim().min(2).max(150),

    precio: z.number().positive().max(9999999999.99)
        .multipleOf(0.01),

    stock: z.number().int().min(0).max(2147483647),
});

export type ProductInput = z.infer<typeof productSchema>;