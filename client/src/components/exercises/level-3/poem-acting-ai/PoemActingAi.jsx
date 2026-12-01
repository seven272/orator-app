import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import Spinner from '../../../../UI/spinner/Spinner'

import poemActingScenarios from '../../../../assets/data/exercises/level3/ai-poem-acting/poemActingScenarios'
import { getRandomObjTask } from '../../../../assets/data/exercises/utils/getRandomObjTask'
import PoemActingIdle from './poem-acting-idle/PoemActingIdle'
import PoemActingProcess from './poem-acting-process/PoemActingProcess'
import { useSpeechYandex } from '../../../../hooks/useSpeechYandex'
import {
  SCREEN_STATUS,
  AI_STATUS,
} from '../../../../constants/exercises'

import {
  setPoemActingAiStatus,
  resetPoemActingState,
  fetchStartPoemActing,
  fetchResponsePoemActing,
  fetchFinishPoemActing,
} from '../../../../redux/slices/ai-exercises/poemActingSlice'
import ExerciseWrapper from '../../../exercise-wrapper-ai/ExerciseWrapper'
import ExerciseResult from '../../../exercise-wrapper-ai/exercise-result/ExerciseResult'

const TOTAL_ROUNDS = 1
const TIME_ROUND = 30

const PoemActingAi = ({ alias, isDaily }) => {
  // Подключаем ваш интеграционный SaluteSpeech STT хук
  const {
    startListening,
    stopListening,
    audioBlob,
    resetTranscript,
  } = useSpeechYandex()

  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [randomActing, setRandomActing] = useState(null)
  const [poolActing, setPoolActing] = useState([])
  const [screenStatus, setScreenStatus] = useState(SCREEN_STATUS.IDLE)

  // Извлекаем стейт сессии актера
  const exerciseState = useSelector((state) => state.poemActing)
  const { messages, exStatus, aiStatus, verdict } = exerciseState
  const isLoading = exStatus === 'loading'

  // Подгружаем случайный актерский вызов из 10 штук
  useEffect(() => {
    const { selectedItem, newPool } = getRandomObjTask(
      [],
      poemActingScenarios,
    )
    setRandomActing(selectedItem)
    setPoolActing(newPool)

    // Сброс стейта при уходе, чтобы не засорять Redux-хранилище
    return () => {
      dispatch(resetPoemActingState())
    }
  }, [dispatch])

  // Реактивный перехватчик готовой аудиозаписи для отправки на бэк
  useEffect(() => {
    if (!audioBlob || audioBlob.size === 0) return

    dispatch(setPoemActingAiStatus(AI_STATUS.AI_THINKING))

    dispatch(
      fetchResponsePoemActing({
        audioBlob: audioBlob,
      }),
    ).then(() => {
      resetTranscript()
    })
  }, [audioBlob, dispatch, resetTranscript])

  const handleStartActing = () => {
    if (!randomActing) return
    dispatch(fetchStartPoemActing(randomActing))
    setScreenStatus(SCREEN_STATUS.RUNNING)
  }

  const handleStartRecording = () => {
    resetTranscript()
    dispatch(setPoemActingAiStatus(AI_STATUS.RECORDING))
    startListening()
  }

  const handleStopRecording = () => {
    stopListening()
  }

  const handleFinishActing = () => {
    dispatch(setPoemActingAiStatus(AI_STATUS.AI_THINKING))

    dispatch(fetchFinishPoemActing({ isDaily }))
      .unwrap()
      .then(() => {
        setScreenStatus(SCREEN_STATUS.FINISHED)
      })
      .catch((err) => {
        console.error('Ошибка кастинг-разбора от ИИ:', err)
        setScreenStatus(SCREEN_STATUS.FINISHED)
      })
  }

  const handleAutoSubmit = () => {
    handleStopRecording()
  }

  // Ротация актерских сценариев кнопкой обновления
  const handleRefreshTopic = () => {
    const { selectedItem, newPool } = getRandomObjTask(
      poolActing,
      poemActingScenarios,
    )
    setRandomActing(selectedItem)
    setPoolActing(newPool)
    dispatch(resetPoemActingState())
  }

  const handleCloseExercise = () => {
    dispatch(resetPoemActingState())
    navigate('/exercises/level3')
  }

  const handleRestartExercise = () => {
    dispatch(resetPoemActingState())
    setScreenStatus(SCREEN_STATUS.IDLE)
  }

  if (!randomActing) return <Spinner centered={true} />

  return (
    <ExerciseWrapper
      title="Мастер дубляжа"
      description="Примерь на себя неожиданные роли и прокачай харизму через
        стихи"
      alias={alias}
    >
      {/* ЭКРАН 1: Ожидание (Idle) */}
      {screenStatus === SCREEN_STATUS.IDLE && (
        <PoemActingIdle
          onRefreshTopic={handleRefreshTopic}
          actingData={randomActing}
          onStart={handleStartActing}
        />
      )}

      {/* ЭКРАН 2: Запись и Чтение (Process) */}
      {screenStatus === SCREEN_STATUS.RUNNING && (
        <PoemActingProcess
          numberRounds={TOTAL_ROUNDS}
          acting={randomActing}
          messages={messages}
          timeLimit={TIME_ROUND}
          aiStatus={aiStatus}
          audioBlob={audioBlob}
          onStopRecording={handleStopRecording}
          onStartRecording={handleStartRecording}
          onFinishActing={handleFinishActing}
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

export default PoemActingAi
