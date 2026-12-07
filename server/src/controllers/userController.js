import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'

import User from '../models/User.js'
import createToken from '../utils/createToken.js'
import {
  SKILLS_MAP,
  EXERCISE_MAX_POINTS,
} from '../constants/skills.js'
import { getXpThreshold } from '../utils/gamificationProgress.js'
import { trackPremiumPurchase } from '../utils/feedService.js'
import { translit } from '../utils/transliterate.js'
import { validatePasswordStrength } from '../utils/passwordValidator.js'
import {
  calculateSpeakerProgress,
  promoteUserRank,
} from '../utils/rankService.js'

dotenv.config()

// Регистрация пользователя
const register = async (req, res) => {
  // Простой список вопросов для проверки
  const BOT_PROTECTION = [
    {
      question: 'Сколько гласных букв в слове "Голос"?',
      answer: '2',
    },
    {
      question:
        'Противоположность слову "Громко" (наречие, 4 буквы)?',
      answer: 'тихо',
    },
    { question: '2 + 3 * 3 = ?', answer: '11' },
  ]

  const { email, password, displayName, botAnswer, questionIndex } =
    req.body

  //  Защита от ботов
  const check = BOT_PROTECTION[questionIndex]
  if (
    !check ||
    botAnswer?.toString().toLowerCase().trim() !== check.answer
  ) {
    return res.status(403).json({
      message:
        'Защита от ботов: неверный ответ на проверочный вопрос.',
    })
  }

  try {
    // Проверка по email (ключевое поле для этого типа входа)
    const userExists = await User.findOne({ email })

    if (userExists) {
      return res.status(402).json({
        message: 'Пользователь с таким email уже существует',
      })
    }

    const passwordError = validatePasswordStrength(password, email)

    if (passwordError) {
      return res
        .status(400)
        .json({ success: false, message: passwordError })
    }

    const salt = bcrypt.genSaltSync(10)
    const hashedPassword = bcrypt.hashSync(password, salt)

    const newUser = await User.create({
      email,
      displayName: displayName || email.split('@')[0], // Дефолтное имя из email
      password: hashedPassword,
      // Остальные поля (progression, streak) создадутся по дефолту из схемы
    })

    createToken(res, newUser._id)

    // Не отправляем пароль на фронтенд
    const userResponse = newUser.toObject()
    delete userResponse.password

    res.json({
      user: userResponse,
      message: 'Регистрация прошла успешно',
    })
  } catch (error) {
    console.error(error)
    res
      .status(500)
      .json({ message: 'Ошибка при регистрации пользователя' })
  }
}
// Вход пользователя
const login = async (req, res) => {
  try {
    const { email, password } = req.body

    // Ищем по email
    const user = await User.findOne({ email })

    if (!user) {
      return res
        .status(404)
        .json({ message: 'Пользователь не найден' })
    }

    // Проверяем наличие пароля (на случай, если аккаунт создан через ВК без пароля)
    if (!user.password) {
      return res.status(400).json({
        message:
          'Для этого аккаунта не установлен пароль. Войдите через соцсети',
      })
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password,
    )

    if (!isPasswordCorrect) {
      return res.status(400).json({ message: 'Неверный пароль' })
    }

    createToken(res, user._id)

    // Удаляем пароль из объекта перед отправкой
    const userResponse = user.toObject()
    delete userResponse.password

    res.status(201).json({
      user: userResponse,
      message: 'Вы вошли в систему',
    })
  } catch (error) {
    console.error(error)
    res
      .status(500)
      .json({ message: 'Ошибка сервера при авторизации' })
  }
}
const logout = async (req, res) => {
 // 🎯 Все опции до единой должны дублировать те, что были при создании,
  // чтобы браузер понял, какую конкретно куку нужно уничтожить.
  res.cookie('jwt-oratory', '', {
    httpOnly: true,
    path: '/', // Явно задаем корень, чтобы исключить конфликты путей
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    partitioned: process.env.NODE_ENV === 'production', // Важно: затираем partitioned куку внутри фрейма VK
    expires: new Date(0), // Переводим время действия в прошлое для моментального удаления
  })

  return res.status(200).json({ message: 'Вы вышли из системы' })
}
//get me
const getMe = async (req, res) => {
  try {
    // Если токена нет (аноним на сайте) или это гость — просто отдаем user: null
    if (!req.userId || req.isVkGuest) {
      return res.status(200).json({
        success: true,
        user: null, // Redux поймет, что активной сессии в БД нет
        message: 'Пользователь не авторизован в СУБД',
      })
    }

    // Если есть реальный userId — достаем полноценного юзера из MongoDB
    const user = await User.findById(req.userId).select('-password')

    if (!user) {
      return res.status(200).json({
        success: true,
        user: null,
      })
    }

    return res.status(200).json({
      success: true,
      user,
    })
  } catch (error) {
    console.error('Ошибка в контроллере getMe:', error)
    return res.status(500).json({
      success: false,
      message: 'Ошибка сервера при проверке сессии',
    })
  }
}
// Обновление профиля пользователя
const updateProfile = async (req, res) => {
  try {
    const userId = req.userId

    // 🔥 Теперь деструктурируем password (новый пароль) из тела запроса
    const {
      firstName,
      lastName,
      displayName,
      avatar,
      email,
      password,
    } = req.body

    // 1. Формируем объект для обновления
    const updateData = {}
    if (firstName !== undefined)
      updateData.firstName = firstName.trim()
    if (lastName !== undefined) updateData.lastName = lastName.trim()
    if (avatar !== undefined) updateData.avatar = avatar.trim()

    // 2. Если пользователь хочет изменить никнейм (displayName)
    if (displayName) {
      const cleanDisplayName = displayName.trim()

      // Проверяем, не занят ли ник кем-то другим
      const isNicknameTaken = await User.findOne({
        displayName: cleanDisplayName,
        _id: { $ne: userId }, // Исключаем самого себя из поиска
      })

      if (isNicknameTaken) {
        return res.status(400).json({
          message: 'Этот никнейм уже занят другим оратором',
        })
      }

      updateData.displayName = cleanDisplayName
    }

    // 3. Если пользователь хочет изменить Email (или привязать его через форму редактирования)
    if (email) {
      const cleanEmail = email.toLowerCase().trim()

      // Проверяем, не занята ли почта кем-то другим
      const isEmailTaken = await User.findOne({
        email: cleanEmail,
        _id: { $ne: userId }, // Исключаем самого себя из поиска
      })

      if (isEmailTaken) {
        // 🔥 ИСПРАВЛЕНО: Меняем ключ на targetUserId для синхронизации со структурой authSlice
        return res.status(409).json({
          code: 'EMAIL_ALREADY_TAKEN',
          message:
            'Этот email уже занят другим оратором. Хотите объединить профили?',
          targetUserId: isEmailTaken._id,
        })
      }

      updateData.email = cleanEmail
    }

    // 🔥 4. НОВАЯ ЛОГИКА: Если пользователь ввел новый пароль
    if (password && password.trim() !== '') {
      const passwordError = validatePasswordStrength(
        password,
        email || req.user?.email,
      )

      if (passwordError) {
        return res.status(400).json({ message: passwordError })
      }
      // Хешируем пароль перед записью в базу данных
      const salt = bcrypt.genSaltSync(10)
      const hashedPassword = bcrypt.hashSync(password, salt)

      updateData.password = hashedPassword
    }

    // 5. Обновляем пользователя в базе данных
    // { new: true } возвращает уже обновленный документ, runValidators запускает проверки схемы
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true },
    ).select('-password')

    if (!updatedUser) {
      return res
        .status(404)
        .json({ message: 'Пользователь не найден' })
    }

    // 6. Возвращаем обновленные данные
    res.status(200).json({
      user: updatedUser,
      message: 'Профиль успешно обновлен',
    })
  } catch (error) {
    console.error('Ошибка в контроллере updateProfile:', error)
    res.status(500).json({
      message: 'Ошибка сервера при обновлении профиля',
    })
  }
}

