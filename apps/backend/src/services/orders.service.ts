import ProductModel from "../models/product.model";
import IngredientModel from "../models/ingredient.model";
import { CounterModel } from "../models/counter.model";
import {
    type OrderStatus,
    type CreateOrder,
    type OrderItem,
    type CustomOrderItem,
    type ItemSnapshot,
    type Order,
    type PaymentStatus,
    PAYMENT_STATUSES,
    ORDER_STATUSES,
} from "@app/shared";
import createError from "http-errors";
import Stripe from "stripe";
import { Types } from "mongoose";
import OrderModel from "../models/order.model";
import { emitNewOrder, emitOrderUpdated } from "../socket";
import { sendOrderConfirmation } from "./orderConfirmation.service";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export const createOrder = async (body: CreateOrder) => {
    // create cart snapshot to validate all id's, check everything is in stock, set prices and return the finished cart array
    const { cartSnapshot, totalOrderPrice } = await createCartSnapshot(body);

    const orderId = new Types.ObjectId();

    // initiate stripe session
    const session = await stripe.checkout.sessions.create({
        mode: "payment",
        name_collection: {
            individual: {
                enabled: true,
            },
        },
        line_items: cartSnapshot.map((item) => ({
            quantity: item.quantity,
            price_data: {
                currency: "sek",
                unit_amount: item.itemPrice * 100,
                product_data: {
                    name: item.name,
                },
            },
        })),
        metadata: {
            orderId: orderId.toString(),
        },
        success_url: `${process.env.FRONTEND_ADDRESS}/order/${orderId.toString()}?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.FRONTEND_ADDRESS}/checkout`,
    });

    if (!session.url) {
        throw createError(500, "Kunde inte skapa betalningssession");
    }

    // write order to db
    const orderNumber = await getNextOrderNumber();

    const order = await OrderModel.create({
        _id: orderId,
        orderNumber,
        price: totalOrderPrice,
        cart: cartSnapshot,
        status: "pending",
        paymentStatus: "unpaid",
        stripeSessionId: session.id,
        stripeCheckoutURL: session.url,
    });

    // return order to frontend with the stripe checkout url
    return formatOrder(order);
};

// function to capture the exact history of the product/ingredients/price etc at the point of purchase
export const createCartSnapshot = async (body: CreateOrder) => {
    const productCart = body.cart.filter((item) => item.type === "product");
    const customCart = body.cart.filter((item) => item.type === "custom");

    const [productSnapshots, customSnapshots] = await Promise.all([
        createProductSnapshot(productCart),
        createCustomSnapshot(customCart),
    ]);

    const cartSnapshot = [...productSnapshots, ...customSnapshots];

    const totalOrderPrice = cartSnapshot.reduce(
        (total, item) => total + item.totalItemPrice,
        0,
    );

    return { cartSnapshot, totalOrderPrice };
};

