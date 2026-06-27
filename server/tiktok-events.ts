/**
 * TikTok Events API (server-side)
 * Docs: https://business-api.tiktok.com/portal/docs?id=1741601162187777
 * Endpoint: POST /open_api/v1.3/event/track/
 */

const TIKTOK_API_URL = "https://business-api.tiktok.com/open_api/v1.3/event/track/";

export interface TikTokEventData {
  event: "PageView" | "ViewContent" | "AddToCart" | "InitiateCheckout" | "PlaceAnOrder" | "CompletePayment";
  eventId?: string;
  eventTime?: number; // Unix timestamp seconds
  // User data (hashed or plain)
  userPhone?: string;
  userEmail?: string;
  userIp?: string;
  userAgent?: string;
  // Content data
  contentId?: string;
  contentName?: string;
  contentCategory?: string;
  price?: number;
  currency?: string;
  quantity?: number;
  value?: number;
  // Page URL
  pageUrl?: string;
}

export async function sendTikTokEvent(
  pixelId: string,
  accessToken: string,
  data: TikTokEventData
): Promise<{ success: boolean; error?: string }> {
  try {
    const eventTime = data.eventTime ?? Math.floor(Date.now() / 1000);
    const eventId = data.eventId ?? `${data.event}_${Date.now()}_${Math.random().toString(36).slice(2)}`;

    const properties: Record<string, any> = {};
    if (data.contentId) properties.content_id = data.contentId;
    if (data.contentName) properties.content_name = data.contentName;
    if (data.contentCategory) properties.content_category = data.contentCategory;
    if (data.price !== undefined) properties.price = data.price;
    if (data.currency) properties.currency = data.currency ?? "VND";
    if (data.quantity !== undefined) properties.quantity = data.quantity;
    if (data.value !== undefined) properties.value = data.value;

    const userProperties: Record<string, any> = {};
    if (data.userPhone) userProperties.phone_number = data.userPhone;
    if (data.userEmail) userProperties.email = data.userEmail;
    if (data.userIp) userProperties.ip = data.userIp;
    if (data.userAgent) userProperties.user_agent = data.userAgent;

    const pageProperties: Record<string, any> = {};
    if (data.pageUrl) pageProperties.url = data.pageUrl;

    const payload = {
      pixel_code: pixelId,
      event: data.event,
      event_id: eventId,
      timestamp: new Date(eventTime * 1000).toISOString(),
      properties,
      user: userProperties,
      page: pageProperties,
    };

    const res = await fetch(TIKTOK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Access-Token": accessToken,
      },
      body: JSON.stringify(payload),
    });

    const json = await res.json() as any;
    if (json.code !== 0) {
      console.error("[TikTok Events API] Error:", json.message, json);
      return { success: false, error: json.message };
    }
    return { success: true };
  } catch (err: any) {
    console.error("[TikTok Events API] Exception:", err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Helper: load pixel config from DB and send event
 */
export async function trackTikTokEvent(
  db: any,
  eventData: TikTokEventData,
  req?: { headers: Record<string, string | string[] | undefined>; ip?: string }
): Promise<void> {
  try {
    const pixels = await db.getPixelSettings();
    const tiktok = pixels?.find((p: any) => p.platform === "tiktok" && p.isActive && p.pixelId && p.accessToken);
    if (!tiktok) return;

    // Enrich with IP and User-Agent from request
    if (req && !eventData.userIp) {
      const forwarded = req.headers["x-forwarded-for"];
      eventData.userIp = (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(",")[0]) ?? req.ip ?? "";
    }
    if (req && !eventData.userAgent) {
      const ua = req.headers["user-agent"];
      eventData.userAgent = Array.isArray(ua) ? ua[0] : ua ?? "";
    }

    await sendTikTokEvent(tiktok.pixelId, tiktok.accessToken, eventData);
  } catch (err: any) {
    console.error("[trackTikTokEvent] Failed:", err.message);
  }
}
