// 햄버거 버튼을 누르면 열리는 옆 메뉴 패널
const menuItems = [
  { name: '홈', icon: '🏠' },
  { name: '검색', icon: '🔍' },
  { name: '내 모험', icon: '🧳' },
  { name: '설정', icon: '⚙️' },
]

const regions = ['서울', '부산', '제주', '경주', '강릉', '전주', '여수']

const themes = [
  { name: '밝게', icon: '☀️' },
  { name: '어둡게', icon: '🌙' },
  { name: '자동', icon: '🖥️' },
]

export default function SideMenu({ open, currentTab, theme, onClose, onNavigate, onNewTrip, onRegion, onTheme }) {
  return (
    <>
      {open && <div className="overlay" onClick={onClose} />}

      <aside className={open ? 'drawer open' : 'drawer'} aria-hidden={!open}>
        <div className="drawer-head">
          <span className="brand">✈️ 내 모험 플랜</span>
          <button className="close-btn" aria-label="메뉴 닫기" onClick={onClose}>✕</button>
        </div>

        <ul className="drawer-list">
          {menuItems.map((m) => (
            <li key={m.name}>
              <button
                className={currentTab === m.name ? 'drawer-item active' : 'drawer-item'}
                onClick={() => onNavigate(m.name)}
              >
                <span>{m.icon} {m.name}</span>
                <span aria-hidden="true">›</span>
              </button>
            </li>
          ))}
        </ul>

        <button className="drawer-new" onClick={onNewTrip}>+ 새 여행 만들기</button>

        <h3 className="drawer-label">지역 바로가기</h3>
        <div className="region-chips">
          {regions.map((r) => (
            <button key={r} className="chip" onClick={() => onRegion(r)}>{r}</button>
          ))}
        </div>

        <h3 className="drawer-label">화면 테마</h3>
        <div className="theme-row">
          {themes.map((t) => (
            <button
              key={t.name}
              className={theme === t.name ? 'theme-btn active' : 'theme-btn'}
              onClick={() => onTheme(t.name)}
            >
              {t.icon} {t.name}
            </button>
          ))}
        </div>
      </aside>
    </>
  )
}
