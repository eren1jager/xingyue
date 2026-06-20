/* ===== AI 智能客服 - 场景识别 + 多话术引导咨询 ===== */

// 联系信息常量（全站统一）
const CONTACT = {
  wechat: 'erenjager-1',
  phone:  '13040298298'
};

// 话术知识库 - 按场景分类
const AI_KNOWLEDGE = {

  // === 问候/开场 ===
  greeting: {
    triggers: ['你好', '您好', '在吗', '有人吗', '嗨', 'hi', 'hello', '打扰', '请问'],
    reply: () => `您好！欢迎来到**星月阁** 🌙 我是您的专属客服小月~

我们是星月菩提**源头工厂直供**，十年专注品质，省去中间商差价。

请问您想了解：
- 🔍 某款具体产品？
- 💰 产品价格咨询？
- 📏 尺寸规格选择？
- 🎁 送礼定制推荐？

随时告诉我，我来帮您！`
  },

  // === 产品咨询 ===
  product_inquiry: {
    triggers: ['什么是', '有哪些', '推荐', '好不好', '哪款', '选哪个', '主打', '爆款', '热销', '介绍', '产品'],
    reply: () => `我们的**主要品类**给您介绍 😊

🌟 **星月菩提** —— 主打品类，分石玉料和原生态顺白两大系列
&nbsp;&nbsp;· **石玉料**：色泽深邃，星月纹路清晰，高端收藏首选
&nbsp;&nbsp;· **原生态顺白**：天然白皙，包浆变化丰富，文艺气质必备

🐉 **龙脊菩提** —— 纹路独特如龙脊，文玩圈中备受追捧

🌿 **菩提根** —— 天然根系，每颗独一无二，传统文玩经典

💎 **孤品** —— 数量极稀，顶级料子，收藏级精品

**请问您是自用还是送礼？** 告诉我，我帮您精准推荐！`
  },

  // === 价格咨询 ===
  price: {
    triggers: ['多少钱', '价格', '价位', '贵不贵', '便宜', '优惠', '打折', '便宜点', '降价', '砍价', '讲价', '最低'],
    reply: () => `我们是**源头工厂直供**，价格已是出厂价 💎

📊 **参考价格区间**：
• 入门款：¥128 - 198（品质稳定，性价比高）
• 主力款：¥198 - 388（最受欢迎）
• 精品款：¥388 - 688（收藏级品质）
• 顶级孤品：¥688+（极品料子，量极少）

**为什么选我们？**
✅ 工厂直出，省去中间商，比市面便宜30%~50%
✅ 十年口碑，品质有保障
✅ 有意向可加微信 **${CONTACT.wechat}** 详细沟通

请问您预算大概多少？我帮您找最合适的～`
  },

  // === 真假辨别 ===
  authenticity: {
    triggers: ['真假', '正品', '假货', '天然', '人工', '仿品', '鉴别', '辨别', '怎么看', '证书'],
    reply: () => `这是很多朋友关心的问题！✅

**天然星月菩提鉴别要点**：
1️⃣ **星点**：天然星点不规则、深浅不一，仿品星点均匀整齐
2️⃣ **月眼**：天然月眼形状自然，有轻微凹凸感
3️⃣ **重量**：天然质感较重，手感扎实
4️⃣ **纹理**：表面有细腻自然纹路，无塑料感

**我们的保障**：
🏭 源头产地直采，海南文昌本地工厂
📸 可提供原料实拍视频，全程可溯源
💯 品质问题无条件退换

如需进一步了解，欢迎加微信 **${CONTACT.wechat}** 获取更多实拍图片！`
  },

  // === 尺寸选择 ===
  size: {
    triggers: ['尺寸', '多大', '几mm', '手围', '手腕', '大小', '适合', '选什么尺寸', '号码'],
    reply: () => `尺寸选择是关键，给您详细说明 📏

**珠径选择参考**：
• 女士细手腕（≤14cm）：推荐 **10mm**，小巧精致
• 女士普通手腕（14~16cm）：推荐 **12mm**，最百搭
• 男士或粗手腕（>16cm）：推荐 **14~16mm**，大气有分量

**手围测量方法**：
用软尺量手腕最细处一圈，建议 **+1.5~2cm** 作为手串内径（宽松佩戴更舒适）

举例：手腕16cm → 选17~18cm内径的款式

**不确定的话**：
📱 加微信 **${CONTACT.wechat}**，发手腕照片，我帮您精准配尺寸！`
  },

  // === 盘玩保养 ===
  maintenance: {
    triggers: ['盘玩', '盘它', '保养', '护理', '变色', '包浆', '怎么玩', '如何盘', '油', '清洁', '脏了'],
    reply: () => `星月菩提的盘玩是一门学问，教您正确上手 🤲

**新品开门**：
1. 先用**干净棉布**轻轻擦拭，去除表面灰尘
2. 上手前可涂少量**核桃油**（一颗核桃仁擦拭即可）
3. 初期不宜太长，每天15~20分钟即可

**日常盘玩**：
🖐️ 每天干手盘玩30分钟以上
🚫 避免出汗手盘（汗液影响包浆质量）
💧 避免沾水，洗手时摘下
☀️ 避免暴晒，室温存放

**品类进阶**：
• **石玉料星月**：越盘越亮，油性逐渐渗出，色泽深邃
• **原生态顺白**：盘玩后颜色会变黄变深，是正常的天然包浆
• **龙脊菩提**：纹路越盘越清晰，有独特韵味

坚持盘玩3~6个月，可看到明显的包浆效果 🌟`
  },

  // === 礼品/送礼 ===
  gift: {
    triggers: ['送礼', '礼物', '礼品', '送人', '朋友', '父母', '老公', '老婆', '生日', '节日', '包装'],
    reply: () => `星月菩提是非常有文化内涵的礼品！🎁

**送礼推荐**：

👨‍👩 **送长辈/父母**：原生态顺白星月 + 菩提根套组
→ 寓意祥和安康，承载自然之礼

👔 **送男性朋友/领导**：石玉料星月大粒手串
→ 深沉大气，彰显品位与收藏眼光

💁‍♀️ **送女性朋友/闺蜜**：原生态顺白南瓜珠手串
→ 温润白皙，时尚与禅意兼具

💎 **送高端礼品**：孤品系列
→ 数量极稀，独一无二，意义非凡

**需要帮您选款式吗？** 告诉我对方年龄和性别，或加微信 **${CONTACT.wechat}** 一对一推荐！`
  },

  // === 批发/合作 ===
  wholesale: {
    triggers: ['批发', '代理', '拿货', '进货', '代发', '合作', '加盟', '代购', '一件代发'],
    reply: () => `感谢您对合作的关注！🤝

**我们的合作模式**：

📦 **批量采购**：
• 5件以上享9折优惠
• 10件以上享85折
• 30件以上享8折
• 100件以上可进一步洽谈

🛍️ **一件代发**：
• 无需囤货，下单后直发给您的客户
• 可定制内附您的品牌卡片

💼 **长期合作**：
• 提供产品素材、实拍视频支持
• 专属供货，保障供应稳定性

**联系我们洽谈**：
📱 微信：**${CONTACT.wechat}**（备注：合作咨询）
📞 电话：**${CONTACT.phone}**

期待合作，一起把优质菩提文玩带给更多人！`
  },

  // === 选购建议 ===
  urge_order: {
    triggers: ['怎么买', '如何购买', '买哪个', '该怎么选', '纠结', '犹豫', '咨询', '考虑', '看中'],
    reply: () => `帮您梳理选购思路！😄

**按预算推荐**：
🥇 **入门首选（¥128~198）**：原生态顺白桶珠12mm
→ 品质稳定，适合开始盘玩

🥈 **主流选择（¥198~388）**：石玉料星月菩提
→ 星月密度高，收藏与佩戴兼顾

🥉 **进阶收藏（¥388+）**：孤品 / 顶级石玉料
→ 极品料子，增值收藏首选

**选购方式**：
1. 直接浏览本页商品，看中后联系我们
2. 加微信 **${CONTACT.wechat}** 发需求，我帮您从源头精选配货

库存随时变动，看中了尽早联系哦 😊`
  },

  // === 产品对比 ===
  compare: {
    triggers: ['区别', '不同', '哪个好', '对比', '白皮', '阴皮', '南瓜', '桶珠', '老籽', '元宝', '石玉料', '顺白', '龙脊'],
    reply: () => `给您做个详细对比 📊

**石玉料 vs 原生态顺白（同为星月菩提）**：
| 对比项 | 石玉料 | 原生态顺白 |
|------|------|------|
| 颜色 | 深绿/墨绿 | 乳白/象牙白 |
| 特点 | 深沉大气 | 清新文艺 |
| 盘玩变化 | 越盘越油亮 | 逐渐变黄包浆 |
| 适合人群 | 男性/资深玩家 | 年轻人/女性 |

**星月菩提 vs 龙脊菩提**：
• **星月菩提**：表面有星点和月眼，天然纹路，广受喜爱
• **龙脊菩提**：脊背纹路如龙脊，线条感强，个性独特

**桶珠 vs 南瓜珠**：
• **桶珠**：经典圆润，传统款式
• **南瓜珠**：瓣形立体，收藏价值更高

需要根据您的具体喜好推荐吗？`
  },

  // === 质量保证 ===
  quality: {
    triggers: ['质量', '品质', '好坏', '差', '烂', '掉色', '褪色', '断了', '开裂', '有保证吗'],
    reply: () => `品质是我们的核心竞争力！🏆

**我们的质检标准**：
✅ 每颗珠子手工筛选，不达标不出厂
✅ 星点密度均匀，月眼清晰可见
✅ 珠形饱满，误差±0.5mm以内
✅ 弹力绳采用优质材料，耐用不易断

**产地直采**：
🌿 海南省文昌市本地直采
🏭 自有加工工厂，全程可溯源
📹 可提供原料采购实拍视频

**售后保障**：
• 收到货有任何质量问题，可联系我们协商处理
• 正常使用弦绳断裂，可寄回免费更换
• 珠子有裂纹等质量问题，协商换货

十年口碑，每一位客户都是长期朋友 💪`
  },

  // === 联系方式 ===
  contact: {
    triggers: ['微信', '联系', '电话', '客服', '怎么联系', '加你', '加我', '怎么加', '联系方式'],
    reply: () => `随时欢迎联系我们！📱

**微信号：${CONTACT.wechat}**（复制直接搜索添加）

**联系电话：${CONTACT.phone}**
（工作日 9:00 - 21:00，节假日照常）

**加微信的好处**：
📸 查看更多实拍图片和视频
🎯 专属选款推荐服务
💬 实时沟通，快速响应
🔄 售后问题优先处理

微信消息基本**1分钟内**回复，欢迎随时咨询 😊`
  },

  // === 默认回复 ===
  default: {
    reply: (input) => `感谢您的提问！关于"${input}"，我来为您解答 🌙

作为星月菩提源头工厂，我们专注：
• 📿 星月菩提、龙脊菩提、菩提根等文玩选品
• 🎯 选购建议与产品搭配推荐
• 💰 产品价格与合作咨询
• 🔄 售后问题协商处理

如果您的问题比较复杂，建议直接加微信 **${CONTACT.wechat}** 获取一对一专业服务！

或者点击下方快捷按钮查看常见问题 👇`
  }
};

