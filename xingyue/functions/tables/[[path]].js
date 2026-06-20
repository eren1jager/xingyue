/**
 * 星月阁 · Cloudflare Pages Functions
 * 路由：/tables/:tableName  或  /tables/:tableName/:id
 * 数据库绑定变量名：XINGYUE_WEB_DB（D1）
 *
 * 支持方法：GET / POST / PATCH / DELETE / OPTIONS（跨域预检）
 */

/* ── 白名单：只允许操作这两张核心表 ── */
const ALLOWED_TABLES = new Set(['products', 'skus', 'orders']);

/* ── CORS 响应头（完全放开，前端无需特殊处理） ── */
const CORS_HEADERS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age':       '86400'
};

const JSON_CT = { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' };

/* ── 工具函数 ── */
function okJson(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_CT });
}
function errJson(msg, status = 400) {
  return new Response(JSON.stringify({ error: msg }), { status, headers: JSON_CT });
}

/**
 * JS 值 → SQLite 存储格式
 * Array/Object → JSON 字符串
 * boolean      → 0 / 1
 * 其他         → 原值
 */
function toSql(val) {
  if (val === null || val === undefined) return null;
  if (Array.isArray(val) || (typeof val === 'object')) return JSON.stringify(val);
  if (typeof val === 'boolean') return val ? 1 : 0;
  return val;
}

/**
 * SQLite 行 → JS 对象
 * 字符串若像 JSON 数组/对象，尝试解析
 * is_hot / is_new 的 0/1 → boolean
 */
function fromSql(row) {
  if (!row || typeof row !== 'object') return row;
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    if (typeof v === 'string' && (v.startsWith('[') || v.startsWith('{'))) {
      try { out[k] = JSON.parse(v); continue; } catch {}
    }
    if ((k === 'is_hot' || k === 'is_new') && (v === 0 || v === 1)) {
      out[k] = v === 1; continue;
    }
    out[k] = v;
  }
  return out;
}

