import dotenv from 'dotenv'
import mongoose from 'mongoose'
import User from '../models/User.js'

dotenv.config()

const ALLOWED_SOCIAL_HOSTS = [
  'userapi.com',
  'vkuserphoto.ru',
  'vk.com',
  'vk.ru',
  'googleusercontent.com',
]

const isSocialAvatar = (avatar, user) => {
  if (!avatar || typeof avatar !== 'string') return false

  const trimmed = avatar.trim()
  if (!trimmed) return false

  // Если совпадает с сохранённым оригиналом из соцсети
  if (
    trimmed === user?.socialProfilesData?.vk?.avatar ||
    trimmed === user?.socialProfilesData?.google?.avatar
  ) {
    return true
  }

  try {
    const url = new URL(trimmed)
    if (url.protocol !== 'https:') return false

    const host = url.hostname.toLowerCase()
    return ALLOWED_SOCIAL_HOSTS.some(
      (domain) => host === domain || host.endsWith(`.${domain}`),
    )
  } catch {
    return false
  }
}

const run = async () => {
  try {
    const mongoUri = process.env.MONGO_URI
    if (!mongoUri) {
      throw new Error('Не найдена переменная подключения к БД в .env')
    }

    await mongoose.connect(mongoUri)
    console.log('Подключено к MongoDB')

    const users = await User.find({
      avatar: { $exists: true, $ne: '' },
    })

    let clearedCount = 0
    let keptCount = 0

    for (const user of users) {
      if (isSocialAvatar(user.avatar, user)) {
        keptCount++
      } else {
        console.log(
          `Очищаю аватар у ${user.displayName || user._id}: ${user.avatar}`,
        )
        user.avatar = ''
        await user.save()
        clearedCount++
      }
    }

    console.log(
      `Готово! Оставлено соцсетевых аватаров: ${keptCount}, очищено: ${clearedCount}`,
    )
  } catch (error) {
    console.error('Ошибка при очистке аватаров:', error)
  } finally {
    await mongoose.disconnect()
  }
}

run()
