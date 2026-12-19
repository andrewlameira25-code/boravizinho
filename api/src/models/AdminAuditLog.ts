import mongoose, { Schema, type Document } from 'mongoose';

export interface IAdminAuditLog extends Document {
  action: string;
  targetType: 'user' | 'post' | 'review' | 'push' | 'report';
  targetId?: string;
  summary: string;
  ipHash: string;
  createdAt: Date;
}

const adminAuditLogSchema = new Schema<IAdminAuditLog>(
  {
    action: { type: String, required: true, maxlength: 80 },
    targetType: {
      type: String,
      enum: ['user', 'post', 'review', 'push', 'report'],
      required: true,
    },
    targetId: { type: String, maxlength: 80 },
    summary: { type: String, required: true, maxlength: 300 },
    ipHash: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

adminAuditLogSchema.index({ createdAt: -1 });

export const AdminAuditLog = mongoose.model<IAdminAuditLog>(
  'AdminAuditLog',
  adminAuditLogSchema,
);
