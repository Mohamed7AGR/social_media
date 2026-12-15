"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = exports.verifyMail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const config_service_1 = require("../../config/config.service");
const transporter = nodemailer_1.default.createTransport({
    service: "gmail",
    auth: {
        user: config_service_1.EMAIL_USER,
        pass: config_service_1.EMAIL_PASSWORD,
    },
});
const verifyMail = async () => {
    await transporter.verify();
    console.log("Server is ready to take our messages");
};
exports.verifyMail = verifyMail;
const sendEmail = async ({ to, subject, html, }) => {
    return transporter.sendMail({
        from: `Saraha <${config_service_1.EMAIL_USER}>`,
        to,
        subject,
        html,
    });
};
exports.sendEmail = sendEmail;
