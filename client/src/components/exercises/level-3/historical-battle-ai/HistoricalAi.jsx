import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useDispatch, useSelector } from 'react-redux'
import Spinner from '../../../../UI/spinner/Spinner'

// Импортируем нашу базу из 20 сценариев, которую создали ранее
import aiHistoricalScenarios from '../../../../assets/data/exercises/level3/ai-historical-battle/historicalScenarios'
import { getRandomObjTask } from '../../../../assets/data/exercises/utils/getRandomObjTask'
import HistoricalIdle from './historical-idle/HistoricalIdle'
import HistoricalProcess from './historical-process/HistoricalProcess'
import { useSpeechSber } from '../../../../hooks/useSpeechSber'
import {
  SCREEN_STATUS,
  AI_STATUS,
} from '../../../../constants/exercises'

import {
  setHistoricalAiStatus,
  resetHistoricalState,
  fetchStartHistorical,
  fetchResponseHistorical,
  fetchFinishHistorical,
} from '../../../../redux/slices/ai-exercises/historicalSlice'
import ExerciseWrapper from '../../../exercise-wrapper-ai/ExerciseWrapper'
import ExerciseResult from '../../../exercise-wrapper-ai/exercise-result/ExerciseResult'

// Новые константы под измененные требования
const TOTAL_ROUNDS = 1
const TIME_ROUND = 90 // Лимит увеличен до 90 секунд (1.5 минуты)

const HistoricalAi = ({ alias, isDaily }) => {
  const {
    startListening,
    stopListening,
    audioBlob,
    resetTranscript,
  } = useSpeechSber()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [randomScenario, setRandomScenario] = useState(null)
  const [poolScenarios, setPoolScenarios] = useState([])
  const [screenStatus, setScreenStatus] = useState(SCREEN_STATUS.IDLE)

  const exerciseState = useSelector((state) => state.historical)
  const { messages, exStatus, aiStatus, verdict } = exerciseState
  const isLoading = exStatus === 'loading'

  // Инициализация случайного исторического сценария
  useEffect(() => {
    const { selectedItem, newPool } = getRandomObjTask(
      [],
      aiHistoricalScenarios,
    )
    setRandomScenario(selectedItem)
    setPoolScenarios(newPool)
    return () => {
      dispatch(resetHistoricalState())
    }
  }, [dispatch])

  // Реактивный триггер на отправку 90-секундного аудиофайла в Yandex SpeechKit
  useEffect(() => {
    if (!audioBlob || audioBlob.size === 0) return

    dispatch(setHistoricalAiStatus(AI_STATUS.AI_THINKING))

    dispatch(fetchResponseHistorical({ audioBlob })).then(() => {
      resetTranscript()
    })
  }, [audioBlob, dispatch, resetTranscript])

  const handleStartExercise = () => {
    if (!randomScenario) return
    dispatch(fetchStartHistorical(randomScenario))
    setScreenStatus(SCREEN_STATUS.RUNNING)
  }

  const handleStartRecording = () => {
    resetTranscript()
    dispatch(setHistoricalAiStatus(AI_STATUS.RECORDING))
    startListening()
  }

  const handleStopRecording = () => {
    stopListening()
  }

  const handleFinishHistorical = () => {
    dispatch(setHistoricalAiStatus(AI_STATUS.AI_THINKING))

    dispatch(fetchFinishHistorical({ isDaily }))
      .unwrap()
      .then(() => {
        setScreenStatus(SCREEN_STATUS.FINISHED)
      })
      .catch((err) => {
        console.error(
          'Ошибка получения аналитики великих речей:',
          err,
        )
        setScreenStatus(SCREEN_STATUS.FINISHED)
      })
  }

  const handleRefreshTopic = () => {
    const { selectedItem, newPool } = getRandomObjTask(
      poolScenarios,
      aiHistoricalScenarios,
    )
    setRandomScenario(selectedItem)
    setPoolScenarios(newPool)
    dispatch(resetHistoricalState())
  }

  const handleCloseExercise = () => {
    dispatch(resetHistoricalState())
    navigate('/exercises/level3')
  }

  const handleRestartExercise = () => {
    dispatch(resetHistoricalState())
    setScreenStatus(SCREEN_STATUS.IDLE)
  }

  if (!randomScenario) return <Spinner centered={true} />

  return (
    <ExerciseWrapper
      title="Эхо Истории"
      description="Примени приемы великих ораторов в реальной жизни"
      alias={alias}
    >
      {screenStatus === SCREEN_STATUS.IDLE && (
        <HistoricalIdle
          onRefreshTopic={handleRefreshTopic}
          scenarioData={randomScenario}
          onStart={handleStartExercise}
        />
      )}

      {screenStatus === SCREEN_STATUS.RUNNING && (
        <HistoricalProcess
          numberRounds={TOTAL_ROUNDS}
          scenario={randomScenario}
          messages={messages}
          timeLimit={TIME_ROUND}
          aiStatus={aiStatus}
          audioBlob={audioBlob}
          onStopRecording={handleStopRecording}
          onStartRecording={handleStartRecording}
          onFinishHistorical={handleFinishHistorical}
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

export default HistoricalAi