// 场景识别引擎
function detectScene(input) {
  const text = input.toLowerCase().trim();
  const scenes = Object.entries(AI_KNOWLEDGE).filter(([k]) => k !== 'default');
  for (const [scene, config] of scenes) {
    if (config.triggers && config.triggers.some(t => text.includes(t))) {
      return scene;
    }
  }
  return 'default';
}

// 获取回复
function getAIReply(input) {
  const scene  = detectScene(input);
  const config = AI_KNOWLEDGE[scene];
  if (!config) return AI_KNOWLEDGE.default.reply(input);
  return typeof config.reply === 'function' ? config.reply(input) : config.reply;
}

// 快捷按钮配置
const QUICK_QUESTIONS = [
  { label: '🔍 产品推荐',  msg: '请推荐产品' },
  { label: '💰 价格咨询',  msg: '价格多少钱' },
  { label: '📏 尺寸选择',  msg: '如何选尺寸' },
  { label: '🎁 礼品推荐',  msg: '要送礼' },
  { label: '🔄 品质保障',  msg: '质量有保证吗' },
  { label: '✨ 盘玩保养',  msg: '如何盘玩保养' },
  { label: '🤝 批发合作',  msg: '批发合作' },
  { label: '📱 联系客服',  msg: '联系客服' }
];

