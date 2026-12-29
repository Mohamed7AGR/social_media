import mongoose, { HydratedDocument, Schema, Types } from "mongoose";
import {
  FriendshipStatus,
  IFriendship,
  IFriendshipHistory,
  InternalExeption,
} from "../../common";

let friendshipSchema = new Schema<IFriendship>(
  {
    receiverId: { type: Types.ObjectId, ref: "user", required: true },
    senderId: { type: Types.ObjectId, ref: "user", required: true },
    history: {
      type: [
        {
          status: { type: Number, enum: FriendshipStatus },
          changedAt: { type: Date },
        },
      ],
    },
    status: {
      type: Number,
      enum: FriendshipStatus,
      default: FriendshipStatus.PENDING,
    },
  },
  {
    timestamps: true,
    strict: true,
    strictQuery: true,
    autoIndex: true,
    toJSON: {
      virtuals: true,
    },
    toObject: {
      virtuals: true,
    },
  },
);
//unique index for senderId and receiverId
friendshipSchema.index(
  { senderId: 1, receiverId: 1 },
  { unique: true },
);



friendshipSchema.pre("deleteOne", async function () {
  let query = this.getQuery();
  this.setQuery({
    ...query,
    deletedAt: { $exists: true },
  });
  throw new InternalExeption();
});

friendshipSchema.pre("updateOne", async function () {
  let query = this.getQuery();
  let update: any = this.getUpdate();
  if (!update) throw new InternalExeption();

  if (update["unset"] && update["unset"]?.deletedAt) {
    this.setOptions({ ...query, deletedAt: { $exists: true } });
  } else {
    this.setOptions({ ...query, deletedAt: { $exists: false } });
  }
});

friendshipSchema.pre(
  ["findOneAndUpdate", "findOne", "findOneAndDelete"],
  async function () {
    let query = this.getQuery();
    if (query.paranoid !== false) {
      this.setQuery({
        ...query,
        $or: [{ deletedAt: { $exists: false } }, { deletedAt: null }],
      });
    }
  },
);

export type HydratedFriendship = HydratedDocument<IFriendship>;
export const friendshipModel = mongoose.model<IFriendship>(
  "friendship",
  friendshipSchema,
);
