import { NextRequest, NextResponse } from "next/server";
import { verifyWebhookSecret } from "@/lib/verify";
import { mapToWebflow, type ExternalDealership } from "@/lib/mapper";
import {
  createItem,
  updateItem,
  deleteItem,
  findItemByExternalId,
  publishSite,
} from "@/lib/webflow";

interface WebhookPayload {
  model: string;
  event: string;
  data: ExternalDealership;
  timestamp: string;
  webhookId: string;
}

export async function POST(request: NextRequest) {
  // 1. Validate webhook secret via query parameter
  const secret = request.nextUrl.searchParams.get("secret");
  if (!verifyWebhookSecret(secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: WebhookPayload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { model, event, data, webhookId } = payload;

  // 2. Validate model
  if (model !== "dealership") {
    return NextResponse.json({ error: "Unknown model" }, { status: 400 });
  }

  // 3. Validate event
  if (
    !["dealership.created", "dealership.updated", "dealership.deleted"].includes(
      event
    )
  ) {
    return NextResponse.json({ error: "Unknown event" }, { status: 400 });
  }

  try {
    switch (event) {
      case "dealership.created": {
        // Idempotency: check if already exists
        const existing = await findItemByExternalId(data.dealershipId);
        const fieldData = mapToWebflow(data);
        if (existing) {
          await updateItem(existing, fieldData);
        } else {
          await createItem(fieldData);
        }
        break;
      }

      case "dealership.updated": {
        const itemId = await findItemByExternalId(data.dealershipId);
        const fieldData = mapToWebflow(data);
        if (itemId) {
          await updateItem(itemId, fieldData);
        } else {
          // If it doesn't exist, create it (in case the create event was lost)
          await createItem(fieldData);
        }
        break;
      }

      case "dealership.deleted": {
        const deleteId = await findItemByExternalId(data.dealershipId);
        if (deleteId) {
          await deleteItem(deleteId);
        }
        // If not found, nothing to delete — still success
        break;
      }
    }

    // 4. Publish site so changes are visible (opt-in via env var)
    if (process.env.AUTO_PUBLISH === "true") {
      await publishSite();
    }

    return NextResponse.json({ success: true, webhookId });
  } catch (error) {
    console.error(`Webhook ${webhookId} failed:`, error);
    return NextResponse.json(
      {
        error: "Internal server error",
        webhookId,
      },
      { status: 500 }
    );
  }
}