// 渲染简单 Markdown 格式
function renderMarkdown(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>')
    .replace(/^\|(.+)\|$/gm, s => {
      // 简单表格渲染
      if (s.includes('---')) return '';
      const cells = s.split('|').filter(c => c.trim()).map(c => `<td style="padding:3px 8px;border:1px solid #e0d4c4">${c.trim()}</td>`);
      return `<tr>${cells.join('')}</tr>`;
    })
    .replace(/<tr>.*<\/tr>/gs, m => `<table style="border-collapse:collapse;font-size:12px;margin:6px 0">${m}</table>`)
    .replace(/^• (.+)$/gm, '<li style="list-style:none;padding-left:12px">• $1</li>')
    .replace(/^→ (.+)$/gm, '<div style="padding-left:16px;color:#888;font-size:12px">→ $1</div>');
}

// AI聊天UI逻辑
function openAI() {
  const modal    = document.getElementById('aiModal');
  const body     = document.getElementById('aiChatBody');
  const quickBtns = document.getElementById('aiQuickBtns');
  modal.classList.add('open');

  if (body && !body.children.length) {
    setTimeout(() => { appendAIMsg('bot', getAIReply('你好')); }, 300);
  }

  if (quickBtns && !quickBtns.children.length) {
    quickBtns.innerHTML = QUICK_QUESTIONS.map(q =>
      `<button class="ai-quick-btn" onclick="sendQuickMsg('${q.msg}')">${q.label}</button>`
    ).join('');
  }
}

