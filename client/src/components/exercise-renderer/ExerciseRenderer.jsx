import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

import {
  checkIsAuth,
  checkIsVkGuest,
  checkIsTgGuest,
} from '../../redux/slices/authSlice'
import styles from './ExerciseRenderer.module.css'
//level1
import Association from '../exercises/level-1/association/Association'
import Description from '../exercises/level-1/description/Description'
import Emotion from '../exercises/level-1/emotion/Emotion'
import LogicChain from '../exercises/level-1/logic-chain/LogicChain'
import Synonyms from '../exercises/level-1/synonyms/Synonyms'
import TongueTwister from '../exercises/level-1/tongue-twister/TongueTwister'
import WordZoom from '../exercises/level-1/word-zoom/WordZoom'
import SpeechPace from '../exercises/level-1/speech-pace/SpeechPace'
import BreathControl from '../exercises/level-1/breath-control/BreathControl'
import AntonymClash from '../exercises/level-1/antonym-clash/AntonymClash'

//level2
import JargonTask from '../exercises/level-2/jargon-task/JargonTask'
import SpeakingThread from '../exercises/level-2/speaking-thread/SpeakingThread'
import ToastMaster from '../exercises/level-2/toast-master/ToastMaster'
import JokeMaster from '../exercises/level-2/joke-master/JokeMaster'
import Taboo from '../exercises/level-2/taboo/Taboo'
import ScienceTranslator from '../exercises/level-2/science-translator/ScienceTranslator'
import KingFailure from '../exercises/level-2/king-failure/KingFailure'
import FearExplosive from '../exercises/level-2/fear-explosive/FearExplosive'
import ArgumentSpeed from '../exercises/level-2/argument-speed/ArgumentSpeed'
import PoetryGlitch from '../exercises/level-2/poetry-glitch/PoetryGlitch'

//level 3
import DebateTrainerAi from '../exercises/level-3/debate-trainer-ai/DebateTrainerAi'
import InterviewAi from '../exercises/level-3/interview-ai/InterviewAi'
import IcebreakerAi from '../exercises/level-3/icebreaker-ai/IcebreakerAi'
import TribuneAi from '../exercises/level-3/tribune-ai/TribuneAi'
import AlibiAi from '../exercises/level-3/alibi-ai/AlibiAi'
import BargainAi from '../exercises/level-3/bargain-ai/BargainAi'
import KnockoutAi from '../exercises/level-3/knockout-ai/KnockoutAi'
import MetaphorAi from '../exercises/level-3/metaphor-ai/MetaphorAi'
import PoemTongueAi from '../exercises/level-3/poem-tongue-ai/PoemTongueAi'
import PoemActingAi from '../exercises/level-3/poem-acting-ai/PoemActingAi'
import StopWordAi from '../exercises/level-3/stop-word-ai/StopWordAi'
import PoemRapAi from '../exercises/level-3/poem-rap-ai/PoemRapAi'
import RadioHostAi from '../exercises/level-3/radio-host-ai/RadioHostAi'
import RandomWordAi from '../exercises/level-3/random-word-ai/RandomWordAi'
import HistoricalAi from '../exercises/level-3/historical-battle-ai/HistoricalAi'
import JargonBossAi from '../exercises/level-3/jargon-boss-ai/JargonBossAi'
import PitchAi from '../exercises/level-3/commercial-pitch-ai/PitchAi'
import AssociationMasterAi from '../exercises/level-3/association-master-ai/AssociationMasterAi'
import ToastCriticAi from '../exercises/level-3/toast-critic-ai/ToastCriticAi'
import EmpathySparkAi from '../exercises/level-3/empathy-spark-ai/EmpathySparkAi'
import AntiFlatteryAi from '../exercises/level-3/anti-flattery-ai/AntiFlatteryAi'
import StarBridgeAi from '../exercises/level-3/star-bridge-ai/StarBridgeAi'
import RhythmTransformerAi from '../exercises/level-3/rhythm-transformer-ai/RhythmTransformerAi'
import FreeArtistAi from '../exercises/level-3/free-artist-ai/FreeArtistAi'
import NesmeyanaAi from '../exercises/level-3/nesmeyana-ai/NesmeyanaAi'

