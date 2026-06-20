/* ===== 购物车页逻辑 ===== */
let cartItems = [];
let selectedIds = new Set();

async function loadCart() {
  const sid = getSessionId();
  try {
    const res = await fetch('tables/cart?limit=200');
    const data = await res.json();
    cartItems = (data.data || []).filter(i => i.session_id === sid);
    renderCart();
    updateCartBadge();
  } catch (e) {
    document.getElementById('cartLayout').innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:60px;color:#999">加载失败，请刷新重试</p>';
  }
}

function renderCart() {
  const layout = document.getElementById('cartLayout');
  if (!cartItems.length) {
    layout.innerHTML = `
      <div class="empty-cart">
        <i class="fas fa-shopping-cart"></i>
        <h3>购物车空空如也</h3>
        <p>快去挑选心仪的星月菩提手串吧</p>
        <a href="index.html">去逛逛</a>
      </div>`;
    return;
  }

  // 默认全选
  cartItems.forEach(i => selectedIds.add(i.id));

  layout.innerHTML = `
    <div class="cart-list-wrap">
      <div class="cart-list-header">
        <div></div>
        <div>商品信息</div>
        <div style="text-align:center">单价</div>
        <div style="text-align:center">数量</div>
        <div style="text-align:center">小计</div>
        <div></div>
      </div>
      ${cartItems.map(item => renderCartItem(item)).join('')}
      <div class="cart-footer">
        <label class="select-all">
          <input type="checkbox" id="selectAll" checked onchange="toggleSelectAll(this.checked)">
          全选
        </label>
        <button class="del-selected" onclick="deleteSelected()">
          <i class="fas fa-trash"></i> 删除选中
        </button>
      </div>
    </div>

    <div class="cart-checkout-panel">
      <h3 class="checkout-panel-title">结算</h3>
      <div class="checkout-summary" id="checkoutSummary">
        ${renderSummary()}
      </div>
      <button class="checkout-btn" id="checkoutBtn" onclick="checkout()">
        结算 (<span id="checkoutCount">0</span>件商品)
      </button>
      <div class="checkout-tips">
        <i class="fas fa-truck"></i> 满299元免运费<br>
        <i class="fas fa-shield-alt"></i> 正品保障 · 7天退换
      </div>
    </div>
  `;
  updateSummary();
}

function renderCartItem(item) {
  const subtotal = (item.price || 0) * (item.quantity || 1);
  return `
    <div class="cart-item" id="item-${item.id}">
      <div class="item-check">
        <input type="checkbox" ${selectedIds.has(item.id) ? 'checked' : ''} onchange="toggleItem('${item.id}', this.checked)">
      </div>
      <div class="item-info">
        <img class="item-img" src="${item.image || ''}" alt="${item.product_name}" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22><rect fill=%22%23f5efe6%22 width=%22100%22 height=%22100%22/></svg>'">
        <div class="item-details">
          <div class="item-name">${item.product_name || '商品'}</div>
          <div class="item-spec">${item.sku_spec || ''}</div>
        </div>
      </div>
      <div class="item-price">${item.price || 0}</div>
      <div class="item-qty">
        <button onclick="updateQty('${item.id}', ${(item.quantity || 1) - 1})"><i class="fas fa-minus"></i></button>
        <input type="number" value="${item.quantity || 1}" min="1" max="99" onchange="updateQty('${item.id}', this.value)">
        <button onclick="updateQty('${item.id}', ${(item.quantity || 1) + 1})"><i class="fas fa-plus"></i></button>
      </div>
      <div class="item-subtotal">${subtotal}</div>
      <button class="item-del" onclick="removeItem('${item.id}')"><i class="fas fa-trash"></i></button>
    </div>`;
}

