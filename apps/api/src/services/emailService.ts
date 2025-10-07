// Simple email service for password reset
// In production, use a proper email service like SendGrid, Mailgun, etc.

export async function sendPasswordResetEmail(email: string, resetToken: string): Promise<void> {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;
  
  // For development, just log the reset URL
  console.log(`Password reset email for ${email}:`);
  console.log(`Reset URL: ${resetUrl}`);
  console.log('In production, this would send an actual email.');
  
  // TODO: Replace with actual email service in production
  // Example with nodemailer:
  // await transporter.sendMail({
  //   from: process.env.FROM_EMAIL,
  //   to: email,
  //   subject: 'Reset Your Robits Password',
  //   html: `
  //     <h2>Reset Your Password</h2>
  //     <p>Click the link below to reset your password:</p>
  //     <a href="${resetUrl}">Reset Password</a>
  //     <p>This link expires in 1 hour.</p>
  //   `
  // });
}
