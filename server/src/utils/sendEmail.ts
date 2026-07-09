import { Resend } from 'resend'
import dotenv from 'dotenv'

dotenv.config()

const resend = new Resend(process.env.RESEND_API_KEY)

export const sendOtpEmail = async (to: string, otp: string) => {
  try {
    const response = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to,
      subject: 'Verify your email',
      html: `
        <div style="font-family: sans-serif; max-width: 400px; margin: 0 auto;">
          <h2>Verify your email</h2>
          <p>Your verification code is:</p>
          <p style="font-size: 32px; font-weight: bold; letter-spacing: 4px;">${otp}</p>
          <p>This code expires in 10 minutes.</p>
        </div>
      `
    })
    console.log('Resend response:', response)
  } catch (err) {
    console.error('Failed to send OTP email:', err)
    throw new Error('Failed to send verification email')
  }
}

export const sendWelcomeEmail = async (to: string, name: string) => {
  try {
    await resend.emails.send({
      from: 'onboarding@resend.dev',
      to,
      subject: 'Welcome! Your email is verified',
      html: `
        <div style="font-family: sans-serif; max-width: 400px; margin: 0 auto;">
          <h2>You're all set, ${name}!</h2>
          <p>Your email has been successfully verified. You can now log in and start using your account.</p>
        </div>
      `
    })
  } catch (err) {
    console.error('Failed to send welcome email:', err)
    // don't throw here - verification already succeeded, an email failure shouldn't undo that
  }
}

export const sendPasswordResetEmail = async (to: string, resetToken: string) => {
  try {
    const resetLink = `http://localhost:5173/reset-password?token=${resetToken}`
    await resend.emails.send({
      from: 'onboarding@resend.dev',
      to,
      subject: 'Reset your password',
      html: `
        <div style="font-family: sans-serif; max-width: 400px; margin: 0 auto;">
          <h2>Reset your password</h2>
          <p>Click the link below to reset your password. This link expires in 15 minutes.</p>
          <a href="${resetLink}" style="display: inline-block; padding: 10px 20px; background: #15803d; color: white; text-decoration: none; border-radius: 6px;">Reset Password</a>
        </div>
      `
    })
  } catch (err) {
    console.error('Failed to send password reset email:', err)
    throw new Error('Failed to send password reset email')
  }
}