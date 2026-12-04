import {
  type Menu,
  type Product,
  type Ingredient,
  GeneratedDish,
  CreateAdminProduct,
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
  const result = await IngredientModel.find({
    isCustomizable: true,
    inStock: true,
  }).lean<Ingredient[]>();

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

  const result = await IngredientModel.find({
    _id: {
      $in: ids,
    },
    isCustomizable: true,
    inStock: true,
  }).lean<Ingredient[]>();

  // Kollar så att alla ingredienser som skickades med i generatedDish faktiskt finns i db
  // Kollar även för att inga dubbletter skickades med i generatedDish
  if (result.length !== ids.length) {
    throw new Error("Felaktigt antal ingredienser hämtades från databasen");
  }

  return result;
};

export const createProduct = async (
  productData: CreateAdminProduct,
): Promise<Product | null> => {
  // Collect all unique ingredient IDs for database lookup
  const ingredientIds = [
    ...new Set([
      ...productData.ingredients,
      ...productData.extras,
      ...productData.condiments,
    ]),
  ];

  const ingredients = await IngredientModel.find({
    _id: { $in: ingredientIds },
    inStock: true,
  }).lean();

  // Calculate prices
  const price = ingredients.reduce(
    (sum, ingredient) => sum + ingredient.price,
    0,
  );

  const product = await ProductModel.create({
    ...productData,
    price,
  });
  console.log(product);

  const populatedProduct = await ProductModel.findById(product._id)
    .populate("ingredients")
    .populate("extras")
    .populate("condiments")
    .lean<Product>();

  return populatedProduct;
};
