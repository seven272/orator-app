import { useRef, useEffect } from 'react'
import { RiRobot2Fill } from 'react-icons/ri'
import { AI_STATUS } from '../../../constants/exercises'
import styles from './ExerciseChat.module.css'

const DEFAULT_STATUS_TEXTS = {
  [AI_STATUS.IDLE]: 'Жду вашего слова...',
  [AI_STATUS.RECORDING]: 'Слушаю вас...',
  [AI_STATUS.PROCESSING]: 'Расшифровываю запись...',
  [AI_STATUS.AI_THINKING]: 'Готовлю ответ...',
}

const ExerciseChat = ({
  messages = [],
  aiStatus,
  isAiThinking,
  statusTexts = {},
}) => {
  const chatEndRef = useRef(null)

  const mergedTexts = {
    ...DEFAULT_STATUS_TEXTS,
    ...statusTexts,
  }

  // Автопрокрутка чата при новых сообщениях или смене статуса
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isAiThinking, aiStatus])

  const renderAiStatusText = () => {
    const text = mergedTexts[aiStatus]
    if (!text) return null

    switch (aiStatus) {
      case AI_STATUS.IDLE:
        return <span className={styles.status_fade}>{text}</span>
      case AI_STATUS.RECORDING:
        return <span className={styles.status_active}>{text}</span>
      case AI_STATUS.PROCESSING:
        return <span className={styles.status_loading}>{text}</span>
      case AI_STATUS.AI_THINKING:
        return <div className={styles.typing_dots_small}>{text}</div>
      default:
        return <span>{text}</span>
    }
  }

  return (
    <div className={styles.chat_container}>
      {messages.map((msg, i) => (
        <div
          key={i}
          className={`${styles.bubble} ${styles[msg.role] || ''}`}
        >
          {msg.text}
        </div>
      ))}

      {/* Постоянный блок ИИ (виден всегда, пока упражнение не завершено) */}
      {aiStatus !== AI_STATUS.FINISHED && (
        <div className={styles.ai_wrapper}>
          <div className={styles.ai_avatar_wrapper}>
            <RiRobot2Fill className={styles.ai_icon} />
            {(aiStatus === AI_STATUS.RECORDING ||
              aiStatus === AI_STATUS.AI_THINKING) && (
              <div className={styles.pulse_dot} />
            )}
          </div>

          <div
            className={`${styles.bubble} ${styles.ai} ${styles.status_bubble}`}
          >
            {renderAiStatusText()}
          </div>
        </div>
      )}

      <div ref={chatEndRef} />
    </div>
  )
}

export default ExerciseChat
