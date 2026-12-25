const ALLOWED_AVATAR_HOSTS = ['.userapi.com', '.vkuserphoto.ru']

const validateAvatar = (value) => {
  if (!value) return '' // пустая строка — сброс аватара на дефолт

  // 1. Локальные загрузки через /upload-avatar (со слешем и без)
  const localMatch = value.match(/^\/?(static\/avatars\/[\w\-. /]+)$/)
  if (localMatch && !value.includes('..')) {
    return localMatch[1] // нормализуем: всегда пишем без ведущего слеша
  }

  // 2. Ссылки на изображения из VK (два типа доменов)
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:') return null
    const isAllowed = ALLOWED_AVATAR_HOSTS.some((host) =>
      url.hostname.endsWith(host),
    )
    if (isAllowed) return url.href
  } catch {
    // не URL — проваливаемся вниз
  }

  return null // всё остальное — отклоняем
}

export { validateAvatar }
