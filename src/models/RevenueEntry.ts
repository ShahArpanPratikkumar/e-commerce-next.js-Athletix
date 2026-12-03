import mongoose, { Schema, Model, Types } from "mongoose";

export type RevenueType = "SALE" | "REFUND";

export interface IRevenueEntry {
  _id: Types.ObjectId;
  order: Types.ObjectId;
  type: RevenueType;
  amount: number;
  createdAt: Date;
  updatedAt: Date;
}

const RevenueEntrySchema = new Schema<IRevenueEntry>(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    type: { type: String, enum: ["SALE", "REFUND"], required: true },
    amount: { type: Number, required: true },
  },
  { timestamps: true }
);

RevenueEntrySchema.index({ createdAt: -1 });
RevenueEntrySchema.index({ order: 1, type: 1 });

export const RevenueEntry: Model<IRevenueEntry> =
  mongoose.models.RevenueEntry ||
  mongoose.model<IRevenueEntry>("RevenueEntry", RevenueEntrySchema);
