/* ===== 星月阁 · 首页逻辑 ===== */

let allProducts    = [];
let currentFilter  = 'all';
let currentSub     = 'all';
let currentSort    = 'default';
let searchKeyword  = '';

/* ── Toast ── */
function showToast(msg, type) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className   = 'toast show' + (type ? ' ' + type : '');
  clearTimeout(t._tid);
  t._tid = setTimeout(() => { t.className = 'toast'; }, 2500);
}

/* ── 加载商品 ── */
async function loadProducts() {
  try {
    const res  = await fetch('tables/products?limit=500');
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    allProducts = (data.data || []).filter(p => p.status === 'on_sale');
    renderProducts();
  } catch (e) {
    const grid = document.getElementById('productGrid');
    if (grid) grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:60px;color:#999">加载失败，请刷新重试</p>';
  }
}

/* ── 一级分类筛选 ── */
function filterProducts(cat, btn) {
  currentFilter = cat;
  currentSub    = 'all';
  document.querySelectorAll('.cat-tab').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const subBar = document.getElementById('subCatBar');
  if (subBar) {
    subBar.style.display = cat === '星月菩提' ? 'flex' : 'none';
    document.querySelectorAll('.sub-cat-btn').forEach(b => b.classList.remove('active'));
    const first = document.querySelector('.sub-cat-btn[data-sub="all"]');
    if (first) first.classList.add('active');
  }

  updateURL({ cat: cat === 'all' ? null : cat, sub: null });
  renderProducts();
}

/* ── 二级分类筛选 ── */
function filterSub(sub, btn) {
  currentSub = sub;
  document.querySelectorAll('.sub-cat-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  updateURL({ sub: sub === 'all' ? null : sub });
  renderProducts();
}

/* ── 排序 ── */
function sortProducts(type, btn) {
  currentSort = type;
  document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderProducts();
}

/* ── 搜索 ── */
function handleSearch(val) {
  searchKeyword = val.trim();
  renderProducts();
}

/* ── 渲染列表 ── */
function renderProducts() {
  const grid     = document.getElementById('productGrid');
  const noResult = document.getElementById('noResult');
  if (!grid) return;

  let list = [...allProducts];

  if (currentFilter === 'hot')      list = list.filter(p => p.is_hot);
  else if (currentFilter !== 'all') list = list.filter(p => p.category === currentFilter);

  if (currentFilter === '星月菩提' && currentSub !== 'all')
    list = list.filter(p => p.sub_category === currentSub);

  if (searchKeyword) {
    const kw = searchKeyword.toLowerCase();
    list = list.filter(p =>
      (p.name          || '').toLowerCase().includes(kw) ||
      (p.material_type || '').includes(searchKeyword)    ||
      (p.category      || '').includes(searchKeyword)
    );
  }

  if (currentSort === 'price_asc')  list.sort((a, b) => (a.min_price || 0) - (b.min_price || 0));
  else if (currentSort === 'price_desc') list.sort((a, b) => (b.min_price || 0) - (a.min_price || 0));
  else list.sort((a, b) => (a.sort_order || 99) - (b.sort_order || 99));

  const counter = document.getElementById('totalCount');
  if (counter) counter.textContent = `共 ${list.length} 件`;

  if (!list.length) {
    grid.innerHTML = '';
    if (noResult) noResult.classList.remove('hidden');
    return;
  }
  if (noResult) noResult.classList.add('hidden');
  grid.innerHTML = list.map(renderCard).join('');
}

/* ── 产品卡片 ── */
function renderCard(p) {
  const badges = [
    p.is_hot          ? '<span class="badge badge-hot">热销</span>' : '',
    p.is_new          ? '<span class="badge badge-new">新品</span>' : '',
    p.category==='孤品'? '<span class="badge badge-rare">孤品</span>' : ''
  ].filter(Boolean).join('');

  const tags = [p.color, p.sub_category].filter(Boolean)
    .map(t => `<span class="card-tag">${t}</span>`).join('');

  const priceHtml = p.min_price
    ? `<span class="price-val">${p.min_price}</span>${p.max_price && p.max_price > p.min_price ? `<span class="price-range"> ~ ¥${p.max_price}</span>` : ''}`
    : `<span style="font-size:13px;color:var(--text-muted)">联系咨询</span>`;

  const thumb = p.main_image || '';
  const name  = (p.name || '').replace(/</g,'&lt;').replace(/>/g,'&gt;');

  return `<article class="product-card" onclick="location.href='product.html?id=${encodeURIComponent(p.id)}'">
    <div class="card-img-wrap">
      <img src="${thumb}" alt="${name}" loading="lazy" decoding="async"
        onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22300%22><rect fill=%22%23f7f4f0%22 width=%22300%22 height=%22300%22/><text x=%2250%%22 y=%2250%%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%237b3f1e%22 font-size=%2248%22>🌙</text></svg>'">
      ${badges ? `<div class="card-badges">${badges}</div>` : ''}
    </div>
    <div class="card-body">
      <h3 class="card-title">${name}</h3>
      ${tags ? `<div class="card-tags">${tags}</div>` : ''}
      <div class="card-price">
        <span class="price-label">参考价</span>
        ${priceHtml}
      </div>
    </div>
  </article>`;
}

/* ── URL 辅助 ── */
function updateURL(params) {
  const url = new URL(window.location.href);
  Object.entries(params).forEach(([k, v]) => {
    if (v == null) url.searchParams.delete(k);
    else           url.searchParams.set(k, v);
  });
  history.replaceState(null, '', url);
}

/* ── 初始化 ── */
document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('productGrid')) return;

  const params = new URLSearchParams(window.location.search);
  const cat = params.get('cat');
  const sub = params.get('sub');
  const q   = params.get('q');

  if (cat) {
    currentFilter = cat;
    document.querySelectorAll('.cat-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.cat === cat);
    });
    if (cat === '星月菩提') {
      const sb = document.getElementById('subCatBar');
      if (sb) sb.style.display = 'flex';
    }
  }

  if (sub && cat === '星月菩提') {
    currentSub = sub;
    document.querySelectorAll('.sub-cat-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.sub === sub);
    });
  }

  if (q) {
    searchKeyword = q;
    const inp = document.getElementById('searchInput');
    if (inp) inp.value = q;
  }

  loadProducts();
});
