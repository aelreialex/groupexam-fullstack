import { z } from "zod";
import { createIngredientSchema } from "./ingredient";

export const generateDishRequestSchema = z.object({
  message: z.string().min(1, "Message is required"),
});

export type GenerateDishRequest = z.infer<typeof generateDishRequestSchema>;

// AI:ns output
export const generatedDishSchema = z.object({
  canFulfill: z.boolean(),
  explanation: z.string(),
  name: z.string(),
  description: z.string(),
  ingredients: z.array(z.string()),
  extras: z.array(z.string()),
  condiments: z.array(z.string()),
});

export type GeneratedDish = z.infer<typeof generatedDishSchema>;

// Backendens validerade maträtt
export const validatedGeneratedDishSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(1),
  price: z.number().int().min(0),
  ingredients: z.array(createIngredientSchema),
  extras: z.array(createIngredientSchema),
  condiments: z.array(createIngredientSchema),
});

export type ValidatedGeneratedDish = z.infer<
  typeof validatedGeneratedDishSchema
>;
