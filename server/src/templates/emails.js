import env from "../config/env.js";

const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );

const inr = (n) =>
  `Rs ${Number(n ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const layout = (title, body) => `<!doctype html>
<html>
<body style="margin:0;background:#f2f4f8;font-family:Arial,Helvetica,sans-serif;color:#111">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td align="center" style="padding:24px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0"
style="max-width:600px;background:#fff;border-radius:8px;overflow:hidden">
<tr>
<td style="background:#050a30;color:#fff;padding:20px 28px;font-size:22px;letter-spacing:2px;font-weight:bold">
REGEN <span style="font-weight:normal;font-size:12px">COSMETICS</span>
</td>
</tr>
<tr>
<td style="padding:28px">
<h2 style="margin:0 0 16px;color:#0a2a78">${esc(title)}</h2>
${body}
</td>
</tr>
<tr>
<td style="background:#0a2a78;color:#cfd8f5;padding:16px 28px;font-size:12px">
&copy; ${new Date().getFullYear()} REGEN COSMETICS. This is an automated message.
</td>
</tr>
</table>
</td></tr>
</table>
</body>
</html>`;

const btn = (href, label) =>
  `<p><a href="${esc(href)}" style="display:inline-block;background:#0a2a78;color:#fff;text-decoration:none;padding:12px 22px;border-radius:4px;font-weight:bold">${esc(label)}</a></p>`;

const orderUrl = (o) => `${env.CLIENT_URL}/account/orders/${o._id}`;

const returnUrl = (r) => `${env.CLIENT_URL}/account/returns/${r._id}`;

const itemsTable = (order) => `
<table width="100%" cellpadding="6" cellspacing="0"
style="border-collapse:collapse;font-size:14px">
<tr style="background:#eef3ff">
<th align="left">Item</th><th>Qty</th><th align="right">Amount</th>
</tr>
${(order.items || [])
  .map(
    (i) => `
<tr>
<td style="border-bottom:1px solid #eee">
${esc(i.name)}${i.variantLabel ? ` (${esc(i.variantLabel)})` : ""}
</td>
<td align="center" style="border-bottom:1px solid #eee">${esc(i.quantity)}</td>
<td align="right" style="border-bottom:1px solid #eee">${inr(i.lineTotal)}</td>
</tr>`,
  )
  .join("")}