// авторизация через сайт и кнопку Вкотакте
const vkWebsiteAuth = async (req, res) => {
  try {
    const { code, deviceId, codeVerifier, state, redirectUri } =
      req.body

    // ── Валидация ──
    if (!code || !deviceId || !codeVerifier) {
      return res.status(400).json({
        success: false,
        message: 'Не переданы code, deviceId или codeVerifier',
      })
    }

    const ALLOWED_REDIRECT_URIS = [
      'https://govorix.ru/',
      'https://govorix.ru/auth',
    ]
    if (!ALLOWED_REDIRECT_URIS.includes(redirectUri)) {
      return res.status(400).json({
        success: false,
        message: 'Недоверенный redirect_uri',
      })
    }

    // ── 1. Обмен кода на access_token ──
    const tokenParams = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: process.env.VK_AUTH_APP_ID || '54772667',
      client_secret: process.env.VK_AUTH_SECRET_KEY,
      redirect_uri: redirectUri,
      code,
      device_id: deviceId,
      code_verifier: codeVerifier,
      state,
    })

    const tokenResponse = await fetch(
      'https://id.vk.ru/oauth2/auth',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: tokenParams,
      },
    )

    if (!tokenResponse.ok) {
      const errText = await tokenResponse.text()
      console.error('VK token exchange failed:', errText)
      return res.status(401).json({
        success: false,
        message: 'Сессия VK ID не подтверждена сервером',
      })
    }

    const tokenData = await tokenResponse.json()

    if (tokenData.error) {
      console.error(
        'Ошибка обмена кода:',
        tokenData.error_description,
      )
      return res.status(401).json({
        success: false,
        message: 'Сессия VK ID не подтверждена сервером',
      })
    }

    const { access_token } = tokenData

    // ── 2. Запрос профиля ──
    const userResponse = await fetch(
      'https://id.vk.ru/oauth2/user_info',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${access_token}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: process.env.VK_AUTH_APP_ID,
        }),
      },
    )

    const userData = await userResponse.json()
    const vkUser = userData.user

    if (!vkUser) {
      return res.status(401).json({
        success: false,
        message: 'Не удалось извлечь данные профиля экосистемы',
      })
    }

    // ── 3. Синхронизация с MongoDB (без изменений) ──
    const verifiedVkId = String(vkUser.user_id)
    const firstName = vkUser.first_name || ''
    const lastName = vkUser.last_name || ''
    const avatar = vkUser.avatar || ''
    const email = vkUser.email || ''

    let user = await User.findOne({ vkId: verifiedVkId })

    if (!user && email) {
      user = await User.findOne({ email: email.toLowerCase().trim() })
      if (user) {
        user.vkId = verifiedVkId
        if (!user.avatar) user.avatar = avatar
        await user.save()
      }
    }

    if (!user) {
      const latinFirstName = translit(firstName)
      const cleanFirstName =
        latinFirstName && latinFirstName.trim() !== ''
          ? latinFirstName.trim()
          : 'Speaker'

      const randomDigits = Math.floor(1000 + Math.random() * 9000)
      const generateNickname = `${cleanFirstName}#${randomDigits}`

      user = await User.create({
        displayName: generateNickname,
        firstName,
        lastName,
        avatar,
        vkId: verifiedVkId,
        email: email ? email.toLowerCase().trim() : undefined,
        authProvider: 'vk',
        registeredFrom: 'vk',
        socialProfilesData: { vk: { firstName, lastName, avatar } },
      })
    }

    // ── 4. Сессия ──
    createToken(res, user._id)

    const websiteUserResponse = user.toObject()
    delete websiteUserResponse.password

    return res.status(200).json({
      success: true,
      isGuest: false,
      user: websiteUserResponse,
      message: 'Успешный кроссплатформенный вход!',
    })
  } catch (error) {
    console.error('Критическая ошибка vkWebsiteAuth:', error)
    return res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера при обработке SDK',
    })
  }
}
// Авторизация через ВКонтакте
const vkAuth = async (req, res) => {
  try {
    const currentVkId = String(req.vkId)

    // 1. Ищем, существует ли уже жестко зарегистрированный аккаунт
    const existingUser = await User.findOne({ vkId: currentVkId })

    if (existingUser) {
      // Пользователь уже активен — выставляем постоянную куку
      createToken(res, existingUser._id)

      const userResponse = existingUser.toObject()
      delete userResponse.password

      return res.status(200).json({
        success: true,
        isVkGuest: false,
        user: userResponse,
        message: 'С возвращением в Govorix!',
      })
    }

    // 2. ЮЗЕРА НЕТ В БАЗЕ -> РЕЖИМ ГОСТЯ
    // Возвращаем пустой user: null, но сохраняем флаг isVkGuest: true для Header
    return res.status(200).json({
      success: true,
      isVkGuest: true, // 👈 Передаем, чтобы Header показал кнопку "Создать аккаунт"
      user: {
        displayName: 'Гость из ВКонтакте', // 👈 Кратко и емко для Redux селекторов
        avatar: '', // Пустая строка — AvatarOrPlaceholder автоматически сделает буквенную заглушку "ГО"
      },
      message:
        'Вход в гостевом режиме ВКонтакте. Ожидание регистрации.',
    })
  } catch (error) {
    console.error('Ошибка в vkAuth контроллере:', error)
    return res.status(500).json({
      success: false,
      message: 'Ошибка сервера при авторизации VK',
    })
  }
}
// регистрация через ВКонтакте
const vkRegister = async (req, res) => {
  try {
    const currentVkId = String(req.vkId) // Извлекли '145266467' из проверенной подписи

    // Фронтенд прислал объект, деструктурируем его с подстраховкой на пустые строки
    const { firstName, lastName, avatar } = req.body

    // Подстраховка: проверяем, нет ли уже юзера в базе
    let user = await User.findOne({ vkId: currentVkId })

    if (!user) {
      // 1. Сначала переводим имя в латиницу и зачищаем от лишних символов
      const latinFirstName = translit(firstName)

      // 2. Если имя корректное — берем его, если пустое — подставляем дефолтный латинский корень
      const cleanFirstName =
        latinFirstName && latinFirstName.trim() !== ''
          ? latinFirstName.trim()
          : 'Speaker'

      const randomDigits = Math.floor(1000 + Math.random() * 9000)
      const generateNickname = `${cleanFirstName}#${randomDigits}`

      // Создаем запись в базе данных MongoDB
      user = await User.create({
        displayName: generateNickname,
        firstName: firstName || '',
        lastName: lastName || '',
        avatar: avatar || '', // Если пришла пустая строка, запишется '', и Хедер покажет красивую буквенную заглушку!
        vkId: currentVkId,
        authProvider: 'vk',
        registeredFrom: 'vk',
        socialProfilesData: {
          vk: {
            firstName: firstName || '',
            lastName: lastName || '',
            avatar: avatar || '',
          },
        },
      })
    }

    // Выдаем ПОСТОЯННУЮ куку взамен гостевой
    createToken(res, user._id)

    const userResponse = user.toObject()
    delete userResponse.password

    return res.status(201).json({
      success: true,
      isGuest: false, // Флаг гостя гаснет в Redux!
      user: userResponse,
      message: 'Профиль ВКонтакте успешно зарегистрирован в MongoDB!',
    })
  } catch (error) {
    console.error('Ошибка в контроллере vkRegister:', error)
    return res.status(500).json({
      success: false,
      message: 'Ошибка сервера при создании профиля VK',
    })
  }
}

