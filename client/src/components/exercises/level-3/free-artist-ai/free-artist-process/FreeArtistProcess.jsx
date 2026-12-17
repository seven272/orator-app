import { useEffect, useState, useRef } from 'react'
import { CiMicrophoneOn } from 'react-icons/ci'
import { FaStopCircle, FaPlay, FaPause } from 'react-icons/fa'
import { TbScoreboard } from 'react-icons/tb'
import { useDispatch } from 'react-redux'

import styles from './FreeArtistProcess.module.css'
import ExerciseHeader from '../../../../exercise-wrapper-ai/exercise-header/ExerciseHeader'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import ExerciseChat from '../../../../exercise-wrapper-ai/exercise-chat/ExerciseChat'
import { setFreeArtistAiStatus } from '../../../../../redux/slices/ai-exercises/freeArtistSlice'
import { AI_STATUS } from '../../../../../constants/exercises'

const FreeArtistProcess = ({
  numberRounds,
  topic,
  messages,
  timeLimit,
  aiStatus,
  audioBlob,
  onStopRecording,
  onStartRecording,
  onFinishDialog,
  isAiThinking,
}) => {
  const dispatch = useDispatch()
  const audioRef = useRef(null)
  const [timer, setTimer] = useState(timeLimit)
  const [audioUrl, setAudioUrl] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)

  const userMessagesCount = messages.filter(
    (msg) => msg.role === 'user',
  ).length
  const currentRound = userMessagesCount
  const progress = (currentRound / numberRounds) * 100

  useEffect(() => {
    if (audioBlob && audioBlob.size > 0) {
      const url = URL.createObjectURL(audioBlob)
      setAudioUrl(url)
      return () => URL.revokeObjectURL(url)
    }
  }, [audioBlob])

  // Автоматический переход в статус завершения речевого раунда
  useEffect(() => {
    if (
      currentRound >= numberRounds &&
      aiStatus !== AI_STATUS.FINISHED
    ) {
      dispatch(setFreeArtistAiStatus(AI_STATUS.FINISHED))
    }
  }, [currentRound, numberRounds, aiStatus, dispatch])

  // Инициализация таймера при старте записи
  useEffect(() => {
    if (aiStatus === AI_STATUS.RECORDING) {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      }
      setTimer(timeLimit)
      setAudioUrl(null)
      setIsPlaying(false)
    }
  }, [aiStatus, timeLimit])

  // Логика работы обратного отсчета времени монолога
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

  const progressLabel =
    currentRound >= numberRounds
      ? 'Речь успешно записана'
      : 'Идет запись вашего монолога...'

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

      {/* Единая шапка прогресса (с минимальным стартовым заполнением 15%) */}
      <ExerciseHeader
        progress={progress || 15}
        progressText={progressLabel}
      />

      {/* Информер кастомной темы выступления */}
      <div className={styles.keywords_box}>
        <span className={styles.keywords_title}>
          Тема текущего выступления:
        </span>
        <div className={styles.keywords_list}>
          <span className={styles.keyword_badge}>{topic}</span>
        </div>
      </div>

      {/* Универсальный чат с кастомными статусами */}
      <ExerciseChat
        messages={messages}
        aiStatus={aiStatus}
        isAiThinking={isAiThinking}
        statusTexts={{
          [AI_STATUS.PROCESSING]: 'Слушаем ваше выступление...',
          [AI_STATUS.AI_THINKING]: 'ИИ анализирует структуру речи...',
        }}
      />

      {/* Единый подвал управления записью */}
      <ExerciseFooter>
        {aiStatus === AI_STATUS.IDLE && (
          <ExerciseButton
            variant="primary"
            onClick={onStartRecording}
          >
            <span>Начать выступление</span>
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
                ? 'Слушаем ваше выступление...'
                : 'ИИ анализирует структуру речи...'}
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
              >
                {isPlaying ? (
                  <FaPause size={14} />
                ) : (
                  <FaPlay size={14} />
                )}
                <span>
                  {isPlaying ? (
                    'Пауза'
                  ) : (
                    <>
                      Слушать
                      <span className={styles.hide_mobile}>
                        {' '}
                        речь
                      </span>
                    </>
                  )}
                </span>
              </ExerciseButton>
            )}

            <ExerciseButton
              variant="primary"
              size="sm"
              onClick={onFinishDialog}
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

export default FreeArtistProcess
