import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    key: { type: String, required: true },
    contentType: { type: String, required: true },
    issuedBy: { type: ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: true,
    // The storage key stays on the server.
    toJSON: { transform: (doc, { _id, title, createdAt }) => ({ id: _id, title, createdAt }) },
  },
);

export const Certificate = mongoose.model('Certificate', schema);