const ExerciseRenderer = ({ exercise, isDaily }) => {
  const navigate = useNavigate()
  const isAuth = useSelector(checkIsAuth)
  const isVkGuest = useSelector(checkIsVkGuest)
  const isTgGuest = useSelector(checkIsTgGuest)

  const { isLoading } = useSelector((state) => state.auth)

  const isGuest = !isAuth || isVkGuest || isTgGuest

  //защита при переходе по прямой ссылке от неавторизованных пользователей
  useEffect(() => {
    if (exercise?.premium && isGuest && !isLoading) {
      console.log('Вы не авторизованы. Доступ к тренажеру запрещен')
      navigate('/forbidden')
    }
  }, [isGuest, navigate, exercise, isLoading])

  switch (exercise.alias) {
    case 'association':
      return <Association alias={exercise.alias} isDaily={isDaily} />
    case 'description':
      return <Description alias={exercise.alias} isDaily={isDaily} />
    case 'tongue-twister':
      return (
        <TongueTwister alias={exercise.alias} isDaily={isDaily} />
      )
    case 'synonyms':
      return <Synonyms alias={exercise.alias} isDaily={isDaily} />
    case 'emotion':
      return <Emotion alias={exercise.alias} isDaily={isDaily} />
    case 'logic-chain':
      return <LogicChain alias={exercise.alias} isDaily={isDaily} />
    case 'word-zoom':
      return <WordZoom alias={exercise.alias} isDaily={isDaily} />
    case 'speech-pace':
      return <SpeechPace alias={exercise.alias} isDaily={isDaily} />
    case 'breath-control':
      return (
        <BreathControl alias={exercise.alias} isDaily={isDaily} />
      )
    case 'antonym-clash':
      return <AntonymClash alias={exercise.alias} isDaily={isDaily} />
    case 'jargon-task':
      return <JargonTask alias={exercise.alias} isDaily={isDaily} />
    case 'speaking-thread':
      return (
        <SpeakingThread alias={exercise.alias} isDaily={isDaily} />
      )
    case 'toast-master':
      return <ToastMaster alias={exercise.alias} isDaily={isDaily} />
    case 'joke-master':
      return <JokeMaster alias={exercise.alias} isDaily={isDaily} />
    case 'taboo':
      return <Taboo alias={exercise.alias} isDaily={isDaily} />
    case 'science-translator':
      return (
        <ScienceTranslator alias={exercise.alias} isDaily={isDaily} />
      )
    case 'fear-explosive':
      return (
        <FearExplosive alias={exercise.alias} isDaily={isDaily} />
      )
    case 'king-failure':
      return <KingFailure alias={exercise.alias} isDaily={isDaily} />
    case 'argument-speed':
      return (
        <ArgumentSpeed alias={exercise.alias} isDaily={isDaily} />
      )
    case 'poetry-glitch':
      return <PoetryGlitch alias={exercise.alias} isDaily={isDaily} />
    case 'ai-debate':
      return (
        <DebateTrainerAi alias={exercise.alias} isDaily={isDaily} />
      )
    case 'ai-interview':
      return <InterviewAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-icebreaker':
      return <IcebreakerAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-tribune':
      return <TribuneAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-alibi':
      return <AlibiAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-bargain':
      return <BargainAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-knockout':
      return <KnockoutAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-metaphor':
      return <MetaphorAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-poem-tongue':
      return <PoemTongueAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-poem-acting':
      return <PoemActingAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-poem-rap':
      return <PoemRapAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-radio-host':
      return <RadioHostAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-stop-word':
      return <StopWordAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-random-word':
      return <RandomWordAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-historical-battle':
      return <HistoricalAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-jargon-boss':
      return <JargonBossAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-commercial-pitch':
      return <PitchAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-association-master':
      return (
        <AssociationMasterAi
          alias={exercise.alias}
          isDaily={isDaily}
        />
      )
    case 'ai-toast-critic':
      return (
        <ToastCriticAi alias={exercise.alias} isDaily={isDaily} />
      )
    case 'ai-empathy-spark':
      return (
        <EmpathySparkAi alias={exercise.alias} isDaily={isDaily} />
      )
    case 'ai-anti-flattery':
      return (
        <AntiFlatteryAi alias={exercise.alias} isDaily={isDaily} />
      )
    case 'ai-star-bridge':
      return <StarBridgeAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-rhythm-transformer':
      return (
        <RhythmTransformerAi
          alias={exercise.alias}
          isDaily={isDaily}
        />
      )
    case 'ai-free-artist':
      return <FreeArtistAi alias={exercise.alias} isDaily={isDaily} />
    case 'ai-nesmeyana':
      return <NesmeyanaAi alias={exercise.alias} isDaily={isDaily} />

    default:
      return (
        <div className={styles.unknown_ex}>
          <span>Неизвестный тип упражнения</span>
        </div>
      )
  }
}

export default ExerciseRenderer
