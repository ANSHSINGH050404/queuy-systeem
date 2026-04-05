import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail', 
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Sends a welcome email with an OTP.
 * @param {string} to - Recipient email
 * @param {string|number} otp - The OTP generated for the user
 */
export const sendWelcomeEmail = async (to, otp) => {
  if (!otp) {
    throw new Error("OTP is required to send welcome email");
  }

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to,
    subject: "Welcome! Verify your account",
    text: `Thank you for signing up! Your OTP is: ${otp}`,
    html: `
      <div style="font-family: sans-serif; border: 1px solid #eee; padding: 20px;">
        <h2>Welcome to our platform!</h2>
        <p>Thank you for signing up. Please use the following code to verify your account:</p>
        <h1 style="color: #4A90E2;">${otp}</h1>
        <p>This code will expire shortly.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Welcome email sent to: ${to}`);
    return true;
  } catch (error) {
    console.error("Nodemailer Error:", error);
    throw new Error("Failed to send welcome email");
  }
};
