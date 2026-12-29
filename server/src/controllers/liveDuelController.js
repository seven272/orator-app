import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import mongoose from 'mongoose'

import LiveDuel from '../models/LiveDuel.js'
import User from '../models/User.js'
import { getXpThreshold } from '../utils/gamificationProgress.js'
import { checkAchievements } from '../utils/achievementService.js'
import generateDuelData from '../utils/liveDuelTopicSelector.js'
import { trackLiveDuel } from '../utils/feedService.js'

const removeFileOnError = (filePath) => {
  if (!filePath) return
  fs.unlink(path.resolve(filePath), (err) => {
    if (err) {
      console.error(
        `[Multer Safety Cleanup] Ошибка удаления файла: ${filePath}`,
        err,
      )
    }
  })
}

// 1. Инициализация комнаты
const createRoom = async (req, res) => {
  try {
    const { creationType } = req.body
    const userId = req.userId

    if (!['quick_search', 'direct_link'].includes(creationType)) {
      return res.status(400).json({
        success: false,
        message: 'Недопустимый тип создания комнаты.',
      })
    }

    const roomData = {
      userA: userId,
      userB: null,
      creationType,
      topic: generateDuelData(),
      status: 'pending',
      audioTracks: [],
      lastSeenA: new Date(),
    }

    if (creationType === 'direct_link') {
      roomData.inviteToken = crypto.randomBytes(8).toString('hex')
    }

    const room = await LiveDuel.create(roomData)

    return res.status(201).json({ success: true, room })
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: error.message })
  }
}

// 2. Подключение Игрока Б (или возврат участника при обновлении страницы)
const joinRoom = async (req, res) => {
  try {
    const { inviteToken, roomId } = req.body
    const userBId = req.userId

    let room

    if (inviteToken) {
      room = await LiveDuel.findOne({
        inviteToken,
        status: { $in: ['pending', 'active'] },
      })
    } else if (roomId) {
      room = await LiveDuel.findById(roomId)
    } else {
      room = await LiveDuel.findOne({
        creationType: 'quick_search',
        status: 'pending',
        userA: { $ne: userBId },
      })
    }

    if (!room && !inviteToken && !roomId) {
      return res.status(200).json({ success: true, room: null })
    }

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Комната не найдена или была удалена',
      })
    }

    const isUserA = room.userA.toString() === userBId.toString()
    const isUserB =
      room.userB && room.userB.toString() === userBId.toString()

    // Если пользователь уже является участником комнаты — возвращаем его в бой
    if (isUserA || isUserB) {
      if (isUserA) room.lastSeenA = new Date()
      if (isUserB) room.lastSeenB = new Date()
      await room.save()

      const populatedExisting = await LiveDuel.findById(room._id)
        .populate('userA', 'displayName firstName avatar')
        .populate('userB', 'displayName firstName avatar')
        .populate('audioTracks.sender', 'displayName firstName avatar')

      return res.status(200).json({
        success: true,
        message: 'Вы вернулись в комнату дуэли',
        room: populatedExisting,
      })
    }

    if (room.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message:
          'Эта комната уже занята другим оратором или завершена',
      })
    }

    room.userB = userBId
    room.status = 'active'
    room.lastSeenB = new Date()

    await room.save()

    const populatedRoom = await LiveDuel.findById(room._id)
      .populate('userA', 'displayName firstName avatar')
      .populate('userB', 'displayName firstName avatar')
      .populate('audioTracks.sender', 'displayName firstName avatar')

    return res.status(200).json({
      success: true,
      message: 'Пара успешно создана, баттл начинается',
      room: populatedRoom,
    })
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: error.message })
  }
}

