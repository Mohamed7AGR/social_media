"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const routers = __importStar(require("./module/index"));
const common_1 = require("./common");
const connection_1 = require("./database/connection");
const config_service_1 = require("./config/config.service");
const node_stream_1 = require("node:stream");
const node_util_1 = require("node:util");
const app = (0, express_1.default)();
app.use(express_1.default.json());
//cors middleware
app.use((req, res, next) => {
    next();
}, (0, cors_1.default)({
    origin: function (origin, callback) {
        callback(null, true);
    },
}));
let s3Pipeline = (0, node_util_1.promisify)(node_stream_1.pipeline);
(0, connection_1.connectDB)().then(() => {
    app.listen(config_service_1.PORT, () => {
        console.log(`Server is running on port ${config_service_1.PORT}`);
    });
});
app.get("/", (req, res, next) => {
    res.status(200).json({ message: "Hello World" });
});
app.get("/file/*path", async (req, res, next) => {
    const download = req.query.download === "true";
    let key = req.params.path.join("/");
    let file = await common_1.cloudService.getFile({
        key: key,
        download: download ? "true" : "false",
    });
    if (download === true) {
        res.setHeader("Content-Disposition", `attachment; filename="${key}"`);
    }
    else {
        res.setHeader("Content-Disposition", "inline");
    }
    s3Pipeline(file.Body, res);
});
app.use("/api/auth", routers.authRouter);
app.use("/user", routers.userRouter);
app.use(common_1.errorHandler);
