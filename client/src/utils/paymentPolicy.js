export const DEFAULT_PAYMENT_RULES = {
  web: 'yookassa',
  vk_web: 'yookassa',
  vk_native_mobile: 'vk_votes',
  telegram: 'info_only',
  rustore: 'info_only',
}

const RESTRICTION_MESSAGES = {
  vk_native_mobile:
    'Оформление Premium статуса недоступно.',
  telegram:
    'Оформление подписки временно недоступно внутри Telegram Mini App. Вы можете активировать доступ в веб-версии Govorix — после этого статус автоматически синхронизируется с вашим аккаунтом.',
  rustore:
    'Оформление подписки временно недоступно в этой сборке приложения. Вы можете активировать доступ в веб-версии Govorix — после этого статус автоматически обновится в профиле.',
  default:
    'Оформление подписки временно недоступно на данном устройстве. Попробуйте открыть веб-версию сервиса на компьютере.',
}

const EVENT_TICKET_RESTRICTION_MESSAGES = {
  vk_native_mobile:
    'Оплата билета на мероприятие недоступна в мобильном приложении ВК. Вы можете оформить билет в веб-версии Govorix (на сайте или в десктопной версии ВК) — он автоматически отобразится в вашем аккаунте.',
  telegram:
    'Оплата билета временно недоступна внутри Telegram Mini App. Вы можете оформить билет в веб-версии Govorix — после этого он автоматически синхронизируется с вашим аккаунтом.',
  rustore:
    'Оплата билета временно недоступна в этой сборке приложения. Вы можете оформить билет в веб-версии Govorix — после этого он автоматически появится в вашем профиле.',
  default:
    'Оплата билета временно недоступна на данном устройстве. Попробуйте открыть веб-версию сервиса на компьютере.',
}

/**
 * Преобразует правила из БД и текущий platformKey в удобные флаги для модалок и кнопок
 * @param {string} platformKey - Ключ платформы ('web' | 'vk_web' | 'vk_native_mobile' | 'telegram' | 'rustore')
 * @param {Object|null} rulesFromStore - Правила оплаты из Redux store
 * @param {'subscription'|'event_ticket'} context - Контекст покупки для выбора текста ограничения
 */
export const resolvePaymentPolicy = (
  platformKey = 'web',
  rulesFromStore = null,
  context = 'subscription',
) => {
  const rules = {
    ...DEFAULT_PAYMENT_RULES,
    ...(rulesFromStore || {}),
  }

  const activeRule = rules[platformKey] || 'yookassa'

  const canUseYookassa = activeRule === 'yookassa' || activeRule === 'both'
  const canUseVkVotes = activeRule === 'vk_votes' || activeRule === 'both'
  const isPaymentRestricted =
    activeRule === 'info_only' || (!canUseYookassa && !canUseVkVotes)

  const messagesMap =
    context === 'event_ticket'
      ? EVENT_TICKET_RESTRICTION_MESSAGES
      : RESTRICTION_MESSAGES

  return {
    platformKey,
    activeRule,
    canUseYookassa,
    canUseVkVotes,
    isPaymentRestricted,
    restrictionMessage: messagesMap[platformKey] || messagesMap.default,
  }
}
