/**
 * js/feed.js
 * お知らせ・ニュース一覧＆詳細ページの制御スクリプト（完全版）
 */

// 1ページあたりの表示件数
const ITEMS_PER_PAGE = 8;

let allItems = [];
let filteredItems = [];
let currentPage = 1;

function initFeedPage() {
  // ページ種別（announce か news）を判定してデータを読み込み
  const feedType = document.body ? document.body.getAttribute('data-feed-type') : 'announce';
  let rawData = [];

  if (feedType === 'news') {
    rawData = (typeof NEWS_DATA !== 'undefined') ? NEWS_DATA : [];
  } else {
    rawData = (typeof ANNOUNCEMENTS_DATA !== 'undefined') ? ANNOUNCEMENTS_DATA : [];
  }

  // 日付が新しい順にソート
  allItems = [...rawData].sort((a, b) => {
    const dA = (a.date || '').replace(/\./g, '');
    const dB = (b.date || '').replace(/\./g, '');
    return dB.localeCompare(dA);
  });
  filteredItems = [...allItems];

  // 年度プルダウンをデータから自動生成
  populateYearOptions(allItems);

  // 絞り込みイベントの設定
  const yearSelect = document.getElementById('filter-year');
  const monthSelect = document.getElementById('filter-month');
  const keywordInput = document.getElementById('filter-keyword');
  const resetBtn = document.getElementById('filter-reset-btn');

  if (yearSelect) yearSelect.addEventListener('change', applyFilters);
  if (monthSelect) monthSelect.addEventListener('change', applyFilters);
  if (keywordInput) keywordInput.addEventListener('input', applyFilters);
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (yearSelect) yearSelect.value = '';
      if (monthSelect) monthSelect.value = '';
      if (keywordInput) keywordInput.value = '';
      applyFilters();
    });
  }

  // 一覧を描画
  renderFeedList();

  // URLパラメータ（?id=ann-01 など）が付いている場合は直接詳細を開く
  const urlParams = new URLSearchParams(window.location.search);
  const initialId = urlParams.get('id');

  try {
    history.replaceState({ view: 'list', page: 1 }, '', window.location.pathname);
  } catch (e) {}

  if (initialId) {
    const targetItem = allItems.find(item => String(item.id) === String(initialId));
    if (targetItem) {
      openDetail(targetItem.id, true);
    }
  }
}

// ページ読み込み完了時に確実に初期化を実行
window.addEventListener('load', initFeedPage);

// ==========================================
// ブラウザ・スマホの「戻る」操作を検知
// ==========================================
window.addEventListener('popstate', (event) => {
  if (event.state && event.state.view === 'detail' && event.state.id) {
    showDetailDOM(event.state.id);
  } else {
    showListDOM();
  }
});

// ==========================================
// 年度選択肢の自動生成
// ==========================================
function populateYearOptions(items) {
  const yearSelect = document.getElementById('filter-year');
  if (!yearSelect) return;

  yearSelect.innerHTML = '<option value="">すべての年度</option>';

  const years = new Set();
  items.forEach(item => {
    if (item.date && item.date.length >= 4) {
      years.add(item.date.substring(0, 4));
    }
  });

  Array.from(years)
    .sort((a, b) => b.localeCompare(a))
    .forEach(year => {
      const opt = document.createElement('option');
      opt.value = year;
      opt.textContent = `${year}年`;
      yearSelect.appendChild(opt);
    });
}

// ==========================================
// 絞り込み処理（年度・月・自由記述）
// ==========================================
function applyFilters() {
  const yearVal = document.getElementById('filter-year').value;
  const monthVal = document.getElementById('filter-month').value;
  const keywordVal = document.getElementById('filter-keyword').value.trim().toLowerCase();

  filteredItems = allItems.filter(item => {
    const parts = (item.date || '').split('.');
    const itemYear = parts[0] || '';
    const itemMonth = parts[1] || '';

    if (yearVal && itemYear !== yearVal) return false;
    if (monthVal && itemMonth !== monthVal) return false;

    if (keywordVal) {
      const targetText = `${item.title} ${item.body || ''}`.toLowerCase();
      if (!targetText.includes(keywordVal)) return false;
    }

    return true;
  });

  currentPage = 1;
  renderFeedList();
}

// ==========================================
// 一覧とページネーションの描画
// ==========================================
function renderFeedList() {
  const listContainer = document.getElementById('feed-article-list');
  const paginationBar = document.getElementById('pagination-bar');
  const countText = document.getElementById('feed-count-text');

  if (!listContainer || !paginationBar) return;

  const totalCount = filteredItems.length;
  if (countText) {
    countText.textContent = `全 ${totalCount} 件`;
  }

  if (totalCount === 0) {
    listContainer.innerHTML = `<div class="empty-message">該当する記事が見つかりませんでした。</div>`;
    paginationBar.innerHTML = '';
    return;
  }

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);
  if (currentPage > totalPages) currentPage = totalPages;

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageItems = filteredItems.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  listContainer.innerHTML = pageItems.map(item => `
    <button type="button" class="feed-list-item" onclick="openDetail('${item.id}')">
      <div class="feed-item-meta">
        <span class="feed-item-date">${item.date}</span>
        <span class="feed-item-arrow">詳細を見る ＞</span>
      </div>
      <div class="feed-item-title">${escapeHtml(item.title)}</div>
    </button>
  `).join('');

  if (totalPages <= 1) {
    paginationBar.innerHTML = '';
    return;
  }

  let pageButtonsHtml = `
    <button type="button" class="page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="changePage(${currentPage - 1})">＜</button>
  `;

  for (let i = 1; i <= totalPages; i++) {
    pageButtonsHtml += `
      <button type="button" class="page-btn ${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">${i}</button>
    `;
  }

  pageButtonsHtml += `
    <button type="button" class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="changePage(${currentPage + 1})">＞</button>
  `;

  paginationBar.innerHTML = pageButtonsHtml;
}

function changePage(pageNum) {
  currentPage = pageNum;
  renderFeedList();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==========================================
// 詳細画面への切り替え・戻る制御
// ==========================================
function openDetail(id, isInitial = false) {
  try {
    history.pushState({ view: 'detail', id: id }, '', `#detail-${id}`);
  } catch (e) {}
  showDetailDOM(id);
}

function backToList() {
  if (history.state && history.state.view === 'detail') {
    history.back();
  } else {
    showListDOM();
  }
}

function showDetailDOM(id) {
  const item = allItems.find(entry => String(entry.id) === String(id));
  if (!item) return;

  const detailContent = document.getElementById('feed-detail-content');
  const updatedHtml = item.updatedDate
    ? `<span>更新日: ${escapeHtml(item.updatedDate)}</span>`
    : '';

  detailContent.innerHTML = `
    <div class="detail-dates">
      <span>投稿日: ${escapeHtml(item.date)}</span>
      ${updatedHtml}
    </div>
    <h2 class="detail-title">${escapeHtml(item.title)}</h2>
    <div class="detail-body">${escapeHtml(item.body || '')}</div>
  `;

  document.getElementById('feed-list-screen').classList.remove('active');
  document.getElementById('feed-detail-screen').classList.add('active');
  document.getElementById('feed-back-btn').style.display = 'inline-block';
  window.scrollTo(0, 0);
}

function showListDOM() {
  document.getElementById('feed-detail-screen').classList.remove('active');
  document.getElementById('feed-list-screen').classList.add('active');
  document.getElementById('feed-back-btn').style.display = 'none';
  window.scrollTo(0, 0);
}

// XSS防止用エスケープ
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, ''');
}