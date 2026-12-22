import mongoose, { type Model } from "mongoose";

export interface IUser {
  name: string;
  email: string;
  credits: number;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new mongoose.Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    credits: { type: Number, default: 100 },
  },
  { timestamps: true },
);

// Reuse the model after a hot reload: defining it twice throws.
const User =
  (mongoose.models.User as Model<IUser> | undefined) ??
  mongoose.model<IUser>("User", userSchema);

export default User;
