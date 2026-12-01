import { useEffect, useState } from 'react'
import { CiMicrophoneOn } from 'react-icons/ci'
import { TbScoreboard } from 'react-icons/tb'
import { FaStopCircle } from 'react-icons/fa'
import { useDispatch } from 'react-redux'

import styles from './MetaphorProcess.module.css'
import ExerciseHeader from '../../../../exercise-wrapper-ai/exercise-header/ExerciseHeader'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import ExerciseChat from '../../../../exercise-wrapper-ai/exercise-chat/ExerciseChat'
import { setMetaphorAiStatus } from '../../../../../redux/slices/ai-exercises/metaphorSlice'
import { AI_STATUS } from '../../../../../constants/exercises'

const MetaphorProcess = ({
  numberRounds,
  messages,
  understanding,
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
  const roundProgress = (currentRound / numberRounds) * 100

  // Гарантируем числовое значение шкалы понимания ИИ
  const safeUnderstanding = Number(understanding) || 0

  useEffect(() => {
    const isRoundsLimitReached = currentRound >= numberRounds
    const isFullyUnderstood = safeUnderstanding >= 95

    if (
      (isRoundsLimitReached || isFullyUnderstood) &&
      aiStatus === AI_STATUS.IDLE
    ) {
      dispatch(setMetaphorAiStatus(AI_STATUS.FINISHED))
    }
  }, [currentRound, numberRounds, safeUnderstanding, aiStatus, dispatch])

  // Сброс таймера раунда при старте записи
  useEffect(() => {
    if (aiStatus === AI_STATUS.RECORDING) {
      setTimer(timeLimit)
    }
  }, [aiStatus, timeLimit])

  // Логика таймера обратного отсчета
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
    safeUnderstanding >= 95
      ? 'Термин успешно объяснен!'
      : currentRound >= numberRounds
        ? 'Попытки исчерпаны'
        : `Раунд объяснения ${currentRound + 1} из ${numberRounds}`

  return (
    <div className={styles.screen_running}>
      {/* Шапка: раунды объяснения + шкала понимания собеседника */}
      <ExerciseHeader progress={roundProgress} progressText={progressLabel}>
        <div className={styles.understanding_container}>
          <div className={styles.understanding_text}>
            Понимание собеседника: {safeUnderstanding}%
          </div>
          <div className={styles.understanding_bar_bg}>
            <div
              className={styles.understanding_bar_fill}
              style={{
                width: `${Math.min(100, Math.max(0, safeUnderstanding))}%`,
              }}
            />
          </div>
        </div>
      </ExerciseHeader>

      {/* Универсальный чат диалога с кастомными статусами */}
      <ExerciseChat
        messages={messages}
        aiStatus={aiStatus}
        isAiThinking={isAiThinking}
        statusTexts={{
          [AI_STATUS.PROCESSING]: 'Анализ простоты вашей речи...',
          [AI_STATUS.AI_THINKING]:
            'Собеседник пытается сопоставить образы...',
        }}
      />

      {/* Единый подвал управления записью */}
      <ExerciseFooter>
        {aiStatus === AI_STATUS.IDLE && (
          <ExerciseButton variant="primary" onClick={onStartRecording}>
            <span>Подобрать метафору (запись)</span>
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
                ? 'Анализ простоты вашей речи...'
                : 'Собеседник пытается сопоставить образы...'}
            </span>
          </div>
        )}

        {aiStatus === AI_STATUS.FINISHED && (
          <ExerciseButton variant="primary" onClick={onFinishDialog}>
            <span>Посмотреть оценку риторики</span>
            <TbScoreboard size={22} />
          </ExerciseButton>
        )}
      </ExerciseFooter>
    </div>
  )
}

export default MetaphorProcess
