import { randomUUID } from 'crypto'

export function generateLicenseKey(): string {
  return randomUUID().toUpperCase()
}
