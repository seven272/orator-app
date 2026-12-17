import User from '../../models/User.js'
import AiExercise from '../../models/AiExercise.js'
import { transcribeLongAudio } from '../../utils/speechService.js'
import { applyAiGamificationProgress } from '../../utils/gamificationProgress.js'
import { parseAiResponse } from '../../utils/aiJsonParser.js'
import { sendYandexRequest } from '../../utils/yandexLlmService.js'
import { buildJudgePrompt } from '../../utils/buildJudgePrompt.js'

// 1. СТАРТ УПРАЖНЕНИЯ
const startAssociationMaster = async (req, res) => {
  try {
    const userId = req.userId
    const { exerciseData } = req.body // Прилетает выбранный сценарий из associationScenarios.js

    // Формируем стартовое описание для экрана
    const preview = `Задание: связать несочетаемое. \nПарадокс: "${exerciseData.situation}". \nПонятие А: "${exerciseData.concept_A}" ➔ Понятие Б: "${exerciseData.concept_B}".`

    // Вводная фраза лингвиста берется напрямую из сценария
    const question = exerciseData.init_phrase

    // Создаем активную сессию в MongoDB
    await AiExercise.create({
      userId,
      exerciseType: 'ai-association-master',
      status: 'active',
      exerciseData: {
        ...exerciseData,
        originality: 50, // Стартовый уровень оригинальности связи (медиана)
      },
      messages: [],
    })

    res.status(201).json({ preview, question })
  } catch (error) {
    console.error('Error in startAssociationMaster:', error)
    res.status(500).json({
      message: 'Ошибка сервера при старте упражнения Мост смыслов',
      error: error.message,
    })
  }
}

// 2. АНАЛИЗ РЕЧЕВОГО МОСТА (ИГРОВОЙ ПРОЦЕСС)
const generateAssociationMasterResponse = async (req, res) => {
  try {
    const userId = req.userId
    let userMessage = null

    // Ищем активную сессию тренажера
    let session = await AiExercise.findOne({
      userId: userId,
      exerciseType: 'ai-association-master',
      status: 'active',
    }).sort({ createdAt: -1 })

    if (!session) {
      return res
        .status(400)
        .json({ message: 'Активная сессия не найдена.' })
    }

    // Расшифровка аудиофайла через боевой SalutSpeech
    if (req.file) {
      try {
        userMessage = await transcribeLongAudio(req.file.buffer)
      } catch (speechError) {
        console.error(
          'Ошибка SalutSpeech в Мосте смыслов:',
          speechError,
        )
        return res.status(500).json({
          message:
            'Не удалось распознать аудиозапись. Пожалуйста, попробуйте записать ответ еще раз.',
          error: speechError.message,
        })
      }
    }

    // В данном тренажере TOTAL_ROUNDS = 1, так как игрок выдает один цельный спич-мост
    const attemptsCount = session.messages.filter(
      (m) => m.role === 'user',
    ).length
    const isLastAttempt = attemptsCount >= 0 // Первый же ответ пользователя является финальным ходом

    // Обработка молчания
    if (
      !userMessage ||
      typeof userMessage !== 'string' ||
      !userMessage.trim() ||
      userMessage.includes('нечего сказать')
    ) {
      session.messages.push({
        role: 'user',
        text: 'Пользователь промолчал',
      })
      await session.save()

      return res.status(200).json({
        answer:
          'Вы молчите. Помните, что оратор должен уметь находить связи мгновенно. Жду вашу попытку!',
        isFinished: false, // Даем возможность переписать, если промолчал
        originality: session.exerciseData.originality,
        isError: true,
      })
    }

    const cleanUserMessage = userMessage.trim()
    const currentOriginality =
      Number(session.exerciseData.originality) || 50

    session.markModified('exerciseData')
    session.messages.push({ role: 'user', text: userMessage })

    await session.save()

    // Естественная задержка для имитации "размышлений" эксперта
    const sleep = (ms) =>
      new Promise((resolve) => setTimeout(resolve, ms))
    await sleep(1000)

    res.json({
      user_transcript: cleanUserMessage,
      answer:
        'Текст получен. ИИ-лингвист готов приступать к разбору и оценке',
      originality: currentOriginality,
      isFinished: isLastAttempt,
    })
  } catch (error) {
    console.error(
      'Association Master AI Error:',
      error.response?.data || error.message,
    )
    res.status(503).json({
      answer:
        'Лингвистическая экспертиза прервана из-за технических неполадок на стороне ИИ-сервера.',
    })
  }
}

