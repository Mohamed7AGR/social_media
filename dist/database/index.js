"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseRepo = exports.UserRepo = exports.userRepo = exports.userModel = void 0;
var user_models_1 = require("./models/user.models");
Object.defineProperty(exports, "userModel", { enumerable: true, get: function () { return user_models_1.userModel; } });
var repo_1 = require("./repo");
Object.defineProperty(exports, "userRepo", { enumerable: true, get: function () { return repo_1.userRepo; } });
Object.defineProperty(exports, "UserRepo", { enumerable: true, get: function () { return repo_1.UserRepo; } });
Object.defineProperty(exports, "BaseRepo", { enumerable: true, get: function () { return repo_1.BaseRepo; } });