export const createProductSnapshot = async (cart: OrderItem[]) => {
    // put all unique id's in to arrays for easy db calls
    // set only allows unique values, wrapping it in [...new   ] makes it in to a normal array again
    const productIds = [...new Set(cart.map((i) => i.productId))];
    const products = await ProductModel.find({
        _id: { $in: productIds },
    }).lean();

    // using flatMap to remove nested arrays in to a clean array of strings
    const ingredientIds = [
        ...new Set([
            ...products.flatMap((p) =>
                p.ingredients.map((id) => id.toString()),
            ),
            ...cart.flatMap((i) => [...i.extras, ...i.condiments]),
        ]),
    ];

    const ingredients = await IngredientModel.find({
        _id: { $in: ingredientIds },
    }).lean();

    // using map for instant lookups with .get() instead of .find()
    // ["id", {the full object without id}],[...]
    const productMap = new Map(products.map((p) => [p._id.toString(), p]));
    const ingredientMap = new Map(
        ingredients.map((i) => [i._id.toString(), i]),
    );

    // validation and snapshot creation
    const productSnapshots: ItemSnapshot[] = cart.map((item) => {
        const product = productMap.get(item.productId);

        if (!product || !product.onMenu) {
            throw createError(
                404,
                `Produkt med ID: ${item.productId} hittades inte`,
            );
        }

        if (!product.inStock) {
            throw createError(404, `${product.name} finns inte i lager`);
        }

        const allowedExtraIds = new Set(
            product.extras.map((id) => id.toString()),
        );
        const allowedCondimentIds = new Set(
            product.condiments.map((id) => id.toString()),
        );

        // for some reason product could be undefined inside the map below even though I did the checks above, setting a new const for product fixed it
        const validProduct = product;

        const baseIngredientsSnapshot = validProduct.ingredients.map(
            (ingredientId) => {
                const ingredient = ingredientMap.get(ingredientId.toString());

                if (!ingredient) {
                    throw createError(
                        500,
                        `Basingrediens saknas för ${validProduct.name}`,
                    );
                }

                if (!ingredient.inStock) {
                    throw createError(
                        409,
                        `${validProduct.name} är slut (${ingredient.name} saknas i lager)`,
                    );
                }

                return {
                    ingredientId: ingredient._id.toString(),
                    name: ingredient.name,
                    price: ingredient.price,
                };
            },
        );

        const extrasSnapshot = item.extras.map((extraId) => {
            const extra = ingredientMap.get(extraId);

            if (!extra || !allowedExtraIds.has(extraId)) {
                throw createError(
                    400,
                    `Ogiltigt tillval för ${validProduct.name}`,
                );
            }

            if (!extra.inStock) {
                throw createError(409, `${extra.name} är slut i lager`);
            }
            return {
                ingredientId: extra._id.toString(),
                name: extra.name,
                price: extra.price,
            };
        });

        const condiemntsSnapshot = item.condiments.map((condimentId) => {
            const condiment = ingredientMap.get(condimentId);

            if (!condiment || !allowedCondimentIds.has(condimentId)) {
                throw createError(400, `Ogiltig sås för ${validProduct.name}`);
            }
            if (!condiment.inStock) {
                throw createError(409, `${condiment.name} är slut i lager`);
            }

            return {
                ingredientId: condiment._id.toString(),
                name: condiment.name,
                price: condiment.price,
            };
        });

        //base ingredients already included in main price
        const addonsPrice = [...extrasSnapshot, ...condiemntsSnapshot].reduce(
            (sum, addon) => sum + addon.price,
            0,
        );

        const itemPrice = validProduct.price + addonsPrice;
        const totalItemPrice = itemPrice * item.quantity;

        return {
            type: "product",
            productId: validProduct._id.toString(),
            name: validProduct.name,
            basePrice: validProduct.price,
            quantity: item.quantity,
            baseIngredients: baseIngredientsSnapshot,
            extras: extrasSnapshot,
            condiments: condiemntsSnapshot,
            itemPrice,
            totalItemPrice,
        };
    });

    return productSnapshots;
};

