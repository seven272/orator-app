import express from 'express'
import {
  createRoom,
  joinRoom,
  checkRoomStatus,
  submitRating,
  checkInviteToken,
  checkRatingStatus,
  getLiveDuelStats,
  uploadAudioTrack,
} from '../controllers/liveDuelController.js'

import {
  checkAuth,
  optionalAuth,
} from '../middlewares/authMiddleware.js'
import { checkDuelLimits } from '../middlewares/duelLimitMiddleware.js'
import upload from '../middlewares/upload.js'

const router = express.Router()

// --- Живые дуэли между реальными пользователями ---
router.post('/create-room', checkAuth, checkDuelLimits, createRoom)
router.post('/join-room', checkAuth, checkDuelLimits, joinRoom)
router.post('/check-status', checkAuth, checkRoomStatus)
router.post('/submit-rating', checkAuth, submitRating)

router.post(
  '/upload-audio',
  checkAuth,
  upload.single('audio'),
  uploadAudioTrack,
)

// --- Инвайты, статусы оценок и дашборд статистики ---
router.get('/check-invite/:token', optionalAuth, checkInviteToken)
router.get('/rating-status/:roomId', checkAuth, checkRatingStatus)
router.get('/dashboard-stats', checkAuth, getLiveDuelStats)

export default router
