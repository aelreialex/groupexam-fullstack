import {
  generatedDishSchema,
  ValidatedGeneratedDish,
  validatedGeneratedDishSchema,
} from "@app/shared";
import { AI_MODEL, groq } from "../ai/model";
import { SYSTEM_PROMPT } from "../ai/prompts";
import * as menuService from "./menu.service";
import z from "zod";

export const generateDish = async (
  message: string,
): Promise<ValidatedGeneratedDish> => {
  // Hämta alla ingredienser från db
  const allIngredients = await menuService.getIngredients();

  // Prompt med ingredienser + kundens önskemål
  const userPrompt = `
    Tillgängliga ingredienser:
    ${JSON.stringify(allIngredients)}

    Kundens önskemål:
    ${message}
  `;

  // Hela kontexten + config för output skickas till LLM
  const response = await groq.chat.completions.create({
    model: AI_MODEL,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "generated_dish",
        strict: true,
        schema: z.toJSONSchema(generatedDishSchema),
      },
    },
  });

  // Svar från LLM
  const content = response.choices[0].message.content;

  if (!content) {
    throw new Error("AI returnerade ett tomt svar");
  }

  // Validera svar mot schema
  const generatedDish = generatedDishSchema.parse(JSON.parse(content));

  // Hämta "hela" ingredienser utifrån genererad maträtt
  // och konvertera ObjectId till strängar
  const ingredientsInDish = await menuService.getIngredientsById(generatedDish);
  const ingredientsInDishConverted = ingredientsInDish.map((ingredient) => ({
    _id: ingredient._id.toString(),
    name: ingredient.name,
    role: ingredient.role,
    price: ingredient.price,
    allergens: ingredient.allergens,
    isCustomizable: ingredient.isCustomizable,
    inStock: ingredient.inStock,
  }));

  const ingredients = ingredientsInDishConverted.filter(
    (i) => i.role === "base" || i.role === "sausage",
  );
  const ingredientsBase = ingredientsInDishConverted.filter(
    (i) => i.role === "base",
  );
  const ingredientsSausage = ingredientsInDishConverted.filter(
    (i) => i.role === "sausage",
  );
  const extras = ingredientsInDishConverted.filter((i) => i.role === "topping");
  const condiments = ingredientsInDishConverted.filter(
    (i) => i.role === "condiment",
  );

  console.log({
    roles: ingredientsInDishConverted.map((i) => i.role),
    base: ingredientsBase.length,
    sausage: ingredientsSausage.length,
    extras: extras.length,
    condiments: condiments.length,
  });

  // Validera så antalet ingredienser följer regler
  if (
    ingredientsBase.length !== 1 ||
    ingredientsSausage.length <= 0 ||
    extras.length > 3 ||
    condiments.length > 2
  ) {
    throw new Error("Ogiltig kombination av ingredienser");
  }

  // Beräkna pris
  const price = ingredientsInDishConverted.reduce(
    (total, currentIngredient) => {
      return total + currentIngredient.price;
    },
    0,
  );

  // Skapa validerat maträttsobjekt att skicka till frontend
  const dish = {
    name: generatedDish.name,
    description: generatedDish.description,
    price,
    ingredients,
    extras,
    condiments,
  };

  const validatedGeneratedDish = validatedGeneratedDishSchema.parse(dish);

  return validatedGeneratedDish;
};
