import mongoose, { HydratedDocument, Schema } from "mongoose";
import {
  genderEnum,
  InternalExeption,
  IUser,
  providerEnum,
  roleEnum,
} from "../../common";
import { encrypt, hashPassword } from "../../common";

let userSchema = new Schema<IUser>(
  {
    firstName: {
      type: String,
      required: true,
      minlength: [3, "FirstName must be at least 3 characters long"],
      maxlength: [50, "FirstName must be at most 50 characters long"],
    },
    lastName: {
      type: String,
      required: true,
      minlength: [3, "LastName must be at least 3 characters long"],
      maxlength: [50, "LastName must be at most 50 characters long"],
    },
    email: {
      type: String,
      required: true,
      unique: true,
      isEmail: true,
      message: "Invalid email address",
    },
    gender: {
      type: Number,
      enum: {
        values: [genderEnum.MALE, genderEnum.FEMALE],
        message: "Invalid gender",
      },
      default: genderEnum.MALE,
    },

    password: {
      type: String,
      required: function (this: IUser): boolean {
        return this.provider === providerEnum.SYSTEM;
      },
    },
    image: {
      type: String,
      require: false,
      optional: true,
    },
    phone: {
      type: String,
    },
    role: {
      type: Number,
      enum: {
        values: [roleEnum.ADMIN, roleEnum.USER],
        message: "Invalid role",
      },
      default: roleEnum.USER,
    },
    provider: {
      type: Number,
      enum: [providerEnum.SYSTEM, providerEnum.GOOGLE],
      default: providerEnum.SYSTEM,
    },
    changenCredentailAt: {
      type: Date,
      default: null,
    },
    confirmEmail: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },

  {
    timestamps: true,
    strictQuery: true,
    strict: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

userSchema
  .virtual("fullName")
  .set(function (value) {
    let [firstName, lastName] = value.split(" ");
    this.firstName = firstName;
    this.lastName = lastName;
  })
  .get(function () {
    return `${this.firstName} ${this.lastName}`;
  });
userSchema.pre("save", async function () {
  this.isModified("password");
  if (this.isModified("password")) {
    this.password = await hashPassword({ plainText: this.password! });
  }
  if (this.isModified("phone")) {
    this.phone = encrypt(this.phone!);
  }
});

userSchema.pre("deleteOne", async function () {
  let query = this.getQuery();
  this.setQuery({
    ...query,
    deletedAt: { $exists: true },
  });
  throw new InternalExeption();
});

userSchema.pre("updateOne", async function () {
  let query = this.getQuery();
  let update: any = this.getUpdate();
  if (!update) throw new InternalExeption();

  if (update["unset"] && update["unset"]?.deletedAt) {
    this.setOptions({ ...query, deletedAt: { $exists: true } });
  } else {
    this.setOptions({ ...query, deletedAt: { $exists: false } });
  }
});

userSchema.pre(
  ["findOneAndUpdate", "findOne", "findOneAndDelete"],
  async function () {
    let query = this.getQuery();
    if (query.paranoid !== false) {
      this.setQuery({
        ...query,
        $or: [{ deletedAt: { $exists: false } }, { deletedAt: null }],
      });    }
  },
);

export type HydratedUser = HydratedDocument<IUser>;
export const userModel = mongoose.model<IUser>("user", userSchema);
