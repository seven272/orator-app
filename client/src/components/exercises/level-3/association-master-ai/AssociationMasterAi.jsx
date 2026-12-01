import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import Spinner from '../../../../UI/spinner/Spinner'
import { associationScenarios } from '../../../../assets/data/exercises/level3/ai-association-master/associationScenarios'
import { getRandomObjTask } from '../../../../assets/data/exercises/utils/getRandomObjTask'
import AssociationMasterIdle from './association-idle/AssociationMasterIdle'
import AssociationMasterProcess from './association-process/AssociationMasterProcess'
import { useSpeechSber } from '../../../../hooks/useSpeechSber'
import {
  SCREEN_STATUS,
  AI_STATUS,
} from '../../../../constants/exercises'

import {
  setAssociationMasterAiStatus,
  resetAssociationMasterState,
  fetchStartAssociationMaster,
  fetchResponseAssociationMaster,
  fetchFinishAssociationMaster,
} from '../../../../redux/slices/ai-exercises/associationMasterSlice'
import ExerciseWrapper from '../../../exercise-wrapper-ai/ExerciseWrapper'
import ExerciseResult from '../../../exercise-wrapper-ai/exercise-result/ExerciseResult'

const TOTAL_ROUNDS = 1 // Особенность тренажера: игрок строит один цельный мост за один раунд
const TIME_ROUND = 30 // 30 секунд на красивую устную метафору

const AssociationMasterAi = ({
  alias = 'ai-association-master',
  isDaily,
}) => {
  const { startListening, stopListening, resetTranscript } =
    useSpeechSber()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // --- СОСТОЯНИЕ КОМПОНЕНТА ---
  const [randomScenario, setRandomScenario] = useState(null)
  const [poolScenarios, setPoolScenarios] = useState([])
  const [screenStatus, setScreenStatus] = useState(SCREEN_STATUS.IDLE)

  // --- СОСТОЯНИЕ ИЗ REDUX ---
  const exerciseState = useSelector(
    (state) => state.associationMaster,
  )
  const { messages, exStatus, aiStatus, originality, verdict } =
    exerciseState
  const isLoading = exStatus === 'loading'

  // Инициализация пары полярных понятий
  useEffect(() => {
    const { selectedItem, newPool } = getRandomObjTask(
      [],
      associationScenarios,
    )
    setRandomScenario(selectedItem)
    setPoolScenarios(newPool)

    return () => {
      dispatch(resetAssociationMasterState())
    }
  }, [dispatch])

  const handleStartExercise = () => {
    if (!randomScenario) return
    dispatch(fetchStartAssociationMaster(randomScenario))
    setScreenStatus(SCREEN_STATUS.RUNNING)
  }

  const handleStartRecording = () => {
    resetTranscript()
    dispatch(setAssociationMasterAiStatus(AI_STATUS.RECORDING))
    startListening()
  }

  const handleStopRecording = () => {
    if (isLoading || aiStatus === AI_STATUS.AI_THINKING) return

    stopListening((readyBlob) => {
      if (!readyBlob || readyBlob.size === 0) {
        console.warn('Микрофон выдал пустой буфер в мосте смыслов')
        return
      }

      dispatch(setAssociationMasterAiStatus(AI_STATUS.AI_THINKING))

      dispatch(
        fetchResponseAssociationMaster({
          audioBlob: readyBlob,
        }),
      ).then(() => {
        resetTranscript()
      })
    })
  }

  const handleFinishDialog = () => {
    setScreenStatus(SCREEN_STATUS.FINISHED)
    dispatch(fetchFinishAssociationMaster({ isDaily }))
  }

  const handleRefreshTopic = () => {
    const { selectedItem, newPool } = getRandomObjTask(
      poolScenarios,
      associationScenarios,
    )
    setRandomScenario(selectedItem)
    setPoolScenarios(newPool)
    dispatch(resetAssociationMasterState())
  }

  const handleCloseExercise = () => {
    dispatch(resetAssociationMasterState())
    navigate('/exercises/level3')
  }

  const handleRestartExercise = () => {
    dispatch(resetAssociationMasterState())
    setScreenStatus(SCREEN_STATUS.IDLE)
  }

  if (!randomScenario) return <Spinner centered={true} />

  return (
    <ExerciseWrapper
      title="Мост смыслов"
      description="Попробуй изящно связать два полярных понятия красивой ассоциацией"
      alias={alias}
    >
      {screenStatus === SCREEN_STATUS.IDLE && (
        <AssociationMasterIdle
          onRefreshTopic={handleRefreshTopic}
    
          situationData={randomScenario}
          onStart={handleStartExercise}
        />
      )}

      {screenStatus === SCREEN_STATUS.RUNNING && (
        <AssociationMasterProcess
          numberRounds={TOTAL_ROUNDS}
          scenario={randomScenario}
          messages={messages}
          originalityProgress={originality}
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

export default AssociationMasterAi
