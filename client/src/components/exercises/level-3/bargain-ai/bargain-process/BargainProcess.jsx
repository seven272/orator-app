import { useEffect, useState } from 'react'
import { CiMicrophoneOn } from 'react-icons/ci'
import { TbScoreboard } from 'react-icons/tb'
import { FaStopCircle } from 'react-icons/fa'
import { useDispatch } from 'react-redux'

import styles from './BargainProcess.module.css'
import ExerciseHeader from '../../../../exercise-wrapper-ai/exercise-header/ExerciseHeader'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import ExerciseChat from '../../../../exercise-wrapper-ai/exercise-chat/ExerciseChat'
import { setBargainAiStatus } from '../../../../../redux/slices/ai-exercises/bargainSlice'
import { AI_STATUS } from '../../../../../constants/exercises'

const BargainProcess = ({
  numberRounds,
  messages,
  currentPrice,
  targetPrice,
  situation,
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

  // Гарантируем числовой тип данных для корректной работы математики и .toLocaleString()
  const safeCurrentPrice = Number(currentPrice) || 0
  const safeTargetPrice = Number(targetPrice) || 0
  const safeInitialPrice =
    Number(situation?.initial_price) || safeCurrentPrice

  const totalDiscountRange = safeInitialPrice - safeTargetPrice
  const currentDiscountGiven = safeInitialPrice - safeCurrentPrice

  const priceBarProgress =
    totalDiscountRange > 0
      ? Math.min(
          Math.max(
            (currentDiscountGiven / totalDiscountRange) * 100,
            0,
          ),
          100,
        )
      : 0

  useEffect(() => {
    const isPriceTargetReached =
      safeCurrentPrice > 0 && safeCurrentPrice <= safeTargetPrice
    const isRoundsLimitReached = currentRound >= numberRounds

    if (
      (isRoundsLimitReached || isPriceTargetReached) &&
      aiStatus === AI_STATUS.IDLE
    ) {
      dispatch(setBargainAiStatus(AI_STATUS.FINISHED))
    }
  }, [
    currentRound,
    numberRounds,
    safeCurrentPrice,
    safeTargetPrice,
    aiStatus,
    dispatch,
  ])

  useEffect(() => {
    if (aiStatus === AI_STATUS.RECORDING) {
      setTimer(timeLimit)
    }
  }, [aiStatus, timeLimit])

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
    safeCurrentPrice > 0 && safeCurrentPrice <= safeTargetPrice
      ? 'Идеальная цена достигнута!'
      : currentRound >= numberRounds
        ? 'Торг окончен'
        : `Раунд торга ${currentRound + 1} из ${numberRounds}`

  return (
    <div className={styles.screen_running}>
      {/* Шапка: раунды торга + шкала снижения цены */}
      <ExerciseHeader progress={roundProgress} progressText={progressLabel}>
        <div className={styles.price_container}>
          <div className={styles.price_text}>
            Текущая цена: {safeCurrentPrice.toLocaleString()} ₽ (Цель:{' '}
            {safeTargetPrice.toLocaleString()} ₽)
          </div>
          <div className={styles.price_bar_bg}>
            <div
              className={styles.price_bar_fill}
              style={{ width: `${priceBarProgress}%` }}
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
          [AI_STATUS.PROCESSING]: 'Обработка вашей речи...',
          [AI_STATUS.AI_THINKING]: 'Продавец обдумывает скидку...',
        }}
      />

      {/* Единый подвал */}
      <ExerciseFooter>
        {aiStatus === AI_STATUS.IDLE && (
          <ExerciseButton variant="primary" onClick={onStartRecording}>
            <span>Сбить цену (запись ответа)</span>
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
                ? 'Обработка вашей речи...'
                : 'Продавец обдумывает скидку...'}
            </span>
          </div>
        )}

        {aiStatus === AI_STATUS.FINISHED && (
          <ExerciseButton variant="primary" onClick={onFinishDialog}>
            <span>Узнать решение по сделке</span>
            <TbScoreboard size={22} />
          </ExerciseButton>
        )}
      </ExerciseFooter>
    </div>
  )
}

export default BargainProcess
