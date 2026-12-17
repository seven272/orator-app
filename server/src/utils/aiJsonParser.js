import { jsonrepair } from 'jsonrepair'

/**
 * Парсер ответов ИИ-судьи с использованием json-repair.
 * Автоматически вычисляет totalScore как среднее арифметическое по валидным критериям.
 * @param {string} rawText - Сырой текстовый ответ от ИИ
 * @param {Object} defaultCriteria - Дефолтные критерии на случай сбоя
 * @returns {Object} - Распарсенный объект с полями totalScore, feedback и criteria
 */
const parseAiResponse = (rawText, defaultCriteria) => {
  const DEFAULT_SCORE = 60
  const SAFE_FEEDBACK =
    'Ваше выступление сохранено, но ИИ не смог сформировать детальный текстовый отчет из-за сбоя формата.'

  let raw = String(rawText || '').trim()

  // 1. Убираем markdown-обёртки, если есть
  raw = raw
    .replace(/^```json/gi, '')
    .replace(/```$/g, '')
    .trim()

  // 2. Пытаемся найти самый первый JSON-объект по балансу скобок
  function extractFirstJsonObject(text) {
    const firstOpen = text.indexOf('{')
    if (firstOpen === -1) return null

    let depth = 0
    for (let i = firstOpen; i < text.length; i++) {
      const ch = text[i]
      if (ch === '{') depth++
      else if (ch === '}') {
        depth--
        if (depth === 0) {
          return text.substring(firstOpen, i + 1)
        }
      }
    }
    return null
  }

  const jsonCandidate = extractFirstJsonObject(raw)
  if (!jsonCandidate) {
    return {
      totalScore: DEFAULT_SCORE,
      feedback: SAFE_FEEDBACK,
      criteria: defaultCriteria,
    }
  }

  let evaluation = null

  try {
    // 3. json-repair «лечит» битый JSON
    const repairedJson = jsonrepair(jsonCandidate)
    evaluation = JSON.parse(repairedJson)
  } catch (e) {
    console.warn(
      '⚠️ Не удалось восстановить JSON через json-repair, пробуем фоллбек',
      e.message,
    )
  }

  // 4. Валидируем критерии и вычисляем средний балл на бэкенде
  if (evaluation && typeof evaluation === 'object') {
    const rawCriteria = evaluation.criteria
    const normalizedCriteria = {}
    let sum = 0
    let count = 0

    if (rawCriteria && typeof rawCriteria === 'object') {
      const targetKeys =
        defaultCriteria && Object.keys(defaultCriteria).length > 0
          ? Object.keys(defaultCriteria)
          : Object.keys(rawCriteria)

      for (const key of targetKeys) {
        const val = Number(rawCriteria[key])
        if (!Number.isNaN(val)) {
          const clamped = Math.min(100, Math.max(0, Math.round(val)))
          normalizedCriteria[key] = clamped
          sum += clamped
          count++
        } else if (defaultCriteria && typeof defaultCriteria[key] === 'number') {
          normalizedCriteria[key] = defaultCriteria[key]
        }
      }
    }

    // Если удалось распарсить хотя бы один критерий — считаем среднее
    if (count > 0) {
      const calculatedTotal = Math.round(sum / count)
      const cleanFeedback =
        typeof evaluation.feedback === 'string' && evaluation.feedback.trim()
          ? evaluation.feedback.trim()
          : SAFE_FEEDBACK

      return {
        totalScore: calculatedTotal,
        feedback: cleanFeedback,
        criteria: normalizedCriteria,
      }
    }

    // Запасной вариант для старых промтов, если criteria не вернулись, но есть totalScore
    if (typeof evaluation.totalScore === 'number' && !Number.isNaN(evaluation.totalScore)) {
      return {
        totalScore: Math.min(100, Math.max(0, Math.round(evaluation.totalScore))),
        feedback: evaluation.feedback || SAFE_FEEDBACK,
        criteria: defaultCriteria,
      }
    }
  }

  // 5. Фоллбек: вытаскиваем данные регулярками из исходного текста
  const scoreMatch = raw.match(/totalScore\s*[:=]\s*([\d.]+)/i)
  const feedbackMatch =
    raw.match(/"feedback"\s*:\s*"([^"]*)"/i) ||
    raw.match(/feedback[:=]\s*"([^"]*)"/i)

  const totalScore = scoreMatch ? parseFloat(scoreMatch[1]) : DEFAULT_SCORE
  let feedback = feedbackMatch ? feedbackMatch[1] : SAFE_FEEDBACK

  feedback = feedback
    .replace(/[«»"]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()

  return {
    totalScore: Number.isNaN(totalScore) ? DEFAULT_SCORE : Math.round(totalScore),
    feedback,
    criteria: defaultCriteria,
  }
}

export { parseAiResponse }
