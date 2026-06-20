/* ===== 星月阁 · 后台管理 v4（精简版 · 仅新增/编辑/删除） ===== */
'use strict';

const ADMIN_PWD = 'admin123';
let skuRows   = [];   // 当前表单内的 SKU 行 [{spec_size, price, id?}]
let editingId = null; // 当前编辑的商品 ID，null = 新增模式

/* ================================================================
   核心 API 工具
   - apiCall(method, path, body?) → 返回解析后的 JSON（DELETE 返回 null）
   - 所有错误都抛出，由调用方 catch 后 showToast
================================================================ */
async function apiCall(method, path, body) {
  const opts = { method };
  if (body !== undefined) {
    opts.headers = { 'Content-Type': 'application/json' };
    opts.body    = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(path, opts);
  } catch (netErr) {
    throw new Error('网络错误，请检查连接：' + netErr.message);
  }

  /* DELETE 成功是 204，没有 body */
  if (method === 'DELETE') {
    if (res.status === 204 || res.ok) return null;
    let msg = `删除失败（HTTP ${res.status}）`;
    try { const j = await res.json(); msg = j.error || j.message || msg; } catch {}
    throw new Error(msg);
  }

  /* 其他方法先读文本，再尝试 JSON 解析 */
  const text = await res.text();
  if (!res.ok) {
    let msg = `请求失败（HTTP ${res.status}）`;
    try { const j = JSON.parse(text); msg = j.error || j.message || msg; } catch {}
    throw new Error(msg);
  }
  if (!text || !text.trim()) return {};
  try { return JSON.parse(text); } catch {
    throw new Error('服务器返回了非 JSON 数据');
  }
}

/* ================================================================
   登录 / 登出
================================================================ */
function adminLogin() {
  const el  = document.getElementById('adminPwd');
  const pwd = el ? el.value.trim() : '';
  if (pwd === ADMIN_PWD) {
    sessionStorage.setItem('adminLoggedIn', '1');
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminWrap').style.display   = 'flex';
    switchPage('dashboard', document.querySelector('.nav-link[data-page="dashboard"]'));
  } else {
    showToast('密码错误，请重试', 'error');
    if (el) { el.value = ''; el.focus(); }
  }
}

function adminLogout() {
  sessionStorage.removeItem('adminLoggedIn');
  location.reload();
}

/* ================================================================
   页面切换
================================================================ */
function switchPage(name, el) {
  document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  const page = document.getElementById('page' + name.charAt(0).toUpperCase() + name.slice(1));
  if (page) page.classList.add('active');
  if (el)   el.classList.add('active');
  if (name === 'dashboard') loadDashboard();
  if (name === 'products')  loadAdminProducts();
}