function renderSummary() {
  const selected = cartItems.filter(i => selectedIds.has(i.id));
  const count = selected.reduce((s, i) => s + (i.quantity || 1), 0);
  const subtotal = selected.reduce((s, i) => s + (i.price || 0) * (i.quantity || 1), 0);
  const shipping = subtotal >= 299 || selected.length === 0 ? 0 : 12;
  const total = subtotal + shipping;
  return `
    <div class="summary-row"><span>商品小计</span><span>¥${subtotal}</span></div>
    <div class="summary-row"><span>运费</span><span>${shipping === 0 ? '<span style="color:#16A34A">免运费</span>' : '¥' + shipping}</span></div>
    <div class="summary-row total">
      <span>合计</span>
      <span class="total-price">${total}</span>
    </div>`;
}

function updateSummary() {
  const sumEl = document.getElementById('checkoutSummary');
  if (sumEl) sumEl.innerHTML = renderSummary();
  const selected = cartItems.filter(i => selectedIds.has(i.id));
  const count = selected.reduce((s, i) => s + (i.quantity || 1), 0);
  const countEl = document.getElementById('checkoutCount');
  if (countEl) countEl.textContent = count;
  const btn = document.getElementById('checkoutBtn');
  if (btn) btn.disabled = selected.length === 0;
}

function toggleItem(id, checked) {
  if (checked) selectedIds.add(id);
  else selectedIds.delete(id);
  // 更新全选状态
  const selectAll = document.getElementById('selectAll');
  if (selectAll) selectAll.checked = cartItems.every(i => selectedIds.has(i.id));
  updateSummary();
}

function toggleSelectAll(checked) {
  cartItems.forEach(i => {
    if (checked) selectedIds.add(i.id);
    else selectedIds.delete(i.id);
  });
  document.querySelectorAll('.item-check input').forEach(cb => cb.checked = checked);
  updateSummary();
}

