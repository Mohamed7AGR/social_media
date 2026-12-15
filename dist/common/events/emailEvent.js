"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailEvent = void 0;
const node_events_1 = require("node:events");
const emailEventEnum_1 = require("../enum/emailEventEnum");
const mailService_1 = require("../service/mailService");
const senEmail_1 = require("../template/senEmail");
exports.emailEvent = new node_events_1.EventEmitter();
exports.emailEvent.on(emailEventEnum_1.emailEventEnum.SIGNUP, async (data) => {
    try {
        await (0, mailService_1.sendEmail)({
            ...data,
            subject: "Welcome to Sochitech",
            html: (0, senEmail_1.sendEmailTemplate)({ ...data }),
        });
    }
    catch (error) {
        console.error(error);
    }
});
exports.emailEvent.on(emailEventEnum_1.emailEventEnum.FORGOT_PASSWORD, async (data) => {
    try {
        await (0, mailService_1.sendEmail)({
            to: data.to,
            subject: data.subject || "Forgot Password",
            html: (0, senEmail_1.sendEmailTemplate)({ ...data }),
        });
    }
    catch (error) {
        console.error(error);
    }
});
