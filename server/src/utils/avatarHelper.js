import fs from 'fs'
import path from 'path'

const ALLOWED_AVATAR_HOSTS = [
  'userapi.com',
  'vkuserphoto.ru',
  'vk.com',
  'vk.ru',
  'googleusercontent.com',
]

const AVATARS_DIR = path.resolve(
  import.meta.dirname,
  '../uploads/avatars',
)

const isAllowedHost = (hostname) => {
  const lowerHost = hostname.toLowerCase()
  return ALLOWED_AVATAR_HOSTS.some(
    (domain) =>
      lowerHost === domain || lowerHost.endsWith(`.${domain}`),
  )
}

const validateAvatar = (value, user = null) => {
  if (typeof value !== 'string') return null

  const trimmed = value.trim()
  if (!trimmed) return ''

  // 1. Локальные загрузки строго вида /api/static/avatars/<uuid>.<ext>
  const localMatch = trimmed.match(
    /^\/api\/static\/avatars\/[a-f0-9-]+\.(jpg|jpeg|png|webp|gif)$/i,
  )
  if (localMatch && !trimmed.includes('..')) {
    return trimmed.toLowerCase()
  }

  // 2. Оригинальный аватар, привязанный к соцсети пользователя в БД
  const savedVkAvatar = user?.socialProfilesData?.vk?.avatar
  const savedGoogleAvatar = user?.socialProfilesData?.google?.avatar
  if (
    (savedVkAvatar && trimmed === savedVkAvatar) ||
    (savedGoogleAvatar && trimmed === savedGoogleAvatar)
  ) {
    return trimmed
  }

  // 3. Ссылки на изображения из доверенных доменов VK / Google (только HTTPS)
  try {
    const url = new URL(trimmed)
    if (url.protocol !== 'https:') return null
    if (isAllowedHost(url.hostname)) {
      return url.href
    }
  } catch {
    // невалидный URL
  }

  return null
}

const deleteLocalAvatarFile = async (avatarPath) => {
  if (
    !avatarPath ||
    typeof avatarPath !== 'string' ||
    !avatarPath.startsWith('/api/static/avatars/')
  ) {
    return
  }

  const fileName = path.basename(avatarPath)
  const fullPath = path.resolve(AVATARS_DIR, fileName)

  if (!fullPath.startsWith(`${AVATARS_DIR}${path.sep}`)) return

  try {
    await fs.promises.unlink(fullPath)
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error('Не удалось удалить старый файл аватара:', err)
    }
  }
}

export {validateAvatar, deleteLocalAvatarFile}