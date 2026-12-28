import React, { useEffect, useState, useRef } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { fetchCheckRoomStatus } from '../../../../redux/slices/liveDuelSlice'

import LiveRoomHeader from './live-room-header/LiveRoomHeader'
import LiveRoomTopic from './live-room-topic/LiveRoomTopic'
import LiveRoomAudioRecorder from './live-room-audio-recorder/LiveRoomAudioRecorder'
import LiveRoomFeedback from './live-room-feedback/LiveRoomFeedback'
import LiveRoomChatTimeline from './live-room-chat-timeline/LiveRoomChatTimeline'
import styles from './LiveRoomReal.module.css'

const LiveRoomReal = () => {
  const dispatch = useDispatch()
  const { currentRoom, isOpponentOffline } = useSelector(
    (state) => state.liveDuel,
  )
  const currentUserId = useSelector(
    (state) => state.profile?.user?._id || state.auth?.user?._id,
  )

  const roomId = currentRoom?._id
  const [playingTrackUrl, setPlayingTrackUrl] = useState(null)

  const audioRef = useRef(null)
  const pollingRef = useRef(null)

  const audioTracks = currentRoom?.audioTracks || []
  const tracksCount = audioTracks.length

  const currentRound =
    tracksCount >= 4
      ? 'feedback'
      : tracksCount < 2
        ? 'speakerA'
        : 'speakerB'

  const userAId = currentRoom?.userA?._id || currentRoom?.userA
  const isSpeakerA = userAId?.toString() === currentUserId?.toString()

  const isMyTurn =
    currentRound !== 'feedback' &&
    ((tracksCount % 2 === 0 && isSpeakerA) ||
      (tracksCount % 2 !== 0 && !isSpeakerA))

  const mySide = isSpeakerA
    ? currentRoom?.topic?.sideA
    : currentRoom?.topic?.sideB

  useEffect(() => {
    if (!roomId || currentRound === 'feedback') return
    pollingRef.current = setInterval(() => {
      dispatch(fetchCheckRoomStatus({ roomId }))
        .unwrap()
        .then((res) => {
          if (
            res.room?.status === 'completed' ||
            (res.room?.audioTracks?.length || 0) >= 4
          ) {
            clearInterval(pollingRef.current)
          }
        })
        .catch(() => {})
    }, 3000)
    return () => clearInterval(pollingRef.current)
  }, [roomId, currentRound, dispatch])

  const handlePlayTrack = (fileUrl) => {
    if (playingTrackUrl === fileUrl) {
      audioRef.current.pause()
      setPlayingTrackUrl(null)
    } else {
      setPlayingTrackUrl(fileUrl)
      const isLocal =
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1'
      audioRef.current.src = `${isLocal ? 'http://localhost:5020' : 'https://govorix.ru'}/api/static/${fileUrl}`
      audioRef.current.load()
      audioRef.current.play().catch((e) => console.error(e))
      audioRef.current.onended = () => setPlayingTrackUrl(null)
    }
  }

  return (
    <div className={styles.duel_room_container}>
      <audio ref={audioRef} style={{ display: 'none' }} />

      <LiveRoomHeader
        currentRound={currentRound}
        tracksCount={tracksCount}
      />
      <LiveRoomTopic topic={currentRoom?.topic} mySide={mySide} />

      <LiveRoomChatTimeline
        audioTracks={audioTracks}
        currentUserId={currentUserId}
        playingTrackUrl={playingTrackUrl}
        onPlayTrack={handlePlayTrack}
      />

      <div className={styles.action_zone_wrapper}>
        {currentRound !== 'feedback' ? (
          isOpponentOffline ? (
            <div className={styles.opponent_turn_waiting_box}>
              <p className={styles.waiting_text}>
                ⚠️ Оппонент отключился или потерял связь. Ожидаем
                возвращения в дуэль...
              </p>
            </div>
          ) : isMyTurn ? (
            <LiveRoomAudioRecorder
              roomId={roomId}
              onUploadSuccess={() =>
                dispatch(fetchCheckRoomStatus({ roomId }))
              }
            />
          ) : (
            <div className={styles.opponent_turn_waiting_box}>
              <div className={styles.waiting_loader}>
                <div className={styles.loader_dot}></div>
                <div className={styles.loader_dot}></div>
                <div className={styles.loader_dot}></div>
              </div>
              <p className={styles.waiting_text}>
                ⏳ Оппонент формулирует мысль<span>.</span>
                <span>.</span>
                <span>.</span>
              </p>
            </div>
          )
        ) : (
          <LiveRoomFeedback
            roomId={roomId}
            currentRoom={currentRoom}
          />
        )}
      </div>
    </div>
  )
}

export default LiveRoomReal