// 3. Пуллинг статуса комнаты + отслеживание онлайна оппонента
const checkRoomStatus = async (req, res) => {
  try {
    const { roomId } = req.body
    const currentUserId = req.userId?.toString()

    if (!roomId) {
      return res
        .status(400)
        .json({ success: false, message: 'ID комнаты не передан' })
    }

    const room = await LiveDuel.findById(roomId)
      .populate('userA', 'displayName firstName avatar')
      .populate('userB', 'displayName firstName avatar')
      .populate('audioTracks.sender', 'displayName firstName avatar')

    if (!room) {
      return res
        .status(404)
        .json({ success: false, message: 'Комната не найдена' })
    }

    const now = new Date()
    const userAId = room.userA?._id?.toString()
    const userBId = room.userB?._id?.toString()

    if (currentUserId === userAId) {
      await LiveDuel.updateOne(
        { _id: room._id },
        { $set: { lastSeenA: now } },
      )
    } else if (currentUserId === userBId) {
      await LiveDuel.updateOne(
        { _id: room._id },
        { $set: { lastSeenB: now } },
      )
    }

    // Если от оппонента нет пинга более 12 секунд в активной дуэли — считаем, что он отключился
    let isOpponentOffline = false
    if (room.status === 'active' && room.userB) {
      const opponentLastSeen =
        currentUserId === userAId ? room.lastSeenB : room.lastSeenA
      if (
        opponentLastSeen &&
        now.getTime() - new Date(opponentLastSeen).getTime() > 12000
      ) {
        isOpponentOffline = true
      }
    }

    return res.status(200).json({
      success: true,
      room,
      isOpponentOffline,
    })
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: error.message })
  }
}

// 4. Выставление или пропуск оценки
const submitRating = async (req, res) => {
  try {
    const { roomId, rating } = req.body
    const userId = req.userId

    if (!roomId) {
      return res
        .status(400)
        .json({ success: false, message: 'roomId обязателен' })
    }

    const room = await LiveDuel.findById(roomId)
    if (!room) {
      return res
        .status(404)
        .json({ success: false, message: 'Комната не найдена' })
    }

    const finalRatingValue =
      rating !== null && rating !== undefined ? rating : -1

    if (room.userA.toString() === userId.toString()) {
      if (room.ratingFromA !== null) {
        return res.status(400).json({
          success: false,
          message: 'Вы уже завершили этот поединок',
        })
      }
      room.ratingFromA = finalRatingValue
    } else if (
      room.userB &&
      room.userB.toString() === userId.toString()
    ) {
      if (room.ratingFromB !== null) {
        return res.status(400).json({
          success: false,
          message: 'Вы уже завершили этот поединок',
        })
      }
      room.ratingFromB = finalRatingValue
    } else {
      return res.status(403).json({
        success: false,
        message: 'Вы не участник этой комнаты',
      })
    }

    const isAActionDone = room.ratingFromA !== null
    const isBActionDone = room.userB
      ? room.ratingFromB !== null
      : true

    if (isAActionDone && isBActionDone) {
      room.status = 'completed'
    }

    const user = await User.findById(userId)
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: 'Пользователь не найден' })
    }

    const now = new Date()
    const todayMs = new Date(now).setUTCHours(0, 0, 0, 0)
    const lastDate = user.streak.lastCompletedDate
      ? new Date(user.streak.lastCompletedDate).setUTCHours(
          0,
          0,
          0,
          0,
        )
      : null
    const oneDayInMs = 86400000

    if (!lastDate) {
      user.streak.current = 1
    } else if (todayMs === lastDate + oneDayInMs) {
      user.streak.current += 1
    } else if (todayMs > lastDate + oneDayInMs) {
      user.streak.current = 1
    }
    user.streak.lastCompletedDate = now

    let multiplier = 1
    if (user.streak.current >= 5) multiplier = 1.2

    const earnedXp = Math.round(50 * multiplier)
    const earnedCoins = Math.round(5 * multiplier)

    if (room.userA.toString() === userId.toString()) {
      room.pointsEarnedA = earnedXp
    } else {
      room.pointsEarnedB = earnedXp
    }

    await room.save()

    if (
      room.status === 'completed' &&
      room.audioTracks &&
      room.audioTracks.length > 0
    ) {
      room.audioTracks.forEach((track) => {
        if (track.fileUrl) {
          const absolutePath = path.resolve(
            import.meta.dirname,
            '../uploads',
            track.fileUrl,
          )

          fs.unlink(absolutePath, (err) => {
            if (err && err.code !== 'ENOENT') {
              console.error(
                `[Server Storage] Ошибка удаления аудио-трека (${absolutePath}):`,
                err.message,
              )
            }
          })
        }
      })
    }

    user.stats.lifetimeXp += earnedXp
    user.weeklyXp += earnedXp
    user.progression.xp += earnedXp
    user.progression.coins += earnedCoins
    user.stats.totalExercises = (user.stats.totalExercises || 0) + 1

    let isLevelUp = false
    while (
      user.progression.xp >= getXpThreshold(user.progression.level)
    ) {
      user.progression.xp -= getXpThreshold(user.progression.level)
      user.progression.level += 1
      isLevelUp = true
    }

    const exAlias = 'live-duel'
    const fixedDuelScore = 50

    const statIndex = user.stats.exerciseStats.findIndex(
      (ex) => ex.alias === exAlias,
    )
    if (statIndex > -1) {
      user.stats.exerciseStats[statIndex].completionsCount += 1
      user.stats.exerciseStats[statIndex].totalPoints +=
        fixedDuelScore
    } else {
      user.stats.exerciseStats.push({
        alias: exAlias,
        title: 'Голосовой баттл',
        totalPoints: fixedDuelScore,
        completionsCount: 1,
      })
    }

    const newAwards = checkAchievements(
      user,
      false,
      fixedDuelScore,
      exAlias,
    )
    user.progression.lastAwarded =
      newAwards && newAwards.length > 0 ? newAwards : []

    await user.save()

    const completedDays = [
      ...new Set(
        user.dailyProgress
          .filter((item) => item.isCompleted === true)
          .map((item) => item.date),
      ),
    ]

    trackLiveDuel(user._id)

    return res.status(200).json({
      success: true,
      message: 'Результаты приняты, награды успешно обновлены.',
      room,
      earnedXp,
      earnedCoins,
      isLevelUp,
      newAchievements: newAwards || [],
      dailyTaskUpdate: null,
      stats: {
        level: user.progression.level,
        xp: user.progression.xp,
        coins: user.progression.coins,
        streak: user.streak.current,
        completed_days: completedDays,
        nextThreshold: getXpThreshold(user.progression.level),
      },
    })
  } catch (error) {
    console.error('Ошибка в submitRating:', error)
    return res
      .status(500)
      .json({ success: false, message: error.message })
  }
}
// 5. Проверка токена приглашения (с поддержкой возврата в активную комнату)
const checkInviteToken = async (req, res) => {
  try {
    const { token } = req.params
    const currentUserId = req.userId?.toString()

    const room = await LiveDuel.findOne({
      inviteToken: token,
      status: { $in: ['pending', 'active'] },
    }).populate('userA', 'displayName avatar')

    if (!room) {
      return res.status(404).json({
        success: false,
        message:
          'Ссылка недействительна, комната уже занята или удалена.',
      })
    }

    const isParticipant =
      currentUserId &&
      (room.userA?._id?.toString() === currentUserId ||
        room.userB?.toString() === currentUserId)

    if (room.status === 'active' && !isParticipant) {
      return res.status(400).json({
        success: false,
        message: 'Эта комната уже занята другим оратором.',
      })
    }

    return res.status(200).json({
      success: true,
      room,
      alreadyJoined: Boolean(isParticipant),
    })
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: error.message })
  }
}

