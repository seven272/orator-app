import AiExercise from '../../models/AiExercise.js'
import User from '../../models/User.js'
import { applyAiGamificationProgress } from '../../utils/gamificationProgress.js'
import { parseAiResponse } from '../../utils/aiJsonParser.js'
import { transcribeShortAudio } from '../../utils/speechService.js'
import { sendYandexRequest } from '../../utils/yandexLlmService.js'
import { buildJudgePrompt } from '../../utils/buildJudgePrompt.js'

const startDebate = async (req, res) => {
  try {
    const userId = req.userId
    const { exerciseData } = req.body

    //  Формируем приветсвенное сообщение от ИИ
    let answer = `Тема "${exerciseData.topic}". Ваша позиция "${exerciseData.position}". Отлично. Я буду вашим оппонентом. \nЖду ваших аргументов.`

    // Создаем сессию в БД
    await AiExercise.create({
      userId,
      exerciseType: 'ai-debate',
      status: 'active', // Сессия сразу активна
      exerciseData,
      messages: [],
    })

    res.status(201).json({ answer })
  } catch (error) {
    console.error('Error in startExercise:', error)
    res.status(500).json({
      message: `Ошибка сервера при старте упражнения Дебаты`,
      error: error.message,
    })
  }
}

const generateDebateResponse = async (req, res) => {
  try {
    let userMessage = req.body.userMessage

    // 1. Ищем активную сессию строго для упражнения Дебаты
    let session = await AiExercise.findOne({
      userId: req.userId,
      exerciseType: 'ai-debate', // Защита от пересечения с другими тренажерами
      status: 'active',
    }).sort({ createdAt: -1 })

    if (!session) {
      return res.status(400).json({
        message: 'Активная сессия не найдена. Начните сначала.',
      })
    }

    // Извлекаем тему и позицию из БД, чтобы не зависеть от полей req.body при multipart/form-data
    const { topic, position } = session.exerciseData

    // Если фронтенд прислал аудиозапись — расшифровываем быстрым синхронным методом Сбера
    if (req.file) {
      try {
        userMessage = await transcribeShortAudio(req.file.buffer)
      } catch (speechError) {
        console.error(
          'Ошибка синхронного SalutSpeech в дебатах:',
          speechError,
        )
        return res.status(500).json({
          message:
            'Не удалось распознать реплику. Пожалуйста, повторите запись.',
          error: speechError.message,
        })
      }
    }

    // Считаем, сколько раз пользователь УЖЕ что-то отправлял (любое сообщение)
    const attemptsCount = session.messages.filter(
      (m) => m.role === 'user',
    ).length
    const isLastAttempt = attemptsCount >= 2 // Если это 3-й раз

    // 2. Если ответ ПУСТОЙ
    if (!userMessage || userMessage.includes('нечего сказать')) {
      // СОХРАНЯЕМ пустую строку, чтобы зафиксировать ход в истории
      session.messages.push({
        role: 'user',
        text: 'Пользователь промолчал',
      })
      await session.save()

      return res.status(200).json({
        answer: 'Вы ничего не сказали. Ход засчитан как пропущенный.',
        isDebateFinished: isLastAttempt,
        isError: true,
      })
    }

    const cleanUserMessage = userMessage.trim()

    const PROMPT = `Ты — опытный и язвительный оппонент в дебатах на тему: "${topic}".
Пользователь утверждает: "${userMessage}".
Твоя задача: приведи ОДИН сильный контраргумент или задай провокационный вопрос. 
Ответ должен быть коротким (2-4 предложения), живым и без вступлений вроде "Как опытный оппонент..."`

    let aiAnswer = ''

    // 3. Отправляем в GigaChat через единый сервис
    try {
      // Автоматически применится модель из .env, лимит 300 токенов
      aiAnswer = await sendYandexRequest(
        [{ role: 'user', content: PROMPT }],
        {
          mode: 'chat',
          maxTokens: 300,
        },
      )
    } catch (gigaError) {
      console.error(
        '⚠️ [Сбой Яндекс в Дебатах] Локальный фоллбек оппонента активирован:',
        gigaError.message,
      )

      // Мягкий фоллбек на случай падения сети: пишем универсальный язвительный контраргумент
      aiAnswer =
        'Ваша позиция звучит слишком поверхностно и не учитывает реальные рыночные риски. Чем вы обоснуете жизнеспособность этой идеи, кроме личного энтузиазма?'
    }

    // 4. Создаем объект для нового сообщения пользователя
    const newUserMessage = {
      role: 'user',
      text: cleanUserMessage,
    }

    // 5. Создаем объект для ответа ИИ
    const newAiMessage = {
      role: 'assistant',
      text: aiAnswer,
    }

    // 6. Сохраняем в БД оба сообщения
    session.messages.push(newUserMessage)
    session.messages.push(newAiMessage)

    await session.save()

    // 7. Имитируем естественную задержку перед ответом клиенту
    const sleep = (ms) =>
      new Promise((resolve) => setTimeout(resolve, ms))
    const randomDelay =
      Math.floor(Math.random() * (3000 - 1500 + 1)) + 1500
    await sleep(randomDelay)

    // 8. Отправляем чистый результат на фронтенд
    res.json({
      user_transcript: cleanUserMessage,
      answer: aiAnswer,
      isDebateFinished: isLastAttempt,
    })
  } catch (error) {
    console.error(
      'Ошибка при вызове GigaChat из sendUserResponse:',
      error.response?.data || error.message,
    )
    // Если API недоступен, возвращаем вежливое сообщение вместо краша
    const fallbackAnswer =
      'Извини, сейчас я немного задумался. Давай попробуем еще раз.'

    res.status(503).json({ answer: fallbackAnswer })
  }
}

