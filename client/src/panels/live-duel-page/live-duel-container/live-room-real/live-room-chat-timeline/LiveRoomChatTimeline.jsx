import React from 'react'
import { FiVolume2, FiPause, FiPlay } from 'react-icons/fi'
import AvatarOrPlaceholder from '../../../../../components/avatar-or-placeholder/AvatarOrPlaceholder'
import styles from './LiveRoomChatTimeline.module.css'

const LiveRoomChatTimeline = ({
  audioTracks,
  currentUserId,
  playingTrackUrl,
  onPlayTrack,
}) => {
  const tracksCount = audioTracks.length

  return (
    <div className={styles.chat_timeline_card}>
      <h4 className={styles.timeline_title}>
        <FiVolume2 /> История реплик поединка ({tracksCount} из 4)
      </h4>

      {tracksCount === 0 ? (
        <div className={styles.empty_chat_hint}>
          История пуста. Спикер А должен записать вступительный
          монолог.
        </div>
      ) : (
        <div className={styles.tracks_list}>
          {audioTracks.map((track, idx) => {
            const trackSenderObj = track.sender || {}
            const senderId = trackSenderObj._id || trackSenderObj
            const isTrackFromMe =
              senderId?.toString() === currentUserId?.toString()
            const isCurrentPlaying = playingTrackUrl === track.fileUrl

            const speakerName =
              trackSenderObj.displayName ||
              trackSenderObj.firstName ||
              (isTrackFromMe ? 'Вы' : 'Оппонент')

            return (
              <div
                key={idx}
                className={`${styles.track_bubble_row} ${isTrackFromMe ? styles.row_my : styles.row_opponent}`}
              >
                <div className={styles.avatar_container}>
                  <AvatarOrPlaceholder
                    user={{
                      ...trackSenderObj,
                      displayName: speakerName,
                    }}
                    sizeClass="size_s"
                  />
                </div>

                <div className={styles.track_bubble}>
                  <span className={styles.speaker_name_label}>
                    {speakerName} (Реплика #{idx + 1})
                  </span>

                  <button
                    className={`${styles.play_bubble_btn} ${isCurrentPlaying ? styles.playing_active : ''}`}
                    onClick={() => onPlayTrack(track.fileUrl)}
                  >
                    {isCurrentPlaying ? (
                      <FiPause size={14} />
                    ) : (
                      <FiPlay size={14} />
                    )}
                    <span>
                      {isCurrentPlaying
                        ? 'Пауза'
                        : 'Слушать аргумент'}
                    </span>
                  </button>

                  {track.timestamp && (
                    <span className={styles.track_time}>
                      {new Date(track.timestamp).toLocaleTimeString(
                        [],
                        { hour: '2-digit', minute: '2-digit' },
                      )}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default LiveRoomChatTimeline
