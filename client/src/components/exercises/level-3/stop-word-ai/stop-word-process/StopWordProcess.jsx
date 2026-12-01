import { useEffect, useState, useRef } from 'react'
import { CiMicrophoneOn } from 'react-icons/ci'
import { TbScoreboard } from 'react-icons/tb'
import { FaStopCircle, FaPlay, FaPause } from 'react-icons/fa'

import styles from './StopWordProcess.module.css'
import ExerciseHeader from '../../../../exercise-wrapper-ai/exercise-header/ExerciseHeader'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import ExerciseChat from '../../../../exercise-wrapper-ai/exercise-chat/ExerciseChat'
import { AI_STATUS } from '../../../../../constants/exercises'

const StopWordProcess = ({
  numberRounds,
  scenario,
  messages,
  timeLimit,
  aiStatus,
  audioBlob,
  onStopRecording,
  onStartRecording,
  onFinishExercise,
  isAiThinking,
}) => {
  const [timer, setTimer] = useState(timeLimit)
  const [currentRound, setCurrentRound] = useState(0)
  const [audioUrl, setAudioUrl] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const audioRef = useRef(null)

  const userMessagesCount = messages.filter(
    (msg) => msg.role === 'user',
  ).length
  const progress = (currentRound / numberRounds) * 100

  // Безопасное выделение и очистка памяти при работе с локальными URL аудиофайлов
  useEffect(() => {
    let generatedUrl = null

    if (audioBlob && audioBlob.size > 0) {
      generatedUrl = URL.createObjectURL(audioBlob)
      setAudioUrl(generatedUrl)
    }

    return () => {
      if (generatedUrl) {
        URL.revokeObjectURL(generatedUrl)
      }
    }
  }, [audioBlob])

  useEffect(() => {
    if (userMessagesCount >= numberRounds && aiStatus === AI_STATUS.IDLE) {
      setCurrentRound(0)
    } else if (currentRound < numberRounds && aiStatus === AI_STATUS.FINISHED) {
      setCurrentRound(1)
    }
  }, [currentRound, numberRounds, aiStatus, userMessagesCount])

  // Экстренное глушение плеера при старте новой записи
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

  // Управление воспроизведением звука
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
      ? 'Монолог завершен'
      : `Раунд ${currentRound} из ${numberRounds}`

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

      {/* Единая шапка с прогресс-баром */}
      <ExerciseHeader progress={progress} progressText={progressLabel} />

      {/* Карточка-напоминание со списками ТАБУ */}
      <div className={styles.prompt_card}>
        <span className={styles.prompt_label}>Задание:</span>
        <p className={styles.prompt_text}>{scenario.task}</p>

        <div className={styles.mini_taboo_box}>
          <div className={styles.mini_taboo_row}>
            <span className={styles.mini_label}>Без паразитов:</span>
            <div className={styles.mini_badges}>
              {scenario.tabooParasites.map((word, i) => (
                <span key={i} className={styles.mini_badge_gray}>
                  {word}
                </span>
              ))}
            </div>
          </div>

          <div className={styles.mini_taboo_row}>
            <span className={styles.mini_label}>Без стоп-слов:</span>
            <div className={styles.mini_badges}>
              {scenario.tabooThemeWords.map((word, i) => (
                <span key={i} className={styles.mini_badge_red}>
                  {word}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Универсальный чат с кастомными статусами */}
      <ExerciseChat
        messages={messages}
        aiStatus={aiStatus}
        isAiThinking={isAiThinking}
        statusTexts={{
          [AI_STATUS.PROCESSING]: 'Проверка ограничений...',
          [AI_STATUS.AI_THINKING]: 'ИИ-цензор формирует отчет...',
        }}
      />

      {/* Единый подвал управления записью */}
      <ExerciseFooter>
        {aiStatus === AI_STATUS.IDLE && (
          <ExerciseButton variant="primary" onClick={onStartRecording}>
            <span>Начать рассказ</span>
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
                ? 'Проверка ограничений...'
                : 'ИИ-цензор формирует отчет...'}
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
                {isPlaying ? <FaPause size={14} /> : <FaPlay size={14} />}
                <span>
                  {isPlaying ? (
                    'Пауза'
                  ) : (
                    <>
                      Слушать<span className={styles.hide_mobile}> речь</span>
                    </>
                  )}
                </span>
              </ExerciseButton>
            )}

            <ExerciseButton
              variant="primary"
              size="sm"
              onClick={onFinishExercise}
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

export default StopWordProcess