// 6. Проверка статуса оценок
const checkRatingStatus = async (req, res) => {
  try {
    const { roomId } = req.params
    const currentUserId = req.userId

    const room = await LiveDuel.findById(roomId)
    if (!room) {
      return res
        .status(404)
        .json({ success: false, message: 'Комната не найдена' })
    }

    let rawYourRating = null
    let rawOpponentRating = null

    if (room.userA.toString() === currentUserId.toString()) {
      rawYourRating = room.ratingFromA
      rawOpponentRating = room.ratingFromB
    } else if (
      room.userB &&
      room.userB.toString() === currentUserId.toString()
    ) {
      rawYourRating = room.ratingFromB
      rawOpponentRating = room.ratingFromA
    } else {
      return res
        .status(403)
        .json({ success: false, message: 'Доступ запрещен' })
    }

    const yourRatingToOpponent =
      rawYourRating === -1 ? 'пропущено' : rawYourRating
    const opponentRatingToYou =
      rawOpponentRating === -1 ? 'пропущено' : rawOpponentRating

    return res.json({
      success: true,
      data: {
        yourRatingToOpponent,
        opponentRatingToYou,
      },
    })
  } catch (error) {
    console.error('Ошибка в checkRatingStatus:', error)
    return res
      .status(500)
      .json({ success: false, message: 'Ошибка сервера' })
  }
}

