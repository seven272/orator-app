import { useState, useEffect, useRef, useCallback } from 'react'

const useSpeech = (lang = 'ru-RU') => {
  const [transcript, setTranscript] = useState('')
  const [isListening, setIsListening] = useState(false)
  const recognitionRef = useRef(null)
  const isManuallyStopped = useRef(true)

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      console.error('Speech Recognition API не поддерживается')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = lang

    recognition.onstart = () => {
      if (!isManuallyStopped.current) {
        setIsListening(true)
      }
    }

    recognition.onend = () => {
      // Если запись не остановлена вручную — перезапускаем тихо, без мигания isListening
      if (!isManuallyStopped.current) {
        try {
          recognition.start()
        } catch (err) {
          setIsListening(false)
        }
      } else {
        setIsListening(false)
      }
    }

    recognition.onerror = (event) => {
      if (
        event.error === 'not-allowed' ||
        event.error === 'service-not-allowed'
      ) {
        isManuallyStopped.current = true
        setIsListening(false)
      }
    }

    recognition.onresult = (event) => {
      let text = ''
      for (let i = 0; i < event.results.length; i++) {
        text += event.results[i][0].transcript
      }
      setTranscript(text)
    }

    recognitionRef.current = recognition

    return () => {
      isManuallyStopped.current = true
      try {
        recognition.stop()
      } catch {
         // Игнорируем, если распознавание уже запущено
      }
    }
  }, [lang])

  const startListening = useCallback(() => {
    setTranscript('')
    isManuallyStopped.current = false
    setIsListening(true)
    try {
      recognitionRef.current?.start()
    } catch {
      // Игнорируем, если распознавание уже запущено
    }
  }, [])

  const stopListening = useCallback(() => {
    isManuallyStopped.current = true
    setIsListening(false)
    try {
      recognitionRef.current?.stop()
    } catch {
      // Игнорируем, если распознавание уже запущено
    }
  }, [])

  const resetTranscript = useCallback(() => {
    setTranscript('')
  }, [])

  return {
    transcript,
    isListening,
    startListening,
    stopListening,
    resetTranscript,
  }
}

export { useSpeech }
