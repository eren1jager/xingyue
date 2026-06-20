/* ===== 星月阁 · 商品详情页 v3 ===== */
'use strict';

const _params    = new URLSearchParams(window.location.search);
const _productId = _params.get('id');

/* 全局状态（规格选中值，供 onclick 内联使用） */
window._selSize     = null;
window._selBracelet = null;
window._skus        = [];

/* ── Toast ── */
function showToast(msg, type) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className   = 'toast show' + (type ? ' ' + type : '');
  clearTimeout(t._tid);
  t._tid = setTimeout(() => { t.className = 'toast'; }, 2500);
}

/* ── 加载产品 ── */
async function loadProduct() {
  if (!_productId) { location.replace('index.html'); return; }

  try {
    const [pRes, skuRes] = await Promise.all([
      fetch(`tables/products/${_productId}`),
      fetch(`tables/skus?limit=200`)
    ]);
    if (!pRes.ok) throw new Error('商品不存在');

    const p       = await pRes.json();
    const skuData = await skuRes.json();
    const skus    = (skuData.data || []).filter(s => s.product_id === _productId);

    renderDetail(p, skus);
  } catch (e) {
    const layout = document.getElementById('productLayout');
    if (layout) {
      layout.innerHTML = `<p style="padding:80px;text-align:center;color:#999">
        加载失败：${e.message}
      </p>`;
    }
  }
}

