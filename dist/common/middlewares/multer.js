"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.processFiles = exports.multerMiddleware = exports.fileTypes = void 0;
const multer_1 = __importDefault(require("multer"));
const node_fs_1 = __importDefault(require("node:fs"));
const file_type_1 = require("file-type");
const utils_1 = require("../utils");
const message_1 = require("../message");
const enum_1 = require("../enum");
exports.fileTypes = {
    image: ["image/jpeg", "image/png", "image/jpg"],
    pdf: ["application/pdf"],
    video: ["video/mp4", "video/mpeg", "video/webm"],
    audio: ["audio/mpeg", "audio/mp3", "audio/wav"],
};
const multerMiddleware = ({ storageFolder = "images", types = exports.fileTypes.image, maxSize = 5, }) => {
    let storage = multer_1.default.diskStorage({
        destination: function (req, file, cb) {
            let folderPath = "./uploads/" + storageFolder;
            if (!node_fs_1.default.existsSync(folderPath)) {
                node_fs_1.default.mkdirSync(folderPath, { recursive: true });
            }
            cb(null, folderPath);
        },
        filename: (req, file, cb) => {
            let ext = file.mimetype.split("/")[1];
            cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}.${ext}`);
        },
    });
    let fileFilter = async (req, file, cb) => {
        if (!types.includes(file.mimetype)) {
            throw new utils_1.BadRequestExeption((0, message_1.getMessage)(enum_1.langEnum.ENGLISH, "not.allowed.file.type"));
        }
        cb(null, true);
    };
    return (0, multer_1.default)({
        storage,
        fileFilter,
        limits: {
            fileSize: 1024 * 1024 * maxSize,
        },
    });
};
exports.multerMiddleware = multerMiddleware;
const processFiles = ({ types = exports.fileTypes.image, storageFolder = "images", required = true, } = {}) => {
    return async (req, res, next) => {
        try {
            const files = req.files
                ? Array.isArray(req.files)
                    ? req.files
                    : Object.values(req.files).flat()
                : req.file
                    ? [req.file]
                    : [];
            if (!files.length) {
                if (required) {
                    return next(new utils_1.BadRequestExeption((0, message_1.getMessage)(enum_1.langEnum.ENGLISH, "user.image.required")));
                }
                return next();
            }
            for (const file of files) {
                const result = await checkFile(file, types);
                if (!result ||
                    !types.includes(result.mime) ||
                    file.mimetype !== result.mime) {
                    for (const f of files) {
                        if (f.path && node_fs_1.default.existsSync(f.path))
                            node_fs_1.default.unlinkSync(f.path);
                    }
                    return new utils_1.BadRequestExeption((0, message_1.getMessage)(enum_1.langEnum.ENGLISH, "not.allowed.file.type"));
                }
            }
            next();
        }
        catch (error) {
            next(error);
        }
    };
};
exports.processFiles = processFiles;
const checkFile = async (file, types) => {
    let result;
    if (file.buffer) {
        result = await (0, file_type_1.fileTypeFromBuffer)(file.buffer);
    }
    else {
        result = await (0, file_type_1.fileTypeFromFile)(file.path);
    }
    return result;
};
