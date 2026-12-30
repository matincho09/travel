import { useState } from 'react'
import { attractions } from '../data/attractions'
import { formatWon, sumCost } from '../utils'

// 날짜별 일정과 경비를 보여주고 고치는 컴포넌트
export default function DayPlanner({
  days,
  current,
  total,
  onSelectDay,
  onAddDay,
  onRemoveDay,
  onChangeDate,
  onRemoveItem,
  onChangeCost,
}) {
  const [planTab, setPlanTab] = useState('여행 일정')

  return (
    <section className="planner">
      <div className="segment">
        <button className={planTab === '여행 일정' ? 'seg-btn active' : 'seg-btn'} onClick={() => setPlanTab('여행 일정')}>
          여행 일정
        </button>
        <button className={planTab === '즐겨찾기' ? 'seg-btn active' : 'seg-btn'} onClick={() => setPlanTab('즐겨찾기')}>
          즐겨찾기
        </button>
      </div>

      {planTab === '즐겨찾기' ? (
        <p className="empty">즐겨찾기 기능은 아직 준비 중이에요.</p>
      ) : (
        <>
          <div className="planner-head">
            <div>
              <h2>내 모험 일정</h2>
              <p className="muted small-text">{days.length}개의 여행</p>
            </div>
            <button className="new-btn" onClick={onAddDay}>+ 새 여행</button>
          </div>

          {days.length === 0 && (
            <div className="empty-box">
              <span className="empty-icon" aria-hidden="true">🧳</span>
              <p>아직 계획한 여행이 없어요.</p>
              <p className="muted small-text">새 여행을 만들고 관광지를 날짜별로 담아보세요.</p>
              <button className="new-btn" onClick={onAddDay}>+ 첫 여행 만들기</button>
            </div>
          )}

      {days.length > 0 && (
        <>
          <div className="day-tabs">
            {days.map((day, index) => (
              <button
                key={day.id}
                className={day.id === current?.id ? 'tab active' : 'tab'}
                onClick={() => onSelectDay(day.id)}
              >
                {index + 1}일차
              </button>
            ))}
          </div>

          {current && (
            <div className="day-box">
              <div className="day-meta">
                <input
                  type="date"
                  value={current.date}
                  onChange={(e) => onChangeDate(current.id, e.target.value)}
                />
                <button className="danger small" onClick={() => onRemoveDay(current.id)}>
                  이 날 삭제
                </button>
              </div>

              {current.items.length === 0 ? (
                <p className="empty">검색 탭에서 관광지를 담아 보세요.</p>
              ) : (
                <ul className="item-list">
                  {current.items.map((item) => {
                    const place = attractions.find((a) => a.id === item.attractionId)
                    return (
                      <li key={item.uid}>
                        <span>{place?.emoji} {place?.name}</span>
                        <input
                          type="number"
                          min="0"
                          step="1000"
                          value={item.cost}
                          aria-label="예상 경비"
                          onChange={(e) => onChangeCost(current.id, item.uid, e.target.value)}
                        />
                        <button className="danger small" onClick={() => onRemoveItem(current.id, item.uid)}>
                          삭제
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}

              <p className="day-sum">
                <span>이 날 경비</span>
                <strong>{formatWon(sumCost(current.items))}</strong>
              </p>
            </div>
          )}
        </>
      )}

          <div className="budget">
            <span>전체 예상 경비</span>
            <strong>{formatWon(total)}</strong>
          </div>
        </>
      )}
    </section>
  )
}
