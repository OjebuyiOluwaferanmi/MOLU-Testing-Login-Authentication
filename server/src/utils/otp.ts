import crypto from 'crypto'

export const generateOtp = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export const hashOtp = (otp: string): string => {
  return crypto.createHash('sha256').update(otp).digest('hex')
}

export const hashToken = (token: string): string => {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export const generateResetToken = (): string => {
  return crypto.randomBytes(32).toString('hex')
}