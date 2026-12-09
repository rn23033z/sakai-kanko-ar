/**
 * js/main.js
 * ホーム画面の動的制御スクリプト（ローカル＆Web両対応・完全版）
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. スライダーの初期化と自動切り替え (手動タップ対応)
  // ==========================================
  const sliderContainer = document.getElementById('hero-slider');
  const dotsContainer = document.getElementById('slider-dots');
  let currentSlide = 0;
  let slideInterval = null;

  if (typeof HERO_SLIDES !== 'undefined' && HERO_SLIDES.length > 0 && sliderContainer && dotsContainer) {

    function goToSlide(index) {
      const slides = document.querySelectorAll('.slide-item');
      const dots = document.querySelectorAll('.dot');

      if (slides.length === 0 || dots.length === 0) return;

      slides[currentSlide].classList.remove('active');
      dots[currentSlide].classList.remove('active');

      currentSlide = index;

      slides[currentSlide].classList.add('active');
      dots[currentSlide].classList.add('active');
    }

    function startAutoSlide() {
      if (slideInterval) clearInterval(slideInterval);
      slideInterval = setInterval(() => {
        const nextSlide = (currentSlide + 1) % HERO_SLIDES.length;
        goToSlide(nextSlide);
      }, 3500);
    }

    HERO_SLIDES.forEach((slide, index) => {
      const slideDiv = document.createElement('div');
      slideDiv.className = `slide-item ${index === 0 ? 'active' : ''}`;
      slideDiv.style.backgroundImage = `url('${slide.imageUrl}')`;

      const titleDiv = document.createElement('div');
      titleDiv.className = 'slide-title';
      titleDiv.innerText = slide.title;

      slideDiv.appendChild(titleDiv);
      sliderContainer.appendChild(slideDiv);

      const dot = document.createElement('div');
      dot.className = `dot ${index === 0 ? 'active' : ''}`;

      dot.addEventListener('click', () => {
        goToSlide(index);
        startAutoSlide();
      });

      dotsContainer.appendChild(dot);
    });

    startAutoSlide();
  }

  // ==========================================
  // 2. カードリストの生成 (新しい順に上位5件まで自動表示)
  // ==========================================
  function renderCards(containerId, dataList, pageUrl, limitCount = 5) {
    const container = document.getElementById(containerId);
    if (!container || !dataList) return;

    // 日付が新しい順に並べ替え（'YYYY.MM.DD' 形式に対応）
    const sortedList = [...dataList].sort((a, b) => {
      const dateA = String(a.date || '').replace(/\./g, '');
      const dateB = String(b.date || '').replace(/\./g, '');
      return dateB.localeCompare(dateA);
    });

    // 上位 limitCount 件（5件）まで切り出し
    const displayList = sortedList.slice(0, limitCount);

    // ローカル(file://)でもWeb(https://)でも確実にIDを渡すためハッシュ(#detail-ID)を使用
    const itemsHtml = displayList.map(item => `
      <a href="${pageUrl}#detail-${item.id}" class="content-card" onclick="try{sessionStorage.setItem('open_article_id','${item.id}')}catch(e){}">
        <div class="card-title">${item.title}</div>
        <div class="card-date">${item.date}</div>
      </a>
    `).join('');

    // 一番最後に追加する「もっと見る」カード
    const moreCardHtml = `
      <a href="${pageUrl}" class="content-card more-card" onclick="try{sessionStorage.removeItem('open_article_id')}catch(e){}">
        <div class="more-card-inner">
          <span>もっと見る</span>
          <span class="more-arrow">→</span>
        </div>
      </a>
    `;

    container.innerHTML = itemsHtml + moreCardHtml;
  }

  if (typeof ANNOUNCEMENTS_DATA !== 'undefined') {
    renderCards('announce-list', ANNOUNCEMENTS_DATA, 'announce.html', 5);
  }
  if (typeof NEWS_DATA !== 'undefined') {
    renderCards('news-list', NEWS_DATA, 'news.html', 5);
  }
  if (typeof CONTACT_DATA !== 'undefined') {
    renderCards('contact-list', CONTACT_DATA, 'contact.html', 5);
  }

  // ==========================================
  // 3. ハンバーガーメニューの開閉制御
  // ==========================================
  const openBtn = document.getElementById('open-menu-btn');
  const closeBtn = document.getElementById('close-menu-btn');
  const drawerMenu = document.getElementById('drawer-menu');
  const drawerOverlay = document.getElementById('drawer-overlay');

  function openMenu() {
    if (drawerMenu) drawerMenu.classList.add('active');
    if (drawerOverlay) drawerOverlay.classList.add('active');
  }

  function closeMenu() {
    if (drawerMenu) drawerMenu.classList.remove('active');
    if (drawerOverlay) drawerOverlay.classList.remove('active');
  }

  if (openBtn) openBtn.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  if (drawerOverlay) drawerOverlay.addEventListener('click', closeMenu);

});
