import nodemailer from "nodemailer";
import { createTransporter } from "../config/mailer.js";

export const sendRentalConfirmation = async (user, order) => {
  const transporter = createTransporter();

  const bookDetails = order.items.map(item => {
    return (
      `Title: ${item.title},
      Format: ${item.format},
      Quantity: ${item.quantity},
      Rentail fee: LKR ${item.rentalFee * item.quantity}`
    );
  }).join("\n");

  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: "Book Rental Confirmation",
    text: `
      Hello ${user.name},

      Your book rental has been successfully confirmed.

      Order ID: ${order._id}
      Rental date: ${order.createdAt.toDateString()}
      Due date: ${order.dueDate.toDateString()}

      Rented books:
      ${bookDetails}

      Total rental fee: LKR ${order.totalFee}

      Thank you for using our Book Rental System.
    `
  });

  console.log("Email sent:", info.messageId);
  console.log("Preview URL:", nodemailer.getTestMessageUrl(info));

  return info;
};