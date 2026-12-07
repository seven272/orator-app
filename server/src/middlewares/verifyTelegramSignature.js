import crypto from 'crypto'

const verifyTelegramSignature = (req, res, next) => {
  const initData = req.body.initData

  if (typeof initData !== 'string' || !initData.includes('hash=')) {
    return res.status(400).json({
      success: false,
      message: 'Параметры запуска Telegram (initData) не переданы',
    })
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN
  if (!botToken) {
    console.error('КРИТИЧЕСКАЯ ОШИБКА: TELEGRAM_BOT_TOKEN не задан')
    return res.status(500).json({
      success: false,
      message: 'Ошибка конфигурации сервера',
    })
  }

  // URLSearchParams автоматически декодирует URL-значения, что и требует алгоритм Telegram
  const params = new URLSearchParams(initData)
  const hash = params.get('hash')

  if (!hash) {
    return res.status(400).json({
      success: false,
      message: 'Отсутствует подпись hash в initData',
    })
  }

  // Проверка свежести сессии (24 часа)
  const authDate = parseInt(params.get('auth_date') || '0', 10)
  const now = Math.floor(Date.now() / 1000)
  const ONE_DAY = 86400

  if (!authDate || Math.abs(now - authDate) > ONE_DAY) {
    return res.status(403).json({
      success: false,
      message: 'Срок действия сессии Telegram истек. Перезапустите приложение.',
    })
  }

  // Формируем data_check_string: все ключи кроме hash, отсортированные по алфавиту, через \n
  const dataCheckArr = []
  for (const [key, value] of params.entries()) {
    if (key !== 'hash') {
      dataCheckArr.push(`${key}=${value}`)
    }
  }
  dataCheckArr.sort()
  const dataCheckString = dataCheckArr.join('\n')

  // Секретный ключ по спецификации Telegram: HMAC-SHA256("WebAppData", botToken)
  const secretKey = crypto
    .createHmac('sha256', 'WebAppData')
    .update(botToken)
    .digest()

  const calculatedHash = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex')

  if (calculatedHash !== hash) {
    console.error('verifyTelegramSignature ❌ Подпись initData не совпадает')
    return res.status(403).json({
      success: false,
      message: 'Ошибка валидации: подпись Telegram не совпадает',
    })
  }

  // Извлекаем проверенные данные пользователя из JSON-строки user
  try {
    const userJson = params.get('user')
    if (!userJson) {
      return res.status(400).json({
        success: false,
        message: 'Данные пользователя отсутствуют в initData',
      })
    }

    const parsedUser = JSON.parse(userJson)
    req.tgId = String(parsedUser.id)
    req.tgUser = {
      firstName: parsedUser.first_name || '',
      lastName: parsedUser.last_name || '',
      username: parsedUser.username || '',
      avatar: parsedUser.photo_url || '',
      allowsWriteToPm: Boolean(parsedUser.allows_write_to_pm),
    }

    next()
  } catch (error) {
    console.error('Ошибка парсинга user из initData:', error)
    return res.status(400).json({
      success: false,
      message: 'Некорректный формат данных пользователя Telegram',
    })
  }
}

export {verifyTelegramSignature}