import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import Spinner from '../../../../UI/spinner/Spinner'
import aiTribuneScenarios from '../../../../assets/data/exercises/level3/ai-tribune/tribuneScenarios'
import { getRandomObjTask } from '../../../../assets/data/exercises/utils/getRandomObjTask'
import TribuneIdle from './tribune-idle/TribuneIdle'
import TribuneProcess from './tribune-process/TribuneProcess'
import { useSpeechSber } from '../../../../hooks/useSpeechSber'
import {
  SCREEN_STATUS,
  AI_STATUS,
} from '../../../../constants/exercises'
import {
  setTribuneAiStatus,
  resetTribuneState,
  fetchStartTribune,
  fetchResponseTribune,
  fetchFinishTribune,
} from '../../../../redux/slices/ai-exercises/tribuneSlice'
import ExerciseWrapper from '../../../exercise-wrapper-ai/ExerciseWrapper'
import ExerciseResult from '../../../exercise-wrapper-ai/exercise-result/ExerciseResult'

const TOTAL_ROUNDS = 1
const TIME_ROUND = 60

const TRIBUNE_DICTIONARY = {
  structure: 'Структура',
  persuasiveness: 'Убедительность',
  garbage: 'Словесный мусор',
}

const TribuneAi = ({ alias = 'ai-tribune', isDaily }) => {
  const {
    startListening,
    stopListening,
    audioBlob,
    resetTranscript,
  } = useSpeechSber()

  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [randomTribune, setRandomTribune] = useState(null)
  const [poolTribune, setPoolTribune] = useState([])
  const [screenStatus, setScreenStatus] = useState(SCREEN_STATUS.IDLE)

  const exerciseState = useSelector((state) => state.tribune)
  const { messages, exStatus, aiStatus, verdict } = exerciseState
  const isLoading = exStatus === 'loading'

  // Инициализация темы упражнения
  useEffect(() => {
    const { selectedItem, newPool } = getRandomObjTask(
      [],
      aiTribuneScenarios,
    )
    setRandomTribune(selectedItem)
    setPoolTribune(newPool)
    return () => {
      dispatch(resetTribuneState())
    }
  }, [dispatch])

  // Реактивная отправка записанного аудиофайла
  useEffect(() => {
    if (!audioBlob || audioBlob.size === 0) return

    dispatch(setTribuneAiStatus(AI_STATUS.AI_THINKING))

    dispatch(
      fetchResponseTribune({
        audioBlob,
      }),
    ).then(() => {
      resetTranscript()
    })
  }, [audioBlob, dispatch, resetTranscript])

  const handleStartTribune = () => {
    if (!randomTribune) return
    dispatch(fetchStartTribune(randomTribune))
    setScreenStatus(SCREEN_STATUS.RUNNING)
  }

  const handleStartRecording = () => {
    resetTranscript()
    dispatch(setTribuneAiStatus(AI_STATUS.RECORDING))
    startListening()
  }

  const handleStopRecording = () => {
    stopListening()
  }

  const handleFinishTribune = () => {
    dispatch(setTribuneAiStatus(AI_STATUS.AI_THINKING))

    dispatch(fetchFinishTribune({ isDaily }))
      .unwrap()
      .then(() => {
        setScreenStatus(SCREEN_STATUS.FINISHED)
      })
      .catch((err) => {
        console.error('Ошибка при получении аналитики трибуны:', err)
        setScreenStatus(SCREEN_STATUS.FINISHED)
      })
  }

  const handleAutoSubmit = () => {
    handleStopRecording()
  }

  const handleRefreshTopic = () => {
    const { selectedItem, newPool } = getRandomObjTask(
      poolTribune,
      aiTribuneScenarios,
    )
    setRandomTribune(selectedItem)
    setPoolTribune(newPool)
    dispatch(resetTribuneState())
  }

  const handleCloseExercise = () => {
    dispatch(resetTribuneState())
    navigate('/exercises/level3')
  }

  const handleRestartExercise = () => {
    dispatch(resetTribuneState())
    setScreenStatus(SCREEN_STATUS.IDLE)
  }

  if (!randomTribune) return <Spinner centered={true} />

  return (
    <ExerciseWrapper
      title="Трибуна"
      description="Выскажись по теме как настоящий оратор"
      alias={alias}
    >
      {screenStatus === SCREEN_STATUS.IDLE && (
        <TribuneIdle
          onRefreshTopic={handleRefreshTopic}
          tribuneData={randomTribune}
          onStart={handleStartTribune}
        />
      )}

      {screenStatus === SCREEN_STATUS.RUNNING && (
        <TribuneProcess
          numberRounds={TOTAL_ROUNDS}
          tribune={randomTribune}
          messages={messages}
          timeLimit={TIME_ROUND}
          aiStatus={aiStatus}
          audioBlob={audioBlob}
          onStopRecording={handleStopRecording}
          onStartRecording={handleStartRecording}
          onFinishTribune={handleFinishTribune}
          onAutoFinish={handleAutoSubmit}
          isAiThinking={isLoading}
        />
      )}

      {screenStatus === SCREEN_STATUS.FINISHED && (
        <ExerciseResult
          verdict={verdict}
          alias={alias}
          criteriaDictionary={TRIBUNE_DICTIONARY}
          onCloseExercise={handleCloseExercise}
          onRestartExercise={handleRestartExercise}
        />
      )}
    </ExerciseWrapper>
  )
}

export default TribuneAi
