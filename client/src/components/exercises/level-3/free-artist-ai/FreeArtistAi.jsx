import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import FreeArtistIdle from './free-artist-idle/FreeArtistIdle'
import FreeArtistProcess from './free-artist-process/FreeArtistProcess'
import { useSpeechSber } from '../../../../hooks/useSpeechSber'
import {
  SCREEN_STATUS,
  AI_STATUS,
} from '../../../../constants/exercises'

import {
  setFreeArtistAiStatus,
  resetFreeArtistState,
  fetchStartFreeArtist,
  fetchResponseFreeArtist,
  fetchFinishFreeArtist,
} from '../../../../redux/slices/ai-exercises/freeArtistSlice'
import ExerciseWrapper from '../../../exercise-wrapper-ai/ExerciseWrapper'
import ExerciseResult from '../../../exercise-wrapper-ai/exercise-result/ExerciseResult'

const TOTAL_ROUNDS = 1
const TIME_ROUND = 90 // 1.5 минуты на свободное развернутое выступление

const FreeArtistAi = ({ alias, isDaily }) => {
  const { startListening, stopListening, resetTranscript, audioBlob } =
    useSpeechSber()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // --- СОСТОЯНИЕ КОМПОНЕНТА ---
  const [customTopic, setCustomTopic] = useState('')
  const [screenStatus, setScreenStatus] = useState(SCREEN_STATUS.IDLE)
  // --- СОСТОЯНИЕ ИЗ REDUX ---
  const exerciseState = useSelector((state) => state.freeArtist)
  const { messages, exStatus, aiStatus, verdict } = exerciseState
  const isLoading = exStatus === 'loading'

  // Сброс состояния при размонтировании
  useEffect(() => {
    return () => {
      dispatch(resetFreeArtistState())
    }
  }, [dispatch])

  const handleStartExercise = () => {
    if (!customTopic.trim()) return
    dispatch(fetchStartFreeArtist(customTopic.trim()))
    setScreenStatus(SCREEN_STATUS.RUNNING)
  }

  const handleStartRecording = () => {
    resetTranscript()
    dispatch(setFreeArtistAiStatus(AI_STATUS.RECORDING))
    startListening()
  }

  const handleStopRecording = () => {
    if (isLoading || aiStatus === AI_STATUS.AI_THINKING) return

    stopListening((readyBlob) => {
      if (!readyBlob || readyBlob.size === 0) {
        console.warn(
          'Микрофон выдал пустой буфер в свободном художнике',
        )
        return
      }

      dispatch(setFreeArtistAiStatus(AI_STATUS.AI_THINKING))

      dispatch(
        fetchResponseFreeArtist({
          audioBlob: readyBlob,
        }),
      ).then(() => {
        resetTranscript()
      })
    })
  }

  const handleFinishDialog = () => {
    setScreenStatus(SCREEN_STATUS.FINISHED)
    dispatch(fetchFinishFreeArtist({ isDaily }))
  }

  const handleCloseExercise = () => {
    dispatch(resetFreeArtistState())
    navigate('/exercises/level3')
  }

  const handleRestartExercise = () => {
    dispatch(resetFreeArtistState())
    setCustomTopic('')
    setScreenStatus(SCREEN_STATUS.IDLE)
  }

  return (
    <ExerciseWrapper
      title="Свободный художник"
      description="Полная свобода слова: выбери свою тему, произнеси монолог или презентацию проекта и получи персональный экспертный разбор от ИИ"
      alias={alias}
    >
      {screenStatus === SCREEN_STATUS.IDLE && (
        <FreeArtistIdle
          customTopic={customTopic}
          setCustomTopic={setCustomTopic}
          onStart={handleStartExercise}
        />
      )}

      {screenStatus === SCREEN_STATUS.RUNNING && (
        <FreeArtistProcess
          numberRounds={TOTAL_ROUNDS}
          topic={customTopic}
          messages={messages}
          timeLimit={TIME_ROUND}
           audioBlob={audioBlob}
          aiStatus={aiStatus}
          onStopRecording={handleStopRecording}
          onStartRecording={handleStartRecording}
          onFinishDialog={handleFinishDialog}
          isAiThinking={isLoading}
        />
      )}

      {screenStatus === SCREEN_STATUS.FINISHED && (
        <ExerciseResult
          verdict={verdict}
          alias={alias}
          onCloseExercise={handleCloseExercise}
          onRestartExercise={handleRestartExercise}
        />
      )}
    </ExerciseWrapper>
  )
}

export default FreeArtistAi
