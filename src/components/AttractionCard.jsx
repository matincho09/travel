import { useState } from 'react'
import { formatWon } from '../utils'

// 관광지 한 개를 카드로 보여주는 컴포넌트
// 사진 파일이 없으면 이모지로 대신 보여줍니다
export default function AttractionCard({ attraction, added, canAdd, onAdd }) {
  const [photoFailed, setPhotoFailed] = useState(false)
  const showPhoto = attraction.image && !photoFailed

  return (
    <article className="card">
      {showPhoto ? (
        <img
          className="card-photo"
          src={attraction.image}
          alt={attraction.name}
          draggable={false}
          onError={() => setPhotoFailed(true)}
        />
      ) : (
        <div className="card-emoji" aria-hidden="true">
          {attraction.emoji}
        </div>
      )}
      <div className="card-body">
        <span className="tag">{attraction.category}</span>
        <h3>{attraction.name}</h3>
        <p className="place">📍 {attraction.location}</p>
        <p>{attraction.description}</p>
        <div className="card-footer">
          <strong>{formatWon(attraction.price)}</strong>
          <button onClick={() => onAdd(attraction)} disabled={!canAdd || added}>
            {added ? '담김 ✓' : '일정에 담기'}
          </button>
        </div>
      </div>
    </article>
  )
}