/* ── 主入口 ── */
export async function onRequest(context) {
  const { request, env } = context;

  /* CORS 预检 */
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  /* D1 数据库实例 */
  const db = env.XINGYUE_WEB_DB;
  if (!db) {
    return errJson(
      '数据库未绑定！请在 Cloudflare Pages → Settings → Bindings → D1 database bindings 中添加变量名 XINGYUE_WEB_DB',
      500
    );
  }

  /* 解析路径：/tables/tableName[/rowId] */
  const url      = new URL(request.url);
  const parts    = url.pathname.replace(/^\/+|\/+$/g, '').split('/');
  // parts = ['tables', 'products'] 或 ['tables', 'products', 'uuid']

  if (parts[0] !== 'tables' || !parts[1]) {
    return errJson('路由格式错误，应为 /tables/{表名}[/{id}]', 404);
  }

  const tableName = parts[1];
  const rowId     = parts[2] || null;

  if (!ALLOWED_TABLES.has(tableName)) {
    return errJson(`不允许操作表：${tableName}`, 403);
  }

  const method = request.method.toUpperCase();

  try {
    /* ====================================================
       GET  /tables/:table        → 列表
       GET  /tables/:table/:id    → 单条
    ==================================================== */
    if (method === 'GET') {
      if (rowId) {
        /* 单条查询 */
        const row = await db
          .prepare(`SELECT * FROM "${tableName}" WHERE id = ?`)
          .bind(rowId)
          .first();
        if (!row) return errJson('记录不存在', 404);
        return okJson(fromSql(row));
      }

      /* 列表查询 */
      const limit  = Math.min(Math.max(parseInt(url.searchParams.get('limit')  || '200', 10), 1), 1000);
      const page   = Math.max(parseInt(url.searchParams.get('page')   || '1',   10), 1);
      const search = url.searchParams.get('search') || '';
      const offset = (page - 1) * limit;

      /* 安全排序白名单 */
      const sortRaw   = url.searchParams.get('sort') || '';
      const SAFE_SORT = new Set(['name', 'min_price', 'max_price', 'sort_order', 'created_at', 'updated_at']);
      const orderBy   = SAFE_SORT.has(sortRaw) ? sortRaw : 'rowid DESC';

      let sql    = `SELECT * FROM "${tableName}"`;
      let cntSql = `SELECT COUNT(*) AS total FROM "${tableName}"`;
      const binds = [];

      if (search) {
        sql    += ' WHERE name LIKE ?';
        cntSql += ' WHERE name LIKE ?';
        binds.push(`%${search}%`);
      }

      sql += ` ORDER BY ${orderBy} LIMIT ? OFFSET ?`;

      const [listRes, cntRes] = await Promise.all([
        db.prepare(sql).bind(...binds, limit, offset).all(),
        db.prepare(cntSql).bind(...binds).first()
      ]);

      return okJson({
        data:  (listRes.results || []).map(fromSql),
        total: cntRes?.total || 0,
        page,
        limit,
        table: tableName
      });
    }

    /* ====================================================
       POST /tables/:table   → 新增
    ==================================================== */
    if (method === 'POST') {
      let body;
      try { body = await request.json(); } catch {
        return errJson('请求体必须是合法的 JSON', 400);
      }
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return errJson('请求体必须是 JSON 对象', 400);
      }

      /* 自动生成 ID 和时间戳 */
      if (!body.id) {
        body.id = crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
      }
      const now        = Date.now();
      body.created_at  = body.created_at || now;
      body.updated_at  = now;

      const cols = Object.keys(body);
      const vals = cols.map(k => toSql(body[k]));
      const ph   = cols.map(() => '?').join(', ');

      await db
        .prepare(`INSERT INTO "${tableName}" (${cols.map(c => `"${c}"`).join(', ')}) VALUES (${ph})`)
        .bind(...vals)
        .run();

      /* 回查刚插入的记录，保证返回值与数据库一致 */
      const created = await db
        .prepare(`SELECT * FROM "${tableName}" WHERE id = ?`)
        .bind(body.id)
        .first();

      return okJson(fromSql(created || body), 201);
    }

    /* ====================================================
       PATCH /tables/:table/:id  → 部分更新
    ==================================================== */
    if (method === 'PATCH') {
      if (!rowId) return errJson('PATCH 必须提供 ID，路径应为 /tables/表名/ID', 400);

      let body;
      try { body = await request.json(); } catch {
        return errJson('请求体必须是合法的 JSON', 400);
      }
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return errJson('请求体必须是 JSON 对象', 400);
      }

      /* 不允许覆盖 id 和 created_at */
      delete body.id;
      delete body.created_at;
      /* 自动更新 updated_at */
      body.updated_at = Date.now();

      const keys = Object.keys(body);
      if (keys.length === 0) return errJson('没有可更新的字段', 400);

      const setClause = keys.map(k => `"${k}" = ?`).join(', ');
      const vals      = [...keys.map(k => toSql(body[k])), rowId];

      const result = await db
        .prepare(`UPDATE "${tableName}" SET ${setClause} WHERE id = ?`)
        .bind(...vals)
        .run();

      if (!result.meta || result.meta.changes === 0) {
        return errJson('未找到该记录或数据无变化', 404);
      }

      /* 回查更新后的完整记录 */
      const updated = await db
        .prepare(`SELECT * FROM "${tableName}" WHERE id = ?`)
        .bind(rowId)
        .first();

      return okJson(fromSql(updated || { id: rowId, ...body }));
    }

    /* ====================================================
       DELETE /tables/:table/:id → 删除
    ==================================================== */
    if (method === 'DELETE') {
      if (!rowId) return errJson('DELETE 必须提供 ID，路径应为 /tables/表名/ID', 400);

      const result = await db
        .prepare(`DELETE FROM "${tableName}" WHERE id = ?`)
        .bind(rowId)
        .run();

      if (!result.meta || result.meta.changes === 0) {
        return errJson('未找到该记录', 404);
      }

      /* 标准 REST：DELETE 成功返回 204 No Content */
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    return errJson(`不支持的请求方法：${method}`, 405);

  } catch (e) {
    console.error(`[D1 Error] ${method} /tables/${tableName}/${rowId || ''}`, e);
    return errJson('数据库操作失败：' + (e.message || String(e)), 500);
  }
}
