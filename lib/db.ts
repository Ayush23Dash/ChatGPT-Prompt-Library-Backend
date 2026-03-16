import { Redis } from '@upstash/redis'

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

export interface LicenseData {
  email: string
  customerId: string
  subscriptionId: string
  status: 'active' | 'cancelled' | 'past_due'
  activations: string[]
  createdAt: number
}

export async function getLicense(key: string): Promise<LicenseData | null> {
  return redis.get<LicenseData>(`license:${key.toUpperCase()}`)
}

export async function setLicense(key: string, data: LicenseData): Promise<void> {
  await redis.set(`license:${key.toUpperCase()}`, data)
}

export async function getLicenseBySubscription(subscriptionId: string): Promise<string | null> {
  return redis.get<string>(`sub:${subscriptionId}`)
}

export async function setSubscriptionKey(subscriptionId: string, licenseKey: string): Promise<void> {
  await redis.set(`sub:${subscriptionId}`, licenseKey)
}
