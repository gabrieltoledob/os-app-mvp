export type ExternalProductSource = "open_food_facts";

export type ProductLookupResult = {
  found: boolean;
  barcode: string;
  normalizedBarcode: string;
  validFormat: boolean;
  source?: ExternalProductSource;
  product?: {
    nome: string;
    marca?: string;
    peso?: string;
    quantidade?: string;
    categoria?: string;
    imagem?: string;
    fabricante?: string;
  };
  raw?: unknown;
  message?: string;
};

type OpenFoodFactsProduct = {
  code?: string;
  product?: {
    product_name?: string;
    product_name_pt?: string;
    brands?: string;
    quantity?: string;
    categories?: string;
    image_url?: string;
    image_front_url?: string;
    brands_tags?: string[];
    generic_name?: string;
    generic_name_pt?: string;
    packaging_quantity?: string | number;
    serving_quantity?: string;
    owner?: string;
    manufacturer?: string;
  };
  status?: number;
  status_verbose?: string;
};

const OFF_API_BASE = "https://world.openfoodfacts.net/api/v2/product";

function onlyDigits(value: string): string {
  return (value || "").replace(/\D/g, "");
}

/**
 * Calcula o check digit GS1.
 * Compatível com GTIN/EAN de tamanho 8, 12, 13 e 14.
 */
export function calculateGs1CheckDigit(codeWithoutCheckDigit: string): number {
  const digits = onlyDigits(codeWithoutCheckDigit);

  if (![7, 11, 12, 13].includes(digits.length)) {
    throw new Error("Tamanho inválido para cálculo do dígito verificador.");
  }

  let sum = 0;
  let weight = 3;

  for (let i = digits.length - 1; i >= 0; i--) {
    sum += Number(digits[i]) * weight;
    weight = weight === 3 ? 1 : 3;
  }

  const mod = sum % 10;
  return mod === 0 ? 0 : 10 - mod;
}

export function isValidGs1Barcode(barcode: string): boolean {
  const digits = onlyDigits(barcode);

  if (![8, 12, 13, 14].includes(digits.length)) return false;

  const body = digits.slice(0, -1);
  const checkDigit = Number(digits.slice(-1));

  try {
    return calculateGs1CheckDigit(body) === checkDigit;
  } catch {
    return false;
  }
}

/**
 * Normalização conservadora:
 * - remove tudo que não for número
 * - não corta prefixo
 * - não remove check digit
 */
export function normalizeBarcode(barcode: string): string {
  return onlyDigits(barcode);
}

function mapOpenFoodFactsProduct(
  barcode: string,
  data: OpenFoodFactsProduct
): ProductLookupResult {
  const p = data.product;

  if (!p || data.status !== 1) {
    return {
      found: false,
      barcode,
      normalizedBarcode: barcode,
      validFormat: isValidGs1Barcode(barcode),
      message: data.status_verbose || "Produto não encontrado na base externa.",
      raw: data,
    };
  }

  const nome =
    p.product_name_pt?.trim() ||
    p.product_name?.trim() ||
    p.generic_name_pt?.trim() ||
    p.generic_name?.trim() ||
    "";

  const marca = p.brands?.trim() || p.brands_tags?.join(", ") || undefined;
  const quantidade =
    typeof p.packaging_quantity === "number"
      ? String(p.packaging_quantity)
      : p.packaging_quantity?.trim() ||
      p.quantity?.trim() ||
      p.serving_quantity?.trim() ||
      undefined;

  const categoria = p.categories?.trim() || undefined;
  const imagem = p.image_front_url || p.image_url || undefined;
  const fabricante = p.manufacturer?.trim() || p.owner?.trim() || undefined;

  return {
    found: true,
    barcode,
    normalizedBarcode: barcode,
    validFormat: isValidGs1Barcode(barcode),
    source: "open_food_facts",
    product: {
      nome,
      marca,
      peso: quantidade,
      quantidade,
      categoria,
      imagem,
      fabricante,
    },
    raw: data,
  };
}

/**
 * Consulta externa no Open Food Facts.
 * O barcode precisa ser enviado completo.
 */
export async function lookupProductByBarcode(
  inputBarcode: string,
  init?: RequestInit
): Promise<ProductLookupResult> {
  const barcode = normalizeBarcode(inputBarcode);

  if (!barcode) {
    return {
      found: false,
      barcode: inputBarcode,
      normalizedBarcode: "",
      validFormat: false,
      message: "Código de barras vazio.",
    };
  }

  const validFormat = isValidGs1Barcode(barcode);

  // Mesmo com formato inválido, ainda tentamos consultar,
  // porque às vezes o leitor devolve algo útil e a base externa pode reconhecer.
  const fields = [
    "code",
    "product_name",
    "product_name_pt",
    "generic_name",
    "generic_name_pt",
    "brands",
    "brands_tags",
    "quantity",
    "packaging_quantity",
    "serving_quantity",
    "categories",
    "image_url",
    "image_front_url",
    "manufacturer",
    "owner",
  ].join(",");

  const url = `${OFF_API_BASE}/${barcode}?fields=${encodeURIComponent(fields)}`;

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      ...init,
    });

    if (!response.ok) {
      return {
        found: false,
        barcode: inputBarcode,
        normalizedBarcode: barcode,
        validFormat,
        message: `Falha ao consultar base externa. HTTP ${response.status}.`,
      };
    }

    const data = (await response.json()) as OpenFoodFactsProduct;
    return mapOpenFoodFactsProduct(barcode, data);
  } catch (error) {
    return {
      found: false,
      barcode: inputBarcode,
      normalizedBarcode: barcode,
      validFormat,
      message:
        error instanceof Error
          ? error.message
          : "Erro inesperado ao consultar produto.",
    };
  }
}

/**
 * Retorno pronto para preencher seu form.
 */
export async function lookupProductForForm(barcode: string) {
  const result = await lookupProductByBarcode(barcode);

  return {
    found: result.found,
    source: result.source,
    validFormat: result.validFormat,
    normalizedBarcode: result.normalizedBarcode,
    formData: result.found
      ? {
        barcode: result.normalizedBarcode,
        produtoNome: result.product?.nome ?? "",
        marca: result.product?.marca ?? "",
        peso: result.product?.peso ?? "",
        categoria: result.product?.categoria ?? "",
        imagem: result.product?.imagem ?? "",
        fabricante: result.product?.fabricante ?? "",
      }
      : null,
    message: result.message,
    raw: result.raw,
  };
}