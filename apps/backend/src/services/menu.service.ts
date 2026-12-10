import {
    type Menu,
    type Product,
    type Ingredient,
    GeneratedDish,
    CreateAdminProduct,
    UpdateAdminProduct,
} from "@app/shared";
import "../models/ingredient.model";
import ProductModel from "../models/product.model";
import IngredientModel from "../models/ingredient.model";
import createError from "http-errors";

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

export const getAllIngredients = async (): Promise<Ingredient[]> => {
  const result = await IngredientModel.find({}).lean<Ingredient[]>();

  return result;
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
): Promise<Product> => {
    let product;

    if (productData.category === "meal") {
        product = await createMeal(productData);
    } else if (productData.category === "drink") {
        product = await createDrink(productData);
    } else {
        throw createError(400, "Ogiltig kategori");
    }

    return product;
};

export const createDrink = async (
    productData: CreateAdminProduct,
): Promise<Product> => {
    if (productData.price === undefined) {
        throw createError(400, "Pris saknas");
    }

    // Write product to db
    const product = await ProductModel.create({
        ...productData,
        ingredients: [],
        extras: [],
        condiments: [],
    });

    if (!product) {
        throw createError(400, "Kunde inte skapa dryck");
    }

    return {
        ...product.toObject(),
        _id: product._id.toString(),
        ingredients: [],
        extras: [],
        condiments: [],
    };
};

export const createMeal = async (
    productData: CreateAdminProduct,
): Promise<Product> => {
    // Check for duplicates
    const allSelectedIds = [
        ...productData.ingredients,
        ...productData.extras,
        ...productData.condiments,
    ];

    if (new Set(allSelectedIds).size !== allSelectedIds.length) {
        throw createError(400, "Samma ingrediens kan inte väljas flera gånger");
    }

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
    }).lean();

    // Create map for quick lookups
    const ingredientMap = new Map(
        ingredients.map((i) => [i._id.toString(), i]),
    );

    // Validate base ingredients and sausages
    productData.ingredients.map((ingredientId) => {
        const ingredient = ingredientMap.get(ingredientId);

        if (!ingredient) {
            throw createError(400, `Ogiltig ingrediens: ${ingredientId}`);
        }

        if (!ingredient.inStock) {
            throw createError(409, `${ingredient.name} är slut i lager`);
        }

        if (!["base", "sausage"].includes(ingredient.role)) {
            throw createError(
                400,
                `${ingredient.name} har en ogiltig ingrediensroll`,
            );
        }
    });

    // Validate that the product has atleast one base
    const baseCount = productData.ingredients.filter(
        (id) => ingredientMap.get(id)?.role === "base",
    ).length;

    if (baseCount < 1) {
        throw createError(400, "En maträtt måste innehålla minst en bas");
    }

    // Validate extras
    productData.extras.map((extraId) => {
        const extra = ingredientMap.get(extraId);

        if (!extra || extra.role !== "topping") {
            throw createError(400, `Ogiltigt tillval: ${extraId}`);
        }

        if (!extra.inStock) {
            throw createError(409, `${extra.name} är slut i lager`);
        }
    });

    // Validate condiments
    productData.condiments.map((condimentId) => {
        const condiment = ingredientMap.get(condimentId);

        if (!condiment || condiment.role !== "condiment") {
            throw createError(400, `Ogiltig sås: ${condimentId}`);
        }

        if (!condiment.inStock) {
            throw createError(409, `${condiment.name} är slut i lager`);
        }
    });

    // Calculate prices
    const price = ingredients.reduce(
        (sum, ingredient) => sum + ingredient.price,
        0,
    );

    // Write product to db
    const product = await ProductModel.create({
        ...productData,
        price,
    });

    // Get created product from db and populate ingredients for return to frontend
    const populatedProduct = await ProductModel.findById(product._id)
        .populate("ingredients extras condiments")
        .lean<Product>();

    if (!populatedProduct) {
        throw createError(400, "Kunde inte skapa maträtt");
    }

    return populatedProduct;
};

export const updateProduct = async (
    updateData: UpdateAdminProduct,
    productId: string,
) => {
    // Get product
    const product = await ProductModel.findById(productId);

    if (!product) throw createError(404, "Kunde inte hitta produkt");

    let update;

    if (product.category === "meal") {
        update = await updateMeal(updateData, productId);
    } else if (product.category === "drink") {
        update = await updateDrink(updateData, productId);
    } else {
        throw createError(400, "Ogiltig kategori");
    }

    return update;
};

export const updateMeal = async (
    updateData: UpdateAdminProduct,
    productId: string,
) => {
    // Remove price from updates
    const { price, ...updateFields } = updateData;

    // Write updates to db
    const updatedProduct = await ProductModel.findByIdAndUpdate(
        productId,
        updateFields,
        {
            new: true,
            runValidators: true,
        },
    );

    if (!updatedProduct) throw createError(404, "Kunde inte hitta maträtt");

    return true;
};

export const updateDrink = async (
    updateData: UpdateAdminProduct,
    productId: string,
) => {
    // Write updates to db
    const updatedProduct = await ProductModel.findByIdAndUpdate(
        productId,
        updateData,
        {
            new: true,
            runValidators: true,
        },
    );

    if (!updatedProduct) throw createError(404, "Kunde inte hitta dryck");

    return true;
};

export const deleteProduct = async (productId: string) => {
    const deletedProduct = await ProductModel.findByIdAndDelete(productId);

    if (!deletedProduct) throw createError(404, "Kunde inte hitta produkt");

    return true;
};

export const getAllProductsForAdmin = async (): Promise<Menu> => {
    const result = await ProductModel.find({})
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
