# Stripe setup

Do this in a Stripe **sandbox** (test mode) first, then repeat it in live mode.

## 1. Products and prices (JPY)

| Product | Price | Environment variable |
| --- | --- | --- |
| Pro | ¥2,980 per month | `STRIPE_PRO_PRICE_ID` |
| Premium | ¥6,980 per month | `STRIPE_PREMIUM_PRICE_ID` |
| AI Voice Sessions (10-pack) | ¥980 once | `STRIPE_AI_VOICE_PACK_PRICE_ID` |
| Certified Tutor Lesson | ¥2,500 once | `STRIPE_CERTIFIED_LESSON_PRICE_ID` |

Make Pro and Premium two separate products.

## 2. Customer portal

Settings > Billing > Customer portal. **Changing from Pro to Premium fails with
an error until this is done** (nothing is charged).

- Let customers switch plans, and add both Pro and Premium.
- Prorate changes and invoice them **immediately**. Premium's lessons are added
  on upgrade, so the price difference should be charged then too.
- Apply downgrades at the **end of the billing period**.
- Let customers cancel, at the end of the billing period.

## 3. Webhook

Endpoint: `https://<your domain>/api/stripe/webhook`. Put its signing secret in
`STRIPE_WEBHOOK_SECRET` and send these events:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `invoice.payment_succeeded`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `account.updated` (from connected accounts, for tutor payouts)

## 4. Check it in the sandbox

1. Buy Pro from Settings, then open "Payment and cancellation".
2. Change to Premium. Stripe should still show one subscription, and the student
   should have 4 lesson credits.
3. Buy a lesson. Resend that event from Stripe: the credit is added once.
4. Cancel the plan and check that it returns to Free when the period ends.