<tr><td colspan="2" align="right">Discount</td><td align="right">- ${inr(order.pricing?.discount)}</td></tr>
<tr><td colspan="2" align="right">Shipping</td><td align="right">${inr(order.pricing?.shipping)}</td></tr>
<tr><td colspan="2" align="right"><b>Total</b></td><td align="right"><b>${inr(order.pricing?.total)}</b></td></tr>
</table>`;

const customerDetails = (u) => `
<p><b>Name:</b> ${esc(u.name)}</p>
<p><b>Email:</b> ${esc(u.email)}</p>
<p><b>Phone:</b> ${esc(u.phone || "Not provided")}</p>
<p><b>Customer ID:</b> ${esc(u._id || "N/A")}</p>
`;

const adminOrderDetails = (o) => `
<p><b>Order Number:</b> ${esc(o.orderNumber)}</p>
<p><b>Customer:</b> ${esc(o.customer?.name)}</p>
<p><b>Email:</b> ${esc(o.customer?.email)}</p>
<p><b>Phone:</b> ${esc(o.customer?.phone || "Not provided")}</p>
<p><b>Payment Method:</b> ${esc(o.paymentMethod)}</p>
<p><b>Order Status:</b> ${esc(o.status || "Placed")}</p>
${itemsTable(o)}
<p><b>Order Total:</b> ${inr(o.pricing?.total)}</p>
${btn(orderUrl(o), "View Order")}
`;

const t = (subject, title, body) => ({
  subject,
  html: layout(title, body),
  text: `${title}\n\n${body
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()}`,
});

export const templates = {
  // CUSTOMER ACCOUNT EMAILS

  welcome: (u) =>
    t(
      "Welcome to REGEN Cosmetics",
      `Welcome, ${u.name}!`,
      `<p>Your account has been created successfully.</p>
       <p>Thank you for joining REGEN Cosmetics. Skincare made simple starts here.</p>
       ${btn(`${env.CLIENT_URL}/shop`, "Start Shopping")}`,
    ),

  // ADMIN: NEW CUSTOMER REGISTRATION

  newCustomerAdmin: (u) =>
    t(
      `New customer registered: ${u.name}`,
      "New Customer Registration",
      `<p>A new customer has registered on REGEN Cosmetics.</p>
       ${customerDetails(u)}
       <p><b>Registration Date:</b> ${new Date().toLocaleString("en-IN")}</p>
       ${btn(`${env.CLIENT_URL}/admin/customers`, "View Customers")}`,
    ),

  passwordReset: (u, url) =>
    t(
      "Reset your REGEN password",
      "Password Reset",
      `<p>Hi ${esc(u.name)}, we received a request to reset your password.</p>
       <p>This link expires in 60 minutes and can be used once.</p>
       ${btn(url, "Reset Password")}
       <p style="font-size:12px;color:#666">If you did not request this, ignore this email.</p>`,
    ),

  // CUSTOMER: ORDER EMAILS

  orderConfirmation: (o) =>
    t(
      `Order ${o.orderNumber} confirmed`,
      "Thank You for Your Order",
      `<p>Hi ${esc(o.customer?.name)}, your order <b>${esc(o.orderNumber)}</b> has been placed.</p>
       ${itemsTable(o)}
       <p>Payment: ${o.paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment"}</p>
       ${btn(orderUrl(o), "View Order")}`,
    ),

  // ADMIN: NEW ORDER

  newOrderAdmin: (o) =>
    t(
      `New order received: ${o.orderNumber}`,
      "New Order Received",
      `<p>A new order has been placed on REGEN Cosmetics.</p>
       ${adminOrderDetails(o)}`,
    ),

  paymentConfirmation: (o) =>
    t(
      `Payment received for ${o.orderNumber}`,
      "Payment Received",
      `<p>We received your payment of <b>${inr(o.pricing?.total)}</b>.</p>
       <p>Order: ${esc(o.orderNumber)}</p>
       ${btn(orderUrl(o), "View Order")}`,
    ),

  paymentSuccessAdmin: (o) =>
    t(
      `Payment successful: ${o.orderNumber}`,
      "Payment Received",
      `<p>Payment has been successfully received.</p>
       ${adminOrderDetails(o)}`,
    ),

  paymentFailure: (o) =>
    t(
      `Payment failed for ${o.orderNumber}`,
      "Payment Failed",
      `<p>Your payment for order ${esc(o.orderNumber)} could not be completed.</p>
       <p>You can try again from your cart.</p>
       ${btn(`${env.CLIENT_URL}/cart`, "Return to Cart")}`,
    ),

  paymentFailureAdmin: (o, reason = "") =>
    t(
      `Payment failed: ${o.orderNumber}`,
      "Payment Failure Alert",
      `<p>Payment failed for an order.</p>
       ${adminOrderDetails(o)}
       <p><b>Failure Reason:</b> ${esc(reason || "Not provided")}</p>`,
    ),

  // CUSTOMER: ORDER STATUS UPDATES

  orderStatusUpdate: (o, status, message = "") =>
    t(
      `Order ${o.orderNumber} update: ${status}`,
      `Your Order is ${status}`,
      `<p>Hi ${esc(o.customer?.name)},</p>
       <p>Your order <b>${esc(o.orderNumber)}</b> status has been updated to <b>${esc(status)}</b>.</p>
       ${message ? `<p>${esc(message)}</p>` : ""}
       ${btn(orderUrl(o), "Track Your Order")}`,
    ),

  orderProcessing: (o) =>
    t(
      `Order ${o.orderNumber} is processing`,
      "Order Processing",
      `<p>Your order is now being processed.</p>
       ${btn(orderUrl(o), "View Order")}`,
    ),

  orderPacked: (o) =>
    t(
      `Order ${o.orderNumber} packed`,
      "Your Order Has Been Packed",
      `<p>Your order has been packed and is getting ready for dispatch.</p>
       ${btn(orderUrl(o), "View Order")}`,
    ),

  orderShipped: (o) =>
    t(
      `Order ${o.orderNumber} has shipped`,
      "Your Order Is on Its Way",
      `<p>Your order has been shipped.</p>
       ${o.tracking?.carrier ? `<p>Carrier: ${esc(o.tracking.carrier)}</p>` : ""}
       ${o.tracking?.trackingNumber ? `<p>Tracking Number: <b>${esc(o.tracking.trackingNumber)}</b></p>` : ""}
       ${o.tracking?.url ? btn(o.tracking.url, "Track Shipment") : ""}
       ${btn(orderUrl(o), "View Order")}`,
    ),

  orderOutForDelivery: (o) =>
    t(
      `Order ${o.orderNumber} is out for delivery`,
      "Out for Delivery",
      `<p>Your order is out for delivery. Please keep your phone available.</p>
       ${btn(orderUrl(o), "View Order")}`,
    ),

  orderDelivered: (o) =>
    t(
      `Order ${o.orderNumber} delivered`,
      "Your Order Has Been Delivered",
      `<p>Your order has been delivered successfully.</p>
       <p>If anything is wrong, you can request a return within the policy window.</p>
       ${btn(orderUrl(o), "View Order")}`,
    ),

  orderCancelled: (o, refundNote = "") =>
    t(
      `Order ${o.orderNumber} cancelled`,
      "Order Cancelled",
      `<p>Your order ${esc(o.orderNumber)} has been cancelled.</p>
       ${refundNote ? `<p>${esc(refundNote)}</p>` : ""}
       ${btn(orderUrl(o), "View Order")}`,
    ),

  orderCancelledAdmin: (o, reason = "") =>
    t(
      `Order cancelled: ${o.orderNumber}`,
      "Order Cancellation Alert",
      `<p>An order has been cancelled.</p>
       ${adminOrderDetails(o)}
       <p><b>Cancellation Reason:</b> ${esc(reason || "Not provided")}</p>`,
    ),

  // CUSTOMER: RETURN EMAILS

  returnReceived: (r, o) =>
    t(
      `Return ${r.returnNumber} received`,
      "Return Request Received",
      `<p>We received your return request for order ${esc(o.orderNumber)}.</p>
       <p>Return Number: <b>${esc(r.returnNumber)}</b></p>
       <p>Your request is under review.</p>
       ${btn(returnUrl(r), "Track Return")}`,
    ),

  returnDecision: (r, o) =>
    t(
      `Return ${r.returnNumber} ${String(r.status).toLowerCase()}`,
      `Return ${r.status}`,
      `<p>Your return <b>${esc(r.returnNumber)}</b> for order ${esc(o.orderNumber)} is now <b>${esc(r.status)}</b>.</p>
       ${r.rejectionReason ? `<p>Reason: ${esc(r.rejectionReason)}</p>` : ""}
       ${btn(returnUrl(r), "View Return")}`,
    ),

  // ADMIN: RETURN NOTIFICATIONS

  newReturnAdmin: (r, o) =>
    t(
      `New return request: ${r.returnNumber}`,
      "New Return Request",
      `<p>A customer has submitted a return request.</p>
       <p><b>Return Number:</b> ${esc(r.returnNumber)}</p>
       <p><b>Order Number:</b> ${esc(o.orderNumber)}</p>
       <p><b>Customer:</b> ${esc(o.customer?.name)}</p>
       <p><b>Email:</b> ${esc(o.customer?.email)}</p>
       <p><b>Reason:</b> ${esc(r.reason || "Not provided")}</p>
       ${btn(`${env.CLIENT_URL}/admin/returns`, "Manage Returns")}`,
    ),

  returnDecisionAdmin: (r, o) =>
    t(
      `Return ${r.returnNumber} ${r.status}`,
      "Return Decision Notification",
      `<p>A return request has been updated.</p>
       <p><b>Return:</b> ${esc(r.returnNumber)}</p>
       <p><b>Order:</b> ${esc(o.orderNumber)}</p>
       <p><b>Status:</b> ${esc(r.status)}</p>
       ${r.rejectionReason ? `<p><b>Reason:</b> ${esc(r.rejectionReason)}</p>` : ""}`,
    ),

  // REFUND EMAILS

  refundUpdate: (r, o, amount, status) =>
    t(
      `Refund ${String(status).toLowerCase()} for ${o.orderNumber}`,
      `Refund ${status}`,
      `<p>Your refund of <b>${inr(amount)}</b> for order ${esc(o.orderNumber)} is <b>${esc(status)}</b>.</p>
       <p>Bank processing timelines may vary by provider.</p>
       ${btn(orderUrl(o), "View Order")}`,
    ),

  refundAdmin: (r, o, amount, status) =>
    t(
      `Refund ${status}: ${o.orderNumber}`,
      "Refund Status Update",
      `<p>A refund status has changed.</p>
       <p><b>Order:</b> ${esc(o.orderNumber)}</p>
       <p><b>Return:</b> ${esc(r?.returnNumber || "N/A")}</p>
       <p><b>Customer:</b> ${esc(o.customer?.name)}</p>
       <p><b>Refund Amount:</b> ${inr(amount)}</p>
       <p><b>Status:</b> ${esc(status)}</p>
       ${btn(`${env.CLIENT_URL}/admin/orders`, "Manage Orders")}`,
    ),

  // NEWSLETTER

  newsletter: (url) =>
    t(
      "You are subscribed to REGEN updates",
      "Thanks for Subscribing",
      `<p>You will receive skincare tips and product updates.</p>
       <p style="font-size:12px"><a href="${esc(url)}">Unsubscribe</a></p>`,
    ),

  newSubscriberAdmin: (email) =>
    t(
      "New REGEN newsletter subscriber",
      "New Newsletter Subscriber",
      `<p>A new person subscribed to the newsletter.</p>
       <p><b>Email:</b> ${esc(email)}</p>
       <p><b>Date:</b> ${new Date().toLocaleString("en-IN")}</p>`,
    ),

  // CONTACT FORM

  contactNotice: (m) =>
    t(
      `New contact message from ${m.name}`,
      "New Contact Message",
      `<p><b>Name:</b> ${esc(m.name)}</p>
       <p><b>Email:</b> ${esc(m.email)}</p>
       <p><b>Phone:</b> ${esc(m.phone || "Not provided")}</p>
       <p><b>Message:</b></p>
       <p>${esc(m.message).replace(/\n/g, "<br>")}</p>`,
    ),
};
