import { useEffect, useState } from 'react'
import { CiMicrophoneOn } from 'react-icons/ci'
import { TbScoreboard } from 'react-icons/tb'
import { FaStopCircle } from 'react-icons/fa'
import { useDispatch } from 'react-redux'

import styles from './AssociationMasterProcess.module.css'
import ExerciseHeader from '../../../../exercise-wrapper-ai/exercise-header/ExerciseHeader'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import ExerciseChat from '../../../../exercise-wrapper-ai/exercise-chat/ExerciseChat'
import { setAssociationMasterAiStatus } from '../../../../../redux/slices/ai-exercises/associationMasterSlice'
import { AI_STATUS } from '../../../../../constants/exercises'

const AssociationMasterProcess = ({
  numberRounds,
  scenario,
  messages,
  originalityProgress,
  timeLimit,
  aiStatus,
  onStopRecording,
  onStartRecording,
  onFinishDialog,
  isAiThinking,
}) => {
  const dispatch = useDispatch()
  const [timer, setTimer] = useState(timeLimit)

  const userMessagesCount = messages.filter(
    (msg) => msg.role === 'user',
  ).length
  const currentRound = userMessagesCount
  const progress = (currentRound / numberRounds) * 100

  // Переключение в финальное состояние ИИ, когда единственный раунд метафоры записан
  useEffect(() => {
    if (
      currentRound >= numberRounds &&
      aiStatus !== AI_STATUS.FINISHED
    ) {
      dispatch(setAssociationMasterAiStatus(AI_STATUS.FINISHED))
    }
  }, [currentRound, numberRounds, aiStatus, dispatch])

  // Сброс таймера при старте записи
  useEffect(() => {
    if (aiStatus === AI_STATUS.RECORDING) {
      setTimer(timeLimit)
    }
  }, [aiStatus, timeLimit])

  // Логика работы таймера
  useEffect(() => {
    let interval
    if (aiStatus === AI_STATUS.RECORDING && timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000)
    }
    if (timer === 0 && aiStatus === AI_STATUS.RECORDING) {
      onStopRecording()
    }
    return () => clearInterval(interval)
  }, [aiStatus, timer, onStopRecording])

  const progressLabel =
    currentRound >= numberRounds
      ? 'Мост построен'
      : 'Построение ассоциативной связи'

  return (
    <div className={styles.screen_running}>
      {/* Шапка: прогресс выполнения + шкала оригинальности */}
      <ExerciseHeader progress={progress} progressText={progressLabel}>
        <div className={styles.originality_container}>
          <div className={styles.originality_text}>
            Текущая оригинальность: {originalityProgress} из 100
          </div>
          <div className={styles.originality_bar_bg}>
            <div
              className={styles.originality_bar_fill}
              style={{
                width: `${Math.min(100, Math.max(0, Number(originalityProgress) || 0))}%`,
              }}
            />
          </div>
        </div>
      </ExerciseHeader>

      {/* Информер полярных понятий */}
      <div className={styles.keywords_box}>
        <span className={styles.keywords_title}>
          Логически свяжите понятия:
        </span>
        <div className={styles.keywords_list}>
          <span className={styles.keyword_badge}>{scenario.concept_A}</span>
          <span className={styles.concepts_arrow}>➔</span>
          <span className={styles.keyword_badge}>{scenario.concept_B}</span>
        </div>
      </div>

      {/* Универсальный чат с кастомными статусами */}
      <ExerciseChat
        messages={messages}
        aiStatus={aiStatus}
        isAiThinking={isAiThinking}
        statusTexts={{
          [AI_STATUS.PROCESSING]: 'Анализируем богатство речи...',
          [AI_STATUS.AI_THINKING]: 'Лингвист ищет банальные связи...',
        }}
      />

      {/* Единый подвал управления записью */}
      <ExerciseFooter>
        {aiStatus === AI_STATUS.IDLE && (
          <ExerciseButton variant="primary" onClick={onStartRecording}>
            <span>Записать ораторский мост</span>
            <CiMicrophoneOn size={24} />
          </ExerciseButton>
        )}

        {aiStatus === AI_STATUS.RECORDING && (
          <div className={styles.recording_wrapper}>
            <div className={styles.pulse_circle} />
            <span className={styles.timer_text}>{timer} сек</span>
            <button
              type="button"
              onClick={onStopRecording}
              className={styles.stop_btn}
              aria-label="Остановить запись"
            >
              <FaStopCircle size={45} />
            </button>
          </div>
        )}

        {(aiStatus === AI_STATUS.PROCESSING ||
          aiStatus === AI_STATUS.AI_THINKING) && (
          <div className={styles.status_wrapper}>
            <div className={styles.typing_dots}>
              <span />
              <span />
              <span />
            </div>
            <span className={styles.status_text}>
              {aiStatus === AI_STATUS.PROCESSING
                ? 'Анализируем богатство речи...'
                : 'Лингвист ищет банальные связи...'}
            </span>
          </div>
        )}

        {aiStatus === AI_STATUS.FINISHED && (
          <ExerciseButton variant="primary" onClick={onFinishDialog}>
            <span>Получить вердикт лингвиста</span>
            <TbScoreboard size={22} />
          </ExerciseButton>
        )}
      </ExerciseFooter>
    </div>
  )
}

export default AssociationMasterProcess
