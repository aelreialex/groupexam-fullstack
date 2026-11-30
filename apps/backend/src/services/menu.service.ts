import {
  type Menu,
  type Product,
  type Ingredient,
  GeneratedDish,
} from "@app/shared";
import "../models/ingredient.model";
import ProductModel from "../models/product.model";
import IngredientModel from "../models/ingredient.model";

export const getMenu = async (): Promise<Menu> => {
  const result = await ProductModel.find({ onMenu: true })
    .select("-__v")
    .populate({ path: "ingredients extras condiments", select: "-__v" })
    .lean<Product[]>();
  result.sort((a, b) => a.sortOrder - b.sortOrder);
  const meals: Product[] = result.filter((m) => m.category === "meal");
  const drinks: Product[] = result.filter((d) => d.category === "drink");

  return {
    meals,
    drinks,
  };
};

export const getIngredients = async (): Promise<Ingredient[]> => {
  const result: Ingredient[] = await IngredientModel.find({
    isCustomizable: true,
    inStock: true,
  });

  return result;
};

export const getIngredientsById = async (
  generatedDish: GeneratedDish,
): Promise<Ingredient[]> => {
  const ids = [
    ...generatedDish.ingredients,
    ...generatedDish.extras,
    ...generatedDish.condiments,
  ];

  const result: Ingredient[] = await IngredientModel.find({
    _id: {
      $in: ids,
    },
  });

  if (result.length !== ids.length) {
    throw new Error("Några ingredienser kunde inte hittas");
  }

  return result;
};
