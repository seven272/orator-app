import { useState } from 'react'
import { FaVk } from 'react-icons/fa'
import { message } from 'antd'
import Spinner from '../../../UI/spinner/Spinner'
import { usePlatformEnvironment } from '../../../hooks/usePlatformEnvironment'
import { shareAiExerciseResultToStory } from '../../../utils/vk-utils/vkShareStory'
import ExerciseButton from '../exercise-buttons/ExerciseButton'
import styles from './ExerciseResult.module.css'

// Единый базовый словарь критериев (дополняется по мере перевода тренажеров)
const DEFAULT_CRITERIA_DICTIONARY = {
  // дебаты
  logic: 'Логика',
  convincingness: 'Убедительность',
  counterargumentation: 'Контраргументация',

  // Ледокол
  empathy: 'Эмпатия',
  openness: 'Открытость',
  initiative: 'Инициативность',
  //Алиби
  consistency: 'Непротиворечивость фактов',
  confidence: 'Устойчивость под давлением',
  //анти-лесть
  manipulation_detection: 'Распознавание лести',
  border_firmness: 'Твердость границ',
  factology: 'Фактология и регламент',
  //Мост смыслов
  originality_score: 'Оригинальность цепочки',
  metaphor_beauty: 'Красота метафор',
  logic_bridge: 'Логика перехода',
  //торг уместен
  benefits: 'Свойства и выгода',
  flexibility: 'Твердость и гибкость',
  manipulation: 'Психологическое давление',
  //суровый инвестор эдуард
  pain_match: 'Попадание в боль клиента',
  usp_clarity: 'Уникальность предложения',
  cta_structure: 'Призыв и структура',
  //генератор эмпатии
  validation: 'Валидация и принятие чувств',
  active_listening: 'Активное слушание',
  influence_safety: 'Экологичность влияния',
  //свободный художник
  logic_structure: 'Логика и структура',
  persuasiveness_vocabulary: 'Убедительность и богатство языка',
  speech_clarity: 'Чистота речи',
  //эхо истории
  rhetoricalEcho: 'Риторическое эхо',
  contextualForce: 'Сила контекста',
  argumentDensity: 'Плотность аргументов',
  //интервью
  toxicity: 'Токсичность',
  diplomacy: 'Дипломатичность',

  //блатной базар
  context_match: 'Соблюдение понятий',
  voice_firmness: 'Уверенность подачи',
  final_punch: 'Ударный финал',

  //стенд-ап батл
  reaction: 'Скорость реакции',
  humor: 'Юмор и панчи',
  irony: 'Самоирония',

  //метафора
  accuracy: 'Точность метафоры',
  simplicity: 'Простота языка',
  adaptability: 'Адаптивность и гибкость',

  //несмеяна
  expressiveness_tone: 'Выразительность и тон',
  timing_pause: 'Тайминг пауз перед панчлайном',
  text_precision: 'Точность текста шутки',

  //мастер дубляжа
  characterMatch: 'Попадание в образ',
  intonation: 'Интонационная гибкость',
  creativity: 'Оригинальность',
  //рэп манифест
  rhythm: 'Ритмика',
  articulation: 'Четкость слогов',
  drive: 'Драйв',
  //тяжелая дикция
  dictionPurity: 'Чистота звуков',
  breathing: 'Опора дыхания',
  errorsCount: 'Безошибочность',
  //радиоведущий
  tempo: 'Темпоритм',
  pauseless: 'Непрерывность',
  positivity: 'Настроение',
  //слово из шляпы
  integration: 'Органичность интеграции',
  charisma: 'Харизма и юмор',
  //ии-метроном
  phonetics: 'Чистота звуковых стыков',
  rhythm_stability: 'Удержание темпоритма',
  syllable_completeness: 'Полнота слогов и окончаний',
  //мост к кумиру
  hook_power: 'Сила зацепки',
  offer_clarity: 'Четкость оффера',
  cta_boldness: 'Наглость и CTA',
  //стоп слова
  tabooControl: 'Соблюдение табу',
  vocabulary: 'Богатство словаря',
  speechPurity: 'Чистота речи',

  // Банкетный критик
  structure_match: 'Соблюдение структуры',
  humor_charisma: 'Юмор и харизма',
  no_cliches: 'Отсутствие штампов',
  // Трибуна и общие
  structure: 'Структура',
  persuasiveness: 'Убедительность',
  garbage: 'Словесный мусор',
}

const ExerciseResult = ({
  verdict,
  alias,
  criteriaDictionary = {},
  onCloseExercise,
  onRestartExercise,
  title = 'Упражнение завершено',
  verdictSubtitle = 'Вердикт ИИ-судьи:',
}) => {
  const { isVkEnvironment } = usePlatformEnvironment()

  const [isSharing, setIsSharing] = useState(false)

  const mergedDictionary = {
    ...DEFAULT_CRITERIA_DICTIONARY,
    ...criteriaDictionary,
  }

  const handleShareStory = async () => {
    if (isSharing || !alias) return
    setIsSharing(true)

    message.loading({
      content: 'Связываемся с VK Игры...',
      key: 'storyAiVk',
    })

    const result = await shareAiExerciseResultToStory(alias, verdict)

    if (result && result.success) {
      message.success({
        content: 'Результат опубликован в Истории!',
        key: 'storyAiVk',
        duration: 3,
      })
    } else {
      message.error({
        content: 'Не удалось опубликовать историю',
        key: 'storyAiVk',
        duration: 3,
      })
    }

    setIsSharing(false)
  }

  if (!verdict) return <Spinner centered={true} />

  const criteriaEntries = verdict.criteria
    ? Object.entries(verdict.criteria)
    : []

  return (
    <div className={styles.screen_finished}>
      <div className={styles.finish_card}>
        <h3 className={styles.finish_title}>{title}</h3>

        {/* Общий балл в круге */}
        <div className={styles.score_circle}>
          <span className={styles.score_value}>
            {verdict.totalScore}
          </span>
          <span className={styles.score_label}>баллов</span>
        </div>

        {/* Детализация оценок */}
        {criteriaEntries.length > 0 && (
          <div className={styles.criteria_list}>
            {criteriaEntries.map(([name, value]) => {
              const numericValue = Math.min(
                100,
                Math.max(0, Number(value) || 0),
              )
              return (
                <div key={name} className={styles.criteria_item}>
                  <div className={styles.criteria_header}>
                    <span>{mergedDictionary[name] || name}</span>
                    <span>{numericValue}/100</span>
                  </div>
                  <div className={styles.mini_bar}>
                    <div style={{ width: `${numericValue}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Текстовый вердикт */}
        {verdict.feedback && (
          <div className={styles.verdict_box}>
            <h4 className={styles.verdict_subtitle}>
              {verdictSubtitle}
            </h4>
            <p className={styles.verdict_text}>{verdict.feedback}</p>
          </div>
        )}

        {/* Кнопки действий */}
        <div className={styles.btn_group}>
          <ExerciseButton
            variant="primary"
            onClick={onRestartExercise}
            className={styles.action_btn}
          >
            Начать заново
          </ExerciseButton>

          <ExerciseButton
            variant="outline"
            onClick={onCloseExercise}
            className={styles.action_btn}
          >
            Завершить упражнение
          </ExerciseButton>

          {isVkEnvironment && alias && (
            <ExerciseButton
              variant="ghost"
              onClick={handleShareStory}
              disabled={isSharing}
              className={styles.share_btn}
            >
              <FaVk size={18} /> Поделиться результатом
            </ExerciseButton>
          )}
        </div>
      </div>
    </div>
  )
}

export default ExerciseResult
