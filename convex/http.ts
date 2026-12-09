import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { auth } from "./auth";

const http = httpRouter();
auth.addHttpRoutes(http);

/**
 * STUB — M-Pesa Daraja STK Push callback. Not live.
 * When enabled: verify the callback, find the booking by CheckoutRequestID,
 * and insert a `payments` row with method "mpesa_stk" (schema already supports it).
 */
http.route({
  path: "/mpesa/callback",
  method: "POST",
  handler: httpAction(async () => {
    return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted (stub)" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }),
});

export default http;
