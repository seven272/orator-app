import axios from 'axios'

const yandexLlmClient = axios.create({
  baseURL: 'https://ai.api.cloud.yandex.net/v1',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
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
    const apiKey = process.env.YANDEX_LLM_API_KEY
    const folderId = process.env.YANDEX_FOLDER_ID

    if (!apiKey || !folderId) {
      throw new Error(
        'Не заданы YANDEX_LLM_API_KEY или YANDEX_FOLDER_ID в переменных окружения',
      )
    }

    const {
      mode = 'chat',
      maxTokens,
      temperature,
      responseFormat = null,
    } = options

    const isJudge = mode === 'judge'

    const modelName = isJudge
      ? process.env.YANDEX_MODEL_JUDGE || 'yandexgpt-5.1'
      : process.env.YANDEX_MODEL_CHAT || 'aliceai-llm'

    const modelUri = modelName.startsWith('gpt://')
      ? modelName
      : `gpt://${folderId}/${modelName}`

    const requestPayload = {
      model: modelUri,
      messages,
      max_tokens: maxTokens ?? (isJudge ? 700 : 400),
      temperature: temperature !== undefined ? temperature : isJudge ? 0.15 : 0.6,
    }

    if (responseFormat) {
      requestPayload.response_format = responseFormat
    } else if (isJudge) {
      requestPayload.response_format = { type: 'json_object' }
    }

    const response = await yandexLlmClient.post(
      '/chat/completions',
      requestPayload,
      {
        headers: {
          Authorization: `Api-Key ${apiKey}`,
          'OpenAI-Project': folderId,
          'x-data-logging-enabled': 'false',
        },
      },
    )

    const content = response.data?.choices?.[0]?.message?.content

    if (!content) {
      throw new Error('Получен пустой ответ от Yandex AI Studio')
    }

    return content
  } catch (error) {
    const apiErrorDetails = error.response?.data || error.message
    console.error('[Yandex LLM Error]:', apiErrorDetails)
    throw error
  }
}

export { sendYandexRequest }
