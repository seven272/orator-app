const isNativeApp =
  Boolean(import.meta.env.VITE_APP_STORE) ||
  Boolean(window.Capacitor?.isNativePlatform?.())

const isDev = import.meta.env.MODE === 'development'

const SERVER_ORIGIN = isNativeApp
  ? 'https://govorix.ru'
  : isDev
    ? 'http://localhost:5020'
    : ''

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

  // Для нативного приложения и локальной разработки добавляем домен/порт сервера к относительным путям (/api/static/...)
  if (SERVER_ORIGIN) {
    const normalizedPath = url.startsWith('/') ? url : `/${url}`
    return `${SERVER_ORIGIN}${normalizedPath}`
  }

  return url
}

export { getMediaUrl }