/* ================================================================
   数据总览
================================================================ */
async function loadDashboard() {
  const cardsEl  = document.getElementById('dashCards');
  const recentEl = document.getElementById('recentProducts');
  if (!cardsEl) return;
  cardsEl.innerHTML = '<div class="loading-inline"><i class="fas fa-spinner fa-spin"></i></div>';

  try {
    const data     = await apiCall('GET', 'tables/products?limit=500');
    const products = data.data || [];

    cardsEl.innerHTML = `
      <div class="dash-card">
        <div class="dash-icon green"><i class="fas fa-box"></i></div>
        <div><div class="dash-val">${products.length}</div><div class="dash-lbl">商品总数</div></div>
      </div>
      <div class="dash-card">
        <div class="dash-icon blue"><i class="fas fa-fire"></i></div>
        <div><div class="dash-val">${products.filter(p => p.is_hot).length}</div><div class="dash-lbl">热销商品</div></div>
      </div>
      <div class="dash-card">
        <div class="dash-icon orange"><i class="fas fa-star"></i></div>
        <div><div class="dash-val">${products.filter(p => p.is_new).length}</div><div class="dash-lbl">新品</div></div>
      </div>`;

    if (recentEl) {
      const recent = [...products]
        .sort((a, b) => (b.created_at || 0) - (a.created_at || 0))
        .slice(0, 6);
      recentEl.innerHTML = recent.length
        ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px">
            ${recent.map(p => `
              <div style="background:#fff;border-radius:8px;overflow:hidden;border:1px solid #eee;cursor:pointer"
                   onclick="switchPage('products',document.querySelector('.nav-link[data-page=products]'))">
                <img src="${esc(p.main_image||'')}" style="width:100%;height:80px;object-fit:cover;display:block;background:#f5efe6"
                     onerror="this.removeAttribute('src')" alt="">
                <div style="padding:6px 8px">
                  <div style="font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name||'')}</div>
                  <div style="font-size:11px;color:#E53935;margin-top:2px">¥${p.min_price||'—'}</div>
                </div>
              </div>`).join('')}
          </div>`
        : '<p style="text-align:center;padding:24px;color:#aaa">暂无商品，请前往"商品管理"新增</p>';
    }
  } catch (e) {
    cardsEl.innerHTML = `<p style="padding:24px;color:#aaa">加载失败：${esc(e.message)}</p>`;
  }
}

/* ================================================================
   商品列表
================================================================ */
async function loadAdminProducts() {
  const keyword = (document.getElementById('fKeyword') || {}).value || '';
  const wrap    = document.getElementById('productTableWrap');
  if (!wrap) return;
  wrap.innerHTML = '<div class="loading-inline"><i class="fas fa-spinner fa-spin"></i></div>';

  try {
    const data = await apiCall('GET', 'tables/products?limit=500');
    let list   = data.data || [];
    if (keyword) list = list.filter(p => (p.name || '').includes(keyword));
    list.sort((a, b) => (a.sort_order || 99) - (b.sort_order || 99) || (b.created_at || 0) - (a.created_at || 0));

    if (!list.length) {
      wrap.innerHTML = '<p style="text-align:center;padding:40px;color:#aaa">暂无商品，点击右上角"新增商品"开始添加</p>';
      return;
    }

    wrap.innerHTML = `
      <table class="admin-table">
        <thead>
          <tr>
            <th>图片</th>
            <th>商品名称</th>
            <th>分类</th>
            <th>价格区间</th>
            <th style="text-align:center">操作</th>
          </tr>
        </thead>
        <tbody>
          ${list.map(p => `
            <tr>
              <td>
                <img class="prod-thumb" src="${esc(p.main_image||'')}" alt=""
                     onerror="this.style.background='#f5efe6';this.removeAttribute('src')">
              </td>
              <td>
                <div style="font-weight:600;font-size:13px">${esc(p.name||'')}</div>
                ${p.sub_category ? `<div style="font-size:11px;color:#aaa">${esc(p.sub_category)}</div>` : ''}
              </td>
              <td style="color:#666;font-size:13px">${esc(p.category||'—')}</td>
              <td style="color:#E53935;font-weight:700;white-space:nowrap">
                ${p.min_price ? `¥${p.min_price}${p.max_price && p.max_price !== p.min_price ? ' ~ ¥'+p.max_price : ''}` : '—'}
              </td>
              <td>
                <div class="act-btns" style="justify-content:center">
                  <button class="act-btn edit" onclick="editProduct('${esc(p.id)}')">
                    <i class="fas fa-edit"></i> 编辑
                  </button>
                  <button class="act-btn del" onclick="deleteProduct('${esc(p.id)}')">
                    <i class="fas fa-trash"></i> 删除
                  </button>
                </div>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>`;
  } catch (e) {
    wrap.innerHTML = `<p style="text-align:center;padding:40px;color:#aaa">加载失败：${esc(e.message)}</p>`;
  }
}

/* ================================================================
   打开新增表单
================================================================ */
function openProductForm() {
  editingId = null;
  skuRows   = [];
  document.getElementById('formTitle').textContent = '新增商品';
  document.getElementById('fid').value             = '';
  document.getElementById('productForm').reset();
  renderSkuBody();
  onCategoryChange();
  showModal();
}

/* ================================================================
   打开编辑表单
================================================================ */
async function editProduct(id) {
  showToast('加载商品数据…', '');
  try {
    /* 1. 拉取商品主体 */
    const p = await apiCall('GET', `tables/products/${id}`);

    editingId = id;
    document.getElementById('formTitle').textContent = '编辑商品';
    document.getElementById('fid').value             = id;

    setVal('fName',        p.name         || '');
    setVal('fCategory',    p.category     || '星月菩提');
    setVal('fSubCategory', p.sub_category || '');
    setVal('fMainImage',   p.main_image   || '');

    /* images 字段可能是数组或 JSON 字符串 */
    let imgs = [];
    if (Array.isArray(p.images))       imgs = p.images;
    else if (typeof p.images === 'string' && p.images.startsWith('[')) {
      try { imgs = JSON.parse(p.images); } catch {}
    }
    setVal('fImages', imgs.filter(u => u && u !== p.main_image).join('\n'));

    /* 2. 拉取 SKU */
    skuRows = [];
    try {
      const skuData = await apiCall('GET', `tables/skus?limit=200`);
      skuRows = (skuData.data || [])
        .filter(s => s.product_id === id)
        .map(s => ({ id: s.id, spec_size: s.spec_size || '', price: s.price || 0 }));
    } catch { /* SKU 加载失败不阻断 */ }

    renderSkuBody();
    onCategoryChange();
    showModal();
  } catch (e) {
    showToast('加载失败：' + e.message, 'error');
  }
}

/* ================================================================
   提交表单（新增 POST / 编辑 PATCH）
================================================================ */
async function submitProduct(e) {
  e.preventDefault();

  const name    = getVal('fName').trim();
  const mainImg = getVal('fMainImage').trim();
  if (!name)    { showToast('请输入商品名称', 'error'); return; }
  if (!mainImg) { showToast('请填写主图 URL', 'error'); return; }

  /* 快照，防止 async 期间被 closeProductForm 重置 */
  const _isEditing = !!editingId;
  const _editId    = editingId;

  /* 附加图片 */
  const extraImgs = getVal('fImages').split('\n').map(s => s.trim()).filter(Boolean);
  const allImgs   = [mainImg, ...extraImgs.filter(u => u !== mainImg)];

  /* 价格汇总 */
  const prices   = skuRows.map(s => parseFloat(s.price) || 0).filter(v => v > 0);
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const maxPrice = prices.length ? Math.max(...prices) : 0;

  const payload = {
    name,
    category:     getVal('fCategory'),
    sub_category: getVal('fSubCategory') || '',
    main_image:   mainImg,
    images:       allImgs,
    min_price:    minPrice,
    max_price:    maxPrice,
    sort_order:   99
  };

  /* 禁用提交按钮，防止重复点击 */
  const submitBtn = document.getElementById('submitBtn');
  if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '保存中…'; }

  try {
    let productId = _editId;

    if (_isEditing) {
      /* ★ PATCH 更新已有商品（仅改传入的字段，不影响其他字段） */
      await apiCall('PATCH', `tables/products/${_editId}`, payload);
    } else {
      /* ★ POST 新增商品 */
      const newP = await apiCall('POST', 'tables/products', payload);
      productId  = newP.id;
    }

    /* 处理 SKU：有 id 的 PATCH，没有 id 的 POST，被删除的不管（简化逻辑） */
    for (const sku of skuRows) {
      if (!sku.spec_size) continue;
      const skuPayload = {
        product_id: productId,
        spec_size:  sku.spec_size,
        price:      parseFloat(sku.price) || 0,
        original_price: 0,
        stock: 0,
        spec_bracelet_size: '',
        sku_code: `${productId}-${sku.spec_size}`
      };
      if (sku.id) {
        /* 已有 SKU → 更新 */
        await apiCall('PATCH', `tables/skus/${sku.id}`, {
          spec_size: sku.spec_size,
          price:     parseFloat(sku.price) || 0
        });
      } else {
        /* 新 SKU → 新增 */
        await apiCall('POST', 'tables/skus', skuPayload);
      }
    }

    closeProductForm();
    showToast(_isEditing ? '✓ 商品已更新' : '✓ 商品已添加', 'success');
    /* 稍等 300ms 再刷新，确保服务器写入完成 */
    setTimeout(() => { loadAdminProducts(); loadDashboard(); }, 300);

  } catch (err) {
    showToast('保存失败：' + err.message, 'error');
    console.error('[submitProduct]', err);
  } finally {
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '保存商品'; }
  }
}

/* ================================================================
   删除商品（直接 DELETE，彻底从数据库抹除）
================================================================ */
async function deleteProduct(id) {
  if (!confirm('确认删除该商品？数据将从数据库中彻底删除，无法恢复！')) return;

  try {
    /* 先删 SKU */
    try {
      const skuData = await apiCall('GET', `tables/skus?limit=200`);
      const skus    = (skuData.data || []).filter(s => s.product_id === id);
      for (const sku of skus) {
        await apiCall('DELETE', `tables/skus/${sku.id}`);
      }
    } catch { /* SKU 删除失败不阻断商品删除 */ }

    /* 再删商品 */
    await apiCall('DELETE', `tables/products/${id}`);

    showToast('✓ 已删除', 'success');
    setTimeout(() => { loadAdminProducts(); loadDashboard(); }, 300);
  } catch (err) {
    showToast('删除失败：' + err.message, 'error');
    console.error('[deleteProduct]', err);
  }
}

/* ================================================================
   SKU 行管理
================================================================ */
function addSkuRow() {
  skuRows.push({ spec_size: '', price: '' });
  renderSkuBody();
}

function removeSkuRow(i) {
  skuRows.splice(i, 1);
  renderSkuBody();
}

function renderSkuBody() {
  const tbody = document.getElementById('skuBody');
  if (!tbody) return;
  if (!skuRows.length) {
    tbody.innerHTML = `<tr>
      <td colspan="3" style="text-align:center;padding:18px;color:#bbb;font-size:12px">
        暂无规格，点击上方"添加规格"
      </td>
    </tr>`;
    return;
  }
  tbody.innerHTML = skuRows.map((s, i) => `
    <tr>
      <td>
        <input type="text" value="${esc(s.spec_size||'')}" placeholder="如 10mm"
               oninput="skuRows[${i}].spec_size=this.value">
      </td>
      <td>
        <input type="number" value="${s.price||''}" min="0" placeholder="售价"
               oninput="skuRows[${i}].price=this.value">
      </td>
      <td>
        <button type="button" class="sku-del" onclick="removeSkuRow(${i})">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    </tr>`).join('');
}

/* ================================================================
   二级分类显示控制
================================================================ */
function onCategoryChange() {
  const cat    = getVal('fCategory');
  const subRow = document.getElementById('subCatRow');
  if (subRow) subRow.style.display = cat === '星月菩提' ? 'flex' : 'none';
}

/* ================================================================
   弹窗控制
================================================================ */
function showModal() {
  const mask = document.getElementById('modalMask');
  if (!mask) return;
  mask.style.display           = 'flex';
  document.body.style.overflow = 'hidden';
  /* 滚回顶部 */
  const dialog = document.getElementById('modalDialog');
  if (dialog) dialog.scrollTop = 0;
  mask.scrollTop = 0;
}

function closeProductForm() {
  const mask = document.getElementById('modalMask');
  if (mask) mask.style.display = 'none';
  document.body.style.overflow = '';
  editingId = null;
  skuRows   = [];
}

function handleMaskClick(e) {
  /* 点击遮罩背景关闭弹窗 */
  if (e.target === document.getElementById('modalMask')) closeProductForm();
}

/* ================================================================
   工具函数
================================================================ */
function getVal(id) {
  const el = document.getElementById(id);
  return el ? el.value : '';
}
function setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}
function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
function showToast(msg, type) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className   = 'admin-toast show' + (type ? ' ' + type : '');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.className = 'admin-toast'; }, 3000);
}

/* ================================================================
   初始化
================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  if (sessionStorage.getItem('adminLoggedIn') === '1') {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminWrap').style.display   = 'flex';
    switchPage('dashboard', document.querySelector('.nav-link[data-page="dashboard"]'));
  }
});
