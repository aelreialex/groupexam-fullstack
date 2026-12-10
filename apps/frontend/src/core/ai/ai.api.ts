import {
  validatedGeneratedDishSchema,
  type ApiResponse,
  type GenerateDishRequest,
  type ValidatedGeneratedDish,
} from "@app/shared";

const API_URL = import.meta.env.VITE_API_URL;

type GenerateDishResult =
  | ValidatedGeneratedDish
  | { canFulfill: false; explanation: string };

export async function generateDish(
  message: string,
): Promise<ValidatedGeneratedDish> {
  const body: GenerateDishRequest = { message };

  const response = await fetch(`${API_URL}/api/ai`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (response.status === 429) {
    throw new Error(
      "Du har gjort för många förfrågningar. Vänta en stund innan du försöker igen.",
    );
  }

  if (!response.ok) {
    throw new Error("Nisse kunde inte hämta ett förslag. Försök igen,");
  }

  const result: ApiResponse<GenerateDishResult> = await response.json();

  if (!result.success || !result.data) {
    throw new Error(result.message ?? "Nisse fick inget förslag.");
  }

  if ("canFulfill" in result.data) {
    throw new Error(result.data.explanation);
  }

  return validatedGeneratedDishSchema.parse(result.data);
}