async function updateQty(id, qty) {
  qty = Math.max(1, Math.min(99, parseInt(qty) || 1));
  try {
    await fetch(`tables/cart/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity: qty })
    });
    const item = cartItems.find(i => i.id === id);
    if (item) item.quantity = qty;
    // 更新显示
    const row = document.getElementById('item-' + id);
    if (row) {
      row.querySelector('.item-qty input').value = qty;
      row.querySelector('.item-subtotal').textContent = (item.price || 0) * qty;
    }
    updateSummary();
    updateCartBadge();
  } catch (e) {
    showToast('更新失败', 'error');
  }
}

async function removeItem(id) {
  if (!confirm('确认移除该商品？')) return;
  try {
    await fetch(`tables/cart/${id}`, { method: 'DELETE' });
    cartItems = cartItems.filter(i => i.id !== id);
    selectedIds.delete(id);
    const row = document.getElementById('item-' + id);
    if (row) row.remove();
    updateSummary();
    updateCartBadge();
    if (!cartItems.length) loadCart();
    showToast('已移除', 'success');
  } catch (e) {
    showToast('操作失败', 'error');
  }
}

async function deleteSelected() {
  if (!selectedIds.size) { showToast('请先选择商品', 'error'); return; }
  if (!confirm(`确认删除选中的 ${selectedIds.size} 件商品？`)) return;
  try {
    await Promise.all([...selectedIds].map(id => fetch(`tables/cart/${id}`, { method: 'DELETE' })));
    cartItems = cartItems.filter(i => !selectedIds.has(i.id));
    selectedIds.clear();
    renderCart();
    updateCartBadge();
    showToast('已删除', 'success');
  } catch (e) {
    showToast('操作失败', 'error');
  }
}

function checkout() {
  const selected = cartItems.filter(i => selectedIds.has(i.id));
  if (!selected.length) { showToast('请选择要购买的商品', 'error'); return; }
  const subtotal = selected.reduce((s, i) => s + (i.price || 0) * (i.quantity || 1), 0);
  const shipping = subtotal >= 299 ? 0 : 12;
  const total = subtotal + shipping;

  const itemsHtml = selected.map(i => `
    <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px">
      <img src="${i.image}" style="width:52px;height:52px;border-radius:6px;object-fit:cover">
      <div>
        <div style="font-size:13px;font-weight:600">${i.product_name}</div>
        <div style="font-size:11px;color:#888">${i.sku_spec} × ${i.quantity}</div>
      </div>
      <span style="margin-left:auto;color:#E53935;font-weight:700">¥${i.price * i.quantity}</span>
    </div>`).join('');

  document.getElementById('orderProductInfo').innerHTML = itemsHtml + `
    <div style="border-top:1px dashed #e0d4c4;padding-top:10px;font-size:13px;color:#888">
      ${shipping > 0 ? `运费：¥${shipping} | ` : '免运费 | '}合计：<strong style="color:#E53935">¥${total}</strong>
    </div>`;
  document.getElementById('orderTotal').innerHTML = `合计：<span style="color:#E53935;font-size:18px;font-weight:800">¥${total}</span>`;
  document.getElementById('orderModal').classList.remove('hidden');
  document.getElementById('modalOverlay').classList.remove('hidden');

  document.getElementById('orderForm').onsubmit = async (e) => {
    e.preventDefault();
    const name = document.getElementById('buyerName').value.trim();
    const phone = document.getElementById('buyerPhone').value.trim();
    const addr = document.getElementById('buyerAddress').value.trim();
    if (!name || !phone || !addr) { showToast('请填写必填信息', 'error'); return; }
    const orderNo = 'XYG' + Date.now();
    const items = JSON.stringify(selected.map(i => ({
      product_name: i.product_name,
      sku_spec: i.sku_spec,
      price: i.price,
      quantity: i.quantity
    })));
    try {
      await fetch('tables/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_no: orderNo,
          session_id: getSessionId(),
          buyer_name: name,
          buyer_phone: phone,
          buyer_address: addr,
          items: items,
          total_amount: total,
          status: 'pending',
          remark: document.getElementById('orderRemark').value,
          wechat: document.getElementById('buyerWechat').value
        })
      });
      // 清空已购买的购物车
      await Promise.all(selected.map(i => fetch(`tables/cart/${i.id}`, { method: 'DELETE' })));
      closeOrderModal();
      showOrderSuccessCart(orderNo, total);
    } catch (er) {
      showToast('提交失败，请重试', 'error');
    }
  };
}

function closeOrderModal() {
  document.getElementById('orderModal').classList.add('hidden');
  document.getElementById('modalOverlay').classList.add('hidden');
}

function showOrderSuccessCart(orderNo, total) {
  document.body.insertAdjacentHTML('beforeend', `
    <div style="position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:3000;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px)">
      <div style="background:#fff;border-radius:16px;padding:40px;text-align:center;max-width:360px;width:90%;box-shadow:0 20px 60px rgba(0,0,0,0.3)">
        <div style="font-size:64px;margin-bottom:16px">🎉</div>
        <h3 style="font-size:20px;font-weight:700;margin-bottom:8px">下单成功！</h3>
        <p style="color:#888;font-size:13px;margin-bottom:20px">订单编号：${orderNo}</p>
        <p style="font-size:14px;color:#5D2E0C;margin-bottom:24px;background:#FFF8F0;padding:12px;border-radius:8px;">
          <i class="fab fa-weixin" style="color:#07C160"></i> 添加微信 <strong>xygt2024</strong><br>获取订单追踪与专属优惠
        </p>
        <div style="display:flex;gap:12px">
          <button onclick="this.closest('[style]').remove();loadCart()" style="flex:1;padding:11px;border:2px solid #8B4513;color:#8B4513;background:#fff;border-radius:8px;font-size:14px;font-weight:700;cursor:pointer">继续购物</button>
          <a href="index.html" style="flex:1;padding:11px;background:linear-gradient(135deg,#8B4513,#A0522D);color:#fff;border-radius:8px;font-size:14px;font-weight:700;text-align:center;text-decoration:none;display:flex;align-items:center;justify-content:center">去逛逛</a>
        </div>
      </div>
    </div>
  `);
}

document.addEventListener('DOMContentLoaded', () => {
  loadCart();
  updateCartBadge();
});