// Авторизация через Telegram Mini App
const tgAuth = async (req, res) => {
  try {
    const currentTgId = String(req.tgId)

    // 1. Ищем существующий аккаунт в MongoDB
    const existingUser = await User.findOne({ telegramId: currentTgId })

    if (existingUser) {
      // Обновляем актуальный флаг разрешения на отправку сообщений от бота, если он изменился
      if (
        req.tgUser &&
        existingUser.socialProfilesData?.telegram &&
        existingUser.socialProfilesData.telegram.allowsWriteToPm !==
          req.tgUser.allowsWriteToPm
      ) {
        existingUser.socialProfilesData.telegram.allowsWriteToPm =
          req.tgUser.allowsWriteToPm
        await existingUser.save()
      }

      // Выставляем постоянную куку
      createToken(res, existingUser._id)

      const userResponse = existingUser.toObject()
      delete userResponse.password

      return res.status(200).json({
        success: true,
        isTgGuest: false,
        user: userResponse,
        message: 'С возвращением в Govorix!',
      })
    }

    // 2. Пользователя нет в базе -> возвращаем режим гостя (без записи в БД)
    return res.status(200).json({
      success: true,
      isTgGuest: true,
      user: {
        displayName: 'Гость из Telegram',
        avatar: '',
      },
      message: 'Вход в гостевом режиме Telegram. Ожидание регистрации.',
    })
  } catch (error) {
    console.error('Ошибка в tgAuth контроллере:', error)
    return res.status(500).json({
      success: false,
      message: 'Ошибка сервера при авторизации Telegram',
    })
  }
}

