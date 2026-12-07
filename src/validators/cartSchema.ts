import { z } from "zod";

export const addCartSchema = z.strictObject({
    id_producto: z.number().int().positive().max(2147483647),
    cantidad: z.number().int().positive().max(2147483647),
});

export const updateCartSchema = z.strictObject({
    cantidad: z.number().int().positive().max(2147483647),
});

export type AddCartInput = z.infer<typeof addCartSchema>;

export type UpdateCartInput = z.infer<typeof updateCartSchema>;