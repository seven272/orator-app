import mongoose from 'mongoose'

const liveDuelSchema = new mongoose.Schema({
  // Кто создал комнату / Инициатор
  userA: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  // Второй участник: реальный ObjectId, либо null (пока ищем)
  userB: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },

  // Тип создания комнаты
  creationType: {
    type: String,
    enum: ['quick_search', 'direct_link'],
    required: true,
  },
  // Выбранная тема дискуссии
  topic: {
    title: { type: String, required: true },
    sideA: { type: String, required: true },
    sideB: { type: String, required: true },
  },
  // Специфические поля для разных механик
  inviteToken: { type: String, unique: true, sparse: true },
  audioTracks: [
    {
      sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
      fileUrl: { type: String, required: true },
      timestamp: { type: Date, default: Date.now },
    },
  ],

  ratingFromA: {
    type: Number,
    min: -1,
    max: 5,
    default: null,
  },
  ratingFromB: {
    type: Number,
    min: -1,
    max: 5,
    default: null,
  },

  pointsEarnedA: { type: Number, default: 0 },
  pointsEarnedB: { type: Number, default: 0 },

  lastSeenA: { type: Date, default: Date.now },
  lastSeenB: { type: Date, default: Date.now },

  status: {
    type: String,
    enum: ['pending', 'active', 'completed', 'canceled'],
    default: 'pending',
    index: true,
  },

  createdAt: { type: Date, default: Date.now },
})

export default mongoose.model('LiveDuel', liveDuelSchema)
