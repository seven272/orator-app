import React from 'react'

const isEvenId = (id) => {
  if (!id || typeof id !== 'string') return true
  return id.charCodeAt(id.length - 1) % 2 === 0
}

export const formatFeedEvent = (event, styles = {}) => {
  if (!event) return null

  const name = event.author?.displayName || 'Спикер'
  const target = event.meta?.eventTargetName || ''
  const meta = event.meta || {}

  switch (event.type) {
    case 'RANK_UP':
      return {
        icon: '🎙️',
        shortText: `🎙️ ${name} взял ранг ${meta.newRank || 'Спикера'}!`,
        richContent: (
          <>
            взял новый ораторский ранг:{' '}
            <span className={styles.highlight_rank}>
              {meta.newRank || 'Спикер'}
            </span>
            !
          </>
        ),
      }

    case 'LEVEL_UP':
      return {
        icon: '🆙',
        shortText: `🆙 ${name} достиг ${meta.newLevel || '2'} уровня!`,
        richContent: (
          <>
            прокачал свои навыки, теперь он оратор{' '}
            <span className={styles.highlight_rank}>
              {meta.newLevel || '2'}
            </span>
            !
          </>
        ),
      }

    case 'CHALLENGE_DONE':
      return {
        icon: '🔥',
        shortText: `🔥 ${name} сдал челлендж: «${target}»`,
        richContent: (
          <>
            успешно выполнил боевой челлендж{' '}
            <span className={styles.highlight_challenge}>
              «{target}»
            </span>
            !
          </>
        ),
      }

    case 'COURSE_STARTED':
      return {
        icon: '🚀',
        shortText: `🚀 ${name} начал прохождение интенсива: «${target}»`,
        richContent: (
          <>
            принял вызов и начал прохождение курса{' '}
            <span className={styles.highlight_rank}>
              «{target}»
            </span>
            ! Удачи в обучении!
          </>
        ),
      }

    case 'COURSE_COMPLETED':
      return {
        icon: '📜',
        shortText: `📜 ${name} успешно завершил курс: «${target}»`,
        richContent: (
          <>
            полностью прошел курс{' '}
            <span className={styles.highlight_challenge}>
              «{target}»
            </span>{' '}
            и перевел навыки оратора на новый уровень!
          </>
        ),
      }

    case 'SHOP_PURCHASE':
      return {
        icon: '💰',
        shortText: `💰 ${name} купил «${target}» в магазине оратора!`,
        richContent: (
          <>
            приобрел{' '}
            <span className={styles.highlight_premium}>
              «{target}»
            </span>{' '}
            в магазине оратора! Качаем стиль вместе с речью!
          </>
        ),
      }

    case 'PREMIUM_BUY':
      return {
        icon: '👑',
        shortText: `👑 ${name} перешел на Premium-статус!`,
        richContent: (
          <span className={styles.highlight_premium}>
            активировал Premium-статус и открыл ИИ-тренажеры!
          </span>
        ),
      }

    case 'STREAK_WEEK':
      return {
        icon: '⚡',
        shortText: `⚡ ${name} тренируется ${meta.streakDays || 7} дней подряд!`,
        richContent: (
          <>
            занимается в тренажерах уже{' '}
            <span className={styles.highlight_streak}>
              {meta.streakDays || 7} дней подряд
            </span>
            ! Ударный темп!
          </>
        ),
      }

    case 'EXERCISE_TOP_SCORE':
      return {
        icon: '🎯',
        shortText: `🎯 ${name} набрал рекордные ${meta.score} баллов ИИ!`,
        richContent: (
          <>
            показал блестящий результат в тренажере{' '}
            <span className={styles.highlight_rank}>
              «{meta.exerciseTitle}»
            </span>
            , набрав{' '}
            <span className={styles.highlight_score}>
              {meta.score} из 100 баллов
            </span>{' '}
            от ИИ!
          </>
        ),
      }

    case 'EXERCISE_MILESTONE':
      return {
        icon: '🏆',
        shortText: `🏆 ${name} выполнил тренажер в ${meta.completionsCount}-й раз!`,
        richContent: (
          <>
            проявил похвальное упорство и завершил тренажер{' '}
            <span className={styles.highlight_challenge}>
              «{meta.exerciseTitle}»
            </span>{' '}
            уже в{' '}
            <span className={styles.highlight_streak}>
              {meta.completionsCount}-й раз
            </span>
            !
          </>
        ),
      }

    case 'ACHIEVEMENT_UNLOCKED':
      return {
        icon: '🏅',
        shortText: `🏅 ${name} получил ачивку: «${target}»`,
        richContent: (
          <>
            заслужил почетное достижение:{' '}
            <span className={styles.highlight_premium}>
              «{target}»
            </span>
            ! Легендарно!
          </>
        ),
      }

    case 'WEEKLY_PRIZE':
      return {
        icon: '🎁',
        shortText: `🎁 ${name} выиграл приз «${target}»!`,
        richContent: (
          <>
            выиграл приз недели:{' '}
            <span className={styles.highlight_premium}>
              «{target}»
            </span>
            . Заслуженная награда!
          </>
        ),
      }

    case 'LIVE_DUEL': {
      const duelName = target || 'Голосовой баттл'
      return {
        icon: '⚔️',
        shortText: `⚔️ ${name} поучаствовал в «${duelName}»!`,
        richContent: (
          <>
            завершил{' '}
            <span className={styles.highlight_rank}>
              «{duelName}»
            </span>
            .
            {isEvenId(event.id)
              ? ' Слава ораторам! Прокачивайте харизму.'
              : ' Жаркий поединок аргументов подошел к концу!'}
          </>
        ),
      }
    }

    default:
      return {
        icon: '📢',
        shortText: `📢 Новая активность в комьюнити Govorix!`,
        richContent: 'проявляет активность в приложении Govorix',
      }
  }
}