function closeAI() {
  document.getElementById('aiModal').classList.remove('open');
}

function appendAIMsg(role, text) {
  const body = document.getElementById('aiChatBody');
  if (!body) return;
  const div = document.createElement('div');
  div.className = 'ai-msg ' + role;
  if (role === 'bot') {
    div.innerHTML = `
      <div class="ai-msg-avatar"><i class="fas fa-robot"></i></div>
      <div class="ai-msg-bubble">${renderMarkdown(text)}</div>`;
  } else {
    div.innerHTML = `
      <div class="ai-msg-bubble">${text}</div>
      <div class="ai-msg-avatar"><i class="fas fa-user"></i></div>`;
  }
  body.appendChild(div);
  body.scrollTop = body.scrollHeight;
}

function sendQuickMsg(msg) { sendAIWithText(msg); }

function sendAI() {
  const input = document.getElementById('aiInput');
  const text  = input.value.trim();
  if (!text) return;
  input.value = '';
  sendAIWithText(text);
}

function sendAIWithText(text) {
  appendAIMsg('user', text);
  setTimeout(() => {
    appendAIMsg('bot', getAIReply(text));
  }, 500 + Math.random() * 400);
}

// 5秒后悬浮按钮脉冲提示
setTimeout(() => {
  const btn = document.querySelector('.ai-float-btn');
  if (!btn) return;
  const style = document.createElement('style');
  style.textContent = '@keyframes aipulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}';
  document.head.appendChild(style);
  btn.style.animation = 'aipulse 0.8s ease 3';
}, 5000);
