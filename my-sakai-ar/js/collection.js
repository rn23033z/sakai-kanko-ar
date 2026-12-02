/**
 * js/collection.js
 * 図鑑・コレクション画面の制御スクリプト（完全版）
 */

document.addEventListener('DOMContentLoaded', () => {
  // ハンバーガーメニュー開閉
  const openBtn = document.getElementById('open-menu-btn');
  const closeBtn = document.getElementById('close-menu-btn');
  const drawerMenu = document.getElementById('drawer-menu');
  const drawerOverlay = document.getElementById('drawer-overlay');

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      drawerMenu.classList.add('active');
      drawerOverlay.classList.add('active');
    });
  }

  const closeMenu = () => {
    if (drawerMenu) drawerMenu.classList.remove('active');
    if (drawerOverlay) drawerOverlay.classList.remove('active');
  };
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  if (drawerOverlay) drawerOverlay.addEventListener('click', closeMenu);

  // 初期状態の履歴をセット
  try {
    history.replaceState({ screen: 'select' }, '', '#select');
  } catch (e) {}

  // 初期データ描画
  renderStampBook();
  renderCharacterGuide();
});

// ==========================================
// ブラウザ・スマホの「戻る」操作を検知
// ==========================================
window.addEventListener('popstate', (event) => {
  if (event.state && event.state.screen) {
    applyScreen(event.state.screen);
  } else {
    applyScreen('select');
  }
});

// ==========================================
// 画面切り替え関数（ユーザー操作時）
// ==========================================
function showMenuScreen() {
  if (history.state && (history.state.screen === 'stamps' || history.state.screen === 'characters')) {
    history.back();
  } else {
    applyScreen('select');
  }
}

function showStampScreen() {
  renderStampBook();
  try {
    history.pushState({ screen: 'stamps' }, '', '#stamps');
  } catch (e) {}
  applyScreen('stamps');
}

function showCharaScreen() {
  renderCharacterGuide();
  try {
    history.pushState({ screen: 'characters' }, '', '#characters');
  } catch (e) {}
  applyScreen('characters');
}

// 実際の画面DOM切り替え処理
function applyScreen(screenName) {
  document.querySelectorAll('.collection-screen').forEach(el => {
    el.classList.remove('active');
  });

  const backBtn = document.getElementById('sub-back-btn');

  if (screenName === 'stamps') {
    document.getElementById('screen-stamps').classList.add('active');
    if (backBtn) backBtn.style.display = 'inline-block';
  } else if (screenName === 'characters') {
    document.getElementById('screen-characters').classList.add('active');
    if (backBtn) backBtn.style.display = 'inline-block';
  } else {
    document.getElementById('screen-select').classList.add('active');
    if (backBtn) backBtn.style.display = 'none';
  }

  window.scrollTo(0, 0);
}

// ==========================================
// ① スタンプ帳（6枠）の描画
// ==========================================
function renderStampBook() {
  const container = document.getElementById('stamp-grid-container');
  if (!container || typeof STAMP_BOOK_DATA === 'undefined') return;

  let gotStamps = [];
  try {
    gotStamps = JSON.parse(localStorage.getItem('my_stamps') || '["stamp01"]');
  } catch (e) {
    gotStamps = [];
  }

  container.innerHTML = STAMP_BOOK_DATA.map(stamp => {
    const isUnlocked = gotStamps.includes(stamp.id);

    const visualHtml = isUnlocked
      ? `<img src="${stamp.image}" alt="${stamp.spotName}">`
      : `<div class="stamp-dashed-circle"></div>`;

    return `
      <div class="stamp-slot-card">
        <div class="stamp-circle-area">
          ${visualHtml}
        </div>
        <div class="stamp-spot-name">${stamp.spotName}</div>
      </div>
    `;
  }).join('');
}

// ==========================================
// ② キャラ図鑑の描画
// ==========================================
function renderCharacterGuide() {
  const container = document.getElementById('chara-list-container');
  if (!container || typeof CHARACTER_GUIDE_DATA === 'undefined') return;

  let gotCharas = [];
  try {
    gotCharas = JSON.parse(localStorage.getItem('my_chars') || '["chara01", "chara03"]');
  } catch (e) {
    gotCharas = [];
  }

  container.innerHTML = CHARACTER_GUIDE_DATA.map(chara => {
    const isUnlocked = gotCharas.includes(chara.id);

    const imageHtml = isUnlocked
      ? `<div class="chara-img-box"><img src="${chara.image}" alt="${chara.name}"></div>`
      : `<div class="chara-img-box locked"><span class="chara-unknown-mark">?</span></div>`;

    const descText = isUnlocked
      ? chara.description
      : 'どんなキャラクターなんだろう<br>探しに行ってみよう！';

    const chatHref = isUnlocked ? `chat.html?chara=${chara.id}` : 'javascript:void(0)';
    const photoHref = isUnlocked ? `photo.html?chara=${chara.id}` : 'javascript:void(0)';
    const disabledClass = isUnlocked ? '' : 'disabled';

    return `
      <div class="chara-guide-card">
        <div class="chara-card-top">
          <div class="chara-left-col">
            ${imageHtml}
            <div class="chara-location-box">
              会える場所<br>${chara.location}
            </div>
          </div>
          <div class="chara-right-col">
            <div class="chara-name">${chara.name}</div>
            <div class="chara-desc">${descText}</div>
          </div>
        </div>

        <div class="chara-action-row">
          <a href="${chatHref}" class="chara-action-btn ${disabledClass}">
            <div class="btn-text-group">
              <span class="btn-ja-main">チャット</span>
              <span class="btn-en-sub">Chat</span>
            </div>
            <svg class="btn-svg-icon" viewBox="0 0 24 24">
              <path d="M12 3C6.48 3 2 6.58 2 11c0 2.13 1.05 4.07 2.75 5.48L4 21l4.85-2.06c1.01.29 2.06.46 3.15.46 5.52 0 10-3.58 10-8s-4.48-8-10-8zm-3 9c-.83 0-1.5-.67-1.5-1.5S8.17 9 9 9s1.5.67 1.5 1.5S9.83 12 9 12zm3 0c-.83 0-1.5-.67-1.5-1.5S11.17 9 12 9s1.5.67 1.5 1.5S12.83 12 12 12zm3 0c-.83 0-1.5-.67-1.5-1.5S14.17 9 15 9s1.5.67 1.5 1.5S15.83 12 15 12z"/>
            </svg>
          </a>

          <a href="${photoHref}" class="chara-action-btn ${disabledClass}">
            <div class="btn-text-group">
              <span class="btn-ja-sub">一緒にカメラ</span>
              <span class="btn-en-sub">Take a picture together</span>
            </div>
            <svg class="btn-svg-icon" viewBox="0 0 24 24">
              <path d="M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
            </svg>
          </a>
        </div>
      </div>
    `;
  }).join('');
}