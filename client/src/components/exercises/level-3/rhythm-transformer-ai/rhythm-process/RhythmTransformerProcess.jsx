import { useEffect, useState } from 'react'
import { CiMicrophoneOn } from 'react-icons/ci'
import { TbScoreboard } from 'react-icons/tb'
import { FaStopCircle } from 'react-icons/fa'

import styles from './RhythmTransformerProcess.module.css'
import ExerciseHeader from '../../../../exercise-wrapper-ai/exercise-header/ExerciseHeader'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import { AI_STATUS } from '../../../../../constants/exercises'

const RhythmTransformerProcess = ({
  numberRounds,
  scenario,
  currentText,
  articulationProgress,
  timeLimit,
  aiStatus,
  onStopRecording,
  onStartRecording,
  onFinishDialog,
}) => {
  const [timer, setTimer] = useState(timeLimit)

  // Вычисляем текущий раунд на основе текстовых итераций
  const currentRound =
    scenario.round_1 === currentText
      ? 0
      : scenario.round_2 === currentText
        ? 1
        : 2
  const progress =
    aiStatus === AI_STATUS.FINISHED ? 100 : (currentRound / numberRounds) * 100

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
    aiStatus === AI_STATUS.FINISHED
      ? 'Чтение завершено'
      : `Уровень усложнения ${currentRound + 1} из ${numberRounds}`

  return (
    <div className={styles.screen_running}>
      {/* Шапка: уровень усложнения + шкала четкости артикуляции */}
      <ExerciseHeader progress={progress} progressText={progressLabel}>
        <div className={styles.articulation_container}>
          <div className={styles.articulation_text}>
            Четкость артикуляции: {articulationProgress}%
          </div>
          <div className={styles.articulation_bar_bg}>
            <div
              className={styles.articulation_bar_fill}
              style={{
                width: `${Math.min(100, Math.max(0, Number(articulationProgress) || 0))}%`,
              }}
            />
          </div>
        </div>
      </ExerciseHeader>

      {/* Информер фокуса контроля букв */}
      <div className={styles.target_box}>
        <span className={styles.target_title}>
          Фокус дикционного контроля:
        </span>
        <p className={styles.target_text}>{scenario.prosecutor_focus}</p>
      </div>

      {/* Интерактивный блок для чтения с экрана */}
      <div className={styles.text_display_container}>
        <div
          className={`${styles.speech_card} ${aiStatus === AI_STATUS.RECORDING ? styles.speech_card_active : ''}`}
        >
          <p className={styles.speech_text_to_read}>
            {aiStatus === AI_STATUS.FINISHED
              ? 'Все раунды успешно прочитаны. Нажмите на кнопку ниже, чтобы отправить запись ИИ-логопеду на детальный буквенный аудит.'
              : currentText}
          </p>
        </div>
      </div>

      {/* Единый подвал контроля записи */}
      <ExerciseFooter>
        {aiStatus === AI_STATUS.IDLE && (
          <ExerciseButton variant="primary" onClick={onStartRecording}>
            <span>Прочитать раунд</span>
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
                ? 'Сканируем слоги...'
                : 'Метроном перестраивает ритм...'}
            </span>
          </div>
        )}

        {aiStatus === AI_STATUS.FINISHED && (
          <ExerciseButton variant="primary" onClick={onFinishDialog}>
            <span>Получить разбор логопеда</span>
            <TbScoreboard size={22} />
          </ExerciseButton>
        )}
      </ExerciseFooter>
    </div>
  )
}

export default RhythmTransformerProcess
