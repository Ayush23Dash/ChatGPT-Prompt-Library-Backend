# ChatGPT Prompt Library — Backend

Serverless backend for the ChatGPT Prompt Library Chrome extension. Handles license key generation, validation, and Dodo Payments webhooks.

## Tech Stack

- Vercel Serverless Functions (TypeScript)
- Upstash Redis (database)
- Dodo Payments (billing & webhooks)
- Nodemailer + Gmail (email delivery)

## API Endpoints

### `POST /api/webhook`
Receives Dodo Payments webhook events and manages license lifecycle.

| Event | Action |
|-------|--------|
| `subscription.active` | Generate license key + send email |
| `subscription.cancelled` | Mark license as cancelled |
| `subscription.expired` | Mark license as expired |
| `subscription.updated` | Update license status |
| `subscription.on_hold` | Mark as past_due |
| `subscription.failed` | Mark as cancelled |

### `POST /api/validate`
Validates a license key and registers device activation.

```json
// Request
{ "licenseKey": "XXXX-XXXX-XXXX-XXXX", "instanceId": "uuid" }

// Response
{ "valid": true, "status": "active" }
```

## Environment Variables

```env
DODO_WEBHOOK_KEY=          # Dodo Payments webhook signing secret
UPSTASH_REDIS_REST_URL=    # Upstash Redis URL
UPSTASH_REDIS_REST_TOKEN=  # Upstash Redis token
GMAIL_USER=                # Gmail address to send from
GMAIL_APP_PASSWORD=        # Gmail App Password
```

## Local Development

```bash
npm install
vercel dev
```

## Deployment

```bash
vercel --prod
```
