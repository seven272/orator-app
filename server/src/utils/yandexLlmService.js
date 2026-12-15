import axios from 'axios'

// 1. Создаем преднастроенный экземпляр axios для всех запросов к Yandex AI Studio.
// Используем OpenAI-совместимый эндпоинт Яндекса, чтобы работать со стандартным форматом messages
const yandexLlmClient = axios.create({
  baseURL: 'https://ai.api.cloud.yandex.net/v1',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  // Ограничиваем время ожидания ответа 30 секундами, чтобы запрос не вешал Express при сбоях сети
  timeout: 30000,
})
/**
 * Универсальный метод для отправки запросов в Yandex AI Studio (OpenAI-совместимый API)
 *
 * @param {Array<{role: string, content: string}>} messages - История сообщений
 * @param {Object} [options={}] - Параметры запроса
 * @param {'chat' | 'judge'} [options.mode='chat'] - Режим работы: 'chat' (оппонент) или 'judge' (судья)
 * @param {number} [options.maxTokens] - Лимит токенов ответа (по умолчанию 400 для chat, 700 для judge)
 * @param {number} [options.temperature] - Креативность (по умолчанию 0.6 для chat, 0.15 для judge)
 * @param {boolean} [options.jsonMode=false] - Включить строгий JSON-вывод (для judge включается автоматически)
 * @param {Object|null} [options.responseFormat=null] - Кастомная схема response_format, если нужна
 * @returns {Promise<string>} Текст ответа модели
 */
const sendYandexRequest = async (messages, options = {}) => {
  try {
    // 2. Читаем ключи доступа из окружения при каждом вызове,
    // чтобы не зависеть от порядка инициализации dotenv в приложении
    const apiKey = process.env.YANDEX_LLM_API_KEY
    const folderId = process.env.YANDEX_FOLDER_ID
    // Страховка на случай, если забыли прописать переменные в .env на сервере
    if (!apiKey || !folderId) {
      throw new Error(
        'Не заданы YANDEX_LLM_API_KEY или YANDEX_FOLDER_ID в переменных окружения',
      )
    }
    //3. Достаем параметры из объекта options со значениями по умолчанию
    const {
      mode = 'chat',
      maxTokens,
      temperature,
      responseFormat = null,
    } = options
    // Определяем, является ли текущий вызов финальной оценкой (судейством)
    const isJudge = mode === 'judge'
    // 4. Выбираем имя модели из .env в зависимости от задачи (с запасными значениями по умолчанию)
    const modelName = isJudge
      ? process.env.YANDEX_MODEL_JUDGE || 'yandexgpt-5.1'
      : process.env.YANDEX_MODEL_CHAT || 'aliceai-llm'
    // Собираем полный URI модели, который требует Yandex Cloud (gpt://<ID_каталога>/<имя_модели>)
    const modelUri = modelName.startsWith('gpt://')
      ? modelName
      : `gpt://${folderId}/${modelName}`

    // 5. Формируем тело запроса (payload) в формате OpenAI Chat Completions
    const requestPayload = {
      model: modelUri,
      messages,
      // Для судьи даем больше места под развернутый фидбек (700), для реплик оппонента — короче (400)
      max_tokens: maxTokens ?? (isJudge ? 700 : 400),
      // Для судьи ставим низкую температуру (0.15) для стабильности оценок,
      // для оппонента — выше (0.6), чтобы речь была живее и разнообразнее
      temperature:
        temperature !== undefined
          ? temperature
          : isJudge
            ? 0.15
            : 0.6,
    }
    // 6. Настраиваем формат ответа: если передан кастомный — берем его,
    // иначе для судьи принудительно включаем строгий JSON-режим
    if (responseFormat) {
      requestPayload.response_format = responseFormat
    } else if (isJudge) {
      requestPayload.response_format = { type: 'json_object' }
    }

    // 7. Отправляем POST-запрос на генерацию ответа
    const response = await yandexLlmClient.post(
      '/chat/completions',
      requestPayload,
      {
        headers: {
          // Авторизация по статическому API-ключу сервисного аккаунта Яндекса
          Authorization: `Api-Key ${apiKey}`,
          // Указываем каталог, в рамках которого идет тарификация запроса
          'OpenAI-Project': folderId,
          // Отключаем логирование запросов на стороне Яндекса для конфиденциальности данных пользователей
          'x-data-logging-enabled': 'false',
        },
      },
    )

    // 8. Извлекаем текстовый ответ первого (и единственного) варианта генерации
    const content = response.data?.choices?.[0]?.message?.content

    // Если API вернуло 200 OK, но текст пустой — считаем это ошибкой
    if (!content) {
      throw new Error('Получен пустой ответ от Yandex AI Studio')
    }

    return content
  } catch (error) {
    // 9. Логируем детальную причину сбоя (ответ от Яндекса или сетевую ошибку) и пробрасываем выше в контроллер
    const apiErrorDetails = error.response?.data || error.message
    console.error('[Yandex LLM Error]:', apiErrorDetails)
    throw error
  }
}

export { sendYandexRequest }
