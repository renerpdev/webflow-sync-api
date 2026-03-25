import type { WebflowFieldData } from "./mapper";

const API_BASE = "https://api.webflow.com/v2";

function getConfig() {
  const token = process.env.WEBFLOW_API_TOKEN;
  const collectionId = process.env.WEBFLOW_COLLECTION_ID;
  const siteId = process.env.WEBFLOW_SITE_ID;

  if (!token || !collectionId || !siteId) {
    throw new Error("Missing required Webflow environment variables");
  }

  return { token, collectionId, siteId };
}

function headers(token: string, json = true): Record<string, string> {
  const h: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (json) h["Content-Type"] = "application/json";
  return h;
}

export async function createItem(fieldData: WebflowFieldData) {
  const { token, collectionId } = getConfig();

  const response = await fetch(
    `${API_BASE}/collections/${collectionId}/items`,
    {
      method: "POST",
      headers: headers(token),
      body: JSON.stringify({ fieldData, isDraft: false }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Webflow createItem failed (${response.status}): ${error}`);
  }

  return response.json();
}

export async function updateItem(
  itemId: string,
  fieldData: Partial<WebflowFieldData>
) {
  const { token, collectionId } = getConfig();

  const response = await fetch(
    `${API_BASE}/collections/${collectionId}/items/${itemId}`,
    {
      method: "PATCH",
      headers: headers(token),
      body: JSON.stringify({ fieldData }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Webflow updateItem failed (${response.status}): ${error}`);
  }

  return response.json();
}

export async function deleteItem(itemId: string) {
  const { token, collectionId } = getConfig();

  const response = await fetch(
    `${API_BASE}/collections/${collectionId}/items/${itemId}`,
    {
      method: "DELETE",
      headers: headers(token, false),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Webflow deleteItem failed (${response.status}): ${error}`);
  }
}

export async function findItemByExternalId(
  dealershipId: string
): Promise<string | null> {
  const { token, collectionId } = getConfig();

  let offset = 0;
  const limit = 100;

  while (true) {
    const response = await fetch(
      `${API_BASE}/collections/${collectionId}/items?limit=${limit}&offset=${offset}`,
      { headers: headers(token, false) }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(
        `Webflow listItems failed (${response.status}): ${error}`
      );
    }

    const data = await response.json();
    const items = data.items || [];

    const match = items.find(
      (item: { fieldData: Record<string, string> }) =>
        item.fieldData["cms-id"] === dealershipId
    );

    if (match) return match.id;
    if (items.length < limit) break;
    offset += limit;
  }

  return null;
}

export async function getSiteInfo() {
  const { token, siteId } = getConfig();

  const response = await fetch(`${API_BASE}/sites/${siteId}`, {
    headers: headers(token, false),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(
      `Webflow getSiteInfo failed (${response.status}): ${error}`
    );
  }

  return response.json();
}

export async function publishSite() {
  const { token, siteId } = getConfig();

  const response = await fetch(`${API_BASE}/sites/${siteId}/publish`, {
    method: "POST",
    headers: headers(token),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(
      `Webflow publishSite failed (${response.status}): ${error}`
    );
  }

  return response.json();
}
