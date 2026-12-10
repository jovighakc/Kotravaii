import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['Admin', 'Manager', 'Artisan'], default: 'Artisan' },
  workspaceId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
}, { timestamps: true });

const recordSchema = new mongoose.Schema({
  resource: { type: String, required: true, index: true },
  data: { type: mongoose.Schema.Types.Mixed, required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  workspaceId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
}, { timestamps: true, strict: true });

recordSchema.index({ workspaceId: 1, resource: 1, createdAt: -1 });

const knowledgeVoteSchema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, required: true },
  recordId: { type: mongoose.Schema.Types.ObjectId, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
}, { timestamps: true });

knowledgeVoteSchema.index({ workspaceId: 1, recordId: 1, userId: 1 }, { unique: true });

export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const Record = mongoose.models.Record || mongoose.model('Record', recordSchema);
export const KnowledgeVote = mongoose.models.KnowledgeVote || mongoose.model('KnowledgeVote', knowledgeVoteSchema);