// Регистрация (сохранение профиля) через Telegram Mini App
const tgRegister = async (req, res) => {
  try {
    const currentTgId = String(req.tgId)
    const {
      firstName = '',
      lastName = '',
      username = '',
      avatar = '',
      allowsWriteToPm = false,
    } = req.tgUser || {}

    // Подстраховка от дублирующего клика
    let user = await User.findOne({ telegramId: currentTgId })

    if (!user) {
      const latinFirstName = translit(firstName)
      const cleanFirstName =
        latinFirstName && latinFirstName.trim() !== ''
          ? latinFirstName.trim()
          : 'Speaker'

      const randomDigits = Math.floor(1000 + Math.random() * 9000)
      const generateNickname = `${cleanFirstName}#${randomDigits}`

      user = await User.create({
        displayName: generateNickname,
        firstName,
        lastName,
        avatar,
        telegramId: currentTgId,
        authProvider: 'telegram',
        registeredFrom: 'telegram',
        socialProfilesData: {
          telegram: {
            username,
            firstName,
            lastName,
            avatar,
            allowsWriteToPm,
          },
        },
      })
    }

    // Выдаем постоянную куку
    createToken(res, user._id)

    const userResponse = user.toObject()
    delete userResponse.password

    return res.status(201).json({
      success: true,
      isGuest: false,
      isTgGuest: false,
      user: userResponse,
      message: 'Профиль Telegram успешно зарегистрирован в MongoDB!',
    })
  } catch (error) {
    console.error('Ошибка в контроллере tgRegister:', error)
    return res.status(500).json({
      success: false,
      message: 'Ошибка сервера при создании профиля Telegram',
    })
  }
}


