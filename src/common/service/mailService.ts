import nodemailer from "nodemailer";
import { EMAIL_USER, EMAIL_PASSWORD } from "../../config/config.service";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASSWORD,
  },
});

export const verifyMail = async () => {
  await transporter.verify();
  console.log("Server is ready to take our messages");
};

export const sendEmail = async ({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) => {
  return transporter.sendMail({
    from: `Saraha <${EMAIL_USER}>`,
    to,
    subject,
    html,
  });
};