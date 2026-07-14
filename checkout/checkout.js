export default async function handler(req) {
  const { amount, currency, customer, order_id, return_url } = await req.json();
  const r = await fetch("https://gyqoaningqhurhvdugne.supabase.co/functions/v1/payment-orchestrator", {
    method:"POST",
    headers:{"Content-Type":"application/json","Authorization":`Bearer ${process.env.DEBITOPAY_API_KEY}`},
    body: JSON.stringify({
      action:"process",environment:"production",
      merchant_id: process.env.DEBITOPAY_MERCHANT_ID,
      amount, currency,
      customer_name: customer?.name, customer_email: customer?.email,
      source:"shopify", source_id:String(order_id), return_url,
    }),
  });
  return new Response(JSON.stringify(await r.json()), {headers:{"Content-Type":"application/json"}});
}
