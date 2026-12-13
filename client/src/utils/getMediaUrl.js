const SERVER_ORIGIN = 'https://govorix.ru'

const isNativeApp =
  Boolean(import.meta.env.VITE_APP_STORE) ||
  Boolean(window.Capacitor?.isNativePlatform?.())

const getMediaUrl = (url) => {
  if (!url || typeof url !== 'string') return ''

  // Если уже полный URL (например, аватар из ВК или blob/data превью) — возвращаем как есть
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('blob:')
  ) {
    return url
  }

  // Для нативного приложения добавляем домен сервера к относительным путям (/api/static/...)
  if (isNativeApp) {
    const normalizedPath = url.startsWith('/') ? url : `/${url}`
    return `${SERVER_ORIGIN}${normalizedPath}`
  }

  return url
}

export {getMediaUrl}