const finishAssociationMaster = async (req, res) => {
  try {
    const userId = req.userId
    const { isDaily } = req.body

    // Ищем активную сессию для Моста смыслов
    const session = await AiExercise.findOne({
      userId,
      exerciseType: 'ai-association-master',
      status: 'active',
    }).sort({ createdAt: -1 })

    if (!session) {
      return res.status(404).json({ message: 'Сессия не найдена' })
    }

    const user = await User.findById(userId)
    if (!user) {
      return res
        .status(404)
        .json({ message: 'Пользователь не найден' })
    }

    // Фильтруем пустые реплики пользователя
    const meaningfulMessages = session.messages.filter(
      (m) => m.role === 'user' && m.text !== 'Пользователь промолчал',
    )

    // Если пользователь промолчал раунд — закрываем с нулем
    if (meaningfulMessages.length < 1) {
      session.status = 'completed'
      session.score = 0
      session.result = {
        totalScore: 0,
        feedback:
          'Связь между понятиями не была установлена, так как вы промолчали.',
        criteria: {
          originality_score: 0,
          metaphor_beauty: 0,
          logic_bridge: 0,
        },
      }
      await session.save()

      return res.status(200).json({
        message: 'Упражнение завершено без оценки',
        session,
        earnedXp: 0,
        earnedCoins: 0,
        isLevelUp: false,
        newAchievements: [],
        daily_task_update: null,
        stats: null,
      })
    }

    // Формируем стенограмму для ИИ-лингвиста
    const chatHistory = session.messages
      .map(
        (m) =>
          `${m.role === 'user' ? 'Оратор' : 'Лингвист'}: ${m.text}`,
      )
      .join('\n')

    // Оценочный промпт по критериям речевой находчивости
    const EVALUATION_PROMPT = buildJudgePrompt({
      role: 'Ты — ведущий эксперт по риторике, стилистике русского языка и ассоциативному мышлению.',
      task: `Проанализируй, как Оратор связал два полярных понятия: "${session.exerciseData.concept_A}" и "${session.exerciseData.concept_B}".`,
      criteria: [
        {
          key: 'originality_score',
          title: 'Оригинальность цепочки',
          description:
            'Насколько ассоциативный мост неизбит, далек от банальных логических путей в 1 шаг и удивляет слушателя.',
        },
        {
          key: 'metaphor_beauty',
          title: 'Красота метафор',
          description:
            'Богатство лексикона, использование ярких речевых оборотов, поэтичность и глубина сравнений.',
        },
        {
          key: 'logic_bridge',
          title: 'Логика перехода',
          description:
            'Насколько плавно, связно и аргументированно оратор перевел мысль от понятия А к понятию Б. Есть ли в речи целостный сюжет.',
        },
      ],
      feedbackInstruction:
        'Краткая конструктивная рецензия от профессора риторики на 2–3 предложения, отмечающая сильные стороны метафоры и дающая совет на будущее.',
    })

    let evaluation = null

    try {
      const messages = [
        { role: 'system', content: EVALUATION_PROMPT },
        {
          role: 'user',
          content: `Вот стенограмма выступления:\n${chatHistory}`,
        },
      ]

      const aiText = await sendYandexRequest(messages, {
        mode: 'judge',
        maxTokens: 700,
      })

      evaluation = parseAiResponse(aiText, {
        originality_score: 50,
        metaphor_beauty: 50,
        logic_bridge: 50,
      })
    } catch (apiError) {
      console.error(
        'Сбой сети ИИ при финализации Моста смыслов:',
        apiError.message,
      )
    }

    // Защитный фоллбек, если ИИ упал или выдал ошибку
    if (!evaluation) {
      evaluation = {
        totalScore: 50,
        feedback:
          'Речь сохранена в архиве лингвистического клуба, но ИИ-арбитр не смог сформировать подробный разбор из-за сбоя связи. Начислен базовый балл.',
        criteria: {
          originality_score: 50,
          metaphor_beauty: 50,
          logic_bridge: 50,
        },
      }
    }

    // Сохраняем результаты сессии в базу данных
    session.status = 'completed'
    session.score = evaluation.totalScore
    session.result = {
      totalScore: evaluation.totalScore,
      feedback: evaluation.feedback,
      criteria: evaluation.criteria,
    }

    await session.save()

    // Начисляем опыт, монеты, продвигаем по дейликам
    const gamificationResult = await applyAiGamificationProgress(
      user,
      evaluation.totalScore,
      'ai-association-master',
      'Мост смыслов',
      isDaily,
    )

    res.status(200).json({
      message: 'Упражнение успешно сохранено',
      session,
      ...gamificationResult,
    })
  } catch (error) {
    console.error('Ошибка финализации Моста смыслов:', error)
    res.status(500).json({
      message: 'Не удалось завершить упражнение Мост смыслов',
    })
  }
}

export {
  startAssociationMaster,
  generateAssociationMasterResponse,
  finishAssociationMaster,
}
