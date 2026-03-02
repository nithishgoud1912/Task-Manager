import Mailgen from "mailgen";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const sendEmail = async (options) => {
  const mailGenerator = new Mailgen({
    theme: "default",
    to: options.to,
    product: {
      name: "TaskManager",
      link: "http://localhost:3000/",
    },
  });

  const emailTextualContent = mailGenerator.generatePlaintext(
    options.mailgenContent,
  );
  const emailHTMLContent = mailGenerator.generate(options.mailgenContent);

  // -------------------- SMTP TRANSPORTER --------------------
  const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT),
    secure: false,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });
  // -------------------------------------------------------------

  const mailOptions = {
    from: process.env.MAIL_FROM,
    to: options.to,
    subject: options.subject,
    text: emailTextualContent,
    html: emailHTMLContent,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email preview:", nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

const emailVerificationMailgenContent = (username, verificationUrl) => {
  return {
    body: {
      name: username,
      intro: "Welcome! We're very excited to have you on board.",
      action: {
        instructions: "To get started with your account, please click here:",
        button: {
          color: "#22BC66",
          text: "Verify your email",
          link: verificationUrl,
        },
      },
    },
    outro:
      "Need help, or have questions? Just reply to this email, we'd love to help.",
  };
};

const forgotPasswordMailgenContent = (username, passwordResetUrl) => {
  return {
    body: {
      name: username,
      intro: "You have requested to reset your password.",
      action: {
        instructions: "To reset your password, please click here:",
        button: {
          color: "#FF0000",
          text: "Reset your password",
          link: passwordResetUrl,
        },
      },
    },
    outro:
      "Need help, or have questions? Just reply to this email, we'd love to help.",
  };
};

export {
  emailVerificationMailgenContent,
  forgotPasswordMailgenContent,
  sendEmail,
};
