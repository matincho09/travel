import { useEffect, useRef, useState } from 'react'
import { attractions, categories } from './data/attractions'
import AttractionCard from './components/AttractionCard'
import DayPlanner from './components/DayPlanner'
import SideMenu from './components/SideMenu'
import SettingsPage from './components/SettingsPage'
import { addDays, makeId, sumCost, todayString } from './utils'
import './App.css'

const STORAGE_KEY = 'travel-planner-days'

// 하단 메뉴 4개 (사진과 같은 구성)
const tabs = [
  { name: '홈', icon: '🏠' },
  { name: '검색', icon: '🔍' },
  { name: '내 모험', icon: '🧳' },
  { name: '설정', icon: '⚙️' },
]

// 카테고리 아이콘 (홈 화면의 둥근 버튼)
const categoryIcons = { 자연: '🌅', 문화: '🏛️', 체험: '🐴', 먹거리: '🍢' }

// 값을 LocalStorage 와 자동으로 동기화하는 커스텀 훅
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved ? JSON.parse(saved) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue]
}

function createDay(date) {
  return { id: makeId(), date, items: [] }
}

export default function App() {
  const [days, setDays] = useLocalStorage(STORAGE_KEY, [createDay(todayString())])
  const [selectedId, setSelectedId] = useState(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('전체')
  const [tab, setTab] = useState('홈')
  const [menuOpen, setMenuOpen] = useState(false)
  const [theme, setTheme] = useLocalStorage('travel-planner-theme', '밝게')

  // 테마 값에 따라 html 태그에 data-theme 을 붙여 색을 바꿉니다
  useEffect(() => {
    const dark =
      theme === '어둡게' || (theme === '자동' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [theme])

  // 선택한 날이 없으면 첫째 날을 보여줍니다
  const current = days.find((d) => d.id === selectedId) ?? days[0]

  // 특정 날짜만 골라서 바꾸는 함수
  const patchDay = (dayId, change) =>
    setDays((prev) => prev.map((d) => (d.id === dayId ? { ...d, ...change(d) } : d)))

  const addDay = () => {
    const last = days[days.length - 1]
    const day = createDay(last ? addDays(last.date, 1) : todayString())
    setDays((prev) => [...prev, day])
    setSelectedId(day.id)
  }

  const removeDay = (dayId) => {
    if (!window.confirm('이 날의 일정을 모두 지울까요?')) return
    setDays((prev) => prev.filter((d) => d.id !== dayId))
  }

  const changeDate = (dayId, date) => patchDay(dayId, () => ({ date }))

  const addAttraction = (place) => {
    if (!current) return
    patchDay(current.id, (d) => ({
      items: [...d.items, { uid: makeId(), attractionId: place.id, cost: place.price }],
    }))
  }

  const removeItem = (dayId, uid) =>
    patchDay(dayId, (d) => ({ items: d.items.filter((i) => i.uid !== uid) }))

  const changeCost = (dayId, uid, value) =>
    patchDay(dayId, (d) => ({
      items: d.items.map((i) => (i.uid === uid ? { ...i, cost: value === '' ? '' : Number(value) } : i)),
    }))

  const resetAll = () => {
    if (!window.confirm('모든 일정을 지울까요? 되돌릴 수 없습니다.')) return
    setDays([createDay(todayString())])
    setSelectedId(null)
  }

  // 백업 파일에서 읽은 날짜 목록으로 바꿉니다
  const importDays = (list) => {
    setDays(list)
    setSelectedId(null)
  }

  // 메뉴 패널에서 탭을 고르면 이동하고 패널을 닫습니다
  const goTab = (name) => {
    setTab(name)
    setMenuOpen(false)
  }

  const pickRegion = (name) => {
    setQuery(name)
    goTab('검색')
  }

  // 홈에서 카테고리를 누르면 검색 탭으로 이동
  const pickCategory = (c) => {
    setCategory(c)
    setTab('검색')
  }

  const shown = attractions.filter(
    (a) => (category === '전체' || a.category === category) && a.name.includes(query.trim()),
  )
  const total = days.reduce((sum, d) => sum + sumCost(d.items), 0)

  // 추천 관광지를 마우스로 드래그해서 옆으로 넘깁니다 (터치는 기본 밀기 사용)
  const carouselRef = useRef(null)
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false })

  const onDragStart = (e) => {
    if (e.pointerType !== 'mouse') return
    drag.current = { active: true, startX: e.clientX, startScroll: carouselRef.current.scrollLeft, moved: false }
    carouselRef.current.setPointerCapture(e.pointerId)
    carouselRef.current.classList.add('dragging')
  }

  const onDragMove = (e) => {
    const d = drag.current
    if (!d.active) return
    const dx = e.clientX - d.startX
    if (Math.abs(dx) > 5) d.moved = true
    carouselRef.current.scrollLeft = d.startScroll - dx
  }

  const onDragEnd = () => {
    if (!drag.current.active) return
    drag.current.active = false
    carouselRef.current.classList.remove('dragging')
  }

  // 드래그한 뒤 놓은 자리에서 카드 버튼이 눌리지 않게 막습니다
  const onCarouselClick = (e) => {
    if (drag.current.moved) {
      e.stopPropagation()
      e.preventDefault()
      drag.current.moved = false
    }
  }

  // 관광지 카드 목록 (검색 탭과 홈 추천에서 함께 사용)
  const renderCards = (list) =>
    list.map((place) => (
      <AttractionCard
        key={place.id}
        attraction={place}
        canAdd={!!current}
        added={!!current?.items.some((i) => i.attractionId === place.id)}
        onAdd={addAttraction}
      />
    ))

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <img className="brand-logo" src="/logo.svg" alt="모험 로고" />
          ✈️ 내 모험 플랜
        </div>
        <div className="top-right">
          <nav className="top-nav">
            {tabs.map((t) => (
              <button
                key={t.name}
                className={tab === t.name ? 'top-btn active' : 'top-btn'}
                onClick={() => setTab(t.name)}
              >
                {t.icon} {t.name}
              </button>
            ))}
          </nav>
          <button className="menu-btn" aria-label="메뉴 열기" onClick={() => setMenuOpen(true)}>
            ☰
          </button>
        </div>
      </header>

      {tab === '홈' && (
        <main className="page">
          <h1 className="title">어디로 떠나볼까요?</h1>

          <input
            className="search"
            placeholder="관광지, 태그를 검색하세요"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setTab('검색')
            }}
          />

          <section className="new-trip">
            <div>
              <p className="muted small-text">아직 계획한 여행이 없어요</p>
              <h2>새 여행 만들기</h2>
              <p className="muted small-text">날짜를 정하고 관광지를 담아보세요</p>
            </div>
            <button
              className="plus-btn"
              aria-label="새 여행 만들기"
              onClick={() => {
                addDay()
                setTab('내 모험')
              }}
            >
              +
            </button>
          </section>

          <div className="icon-row">
            <button className="icon-item" onClick={() => pickCategory('전체')}>
              <span className="icon-circle">🌏</span>
              <span>전체 보기</span>
            </button>
            {categories.map((c) => (
              <button key={c} className="icon-item" onClick={() => pickCategory(c)}>
                <span className="icon-circle">{categoryIcons[c]}</span>
                <span>{c}</span>
              </button>
            ))}
          </div>

          <div className="section-head">
            <h2>추천 관광지</h2>
            <button className="link" onClick={() => setTab('검색')}>더보기 ›</button>
          </div>
          <div
            className="carousel"
            ref={carouselRef}
            onPointerDown={onDragStart}
            onPointerMove={onDragMove}
            onPointerUp={onDragEnd}
            onPointerCancel={onDragEnd}
            onClickCapture={onCarouselClick}
          >
            {renderCards(attractions.slice(0, 4))}
          </div>
        </main>
      )}

      {tab === '검색' && (
        <main className="page">
          <input
            className="search"
            placeholder="관광지 이름 검색"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="chips">
            {['전체', ...categories].map((c) => (
              <button
                key={c}
                className={category === c ? 'chip active' : 'chip'}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="grid">{renderCards(shown)}</div>
          {shown.length === 0 && <p className="empty">검색 결과가 없어요.</p>}
        </main>
      )}

      {tab === '내 모험' && (
        <>
          <section className="hero">
            <div className="hero-inner">
              <p className="hero-hello">안녕하세요,</p>
              <h1 className="hero-title">나의 여행</h1>
              <p className="hero-sub">여행 계획과 즐겨찾기를 한눈에 확인하세요.</p>
              <div className="hero-stats">
                <div>
                  <span>여행</span>
                  <strong>{days.length}<small>개</small></strong>
                </div>
                <div>
                  <span>담은 장소</span>
                  <strong>{days.reduce((sum, d) => sum + d.items.length, 0)}<small>곳</small></strong>
                </div>
                <div>
                  <span>즐겨찾기</span>
                  <strong>0<small>곳</small></strong>
                </div>
              </div>
            </div>
          </section>

        <main className="page">
          <DayPlanner
            days={days}
            current={current}
            total={total}
            onSelectDay={setSelectedId}
            onAddDay={addDay}
            onRemoveDay={removeDay}
            onChangeDate={changeDate}
            onRemoveItem={removeItem}
            onChangeCost={changeCost}
          />
        </main>
        </>
      )}

      {tab === '설정' && (
        <main className="page">
          <SettingsPage
            days={days}
            theme={theme}
            onTheme={setTheme}
            onImport={importDays}
            onReset={resetAll}
          />
        </main>
      )}

      <SideMenu
        open={menuOpen}
        currentTab={tab}
        theme={theme}
        onClose={() => setMenuOpen(false)}
        onNavigate={goTab}
        onNewTrip={() => {
          addDay()
          goTab('내 모험')
        }}
        onRegion={pickRegion}
        onTheme={setTheme}
      />

      <nav className="bottom-nav" aria-label="하단 메뉴">
        {tabs.map((t) => (
          <button
            key={t.name}
            className={tab === t.name ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setTab(t.name)}
          >
            <span className="nav-icon" aria-hidden="true">{t.icon}</span>
            <span>{t.name}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