export const createCustomSnapshot = async (cart: CustomOrderItem[]) => {
    // Collect all unique ingredient IDs for database lookup
    const ingredientIds = [
        ...new Set(
            cart.flatMap((item) => [
                ...item.ingredients,
                ...item.extras,
                ...item.condiments,
            ]),
        ),
    ];

    const ingredients = await IngredientModel.find({
        _id: { $in: ingredientIds },
    }).lean();

    // Create map for quick lookups
    const ingredientMap = new Map(
        ingredients.map((i) => [i._id.toString(), i]),
    );

    // Validation and snapshot creation
    const customSnapshots: ItemSnapshot[] = cart.map((item) => {
        // Check for duplicates and extras/condiments quantity
        const allSelectedIds = [
            ...item.ingredients,
            ...item.extras,
            ...item.condiments,
        ];

        if (new Set(allSelectedIds).size !== allSelectedIds.length) {
            throw createError(
                400,
                "Samma ingrediens kan inte väljas flera gånger",
            );
        }

        if (item.extras.length > 3 || item.condiments.length > 2) {
            throw createError(400, "För många tillval eller såser");
        }

        // Validate base ingredients and sausages
        const baseIngredientsSnapshot = item.ingredients.map((ingredientId) => {
            const ingredient = ingredientMap.get(ingredientId);

            if (!ingredient) {
                throw createError(400, `Ogiltig ingrediens: ${ingredientId}`);
            }

            if (!ingredient.isCustomizable) {
                throw createError(
                    400,
                    `${ingredient.name} kan inte användas i specialbeställningar`,
                );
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

            return {
                ingredientId: ingredient._id.toString(),
                name: ingredient.name,
                price: ingredient.price,
            };
        });

        // Validate that the dish has exactly one base and at least one sausage
        const baseCount = item.ingredients.filter(
            (id) => ingredientMap.get(id)?.role === "base",
        ).length;

        const sausageCount = item.ingredients.filter(
            (id) => ingredientMap.get(id)?.role === "sausage",
        ).length;

        if (baseCount !== 1 || sausageCount < 1) {
            throw createError(
                400,
                "En specialbeställning måste innehålla exakt en bas och minst en korv",
            );
        }

        // Validate extras
        const extrasSnapshot = item.extras.map((extraId) => {
            const extra = ingredientMap.get(extraId);

            if (!extra || extra.role !== "topping") {
                throw createError(400, `Ogiltigt tillval: ${extraId}`);
            }

            if (!extra.isCustomizable) {
                throw createError(
                    400,
                    `${extra.name} kan inte användas som tillval`,
                );
            }

            if (!extra.inStock) {
                throw createError(409, `${extra.name} är slut i lager`);
            }

            return {
                ingredientId: extra._id.toString(),
                name: extra.name,
                price: extra.price,
            };
        });

        // Validate condiments
        const condimentsSnapshot = item.condiments.map((condimentId) => {
            const condiment = ingredientMap.get(condimentId);

            if (!condiment || condiment.role !== "condiment") {
                throw createError(400, `Ogiltig sås: ${condimentId}`);
            }

            if (!condiment.isCustomizable) {
                throw createError(
                    400,
                    `${condiment.name} kan inte användas som sås`,
                );
            }

            if (!condiment.inStock) {
                throw createError(409, `${condiment.name} är slut i lager`);
            }

            return {
                ingredientId: condiment._id.toString(),
                name: condiment.name,
                price: condiment.price,
            };
        });

        // Calculate prices
        const basePrice = baseIngredientsSnapshot.reduce(
            (sum, ingredient) => sum + ingredient.price,
            0,
        );

        const addonsPrice = [...extrasSnapshot, ...condimentsSnapshot].reduce(
            (sum, addon) => sum + addon.price,
            0,
        );

        const itemPrice = basePrice + addonsPrice;
        const totalItemPrice = itemPrice * item.quantity;

        return {
            type: "custom",
            name: item.name,
            basePrice,
            quantity: item.quantity,
            baseIngredients: baseIngredientsSnapshot,
            extras: extrasSnapshot,
            condiments: condimentsSnapshot,
            itemPrice,
            totalItemPrice,
        };
    });

    return customSnapshots;
};

// sequntially increases counter, resets each new day
export const getNextOrderNumber = async (): Promise<number> => {
    const today = new Date().toLocaleDateString("sv-SE");

    const counter = await CounterModel.findOneAndUpdate(
        { _id: `orders-${today}` },
        //increases with 1
        { $inc: { seq: 1 } },
        //returns the new and updated value
        { returnDocument: "after", upsert: true },
    );

    return counter.seq;
};

// type OrderFilter = {
// 	status?: OrderStatus | { $in: OrderStatus[] };
// 	paymentStatus?: string;
// }

export const getOrders = async (
    status?: string,
    paymentStatus?: string,
    startDate?: string,
    endDate?: string,
): Promise<{ success: boolean; orderslist: unknown[] }> => {
    const filter: {
        status?: { $in: OrderStatus[] };
        paymentStatus?: { $in: PaymentStatus[] };
        createdAt?: {
            $gte?: Date;
            $lt?: Date;
        };
    } = {};

    if (status) {
        const statusList = status
            .split(",")
            .map((currentStatus) => currentStatus.trim())
            .filter(Boolean);

        for (const currentStatus of statusList) {
            if (!ORDER_STATUSES.includes(currentStatus as OrderStatus)) {
                throw createError(400, `Ogiltig orderstatus: ${currentStatus}`);
            }
        }

        if (statusList.length > 0) {
            filter.status = { $in: statusList as OrderStatus[] };
        }
    }

    if (paymentStatus) {
        const paymentList = paymentStatus
            .split(",")
            .map((currentPaymentStatus) => currentPaymentStatus.trim())
            .filter(Boolean);

        for (const currentPaymentStatus of paymentList) {
            if (
                !PAYMENT_STATUSES.includes(
                    currentPaymentStatus as PaymentStatus,
                )
            ) {
                throw createError(
                    400,
                    `Ogiltig betalstatus: ${currentPaymentStatus}`,
                );
            }
        }

        if (paymentList.length > 0) {
            filter.paymentStatus = { $in: paymentList as PaymentStatus[] };
        }
    }

    // $gte = från och med ett visst datum.
    // $lt = fram till, men inte inklusive, ett visst datum.
    if (startDate || endDate) {
        filter.createdAt = {};

        if (startDate) {
            filter.createdAt.$gte = new Date(startDate);
        }

        if (endDate) {
            const end = new Date(endDate);
            end.setDate(end.getDate() + 1);

            filter.createdAt.$lt = end;
        }
    }

    const orders = await OrderModel.find(filter);

    return {
        success: true,
        orderslist: orders,
    };
};

export const confirmOrder = async (
    orderId: string,
    sessionId: string,
): Promise<Order> => {
    // fetch order and make some basic checks
    const order = await OrderModel.findById(orderId);

    if (!order) {
        throw createError(404, "Order kunde inte hittas");
    }
    if (order.paymentStatus === "paid") {
        return formatOrder(order);
    }

    // fetch session and make some basic checks
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: ["payment_intent.latest_charge"],
    });

    if (session.payment_status !== "paid") {
        throw createError(400, "Betalningen är inte genomförd");
    }

    if (session.metadata?.orderId !== order._id.toString()) {
        throw createError(400, "Ogiltlig betalningssession för denna order");
    }

    const paymentIntent = session.payment_intent;

    const charge =
        paymentIntent && typeof paymentIntent !== "string"
            ? paymentIntent.latest_charge
            : undefined;

    const paymentMethod =
        charge && typeof charge !== "string"
            ? charge.payment_method_details?.type
            : undefined;

    // update order
    order.paymentStatus = "paid";
    order.customerName = session.customer_details?.name || "Gäst";
    order.customerEmail = session.customer_details?.email || undefined;
    order.paymentMethod = paymentMethod;

    await order.save();

    const formattedOrder = formatOrder(order);

    emitNewOrder(formattedOrder);

    return formatOrder(order);
};

