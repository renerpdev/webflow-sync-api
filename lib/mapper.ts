export interface ExternalDealership {
  dealershipId: string;
  name: string;
  address: {
    street: string;
    city: string;
    zip: string;
    state: string;
    country: string;
    latitude: string;
    longitude: string;
  };
  tags: string[];
  image_url?: string;
  website_url?: string;
  phone?: string;
  email?: string;
}

export interface WebflowFieldData {
  name: string;
  slug: string;
  "cms-id": string;
  street: string;
  city: string;
  zip: string;
  state: string;
  country: string;
  latitude: string;
  longitude: string;
  tags: string;
  "image-url"?: string;
  "website-url"?: string;
  phone?: string;
  email?: string;
}

const COUNTRY_MAP: Record<string, string> = {
  ES: "España",
  PT: "Portugal",
  FR: "Francia",
  IT: "Italia",
  DE: "Alemania",
  GB: "Reino Unido",
  AD: "Andorra",
  CV: "Cabo Verde",
};

function mapCountry(code: string): string {
  return COUNTRY_MAP[code] || code;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function mapToWebflow(external: ExternalDealership): WebflowFieldData {
  return {
    name: external.name.trim(),
    slug: slugify(external.name),
    "cms-id": external.dealershipId,
    street: external.address.street,
    city: external.address.city,
    zip: external.address.zip,
    state: external.address.state,
    country: mapCountry(external.address.country),
    latitude: external.address.latitude,
    longitude: external.address.longitude,
    tags: external.tags.join("; "),
    "image-url": external.image_url ?? undefined,
    "website-url": external.website_url ?? undefined,
    phone: external.phone ?? undefined,
    email: external.email ?? undefined
  };
}