/* ── 渲染详情 ── */
function renderDetail(p, skus) {
  document.title = (p.name || '商品详情') + ' · 星月阁';

  const bcCat  = document.getElementById('breadCategory');
  const bcName = document.getElementById('breadName');
  if (bcCat)  bcCat.textContent  = p.category || '商品';
  if (bcName) bcName.textContent = p.name     || '';

  /* 图片列表 */
  let images = [];
  if (Array.isArray(p.images) && p.images.length) {
    images = p.images.filter(Boolean);
  } else if (typeof p.images === 'string' && p.images.startsWith('[')) {
    try { images = JSON.parse(p.images).filter(Boolean); } catch {}
  }
  if (!images.length && p.main_image) images = [p.main_image];

  /* 保存到全局，供规格按钮的 onclick 访问 */
  window._skus = skus;

  /* 初始选中第一个规格 */
  const sizes = [...new Set(skus.map(s => s.spec_size).filter(Boolean))];
  window._selSize     = sizes[0]  || null;
  window._selBracelet = null;

  /* 安全转义 */
  const safe = s => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

  /* 当前 SKU */
  function getCurSku() {
    return window._skus.find(s => s.spec_size === window._selSize) || window._skus[0] || null;
  }
  window._getCurSku = getCurSku;

  /* 价格 HTML */
  function buildPriceHtml(sku) {
    if (sku && sku.price) {
      return `<div class="price-current" id="priceDisplay">${sku.price}</div>`;
    }
    if (p.min_price) {
      return `<div class="price-current">${p.min_price}</div>
              ${p.max_price && p.max_price > p.min_price
                ? `<span class="price-range"> ~ ¥${p.max_price}</span>`
                : ''}`;
    }
    return `<div style="font-size:16px;color:var(--text-muted)">请联系客服咨询</div>`;
  }

  /* 规格选择 HTML */
  const sizesHtml = sizes.length ? `
    <div class="spec-section">
      <div class="spec-group">
        <div class="spec-label-row">
          <strong>珠径规格</strong>
          <span class="spec-selected" id="sizeSelected">${safe(window._selSize || '')}</span>
        </div>
        <div class="spec-options" id="sizeOptions">
          ${sizes.map(s => `
            <button class="spec-btn${s === window._selSize ? ' active' : ''}"
                    data-size="${safe(s)}"
                    onclick="selectSize('${safe(s)}', this)">
              ${safe(s)}
            </button>`).join('')}
        </div>
      </div>
    </div>` : '';

  const html = `
    <div class="product-gallery">
      <div class="gallery-main">
        <img id="mainImg" src="${images[0] || ''}" alt="${safe(p.name)}"
             onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22><rect fill=%22%23f7f4f0%22 width=%22400%22 height=%22400%22/><text x=%2250%%22 y=%2250%%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%237b3f1e%22 font-size=%2264%22>🌙</text></svg>'">
      </div>
      ${images.length > 1 ? `
        <div class="gallery-thumbs">
          ${images.map((img, i) => `
            <div class="gallery-thumb ${i === 0 ? 'active' : ''}" onclick="switchImg('${img}',this)">
              <img src="${img}" alt="图${i+1}" loading="lazy">
            </div>`).join('')}
        </div>` : ''}
    </div>

    <div class="product-info">
      ${p.category ? `<div class="product-category-tag">${safe(p.category)}${p.sub_category ? ' · ' + safe(p.sub_category) : ''}</div>` : ''}
      <h1 class="product-name">${safe(p.name)}</h1>

      <div class="price-block">
        <div id="priceWrap">
          ${buildPriceHtml(getCurSku())}
          <div class="price-note">* 以上为参考价，详情请联系客服</div>
        </div>
      </div>

      ${sizesHtml}

      <div class="contact-block">
        <h4><i class="fas fa-comments" style="color:var(--primary);margin-right:6px"></i>意向咨询</h4>
        <div class="contact-item">
          <i class="fab fa-weixin"></i><span>微信：</span>
          <span class="contact-val">erenjager-1</span>
        </div>
        <div class="contact-item">
          <i class="fas fa-phone-alt"></i><span>电话：</span>
          <span class="contact-val">13040298298</span>
        </div>
      </div>
      <div class="inquiry-hint">
        <i class="fas fa-info-circle"></i>
        <span>本站为展示选品平台，看中商品请添加微信或致电联系</span>
      </div>
    </div>`;

  document.getElementById('productLayout').innerHTML = html;

  /* 详情图 */
  const detailSection = document.getElementById('detailSection');
  const detailImages  = document.getElementById('detailImages');
  if (detailSection && detailImages && images.length) {
    detailSection.style.display = 'block';
    if (p.description) {
      const descEl = document.createElement('div');
      descEl.style.cssText = 'grid-column:1/-1;padding:24px;background:#fff;border-radius:12px;border:1px solid var(--border-light);font-size:14px;line-height:2;color:var(--text-light)';
      descEl.innerHTML = p.description;
      detailImages.appendChild(descEl);
    }
    images.forEach(img => {
      const el = document.createElement('img');
      el.src     = img;
      el.alt     = p.name || '';
      el.loading = 'lazy';
      el.decoding= 'async';
      el.onerror = () => { el.style.display = 'none'; };
      detailImages.appendChild(el);
    });
  }
}

/* ── 选择规格尺寸（全局函数，供 onclick 调用） ── */
window.selectSize = function(size, btn) {
  window._selSize = size;

  /* 更新选中按钮样式 */
  document.querySelectorAll('#sizeOptions .spec-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  /* 更新选中文字 */
  const sel = document.getElementById('sizeSelected');
  if (sel) sel.textContent = size;

  /* 更新价格 */
  updatePriceDisplay();
};

/* ── 更新价格展示 ── */
function updatePriceDisplay() {
  const sku = window._getCurSku ? window._getCurSku() : null;
  const wrap = document.getElementById('priceWrap');
  if (!wrap) return;

  if (sku && sku.price) {
    const el = document.getElementById('priceDisplay');
    if (el) {
      el.textContent = sku.price;
    } else {
      /* 如果元素不存在就重新写 */
      wrap.innerHTML = `<div class="price-current" id="priceDisplay">${sku.price}</div>
                        <div class="price-note">* 以上为参考价，详情请联系客服</div>`;
    }
  }
}

/* ── 切换主图 ── */
window.switchImg = function(url, thumb) {
  const m = document.getElementById('mainImg');
  if (m) m.src = url;
  document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
  if (thumb) thumb.classList.add('active');
};

document.addEventListener('DOMContentLoaded', loadProduct);
