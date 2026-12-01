import { useEffect, useState } from 'react'
import { CiMicrophoneOn } from 'react-icons/ci'
import { TbScoreboard } from 'react-icons/tb'
import { FaStopCircle } from 'react-icons/fa'
import { useDispatch } from 'react-redux'

import styles from './AlibiProcess.module.css'
import ExerciseHeader from '../../../../exercise-wrapper-ai/exercise-header/ExerciseHeader'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import ExerciseChat from '../../../../exercise-wrapper-ai/exercise-chat/ExerciseChat'
import { setAlibiAiStatus } from '../../../../../redux/slices/ai-exercises/alibiSlice'
import { AI_STATUS } from '../../../../../constants/exercises'

const AlibiProcess = ({
  numberRounds,
  messages,
  credibilityProgress,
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

  useEffect(() => {
    if (
      currentRound >= numberRounds &&
      aiStatus !== AI_STATUS.FINISHED
    ) {
      dispatch(setAlibiAiStatus(AI_STATUS.FINISHED))
    }
  }, [currentRound, numberRounds, aiStatus, dispatch])

  // Сброс таймера при новом раунде записи
  useEffect(() => {
    if (aiStatus === AI_STATUS.RECORDING) {
      setTimer(timeLimit)
    }
  }, [aiStatus, timeLimit])

  // Таймер раунда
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
      ? 'Допрос окончен'
      : `Вопрос ${currentRound + 1} из ${numberRounds}`

  return (
    <div className={styles.screen_running}>
      {/* Шапка: прогресс вопросов + шкала доверия следователя */}
      <ExerciseHeader progress={progress} progressText={progressLabel}>
        <div className={styles.credibility_container}>
          <div className={styles.credibility_text}>
            Доверие следователя: {credibilityProgress} из 100
          </div>
          <div className={styles.credibility_bar_bg}>
            <div
              className={styles.credibility_bar_fill}
              style={{
                width: `${Math.min(100, Math.max(0, Number(credibilityProgress) || 0))}%`,
              }}
            />
          </div>
        </div>
      </ExerciseHeader>

      {/* Универсальный чат диалога */}
      <ExerciseChat
        messages={messages}
        aiStatus={aiStatus}
        isAiThinking={isAiThinking}
        statusTexts={{
          [AI_STATUS.AI_THINKING]: 'Прокурор изучает показания...',
        }}
      />

      {/* Единый подвал */}
      <ExerciseFooter>
        {aiStatus === AI_STATUS.IDLE && (
          <ExerciseButton variant="primary" onClick={onStartRecording}>
            <span>Нажмите, чтобы ответить</span>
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
                ? 'Обработка речи...'
                : 'Прокурор изучает показания...'}
            </span>
          </div>
        )}

        {aiStatus === AI_STATUS.FINISHED && (
          <ExerciseButton variant="primary" onClick={onFinishDialog}>
            <span>Выслушать вердикт судьи</span>
            <TbScoreboard size={22} />
          </ExerciseButton>
        )}
      </ExerciseFooter>
    </div>
  )
}

export default AlibiProcess