export const sendRequestedOrderConfirmation = async (
    orderId: string,
    sessionId: string,
): Promise<Order> => {
    const order = await OrderModel.findById(orderId);

    if (!order) {
        throw createError(404, "Order kunde inte hittas");
    }

    if (order.stripeSessionId !== sessionId) {
        throw createError(403, "Ogiltig betalningssession för denna order");
    }

    if (order.paymentStatus !== "paid") {
        throw createError(400, "Ordern är inte betald");
    }

    await trySendOrderConfirmation(order, true);

    return formatOrder(order);
};

export const changeOrderStatus = async (
    orderId: string,
    orderStatus: OrderStatus,
): Promise<Order> => {
    const order = await OrderModel.findById(orderId);

    if (!order) {
        throw createError(404, "Order kunde inte hittas");
    }

    order.status = orderStatus;

    await order.save();

    const formattedOrder = formatOrder(order);

    emitOrderUpdated(formattedOrder);

    return formattedOrder;
};

type OrderDocument = InstanceType<typeof OrderModel>;

const formatOrder = (order: OrderDocument): Order => {
    const { __v, _id, ...cleanOrder } = order.toJSON();
    return { ...cleanOrder, _id: _id.toString() } as unknown as Order;
};

async function trySendOrderConfirmation(
    order: OrderDocument,
    failOnEmailError = false,
) {
    if (order.paymentStatus !== "paid" || order.confirmationEmailSentAt) {
        return;
    }

    const now = new Date();
    const lockUntil = new Date(now.getTime() + 120_000).toISOString();

    try {
        const lockedOrder = await OrderModel.findOneAndUpdate(
            {
                _id: order._id,
                paymentStatus: "paid",
                confirmationEmailSentAt: { $exists: false },
                $or: [
                    { confirmationEmailSendingUntil: { $exists: false } },
                    {
                        confirmationEmailSendingUntil: {
                            $lte: now.toISOString(),
                        },
                    },
                ],
            },
            {
                $set: { confirmationEmailSendingUntil: lockUntil },
            },
            { returnDocument: "after" },
        );

        if (!lockedOrder) {
            const currentOrder = await OrderModel.findById(order._id);

            if (currentOrder?.confirmationEmailSentAt) {
                order.confirmationEmailSentAt =
                    currentOrder.confirmationEmailSentAt;
                return;
            }

            throw new Error("Ett anna utskicksförsök pågår");
        }

        await sendOrderConfirmation(formatOrder(lockedOrder));

        const sentAt = new Date().toISOString();

        const result = await OrderModel.updateOne(
            {
                _id: order._id,
                confirmationEmailSendingUntil: lockUntil,
            },
            {
                $set: { confirmationEmailSentAt: sentAt },
                $unset: { confirmationEmailSendingUntil: "" },
            },
        );

        if (result.matchedCount !== 1) {
            throw new Error("Utskicket kunde inte registreras");
        }

        order.confirmationEmailSentAt = sentAt;
    } catch (error) {
        await OrderModel.updateOne(
            {
                _id: order._id,
                confirmationEmailSendingUntil: lockUntil,
            },
            { $unset: { confirmationEmailSendingUntil: "" } },
        ).catch(() => {
            console.error(`Utskickslåset kunde inte frigöras för ${order._id}`);
        });

        console.error(
            `Orderbekräftelsen kunde inte skickas eller registreras för order ${order._id}`,
        );

        if (failOnEmailError) {
            throw error;
        }
    }
}
