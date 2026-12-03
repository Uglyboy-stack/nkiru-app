// Netlify Function: verifies a Paystack transaction server-side.
// Set PAYSTACK_SECRET_KEY in Netlify: Site settings -> Environment variables.

exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  let reference;
  try {
    ({ reference } = JSON.parse(event.body || "{}"));
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: "Invalid request body" }) };
  }

  if (!reference || typeof reference !== "string") {
    return { statusCode: 400, body: JSON.stringify({ error: "Missing transaction reference" }) };
  }

  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    return { statusCode: 500, body: JSON.stringify({ error: "Server is missing PAYSTACK_SECRET_KEY" }) };
  }

  try {
    const paystackRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      { headers: { Authorization: `Bearer ${secretKey}` } }
    );
    const payload = await paystackRes.json();

    // 401 means the secret key is wrong (e.g. a live key with test payments).
    if (paystackRes.status === 401) {
      return { statusCode: 500, body: JSON.stringify({ verified: false, reason: "invalid_secret_key" }) };
    }

    if (!payload || !payload.status || !payload.data) {
      return { statusCode: 200, body: JSON.stringify({ verified: false, reason: "transaction_not_found" }) };
    }

    const tx = payload.data;
    return {
      statusCode: 200,
      body: JSON.stringify({
        verified: tx.status === "success",
        status: tx.status,
        amount: tx.amount, // in kobo
        currency: tx.currency,
        reference: tx.reference,
        email: tx.customer ? tx.customer.email : null,
        paidAt: tx.paid_at,
      }),
    };
  } catch (err) {
    return { statusCode: 502, body: JSON.stringify({ error: "Could not reach Paystack to verify" }) };
  }
};
