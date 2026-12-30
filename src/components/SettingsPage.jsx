import { useRef } from 'react'

const APP_VERSION = '1.2.0'

// 화면에 보이는 이름과 실제 저장되는 테마 값을 연결합니다
const themeCards = [
  { value: '밝게', label: '밝은 모드', icon: '☀️' },
  { value: '어둡게', label: '다크 모드', icon: '🌙' },
  { value: '자동', label: '자동 (시스템)', icon: '🖥️' },
]

// 설정 탭: 테마, 저장 현황, 백업, 관리, 앱 정보
export default function SettingsPage({ days, theme, onTheme, onImport, onReset }) {
  const fileRef = useRef(null)

  const placeCount = days.reduce((sum, d) => sum + d.items.length, 0)
  const storageKb = (new Blob([JSON.stringify(days)]).size / 1024).toFixed(1)
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches

  // 일정 데이터를 JSON 파일로 저장합니다
  const exportData = () => {
    const blob = new Blob([JSON.stringify({ days }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'travel-planner-backup.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  // 브라우저 캐시 저장소를 비웁니다 (일정 데이터는 그대로 남아요)
  const clearImageCache = async () => {
    if (!('caches' in window)) {
      window.alert('이 브라우저는 캐시 삭제를 지원하지 않아요.')
      return
    }
    const names = await caches.keys()
    await Promise.all(names.map((name) => caches.delete(name)))
    window.alert('이미지 캐시를 삭제했어요.')
  }

  // 백업 JSON 파일을 읽어 현재 데이터를 바꿉니다
  const importData = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (!Array.isArray(data.days)) throw new Error('invalid')
      if (!window.confirm('현재 데이터를 덮어쓸까요?')) return
      onImport(data.days)
      window.alert('가져오기가 끝났어요.')
    } catch {
      window.alert('올바른 백업 파일이 아니에요.')
    }
  }

  return (
    <section className="settings">
      <div className="settings-card">
        <h2>설정</h2>
        <p className="muted small-text">데이터는 이 브라우저(LocalStorage)에만 저장돼요.</p>
      </div>

      <div className="settings-card">
        <h3 className="settings-title">🎨 화면 테마</h3>
        <div className="theme-cards">
          {themeCards.map((t) => (
            <button
              key={t.value}
              className={theme === t.value ? 'theme-card active' : 'theme-card'}
              onClick={() => onTheme(t.value)}
            >
              <span className="theme-card-icon" aria-hidden="true">{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>
        {theme === '자동' && (
          <p className="muted small-text">
            기기 설정을 따라 자동으로 바꿔요. 지금은 {systemDark ? '다크' : '밝은'} 모드예요.
          </p>
        )}
      </div>

      <div className="settings-card">
        <h3 className="settings-title">💾 저장된 데이터</h3>
        <div className="stats">
          <div>
            <span className="stat-num">{days.length}</span>
            <span className="muted small-text">날짜</span>
          </div>
          <div>
            <span className="stat-num">{placeCount}</span>
            <span className="muted small-text">일정 장소</span>
          </div>
        </div>
        <p className="muted small-text">사용 중인 저장 공간: {storageKb} KB</p>
      </div>

      <div className="settings-card">
        <h3 className="settings-title">📦 백업</h3>
        <div className="setting-list">
          <button className="setting-row" onClick={exportData}>
            <span>
              <strong>데이터 내보내기</strong>
              <span className="muted small-text">일정을 JSON 파일로 저장</span>
            </span>
            <span aria-hidden="true">⬇️</span>
          </button>
          <button className="setting-row" onClick={() => fileRef.current?.click()}>
            <span>
              <strong>데이터 가져오기</strong>
              <span className="muted small-text">백업 JSON 파일에서 복원 (현재 데이터를 덮어씀)</span>
            </span>
            <span aria-hidden="true">⬆️</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={importData}
          />
        </div>
      </div>

      <div className="settings-card">
        <h3 className="settings-title">🛠️ 관리</h3>
        <div className="setting-list">
          <button className="setting-row" onClick={clearImageCache}>
            <span>
              <strong>이미지 캐시 삭제</strong>
              <span className="muted small-text">관광지 사진 주소를 다시 불러옵니다</span>
            </span>
            <span aria-hidden="true">🖼️</span>
          </button>
        </div>
        <button className="danger wide" onClick={onReset}>전체 데이터 초기화</button>
        <p className="muted small-text">일정과 경비를 모두 지우고 되돌릴 수 없어요.</p>
      </div>

      <div className="settings-card">
        <h3 className="settings-title">ℹ️ 앱 정보</h3>
        <div className="info-row">
          <span className="muted">버전</span>
          <strong>v{APP_VERSION}</strong>
        </div>
        <div className="info-row">
          <span className="muted">관광지 사진</span>
          <strong>한국어 위키백과</strong>
        </div>
        <div className="info-row">
          <span className="muted">입장료</span>
          <strong>참고용 예상 금액</strong>
        </div>
      </div>
    </section>
  )
}