const finishDebate = async (req, res) => {
  try {
    const userId = req.userId
    const { isDaily } = req.body

    // 1. Находим активную сессию
    const session = await AiExercise.findOne({
      userId,
      exerciseType: 'ai-debate',
      status: 'active',
    }).sort({ createdAt: -1 })

    if (!session) {
      return res.status(404).json({ message: 'Сессия не найдена' })
    }

    // Загружаем документ пользователя
    const user = await User.findById(userId)
    if (!user) {
      return res
        .status(404)
        .json({ message: 'Пользователь не найден' })
    }

    // Считаем только "живые" сообщения
    const meaningfulMessages = session.messages.filter(
      (m) => m.role === 'user' && m.text !== 'Пользователь промолчал',
    )

    if (meaningfulMessages.length < 2) {
      // Возвращаем результат "без оценки" (как в прошлом сообщении)
      session.status = 'completed'
      session.score = 0
      session.result = {
        totalScore: 0,
        feedback:
          'Слишком много пустых ответов, оценить дискуссию не получится',
        criteria: {
          logic: 0,
          convincingness: 0,
          counterargumentation: 0,
        },
      }
      await session.save()

      return res.status(201).json({
        message: 'Упражнение завершено без оценки',
        session,
        earnedXp: 0,
        earnedCoins: 0,
        isLevelUp: false,
        newAchievements: [],
        stats: null, // Защита для profileSlice
      })
    }

    // 2. Формируем историю для анализа
    const chatHistory = session.messages
      .map(
        (m) =>
          `${m.role === 'user' ? 'Пользователь' : 'Оппонент'}: ${m.text}`,
      )
      .join('\n')

    const EVALUATION_PROMPT = `Проанализируй дебаты на тему: "${session.exerciseData.topic}".
    История диалога: ${chatHistory}

    Твоя задача: выступить в роли судьи. Оцени выступление Пользователя по следующим критериям:
    1. "Logic" (Логика): 0 — полное отсутсвие логики в ответе, 100 — последовательные структурированные ответы без эмоций с логическими доказательствами.
    2. "Convincingness" (Убедительность): 0 — уход от ответа или провал, 100 — сильные доводы построенные на фактах и статистике, примеры из практики.
    3. "Counterargumentation" (Контраргументация): 0 — ответы не по существу вопроса, никак не опровергает оппонета, общие рассуждения, 100 — в ответе есть анализ и подчеркнуты противоречия в аргументах собеседника.
    Верни строго JSON объект (без лишнего текста) со следующей структурой:
    {
      "totalScore": число от 1 до 100,
      "feedback": "текст общего фидбека на 2-3 предложения",
      "criteria": {
        "logic": <число 0-100>,
        "convincingness": <число 0-100>,
        "counterargumentation":<число 0-100>,
      }
    }`

    let evaluation = null

    try {
      // Изолируем сетевой запрос к Сберу от ошибок ECONNRESET

      const messages = [
        { role: 'system', content: EVALUATION_PROMPT },
        {
          role: 'user',
          content: `Проанализируй этот диалог:\n${chatHistory}`,
        },
      ]

      const aiText = await sendYandexRequest(messages, {
        mode: 'judge',
        maxTokens: 700,
      })

      // Вызываем универсальный парсер одной строкой, передавая дефолты для Дебатов
      evaluation = parseAiResponse(aiText, {
        logic: 50,
        convincingness: 50,
        counterargumentation: 50,
      })
    } catch (apiError) {
      console.error(
        'Сбой сети GigaChat (ECONNRESET) в Дебатах:',
        apiError.message,
      )
    }

    // Железобетонный аварийный выход на дефолты при сбое сети или парсинга
    if (!evaluation) {
      evaluation = {
        totalScore: 50,
        feedback:
          'Ваши дебаты сохранены, но ИИ не смог сформировать детальный отчет из-за сбоя связи. Начислены базовые баллы.',
        criteria: {
          logic: 50,
          convincingness: 50,
          counterargumentation: 50,
        },
      }
    }

    // 4. Обновляем сессию в БД
    session.status = 'completed'
    session.score = evaluation.totalScore
    session.result = {
      totalScore: evaluation.totalScore,
      feedback: evaluation.feedback,
      criteria: evaluation.criteria, // Map в схеме подхватит этот объект
    }

    await session.save()

    // Передаем управление общему движку геймификации.
    const gamificationResult = await applyAiGamificationProgress(
      user,
      evaluation.totalScore,
      'ai-debate',
      'Дебаты с ИИ',
      isDaily,
    )

    res.status(200).json({
      message: 'Упражнение успешно сохранено',
      session,
      ...gamificationResult,
    })
  } catch (error) {
    console.error('Ошибка финализации:', error)
    res.status(500).json({ message: 'Не удалось завершить дебаты' })
  }
}

export { startDebate, generateDebateResponse, finishDebate }
