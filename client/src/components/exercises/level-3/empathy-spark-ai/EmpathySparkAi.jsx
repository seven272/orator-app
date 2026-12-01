import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import { empathyScenarios } from '../../../../assets/data/exercises/level3/ai-empathy-spark/empathyScenarios'
import { getRandomObjTask } from '../../../../assets/data/exercises/utils/getRandomObjTask'
import EmpathySparkIdle from './empathy-idle/EmpathySparkIdle'
import EmpathySparkProcess from './empathy-process/EmpathySparkProcess'

import { useSpeechSber } from '../../../../hooks/useSpeechSber'
import {
  SCREEN_STATUS,
  AI_STATUS,
} from '../../../../constants/exercises'
import Spinner from '../../../../UI/spinner/Spinner'

import {
  setEmpathyAiStatus,
  resetEmpathyState,
  fetchStartEmpathySpark,
  fetchResponseEmpathySpark,
  fetchFinishEmpathySpark,
} from '../../../../redux/slices/ai-exercises/empathySparkSlice'
import ExerciseWrapper from '../../../exercise-wrapper-ai/ExerciseWrapper'
import ExerciseResult from '../../../exercise-wrapper-ai/exercise-result/ExerciseResult'

const TOTAL_ROUNDS = 3
const TIME_ROUND = 20

const EmpathySparkAi = ({ alias = 'ai-empathy-spark', isDaily }) => {
  const { startListening, stopListening, resetTranscript } =
    useSpeechSber()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // --- СОСТОЯНИЕ КОМПОНЕНТА ---
  const [randomScenario, setRandomScenario] = useState(null)
  const [poolScenarios, setPoolScenarios] = useState([])
  const [screenStatus, setScreenStatus] = useState(SCREEN_STATUS.IDLE)

  // --- СОСТОЯНИЕ ИЗ REDUX ---
  const exerciseState = useSelector((state) => state.empathySpark)
  const { messages, exStatus, aiStatus, empathyBalance, verdict } =
    exerciseState
  const isLoading = exStatus === 'loading'

  // Инициализация психологического кейса
  useEffect(() => {
    const { selectedItem, newPool } = getRandomObjTask(
      [],
      empathyScenarios,
    )
    setRandomScenario(selectedItem)
    setPoolScenarios(newPool)

    return () => {
      dispatch(resetEmpathyState())
    }
  }, [dispatch])

  const handleStartExercise = () => {
    if (!randomScenario) return
    dispatch(fetchStartEmpathySpark(randomScenario))
    setScreenStatus(SCREEN_STATUS.RUNNING)
  }

  const handleStartRecording = () => {
    resetTranscript()
    dispatch(setEmpathyAiStatus(AI_STATUS.RECORDING))
    startListening()
  }

  const handleStopRecording = () => {
    if (isLoading || aiStatus === AI_STATUS.AI_THINKING) return

    stopListening((readyBlob) => {
      if (!readyBlob || readyBlob.size === 0) {
        console.warn('Микрофон выдал пустой буфер в сессии эмпатии')
        return
      }

      dispatch(setEmpathyAiStatus(AI_STATUS.AI_THINKING))

      dispatch(
        fetchResponseEmpathySpark({
          audioBlob: readyBlob,
        }),
      ).then(() => {
        resetTranscript()
      })
    })
  }

  const handleFinishDialog = () => {
    setScreenStatus(SCREEN_STATUS.FINISHED)
    dispatch(fetchFinishEmpathySpark({ isDaily }))
  }

  const handleRefreshTopic = () => {
    const { selectedItem, newPool } = getRandomObjTask(
      poolScenarios,
      empathyScenarios,
    )
    setRandomScenario(selectedItem)
    setPoolScenarios(newPool)
    dispatch(resetEmpathyState())
  }

  const handleCloseExercise = () => {
    dispatch(resetEmpathyState())
    navigate('/exercises/level3')
  }

  const handleRestartExercise = () => {
    dispatch(resetEmpathyState())
    setScreenStatus(SCREEN_STATUS.IDLE)
  }

  if (!randomScenario) return <Spinner centered={true} />

  return (
    <ExerciseWrapper
      title="Генератор Эмпатии"
      description="Помоги человеку справиться с кризисом, используя активное слушание"
      alias={alias}
    >
      {screenStatus === SCREEN_STATUS.IDLE && (
        <EmpathySparkIdle
          onRefreshTopic={handleRefreshTopic}
          situationData={randomScenario}
          onStart={handleStartExercise}
        />
      )}

      {screenStatus === SCREEN_STATUS.RUNNING && (
        <EmpathySparkProcess
          numberRounds={TOTAL_ROUNDS}
          scenario={randomScenario}
          messages={messages}
          balanceProgress={empathyBalance}
          timeLimit={TIME_ROUND}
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

export default EmpathySparkAi
