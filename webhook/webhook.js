import crypto from "node:crypto";
export default async function handler(req) {
  const raw = await req.text();
  const sig = req.headers.get("x-debitopay-signature") || "";
  const ts  = req.headers.get("x-debitopay-timestamp") || "0";
  if (Math.abs(Date.now()/1000 - Number(ts)) > 300) return new Response("bad_sig", {status:401});
  const expected = crypto.createHmac("sha256", process.env.DEBITOPAY_WEBHOOK_SECRET).update(ts+"."+raw).digest("hex");
  if (expected !== sig) return new Response("bad_sig", {status:401});
  const p = JSON.parse(raw);
  if (p.status !== "success") return new Response("ignored");
  // Mark Shopify order as paid via Admin API
  await fetch(`https://${process.env.SHOP}.myshopify.com/admin/api/2024-10/orders/${p.source_id}/transactions.json`,{
    method:"POST",
    headers:{"X-Shopify-Access-Token":process.env.SHOPIFY_ADMIN_TOKEN,"Content-Type":"application/json"},
    body: JSON.stringify({transaction:{kind:"capture",status:"success",amount:String(p.amount),gateway:"DebitoPay"}}),
  });
  return new Response("OK");
}
