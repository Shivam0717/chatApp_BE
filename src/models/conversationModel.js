import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['dm', 'group'],
        default: 'dm'
    },
    participants: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    groupName: String,
    groupDescription: String
}, {
    timestamps: true
});

conversationSchema.index({ participants: 1 });
conversationSchema.index({ updatedAt: -1 });

const Conversation = mongoose.model('Conversation', conversationSchema);

export default Conversation;
