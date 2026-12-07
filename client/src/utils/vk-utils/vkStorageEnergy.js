// utils/vk-utils/vkStorageEnergy.js
import bridge from '@vkontakte/vk-bridge'

const STORAGE_KEY = 'govorix_guest_energy'
const DEFAULT_ENERGY = 3

const getTodayString = () => new Date().toISOString().split('T')[0]

/**
 * 1. Получение актуального баланса энергии гостя из облачного хранилища ВК.
 * Автоматически выполняет ленивый сброс на 3 ед., если наступил новый день.
 * @returns {Promise<number>} Количество доступной энергии
 */
const getGuestEnergy = async () => {
  const todayStr = getTodayString()

  try {
    const response = await bridge.send('VKWebAppStorageGet', {
      keys: [STORAGE_KEY],
    })

    const rawData = response.keys?.[0]?.value

    if (rawData && rawData.trim() !== '') {
      try {
        const parsed = JSON.parse(rawData)

        // Если дата совпадает с сегодняшней и энергия — корректное число, возвращаем её
        if (
          parsed &&
          parsed.date === todayStr &&
          typeof parsed.energy === 'number' &&
          !Number.isNaN(parsed.energy)
        ) {
          return parsed.energy
        }
      } catch {
        // Если в облаке лежало старое число (например, "2" без JSON), ниже перезапишем новым форматом
      }
    }

    // Ключ отсутствует, устарел (прошлый день) или в старом формате -> сбрасываем в облаке на 3 ед.
    await setGuestEnergy(DEFAULT_ENERGY)
    return DEFAULT_ENERGY
  } catch (error) {
    console.error(
      'Ошибка чтения VK Storage, сэйф-откат на 3 ед.:',
      error,
    )
    return DEFAULT_ENERGY
  }
}

/**
 * 2. Запись обновленного баланса энергии гостя и текущей даты в облачное хранилище ВК
 * @param {number} newValue - Новое количество энергии
 * @returns {Promise<boolean>} Статус успешности операции
 */
const setGuestEnergy = async (newValue) => {
  const todayStr = getTodayString()
  const payload = JSON.stringify({
    energy: Number(newValue),
    date: todayStr,
  })

  try {
    const response = await bridge.send('VKWebAppStorageSet', {
      key: STORAGE_KEY,
      value: payload,
    })

    return !!response.result
  } catch (error) {
    console.error('Ошибка записи баланса в VK Storage:', error)
    return false
  }
}

export { setGuestEnergy, getGuestEnergy }