// 7. Статистика дуэлей (учитываем только реальные оценки >= 1)
const getLiveDuelStats = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId)

    const stats = await LiveDuel.aggregate([
      {
        $match: {
          status: 'completed',
          $or: [{ userA: userId }, { userB: userId }],
        },
      },
      {
        $project: {
          receivedRating: {
            $cond: {
              if: { $eq: ['$userA', userId] },
              then: '$ratingFromB',
              else: '$ratingFromA',
            },
          },
        },
      },
      {
        $group: {
          _id: null,
          totalRooms: { $sum: 1 },
          ratedRoomsCount: {
            $sum: {
              $cond: [{ $gte: ['$receivedRating', 1] }, 1, 0],
            },
          },
          averageRating: {
            $avg: {
              $cond: [
                { $gte: ['$receivedRating', 1] },
                '$receivedRating',
                '$$REMOVE',
              ],
            },
          },
          allRatings: { $push: '$receivedRating' },
        },
      },
    ])

    if (stats.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          averageRating: null,
          totalRooms: 0,
          feedbackRate: 0,
          distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
          history: [],
        },
      })
    }

    const data = stats[0]

    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    data.allRatings.forEach((r) => {
      if (r >= 1 && r <= 5) distribution[r]++
    })

    const feedbackRate =
      data.totalRooms > 0
        ? Math.round((data.ratedRoomsCount / data.totalRooms) * 100)
        : 0

    const lastRoom = await LiveDuel.findOne({
      status: 'completed',
      $or: [{ userA: userId }, { userB: userId }],
    })
      .sort({ createdAt: -1 })
      .limit(1)

    const history = []
    if (lastRoom) {
      const isUserA = lastRoom.userA.toString() === userId.toString()
      history.push({
        topic: lastRoom.topic?.title || 'Без темы',
        rating: isUserA ? lastRoom.ratingFromB : lastRoom.ratingFromA,
        date: lastRoom.createdAt,
        points: isUserA
          ? lastRoom.pointsEarnedA
          : lastRoom.pointsEarnedB,
      })
    }

   return res.status(200).json({
      success: true,
      data: {
        averageRating: data.averageRating
          ? Number(data.averageRating.toFixed(2))
          : null,
        totalRooms: data.totalRooms,
        feedbackRate,
        distribution,
        history,
      },
    })
  } catch (error) {
    console.error('Ошибка в getLiveDuelStats:', error)
    return res
      .status(500)
      .json({ success: false, message: 'Ошибка сервера' })
  }
}

// 8. Загрузка аудио-трека
const uploadAudioTrack = async (req, res) => {
  try {
    const { roomId } = req.body
    const userId = req.userId

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message:
          'Аудиофайл не найден или не прошел фильтрацию форматов.',
      })
    }

    const room = await LiveDuel.findById(roomId)
    if (!room) {
      removeFileOnError(req.file.path)
      return res.status(404).json({
        success: false,
        message: 'Комната не найдена.',
      })
    }

    if (room.status !== 'active') {
      removeFileOnError(req.file.path)
      return res.status(400).json({
        success: false,
        message:
          'Баттл не находится в активной фазе обмена репликами.',
      })
    }

    const isUserA = room.userA?.toString() === userId.toString()
    const isUserB = room.userB?.toString() === userId.toString()

    if (!isUserA && !isUserB) {
      removeFileOnError(req.file.path)
      return res.status(403).json({
        success: false,
        message:
          'Вы не являетесь зарегистрированным участником этой дуэли.',
      })
    }

    const tracksCount = room.audioTracks ? room.audioTracks.length : 0

    if (tracksCount % 2 === 0 && !isUserA) {
      removeFileOnError(req.file.path)
      return res.status(400).json({
        success: false,
        message: 'Нарушение очередности. Сейчас ход Спикера А.',
      })
    }

    if (tracksCount % 2 !== 0 && !isUserB) {
      removeFileOnError(req.file.path)
      return res.status(400).json({
        success: false,
        message: 'Нарушение очередности. Сейчас ход Спикера Б.',
      })
    }

    const fileUrl = `audio/${req.file.filename}`

    room.audioTracks.push({
      sender: userId,
      fileUrl: fileUrl,
      timestamp: new Date(),
    })

    await room.save()

    return res.status(200).json({
      success: true,
      message: 'Реплика успешно добавлена в баттл.',
      audioTracks: room.audioTracks,
    })
  } catch (error) {
    if (req.file && req.file.path) {
      removeFileOnError(req.file.path)
    }
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

export {
  createRoom,
  joinRoom,
  checkRoomStatus,
  submitRating,
  checkInviteToken,
  checkRatingStatus,
  getLiveDuelStats,
  uploadAudioTrack,
}
