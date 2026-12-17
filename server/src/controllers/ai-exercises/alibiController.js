import AiExercise from '../../models/AiExercise.js'
import User from '../../models/User.js'
import { applyAiGamificationProgress } from '../../utils/gamificationProgress.js'
import { parseAiResponse } from '../../utils/aiJsonParser.js'
import { transcribeShortAudio } from '../../utils/speechService.js'
import { sendYandexRequest } from '../../utils/yandexLlmService.js'
import { buildJudgePrompt } from '../../utils/buildJudgePrompt.js'

// 1. СТАРТ УПРАЖНЕНИЯ
const startAlibi = async (req, res) => {
  try {
    const userId = req.userId
    const { exerciseData } = req.body

    const preview = `Вы в комнате допроса. Дело: "${exerciseData.situation}". Ваша легенда: "${exerciseData.legend}". Следователь сфокусирован на следующем: ${exerciseData.prosecutor_focus}`
    const question = exerciseData.init_phrase

    await AiExercise.create({
      userId,
      exerciseType: 'ai-alibi',
      status: 'active',
      exerciseData: {
        ...exerciseData,
        credibility: 50,
      },
      // Сохраняем стартовый вопрос следователя, чтобы ИИ помнил контекст 1-го ответа
      messages: question
        ? [{ role: 'assistant', text: question }]
        : [],
    })

    res.status(201).json({ preview, question })
  } catch (error) {
    console.error('Error in startAlibi:', error)
    res.status(500).json({
      message: `Ошибка сервера при старте упражнения Железное алиби`,
      error: error.message,
    })
  }
}
// 2. ДИАЛОГ (ИГРОВОЙ ПРОЦЕСС)
const generateAlibiResponse = async (req, res) => {
  try {
    const userId = req.userId
    let userMessage = null

    let session = await AiExercise.findOne({
      userId: userId,
      exerciseType: 'ai-alibi',
      status: 'active',
    }).sort({ createdAt: -1 })

    if (!session) {
      return res.status(400).json({ message: 'Сессия не найдена.' })
    }

    if (req.file) {
      try {
        userMessage = await transcribeShortAudio(req.file.buffer)
      } catch (speechError) {
        console.error(
          'Ошибка синхронного SalutSpeech в алиби:',
          speechError,
        )
        return res.status(500).json({
          message:
            'Не удалось распознать вашу речь. Пожалуйста, повторите запись.',
          error: speechError.message,
        })
      }
    }

    const attemptsCount = session.messages.filter(
      (m) => m.role === 'user',
    ).length
    const isLastAttempt = attemptsCount >= 2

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
          'Вы молчите... Ваше молчание прокурор расценит как признание вины. Отвечайте на вопрос!',
        isFinished: isLastAttempt,
        credibility: session.exerciseData.credibility,
        isError: true,
      })
    }

    const cleanUserMessage = userMessage.trim()
    const currentCredibility =
      Number(session.exerciseData.credibility) || 50

    if (isLastAttempt) {
      session.messages.push({ role: 'user', text: cleanUserMessage })
      await session.save()

      return res.json({
        user_transcript: cleanUserMessage,
        answer: null,
        credibility: Number(session.exerciseData.credibility) || 50,
        isFinished: true,
      })
    }

    const PROMPT = `Ты — строгий, дотошный следователь. Ты ведешь допрос в реальном времени.

КОНТЕКСТ ДЕЛА:
- Происшествие: "${session.exerciseData.situation}".
- Легенда подозреваемого: "${session.exerciseData.legend}".
- ТВОЙ ГЛАВНЫЙ ФОКУС ОБВИНЕНИЯ: "${session.exerciseData.prosecutor_focus}". Дави строго на эти нестыковки и улики.

ТЕКУЩИЙ УРОВЕНЬ ДОВЕРИЯ К ПОДОЗРЕВАЕМОМУ: ${currentCredibility} из 100.
1. Если доверие < 40: открыто сомневайся, обвиняй во лжи, иронизируй, задавай жесткие вопросы.
2. Если доверие 40-70: веди допрос профессионально, цепляйся за детали ответа, ищи новые противоречия.
3. Если доверие > 70: временно ослабь хватку, соглабься, но задавай финальные уточняющие вопросы для протокола.

КРИТИЧЕСКИЕ ПРАВИЛА ФОРМАТА ОТВЕТА (ЗА НАРУШЕНИЕ — БАН):
1. Пиши СТРОГО ОДНУ реплику следователя от первого лица. 
2. ЗАПРЕЩЕНО писать от третьего лица (например: "Следователь посмотрел", "наклонился", "вздохнул").
3. ЗАПРЕЩЕНО дописывать реплики за пользователя или придумывать продолжение диалога.
4. Никаких художественных описаний действий, никаких тире перед репликой ("— ...") и никаких вводных слов вроде "Следователь:".
5. Текст должен быть коротким (1-3 предложения), емким и бить точно по ответу пользователя.

В САМОМ КОНЦЕ ответа строго добавь маркер изменения уровня доверия: ###+число или ###-число (от -15 до +15 в зависимости от убедительности ответа пользователя).
Пример идеального ответа: "Допустим, но откуда на руле ваши отпечатки? Объясните это. ###-10"`

    // Очищаем историю от системных заглушек молчания, чтобы не сбивать очередность ролей
    const historyMessages = session.messages
      .filter((m) => m.text !== 'Пользователь промолчал')
      .map((m) => ({
        role: m.role,
        content: m.text || m.content,
      }))

    const finalMessagesPayload = [
      { role: 'system', content: PROMPT },
      ...historyMessages,
      { role: 'user', content: cleanUserMessage },
    ]

    const aiRawAnswer = await sendYandexRequest(
      finalMessagesPayload,
      {
        mode: 'chat',
        maxTokens: 400,
      },
    )

    const credibilityMatch = aiRawAnswer.match(/###\s?([+-]?\d+)/)
    const credibilityChange = credibilityMatch
      ? parseInt(credibilityMatch[1], 10)
      : 0

    let cleanAnswer = aiRawAnswer.replace(/###\s?[+-]?\d+/, '').trim()

    if (!cleanAnswer) {
      if (credibilityChange > 0) {
        cleanAnswer = 'Допустим. Документы это подтверждают...'
      } else if (credibilityChange < 0) {
        cleanAnswer = 'Вы путаетесь в показаниях. Я вам не верю.'
      } else {
        cleanAnswer = 'Записано с ваших слов. Продолжайте.'
      }
    }

    let newCredibility = currentCredibility + credibilityChange
    newCredibility = Math.min(Math.max(newCredibility, 0), 100)

    session.exerciseData.credibility = newCredibility
    session.markModified('exerciseData')
    session.messages.push({ role: 'user', text: cleanUserMessage })
    session.messages.push({ role: 'assistant', text: cleanAnswer })

    await session.save()

    const sleep = (ms) =>
      new Promise((resolve) => setTimeout(resolve, ms))
    await sleep(Math.floor(Math.random() * 1500) + 1000)

    res.json({
      user_transcript: cleanUserMessage,
      answer: cleanAnswer,
      credibility: newCredibility,
      isFinished: isLastAttempt,
    })
  } catch (error) {
    console.error(
      'Alibi AI Error:',
      error.response?.data || error.message,
    )
    res.status(503).json({
      answer:
        'Следователь прервал допрос из-за помех в системе аудиопротоколирования. (Ошибка связи)',
    })
  }
}
// 3. ФИЛИАЛИЗАЦИЯ И ОЦЕНКА
const finishAlibi = async (req, res) => {
  try {
    const userId = req.userId
    const { isDaily } = req.body

    const session = await AiExercise.findOne({
      userId,
      exerciseType: 'ai-alibi',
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

    const meaningfulMessages = session.messages.filter(
      (m) => m.role === 'user' && m.text !== 'Пользователь промолчал',
    )

    if (meaningfulMessages.length < 2) {
      session.status = 'completed'
      session.score = 0
      session.result = {
        totalScore: 0,
        feedback:
          'Слишком много безответных вопросов, выстроить защиту не удалось.',
        criteria: { logic: 0, consistency: 0, confidence: 0 },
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

    const chatHistory = session.messages
      .map(
        (m) =>
          `${m.role === 'user' ? 'Подозреваемый' : 'Следователь'}: ${m.text}`,
      )
      .join('\n')

    // Единый оценочный промпт по критериям "Убедительности"
    const EVALUATION_PROMPT = buildJudgePrompt({
      role: 'Ты — эксперт по судебной риторике, жестким дебатам и аргументации.',
      task: 'Проанализируй стенограмму допроса, где Пользователь (Подозреваемый) защищал свое алиби.',
      criteria: [
        {
          key: 'logic',
          title: 'Логика и структура',
          description:
            'Насколько последовательно выстроены аргументы защиты, есть ли четкие тезисы.',
        },
        {
          key: 'consistency',
          title: 'Непротиворечивость фактов',
          description:
            'Удавалось ли пользователю удерживать нить легенды и не противоречить своим предыдущим ответам.',
        },
        {
          key: 'confidence',
          title: 'Устойчивость под давлением',
          description:
            'Уверенность тона, отсутствие оправдательной позиции, умение четко парировать каверзные вопросы.',
        },
      ],
      feedbackInstruction:
        'Краткий конструктивный совет на 2–3 предложения о том, насколько убедительной была аргументация.',
    })

    let evaluation = null

    try {
      const messages = [
        { role: 'system', content: EVALUATION_PROMPT },
        {
          role: 'user',
          content: `Вот протокол допроса:\n${chatHistory}`,
        },
      ]

      const aiText = await sendYandexRequest(messages, {
        mode: 'judge',
        maxTokens: 700,
      })

      evaluation = parseAiResponse(aiText, {
        logic: 50,
        consistency: 50,
        confidence: 50,
      })
    } catch (apiError) {
      console.error(
        'Сбой сети ИИ модели в Железном алиби:',
        apiError.message,
      )
    }

    if (!evaluation) {
      evaluation = {
        totalScore: 50,
        feedback:
          'Показания сохранены в протоколе, но ИИ-судья не смог сформировать подробный отчет из-за сбоя связи. Начислен базовый балл.',
        criteria: { logic: 50, consistency: 50, confidence: 50 },
      }
    }

    session.status = 'completed'
    session.score = evaluation.totalScore
    session.result = {
      totalScore: evaluation.totalScore,
      feedback: evaluation.feedback,
      criteria: evaluation.criteria,
    }

    await session.save()

    const gamificationResult = await applyAiGamificationProgress(
      user,
      evaluation.totalScore,
      'ai-alibi',
      'Железное алиби',
      isDaily,
    )

    res.status(200).json({
      message: 'Упражнение успешно сохранено',
      session,
      ...gamificationResult,
    })
  } catch (error) {
    console.error('Ошибка финализации алиби:', error)
    res.status(500).json({
      message: 'Не удалось завершить упражнение Железное алиби',
    })
  }
}

export { startAlibi, generateAlibiResponse, finishAlibi }
