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
): Promise<
  ValidatedGeneratedDish | { canFulfill: false; explanation: string }
> => {
  // Hämta alla ingredienser från db
  const allIngredients = await menuService.getIngredients();

  // Prompt med ingredienser + kundens önskemål
  const userPrompt = `
    Tillgängliga ingredienser:
    ${JSON.stringify(allIngredients)}

    Kundens önskemål:
    ${message}
  `;

  // Kontext + config för structured output skickas till LLM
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

  if (!generatedDish.canFulfill) {
    return {
      canFulfill: false,
      explanation: generatedDish.explanation,
    };
  }

  // Hämta "hela" ingredienser utifrån genererad maträtt
  // och konvertera ObjectId till strängar
  const ingredientsInDish = await menuService.getIngredientsById(generatedDish);
  const ingredientsInDishConverted = ingredientsInDish.map((ingredient) => ({
    ...ingredient,
    _id: ingredient._id.toString(),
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