//  Привязка Email и Пароля к существующему аккаунту (например, созданному через VK)
const linkEmailToVkAccount = async (req, res) => {
  try {
    const { email, password } = req.body
    const currentUser = req.user // Подтянуто мидлваром checkAuth / optionalAuth

    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: 'Пользователь не идентифицирован в системе',
      })
    }

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email и пароль обязательны для заполнения',
      })
    }

    const cleanEmail = email.toLowerCase().trim()

    // Проверка на конфликт индексов
    const userWithThisEmail = await User.findOne({
      email: cleanEmail,
    })

    if (userWithThisEmail) {
      if (String(userWithThisEmail._id) === String(currentUser._id)) {
        return res.status(400).json({
          success: false,
          message:
            'Этот Email уже привязан к вашему текущему профилю',
        })
      }

      // Возвращаем 409 конфликт для активации модалки слияния в authSlice
      return res.status(409).json({
        success: false,
        code: 'EMAIL_ALREADY_TAKEN',
        message:
          'Пользователь с таком Email уже существует в системе Govorix.',
        targetUserId: userWithThisEmail._id,
      })
    }

    const passwordError = validatePasswordStrength(
      password,
      cleanEmail,
    )

    if (passwordError) {
      return res
        .status(400)
        .json({ success: false, message: passwordError })
    }

    const salt = bcrypt.genSaltSync(10)
    const hashedPassword = bcrypt.hashSync(password, salt)

    currentUser.email = cleanEmail
    currentUser.password = hashedPassword

    await currentUser.save()

    const userResponse = currentUser.toObject()
    delete userResponse.password

    return res.status(200).json({
      success: true,
      user: userResponse,
      message: 'Email и пароль успешно привязаны к вашему профилю!',
    })
  } catch (error) {
    console.error('Ошибка в контроллере linkEmailToVkAccount:', error)
    return res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера при привязке Email',
    })
  }
}

