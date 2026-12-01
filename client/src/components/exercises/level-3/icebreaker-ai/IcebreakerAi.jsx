import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import aiIcebreakerScenarios from '../../../../assets/data/exercises/level3/ai-icebreaker/icebreakerScenarios'
import { getRandomObjTask } from '../../../../assets/data/exercises/utils/getRandomObjTask'
import IcebreakerIdle from './icebreaker-idle/IcebreakerIdle'
import IcebreakerProcess from './icebreaker-process/IcebreakerProcess'
import { useSpeechSber } from '../../../../hooks/useSpeechSber'
import Spinner from '../../../../UI/spinner/Spinner'
import {
  SCREEN_STATUS,
  AI_STATUS,
} from '../../../../constants/exercises'

import {
  setIcebreakerAiStatus,
  resetIcebreakerState,
  fetchStartIcebreaker,
  fetchResponseIcebreaker,
  fetchFinishIcebreaker,
} from '../../../../redux/slices/ai-exercises/icebreakerSlice'
// новый импорт
import ExerciseWrapper from '../../../exercise-wrapper-ai/ExerciseWrapper'
import ExerciseResult from '../../../exercise-wrapper-ai/exercise-result/ExerciseResult'

const TOTAL_ROUNDS = 5
const TIME_ROUND = 20

const IcebreakerAi = ({ alias = 'ai-icebreaker', isDaily }) => {
  const { startListening, stopListening, resetTranscript } =
    useSpeechSber()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // --- СОСТОЯНИЕ КОМПОНЕНТА (ТОЛЬКО UI-состояние) ---
  const [randomSituation, setRandomSituation] = useState(null)
  const [poolSituation, setPoolSituation] = useState([])
  const [screenStatus, setScreenStatus] = useState(SCREEN_STATUS.IDLE)

  // --- СОСТОЯНИЕ ИЗ REDUX (ГЛОБАЛЬНОЕ) ---
  const exerciseState = useSelector((state) => state.icebreaker)
  const { messages, exStatus, aiStatus, warmth, verdict } = exerciseState
  const isLoading = exStatus === 'loading'

  // Инициализация темы разговора
  useEffect(() => {
    const { selectedItem, newPool } = getRandomObjTask(
      [],
      aiIcebreakerScenarios,
    )
    setRandomSituation(selectedItem)
    setPoolSituation(newPool)

    return () => {
      dispatch(resetIcebreakerState())
    }
  }, [dispatch])

  const handleStartExercise = () => {
    if (!randomSituation) return
    dispatch(fetchStartIcebreaker(randomSituation))
    setScreenStatus(SCREEN_STATUS.RUNNING)
  }

  const handleStartRecording = () => {
    resetTranscript()
    dispatch(setIcebreakerAiStatus(AI_STATUS.RECORDING))
    startListening()
  }

  const handleStopRecording = () => {
    if (isLoading || aiStatus === AI_STATUS.AI_THINKING) return

    stopListening((readyBlob) => {
      if (!readyBlob || readyBlob.size === 0) {
        console.warn('Микрофон выдал пустой буфер в ледоколе')
        return
      }

      dispatch(setIcebreakerAiStatus(AI_STATUS.AI_THINKING))

      dispatch(
        fetchResponseIcebreaker({
          audioBlob: readyBlob,
        }),
      ).then(() => {
        resetTranscript()
      })
    })
  }

  const handleFinishDialog = () => {
    setScreenStatus(SCREEN_STATUS.FINISHED)
    dispatch(fetchFinishIcebreaker({ isDaily }))
  }

  const handleAutoSubmit = () => {
    handleStopRecording()
  }

  const handleRefreshTopic = () => {
    const { selectedItem, newPool } = getRandomObjTask(
      poolSituation,
      aiIcebreakerScenarios,
    )
    setRandomSituation(selectedItem)
    setPoolSituation(newPool)
    dispatch(resetIcebreakerState())
  }

  const handleCloseExercise = () => {
    dispatch(resetIcebreakerState())
    navigate('/exercises/level3')
  }

  const handleRestartExercise = () => {
    dispatch(resetIcebreakerState())
    setScreenStatus(SCREEN_STATUS.IDLE)
  }

  if (!randomSituation) return <Spinner centered={true} />

  return (
    <ExerciseWrapper
      title="Ледокол"
      description="Разговори молчаливого незнакомца"
      alias={alias}
    >
      {screenStatus === SCREEN_STATUS.IDLE && (
        <IcebreakerIdle
          onRefreshTopic={handleRefreshTopic}
          situationData={randomSituation}
          onStart={handleStartExercise}
        />
      )}

      {screenStatus === SCREEN_STATUS.RUNNING && (
        <IcebreakerProcess
          numberRounds={TOTAL_ROUNDS}
          situation={randomSituation}
          messages={messages}
          warmthProgress={warmth}
          timeLimit={TIME_ROUND}
          aiStatus={aiStatus}
          onStopRecording={handleStopRecording}
          onStartRecording={handleStartRecording}
          onFinishDialog={handleFinishDialog}
          onAutoFinish={handleAutoSubmit}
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

export default IcebreakerAi
