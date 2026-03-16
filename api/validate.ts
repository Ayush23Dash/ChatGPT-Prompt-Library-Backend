import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getLicense, setLicense } from '../lib/db'

const MAX_ACTIVATIONS = 5

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { licenseKey, instanceId } = req.body as { licenseKey?: string; instanceId?: string }

  if (!licenseKey || !instanceId) {
    return res.status(400).json({ valid: false, error: 'Missing licenseKey or instanceId' })
  }

  const license = await getLicense(licenseKey.trim())

  if (!license) {
    return res.json({ valid: false, error: 'Invalid license key' })
  }

  if (license.status === 'cancelled') {
    return res.json({ valid: false, error: 'Subscription cancelled — resubscribe to continue using Basic' })
  }

  if (license.status === 'past_due') {
    return res.json({ valid: false, error: 'Payment overdue — please update your payment method' })
  }

  // Already activated on this device
  if (license.activations.includes(instanceId)) {
    return res.json({ valid: true, status: license.status })
  }

  // New device — check limit
  if (license.activations.length >= MAX_ACTIVATIONS) {
    return res.json({ valid: false, error: `This key is already used on ${MAX_ACTIVATIONS} devices. Contact support to reset.` })
  }

  // Register new activation
  await setLicense(licenseKey.trim(), {
    ...license,
    activations: [...license.activations, instanceId],
  })

  return res.json({ valid: true, status: license.status })
}