//  Привязка VK ID к существующему Email-аккаунту сайта
const linkVkToEmailAccount = async (req, res) => {
  try {
    const { code, deviceId, codeVerifier, state, redirectUri } =
      req.body
    const currentUser = req.user // Подтянуто и валидировано мидлваром checkAuth

    // ── 1. ВАЛИДАЦИЯ ВХОДЯЩИХ ПАРАМЕТРОВ PKCE ──
    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: 'Пользователь не авторизован на Сайте',
      })
    }

    if (!code || !deviceId || !codeVerifier) {
      return res.status(400).json({
        success: false,
        message:
          'Не переданы криптографические параметры (code, deviceId или codeVerifier)',
      })
    }

    // Проверяем, не привязан ли уже к текущему профилю какой-то VK
    if (currentUser.vkId) {
      return res.status(400).json({
        success: false,
        message:
          'К вашему профилю уже привязан другой аккаунт ВКонтакте.',
      })
    }

    // ── 2. СЕРВЕРНЫЙ ОБМЕН КОДА VK ID НА ACCESS_TOKEN ──
    const tokenParams = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: process.env.VK_AUTH_APP_ID || '54772667',
      client_secret: process.env.VK_AUTH_SECRET_KEY,
      redirect_uri: redirectUri,
      code,
      device_id: deviceId,
      code_verifier: codeVerifier,
      state,
    })

    const tokenResponse = await fetch(
      'https://id.vk.ru/oauth2/auth',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: tokenParams,
      },
    )

    if (!tokenResponse.ok) {
      const errText = await tokenResponse.text()
      console.error(
        'Ошибка обмена токена в контроллере привязки link-vk:',
        errText,
      )
      return res.status(401).json({
        success: false,
        message: 'Сессия VK ID не подтверждена сервером ВКонтакте',
      })
    }

    const tokenData = await tokenResponse.json()
    if (tokenData.error) {
      console.error(
        'Ошибка данных токена VK:',
        tokenData.error_description,
      )
      return res.status(401).json({
        success: false,
        message: 'Сессия VK ID не подтверждена сервером ВКонтакте',
      })
    }

    const { access_token } = tokenData

    // ── 3. ЗАПРОС ОФИЦИАЛЬНОГО ПРОФИЛЯ ПОЛЬЗОВАТЕЛЯ ИЗ VK ID ──
    const userResponse = await fetch(
      'https://id.vk.ru/oauth2/user_info',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${access_token}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: process.env.VK_AUTH_APP_ID || '54772667',
        }),
      },
    )

    if (!userResponse.ok) {
      return res.status(401).json({
        success: false,
        message:
          'Не удалось извлечь защищенные данные профиля экосистемы VK',
      })
    }

    const userData = await userResponse.json()
    const vkUser = userData.user

    if (!vkUser) {
      return res.status(401).json({
        success: false,
        message: 'Профиль пользователя ВКонтакте пуст или недоступен',
      })
    }

    // Извлекаем верифицированные сервером данные из экосистемы ВК
    const verifiedVkId = String(vkUser.user_id)
    const firstName = vkUser.first_name || ''
    const lastName = vkUser.last_name || ''
    const avatar = vkUser.avatar || ''

    // ── 4. ПРОВЕРКА БАЗЫ ДАННЫХ НА КОНФЛИКТЫ ДУБЛИКАТОВ ──
    const userWithThisVk = await User.findOne({ vkId: verifiedVkId })

    if (userWithThisVk) {
      // Если этот VK уже привязан к ЭТОМУ ЖЕ пользователю (дублирующий клик)
      if (String(userWithThisVk._id) === String(currentUser._id)) {
        return res.status(400).json({
          success: false,
          message:
            'Этот аккаунт ВКонтакте уже привязан к вашему профилю',
        })
      }

      // 🔥 КРИТИЧЕСКИЙ КОНФЛИКТ (409): Этот VK уже занят другим существующим аккаунтом в MongoDB.
      // Возвращаем структурированный ответ для вызова фронтенд-модалки слияния профилей.
      return res.status(409).json({
        success: false,
        code: 'VK_ALREADY_TAKEN',
        message:
          'Этот аккаунт ВКонтакте уже связан с другим профилем Govorix.ru.',
        vkOwnerId: userWithThisVk._id, // Передаем ID конфликтующего аккаунта для метода mergeAccounts
      })
    }

    // ── 5. УСПЕШНАЯ ЗАПИСЬ ДАННЫХ И ПРИВЯЗКА СОЦСЕТИ ──
    currentUser.vkId = verifiedVkId

    // Перезаписываем служебные данные соцсетей
    currentUser.socialProfilesData.vk = {
      firstName,
      lastName,
      avatar,
    }

    // Если у пользователя на сайте не стоял личный аватар — автоматически подставляем фото из ВК
    if (!currentUser.avatar || currentUser.avatar.trim() === '') {
      currentUser.avatar = avatar
    }

    // Сохраняем обновленный документ пользователя в MongoDB
    await currentUser.save()

    // Формируем чистый ответ для фронтенда без утечки хэша пароля
    const userResponseData = currentUser.toObject()
    delete userResponseData.password

    return res.status(200).json({
      success: true,
      user: userResponseData,
      message: 'Аккаунт ВКонтакте успешно привязан к вашему профилю!',
    })
  } catch (error) {
    console.error(
      'Критическая ошибка в контроллере linkVkToEmailAccount:',
      error,
    )
    return res.status(500).json({
      success: false,
      message:
        'Внутренняя ошибка сервера при обработке привязки ВКонтакте',
    })
  }
}

