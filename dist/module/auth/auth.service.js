"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = exports.AuthService = void 0;
const database_1 = require("../../database");
class AuthService {
    userModel;
    constructor() {
        this.userModel = database_1.userModel;
    }
    async register(data) {
        const user = await this.userModel.create(data);
        return user;
    }
}
exports.AuthService = AuthService;
exports.authService = new AuthService();
