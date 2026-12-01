import { useEffect, useState, useRef } from 'react'
import { CiMicrophoneOn } from 'react-icons/ci'
import { TbScoreboard } from 'react-icons/tb'
import { FaStopCircle, FaPlay, FaPause } from 'react-icons/fa'

import styles from './HistoricalProcess.module.css'
import ExerciseHeader from '../../../../exercise-wrapper-ai/exercise-header/ExerciseHeader'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import ExerciseChat from '../../../../exercise-wrapper-ai/exercise-chat/ExerciseChat'
import { AI_STATUS } from '../../../../../constants/exercises'

const HistoricalProcess = ({
  numberRounds,
  messages,
  timeLimit,
  aiStatus,
  audioBlob,
  onStopRecording,
  onStartRecording,
  onFinishHistorical,
  isAiThinking,
}) => {
  const [timer, setTimer] = useState(timeLimit)
  const [audioUrl, setAudioUrl] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)

  const audioRef = useRef(null)
  const currentRound = messages.filter(
    (msg) => msg.role === 'user',
  ).length
  const progress = (currentRound / numberRounds) * 100

  // Создание локальной ссылки на аудиозапись
  useEffect(() => {
    if (audioBlob && audioBlob.size > 0) {
      const url = URL.createObjectURL(audioBlob)
      setAudioUrl(url)
      return () => URL.revokeObjectURL(url)
    }
  }, [audioBlob])

  // Сброс таймера и плеера при старте новой записи
  useEffect(() => {
    if (aiStatus === AI_STATUS.RECORDING) {
      setTimer(timeLimit)
      setAudioUrl(null)
      setIsPlaying(false)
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

  // Управление плеером
  const togglePlayAudio = () => {
    if (!audioRef.current) return

    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      audioRef.current.play()
      setIsPlaying(true)
    }
  }

  const currentProgress =
    aiStatus === AI_STATUS.FINISHED ? 100 : progress

  return (
    <div className={styles.screen_running}>
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={() => setIsPlaying(false)}
          style={{ display: 'none' }}
        />
      )}

      {/* Единая шапка прогресса */}
      <ExerciseHeader
        progress={currentProgress}
        progressText={`Раунд 1 из ${numberRounds}`}
      />

      {/* Универсальный чат с кастомными статусами */}
      <ExerciseChat
        messages={messages}
        aiStatus={aiStatus}
        isAiThinking={isAiThinking}
        statusTexts={{
          [AI_STATUS.PROCESSING]: 'Распознавание Yandex SpeechKit...',
          [AI_STATUS.AI_THINKING]: 'Профессор риторики оценивает смысл...',
        }}
      />

      {/* Единый подвал с адаптивными кнопками финала */}
      <ExerciseFooter>
        {aiStatus === AI_STATUS.IDLE && (
          <ExerciseButton variant="primary" onClick={onStartRecording}>
            <span>Начать речь</span>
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
                ? 'Распознавание Yandex SpeechKit...'
                : 'Профессор риторики оценивает смысл...'}
            </span>
          </div>
        )}

        {aiStatus === AI_STATUS.FINISHED && (
          <div className={styles.finished_actions_group}>
            {audioUrl && (
              <ExerciseButton
                variant="outline"
                size="sm"
                fullWidth={false}
                active={isPlaying}
                onClick={togglePlayAudio}
                className={styles.listen_btn}
                title={isPlaying ? 'Пауза' : 'Прослушать свою речь'}
              >
                {isPlaying ? <FaPause size={14} /> : <FaPlay size={14} />}
                <span>
                  {isPlaying ? (
                    'Пауза'
                  ) : (
                    <>
                      Слушать<span className={styles.hide_mobile}> запись</span>
                    </>
                  )}
                </span>
              </ExerciseButton>
            )}

            <ExerciseButton
              variant="primary"
              size="sm"
              onClick={onFinishHistorical}
              className={styles.finish_btn}
            >
              <span>Анализ ИИ</span>
              <TbScoreboard size={19} />
            </ExerciseButton>
          </div>
        )}
      </ExerciseFooter>
    </div>
  )
}

export default HistoricalProcess