//  Финальное слияние аккаунтов (Подход Поглощения) — ПОЛНАЯ РЕАЛИЗАЦИЯ
const mergeAccounts = async (req, res) => {
  try {
    const { targetUserId, chosenPlatform, password } = req.body
    const currentUser = req.user

    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: 'Пользователь не авторизован',
      })
    }

    if (!targetUserId || !chosenPlatform || !password) {
      return res.status(400).json({
        success: false,
        message:
          'Не переданы обязательные параметры слияния (требуется пароль)',
      })
    }

    const targetUser = await User.findById(targetUserId)

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'Конфликтующий аккаунт не найден',
      })
    }

    if (String(currentUser._id) === String(targetUser._id)) {
      return res.status(400).json({
        success: false,
        message: 'Невозможно объединить один и тот же аккаунт',
      })
    }

    if (!targetUser.password) {
      return res.status(400).json({
        success: false,
        message:
          'Для целевого аккаунта не установлен пароль. Слияние заблокировано.',
      })
    }

    const isPasswordValid = bcrypt.compareSync(
      password,
      targetUser.password,
    )
    if (!isPasswordValid) {
      return res.status(403).json({
        success: false,
        message: 'Неверный пароль от связываемого аккаунта Сайта!',
      })
    }

    let finalUser = null

    // ==========================================
    // 🍏 СЦЕНАРИЙ А: ОСТАВИТЬ ТЕКУЩИЙ ПРОГРЕСС ВК
    // ==========================================
    if (chosenPlatform === 'current') {
      // 1. Сохраняем привязки старого аккаунта в оперативную память Node.js
      const emailToMove = targetUser.email
      const passwordToMove = targetUser.password
      const googleSocialData = targetUser.socialProfilesData?.google

      // 2. 🔥 ГЛАВНЫЙ ШАГ: Сначала физически удаляем старый аккаунт из базы данных.
      // Это действие мгновенно высвобождает уникальный индекс email_1!
      await User.findByIdAndDelete(targetUserId)

      // 3. Переносим освобожденные данные в наш текущий сессионный документ ВК
      if (!currentUser.vkId && targetUser.vkId) {
        currentUser.vkId = targetUser.vkId
        currentUser.socialProfilesData.vk =
          targetUser.socialProfilesData.vk
      }

      if (!currentUser.email && emailToMove) {
        currentUser.email = emailToMove
        currentUser.password = passwordToMove

        if (!currentUser.socialProfilesData)
          currentUser.socialProfilesData = {}
        currentUser.socialProfilesData.google = googleSocialData
      }

      // 4. Безопасно сохраняем текущего пользователя — коллизии индексов больше нет!
      await currentUser.save()
      finalUser = currentUser
    }
    // ==========================================
    // 🍎 СЦЕНАРИЙ Б: ЗАГРУЗИТЬ СТАРЫЙ ПРОГРЕСС С САЙТА
    // ==========================================
    else if (chosenPlatform === 'target') {
      const vkIdToMove = currentUser.vkId
      const vkSocialData = currentUser.socialProfilesData?.vk

      // 1. 🔥 ГЛАВНЫЙ ШАГ: Мгновенно уничтожаем временный документ из MongoDB.
      // Это действие сразу очищает оба уникальных индекса (и email_1, и vkId_1)!
      await User.findByIdAndDelete(currentUser._id)

      // 2. Безопасно накатываем привязки на старый аккаунт Сайта
      if (vkIdToMove) {
        targetUser.vkId = vkIdToMove
        if (!targetUser.socialProfilesData)
          targetUser.socialProfilesData = {}
        targetUser.socialProfilesData.vk = vkSocialData
      }

      if (!targetUser.email && currentUser.email) {
        targetUser.email = currentUser.email
        targetUser.password = currentUser.password
      }

      // 3. Безопасно сохраняем старый профиль
      await targetUser.save()
      finalUser = targetUser

      // 4. Перевыпускаем куку авторизации на ID восстановленного аккаунта
      createToken(res, targetUser._id, null)
    } else {
      return res.status(400).json({
        success: false,
        message: 'Неверно указана целевая платформа',
      })
    }

    const userResponse = finalUser.toObject()
    delete userResponse.password

    return res.status(200).json({
      success: true,
      user: userResponse,
      message: 'Профили успешно объединены!',
    })
  } catch (error) {
    console.error('Ошибка в контроллере mergeAccounts:', error)
    return res.status(500).json({
      success: false,
      message: 'Ошибка сервера при слиянии аккаунтов',
    })
  }
}

