import type { VercelRequest, VercelResponse } from '@vercel/node'
import { Webhook } from 'standardwebhooks'
import { getLicense, getLicenseBySubscription, setLicense, setSubscriptionKey } from '../lib/db'
import { generateLicenseKey } from '../lib/license'
import { sendLicenseEmail } from '../lib/email'

export const config = { api: { bodyParser: false } }

async function getRawBody(req: VercelRequest): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).end()

  const rawBody = await getRawBody(req)

  const webhookHeaders = {
    'webhook-id': (req.headers['webhook-id'] as string) ?? '',
    'webhook-signature': (req.headers['webhook-signature'] as string) ?? '',
    'webhook-timestamp': (req.headers['webhook-timestamp'] as string) ?? '',
  }

  try {
    const wh = new Webhook(process.env.DODO_WEBHOOK_KEY!)
    await wh.verify(rawBody, webhookHeaders)
  } catch (err) {
    console.error('Webhook signature error:', err)
    return res.status(401).json({ error: 'Invalid signature' })
  }

  let event: { type: string; data: Record<string, unknown> }
  try {
    event = JSON.parse(rawBody)
  } catch {
    return res.status(400).json({ error: 'Invalid JSON' })
  }

  try {
    const data = event.data as {
      subscription_id?: string
      customer?: { email?: string; customer_id?: string }
      status?: string
    }

    switch (event.type) {

      case 'subscription.active': {
        const email = data.customer?.email
        const subscriptionId = data.subscription_id
        const customerId = data.customer?.customer_id ?? ''

        if (!email || !subscriptionId) break

        // Avoid duplicate license emails on reactivation
        const existingKey = await getLicenseBySubscription(subscriptionId)
        if (existingKey) {
          // Reactivate if previously cancelled
          const license = await getLicense(existingKey)
          if (license && license.status !== 'active') {
            await setLicense(existingKey, { ...license, status: 'active' })
          }
          break
        }

        const licenseKey = generateLicenseKey()
        await setLicense(licenseKey, {
          email,
          customerId,
          subscriptionId,
          status: 'active',
          activations: [],
          createdAt: Date.now(),
        })
        await setSubscriptionKey(subscriptionId, licenseKey)
        await sendLicenseEmail(email, licenseKey)
        break
      }

      case 'subscription.cancelled':
      case 'subscription.expired': {
        const subscriptionId = data.subscription_id
        if (!subscriptionId) break
        const key = await getLicenseBySubscription(subscriptionId)
        if (!key) break
        const license = await getLicense(key)
        if (!license) break
        await setLicense(key, { ...license, status: 'cancelled' })
        break
      }

      case 'subscription.updated':
      case 'subscription.on_hold':
      case 'subscription.failed': {
        const subscriptionId = data.subscription_id
        if (!subscriptionId) break
        const key = await getLicenseBySubscription(subscriptionId)
        if (!key) break
        const license = await getLicense(key)
        if (!license) break
        const rawStatus = data.status as string | undefined
        const status =
          rawStatus === 'active' ? 'active'
          : rawStatus === 'on_hold' || rawStatus === 'past_due' ? 'past_due'
          : 'cancelled'
        await setLicense(key, { ...license, status })
        break
      }
    }

    res.json({ received: true })
  } catch (err) {
    console.error('Webhook handler error:', err)
    res.status(500).json({ error: 'Handler failed' })
  }
}
