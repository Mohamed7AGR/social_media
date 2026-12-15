import mongoose, { HydratedDocument, Schema } from "mongoose";
import { genderEnum, IUser, providerEnum, roleEnum } from "../../common";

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
export type HydratedUser = HydratedDocument<IUser>;
export const userModel = mongoose.model<IUser>("user", userSchema);