const getUserProfile = async (req, res) => {
  const userId = req.userId
  try {
    const user = await User.findById(userId).select('-password')

    if (!user) {
      return res
        .status(404)
        .json({ message: 'Пользователь не найден' })
    }

    // для обновления лимитов прохождения тренажеров без прмиум подписки
    // получаем текущую дату сервера в формате строки YYYY-MM-DD
    const todayStr = new Date().toISOString().split('T')[0]

    if (
      user.dailyEnergy &&
      user.dailyEnergy.lastAttemptDate !== todayStr
    ) {
      user.dailyEnergy.used = 0
      user.dailyEnergy.lastAttemptDate = todayStr
      await user.save() // Атомарно сохраняем сброшенный бак в MongoDB
    }

    // Рассчитываем прогресс текущего уровня в процентах для фронтенда
    const nextThreshold = getXpThreshold(user.progression.level)
    const levelProgressPercent = Math.round(
      (user.progression.xp / nextThreshold) * 100,
    )

    // Расчет данных для Radar Chart (Паутинка) с нормализацией по весам упражнений
    const skillsData = Object.entries(SKILLS_MAP).map(
      ([skillName, aliases]) => {
        // Фильтруем статистику упражнений, которые относятся к текущему навыку
        const relevantStats = user.stats.exerciseStats.filter((s) =>
          aliases.includes(s.alias),
        )

        let average = 0
        if (relevantStats.length > 0) {
          // 1. Считаем, сколько ВСЕГО очков набрал пользователь в этой категории
          const totalEarnedPoints = relevantStats.reduce(
            (sum, item) => sum + item.totalPoints,
            0,
          )

          // 2. Считаем, сколько МАКСИМАЛЬНО он мог набрать за все свои попытки
          const totalPossiblePoints = relevantStats.reduce(
            (sum, item) => {
              // Берем максимум из карты очков. Если вдруг упражнения нет в списке — ставим дефолт 30
              const maxForOneAttempt =
                EXERCISE_MAX_POINTS[item.alias] || 30
              // Умножаем максимальную стоимость на количество прохождений
              return sum + maxForOneAttempt * item.completionsCount
            },
            0,
          )

          // 3. Вычисляем честный процент мастерства (от 0 до 100)
          average =
            totalPossiblePoints > 0
              ? Math.round(
                  (totalEarnedPoints / totalPossiblePoints) * 100,
                )
              : 0
        }

        return {
          subject: skillName,
          A: Math.min(average, 100), // Предохранитель, чтобы значение гарантированно не превышало 100
          fullMark: 100,
        }
      },
    )
    // Определение Зоны роста (минимальный средний балл среди начатых)
    const startedSkills = Array.isArray(skillsData)
      ? skillsData.filter((s) => s.A > 0)
      : []
    let weakPoint = null
    if (startedSkills.length > 0) {
      // Находим самый низкий результат (создаем копию через [...], чтобы не испортить основной массив)
      const sorted = [...startedSkills].sort((a, b) => a.A - b.A)
      const weakest = sorted[0]
      // Формируем объект в том формате, который ожидает фронтенд
      weakPoint = {
        skill: weakest.subject,
        score: weakest.A,
        recommendation: `Твой навык "${weakest.subject}" требует внимания. Попробуй улучшить его!`,
      }
    }
    //Отслеживания прогресса выполнения ежедневных заданий
    // Собираем только уникальные даты, где есть выполненные ежедневные задачи
    const completedDays = [
      ...new Set(
        user.dailyProgress
          .filter((item) => item.isCompleted === true)
          .map((item) => item.date), // достаем строки "YYYY-MM-DD"
      ),
    ]

    const speakerProgress = calculateSpeakerProgress(user)

    res.status(200).json({
      user: {
        displayName: user.displayName,
        level: user.progression.level,
        xp: user.progression.xp,
        lifetimeXp: user.stats.lifetimeXp,
        coins: user.progression.coins,
        achievements: user.progression.achievements,
        inventory: user.inventory || [],
        streak: user.streak.current,
        isPremium: user.isPremium,
        premiumExpiresAt: user.premiumExpiresAt,
        activePurchasedCourses: user.activePurchasedCourses,
        levelProgressPercent,
        nextThreshold,
        completed_days: completedDays,
        ...(!user.isPremium && {
          dailyEnergy: {
            allowed: user.dailyEnergy?.allowed,
            used: user.dailyEnergy?.used,
          },
        }),
      },
      speakerProgress,
      skills: skillsData,
      weakPoint,
      recentActivity: user.stats.exerciseStats.slice(-5).reverse(), // Последние 5
      totalExercises: user.stats.totalExercises,
    })
  } catch (error) {
    console.log(error)
    res
      .status(500)
      .json({ message: 'Ошибка при получении данных дашборда' })
  }
}





export {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  vkWebsiteAuth,
  vkAuth,
  vkRegister,
  tgAuth,
  tgRegister,
  linkEmailToVkAccount,
  linkVkToEmailAccount,
  mergeAccounts,
  getUserProfile,
}
