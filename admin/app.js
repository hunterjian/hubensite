/* 虎贲网络 · 纯静态可视化后台（无 PHP / 无数据库） */
(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  }); };

  /* 纯 JS SHA-256，HTTP 环境下也可用 */
  function sha256(ascii) {
    function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
    var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    var bytes = unescape(encodeURIComponent(ascii));
    var len = bytes.length;
    bytes += '\x80';
    while (bytes.length % 64 !== 56) bytes += '\x00';
    var bitLen = len * 8;
    bytes += String.fromCharCode(0, 0, 0, 0, (bitLen >>> 24) & 255, (bitLen >>> 16) & 255, (bitLen >>> 8) & 255, bitLen & 255);
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    for (var i = 0; i < bytes.length; i += 64) {
      var w = new Array(64);
      for (var t = 0; t < 16; t++) w[t] = (bytes.charCodeAt(i + t * 4) << 24) | (bytes.charCodeAt(i + t * 4 + 1) << 16) | (bytes.charCodeAt(i + t * 4 + 2) << 8) | bytes.charCodeAt(i + t * 4 + 3);
      for (t = 16; t < 64; t++) {
        var s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        var s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], hh = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (hh + S1 + ch + K[t] + w[t]) | 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) | 0;
        hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + hh) | 0;
    }
    return H.map(function (n) { return (n >>> 0).toString(16).padStart(8, '0'); }).join('');
  }

  var DRAFT_KEY = 'huben_static_cms_draft';
  var data = null;
  var pendingUploads = {};
  var currentView = 'dash';
  var directMode = false;
  var authUser = 'admin';
  var authPass = '';
  var toastTimer = null;

  function toast(msg, err) {
    var el = $('#toast');
    el.textContent = msg;
    el.className = 'toast show' + (err ? ' err' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.className = 'toast'; }, 3600);
  }
  function dirty() {
    $('#saveState').textContent = '有未保存修改';
    $('#saveState').className = 'save-state dirty';
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); } catch (e) {}
  }
  function synced() {
    $('#saveState').textContent = directMode ? '已同步到服务器' : '已生成部署包';
    $('#saveState').className = 'save-state';
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
  }
  function authHeader() {
    return authPass ? { Authorization: 'Basic ' + btoa(unescape(encodeURIComponent(authUser + ':' + authPass))) } : {};
  }
  function uid(prefix) { return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function imgPath(p) {
    if (!p) return '../assets/images/71.jpg';
    return p.indexOf('http') === 0 ? p : '../' + String(p).replace(/^\/+/, '');
  }

  /* 登录 */
  $('#loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var pwd = $('#loginPwd').value;
    if (!data || sha256(pwd) !== (data.admin && data.admin.password_hash)) {
      $('#loginErr').textContent = '密码不正确，请重试';
      return;
    }
    $('#loginErr').textContent = '';
    authPass = pwd;
    $('#loginView').style.display = 'none';
    $('#appView').style.display = 'flex';
    renderView('dash');
    toast('登录成功，当前为纯静态模式');
  });
  $('#btnLogout').addEventListener('click', function () {
    authPass = '';
    $('#appView').style.display = 'none';
    $('#loginView').style.display = 'flex';
    $('#loginPwd').value = '';
  });

  /* 导航 */
  $$('#sideNav button[data-view]').forEach(function (btn) {
    btn.addEventListener('click', function () { renderView(btn.dataset.view); });
  });
  var TITLES = { dash: '概览', site: '站点设置', banners: 'Banner 管理', posts: '博客管理', templates: '模板管理', media: '图片库', account: '账号安全' };

  function renderView(view) {
    currentView = view;
    $$('#sideNav button[data-view]').forEach(function (b) { b.classList.toggle('active', b.dataset.view === view); });
    $('#viewTitle').textContent = TITLES[view] || '';
    var c = $('#content');
    if (view === 'dash') return renderDash(c);
    if (view === 'site') return renderSite(c);
    if (view === 'banners') return renderBanners(c);
    if (view === 'posts') return renderPosts(c);
    if (view === 'templates') return renderTemplates(c);
    if (view === 'media') return renderMedia(c);
    if (view === 'account') return renderAccount(c);
  }

  /* 概览 */
  function renderDash(c) {
    var files = HubenGen.generate(data);
    c.innerHTML =
      '<div class="stats-grid">' +
      '<div class="stat-card"><b>' + data.templates.length + '</b><span>套模板</span></div>' +
      '<div class="stat-card"><b>' + data.posts.length + '</b><span>篇博客</span></div>' +
      '<div class="stat-card"><b>' + data.banners.length + '</b><span>个 Banner</span></div>' +
      '<div class="stat-card"><b>' + Object.keys(files).length + '</b><span>个生成文件</span></div></div>' +
      '<div class="panel"><div class="panel-head"><h2>部署模式</h2></div>' +
      '<div class="note"><strong>当前默认：导出部署包模式</strong><br>服务器只需 Nginx 静态托管，不需要 PHP、Node 或数据库。点击右上角「保存并生成前台」会打包完整站点 ZIP 下载，上传解压覆盖网站根目录即生效。</div>' +
      '<div class="warn"><strong>可选：直连即时保存模式</strong><br>如果你的服务器支持带密码校验的 HTTP PUT（例如已编译 WebDAV 模块的 Nginx），点击下方按钮测试。测试通过后，每次保存会直接写入服务器文件，无需手动上传，前台立即更新。</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button id="btnTestDirect" class="btn">测试并开启直连保存</button>' +
      (directMode ? '<button id="btnOffDirect" class="btn btn-danger">切回导出模式</button>' : '') + '</div>' +
      '<div id="directInfo" style="margin-top:12px;font-size:13px;color:var(--muted)">直连状态：' + (directMode ? '已开启（PUT 直写服务器）' : '未开启') + '</div></div>' +
      '<div class="panel"><div class="panel-head"><h2>安全说明</h2></div>' +
      '<p style="font-size:13px;color:#4b5764">纯静态后台没有服务端鉴权进程，登录密码仅用于防止误操作；能访问服务器文件的人可以直接修改内容。如需真正的服务器端登录校验，请按压缩包内 <code>nginx-webdav.conf</code> 配置 Basic Auth 或开启直连模式。</p>' +
      '<p style="font-size:13px;color:#4b5764;margin-top:8px">云端无人访问时资源占用：<strong>0 个 PHP / Node / 数据库进程</strong>，仅 Nginx 静态服务本身。</p></div>';

    $('#btnTestDirect').addEventListener('click', function () {
      var pass = prompt('输入服务器 Basic Auth 密码（与 admin/.htpasswd 一致）：', '');
      if (pass === null) return;
      authPass = pass;
      fetch('../admin/data.json', { method: 'PUT', headers: Object.assign({ 'Content-Type': 'application/json' }, authHeader()), body: JSON.stringify(data) })
        .then(function (r) {
          if (r.ok) { directMode = true; toast('直连保存已开启'); renderView('dash'); }
          else toast('测试失败：HTTP ' + r.status + '（服务器未开放 PUT 或密码不对）', true);
        }).catch(function (e) { toast('测试失败：' + e.message, true); });
    });
    if ($('#btnOffDirect')) $('#btnOffDirect').addEventListener('click', function () { directMode = false; renderView('dash'); toast('已切回导出部署包模式'); });
  }

  /* 站点设置 */
  function renderSite(c) {
    var s = data.site, ct = s.contact || {};
    c.innerHTML = '<div class="panel"><div class="panel-head"><h2>基础信息与口号</h2><p>修改后点右上角保存并生成</p></div>' +
      '<form id="siteForm">' +
      '<div class="field-row"><div class="field"><label>站点标题</label><input name="title" value="' + esc(s.title) + '"></div>' +
      '<div class="field"><label>品牌名</label><input name="brand" value="' + esc(s.brand) + '"></div></div>' +
      '<div class="field"><label>域名</label><input name="domain" value="' + esc(s.domain) + '"></div>' +
      '<div class="field-row"><div class="field"><label>口号前半句</label><input name="hero_prefix" value="' + esc(s.hero_prefix) + '"></div>' +
      '<div class="field"><label>口号高亮词（蓝色）</label><input name="hero_highlight" value="' + esc(s.hero_highlight) + '"></div></div>' +
      '<div class="field"><label>口号副标题</label><textarea name="hero_sub">' + esc(s.hero_sub) + '</textarea></div>' +
      '<div class="field-row"><div class="field"><label>统计 1 数值</label><input name="s1v" value="' + esc((s.stats[0] || {}).value) + '"></div>' +
      '<div class="field"><label>统计 1 说明</label><input name="s1l" value="' + esc((s.stats[0] || {}).label) + '"></div></div>' +
      '<div class="field-row"><div class="field"><label>统计 2 数值</label><input name="s2v" value="' + esc((s.stats[1] || {}).value) + '"></div>' +
      '<div class="field"><label>统计 2 说明</label><input name="s2l" value="' + esc((s.stats[1] || {}).label) + '"></div></div>' +
      '<div class="field-row"><div class="field"><label>统计 3 数值</label><input name="s3v" value="' + esc((s.stats[2] || {}).value) + '"></div>' +
      '<div class="field"><label>统计 3 说明</label><input name="s3l" value="' + esc((s.stats[2] || {}).label) + '"></div></div>' +
      '<div class="field"><label>Logo 路径</label><input name="logo" value="' + esc(s.logo) + '"><div class="hint">图片请先在「图片库」上传，再复制路径填入</div></div>' +
      '<div class="field"><label>页脚文字</label><input name="footer_text" value="' + esc(s.footer_text) + '"></div>' +
      '<div class="field"><label>SEO 关键词</label><input name="seo_keywords" value="' + esc(s.seo_keywords) + '"></div>' +
      '<div class="field"><label>SEO 描述</label><textarea name="seo_description">' + esc(s.seo_description) + '</textarea></div>' +
      '</form></div>' +
      '<div class="panel"><div class="panel-head"><h2>联系方式</h2><p>自动同步到联系页与前台配置</p></div>' +
      '<form id="contactForm"><div class="field-row">' +
      [['wechat', '业务微信'], ['qq', '客服 QQ'], ['email', '业务邮箱'], ['phone', '联系电话'], ['whatsapp', 'WhatsApp']].map(function (f) {
        return '<div class="field"><label>' + f[1] + '</label><input name="' + f[0] + '" value="' + esc(ct[f[0]] || '') + '"></div>';
      }).join('') + '</div></form></div>';

    function collect() {
      var f = $('#siteForm'), g = function (n) { return f.elements[n].value; };
      ['title', 'brand', 'domain', 'hero_prefix', 'hero_highlight', 'hero_sub', 'logo', 'footer_text', 'seo_keywords', 'seo_description'].forEach(function (k) { s[k] = g(k); });
      s.stats = [{ value: g('s1v'), label: g('s1l') }, { value: g('s2v'), label: g('s2l') }, { value: g('s3v'), label: g('s3l') }];
      var cf = $('#contactForm');
      ['wechat', 'qq', 'email', 'phone', 'whatsapp'].forEach(function (k) { s.contact[k] = cf.elements[k].value; });
      dirty();
    }
    $('#siteForm').addEventListener('input', collect);
    $('#contactForm').addEventListener('input', collect);
  }

  /* 通用弹窗 */
  function modal(title, bodyHtml, onSubmit) {
    var mask = document.createElement('div');
    mask.className = 'mask';
    mask.innerHTML = '<div class="modal"><div class="modal-head"><h3>' + esc(title) + '</h3><button class="btn btn-sm" data-close>关闭</button></div>' +
      '<form id="modalForm"><div class="modal-body">' + bodyHtml + '</div>' +
      '<div class="modal-foot"><button type="button" class="btn" data-close>取消</button>' +
      '<button type="submit" class="btn btn-primary">保存</button></div></form></div>';
    document.body.appendChild(mask);
    mask.addEventListener('click', function (e) { if (e.target === mask || e.target.hasAttribute('data-close')) mask.remove(); });
    $('#modalForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (onSubmit($('#modalForm'), mask) !== false) mask.remove();
    });
  }
  function imagePicker(name, value) {
    var opts = ['assets/images/71.jpg', 'assets/images/69.jpg', 'assets/images/68.jpg', 'assets/images/70.jpg'];
    (data.media || []).forEach(function (m) { if (opts.indexOf(m.path) < 0) opts.push(m.path); });
    return '<div class="field"><label>配图路径</label><input name="' + name + '" value="' + esc(value || '') + '">' +
      '<select style="margin-top:6px" data-pick="' + name + '"><option value="">从已有图片中选择…</option>' +
      opts.map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join('') + '</select></div>';
  }
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t && t.dataset && t.dataset.pick && t.value) {
      var inp = $('#modalForm [name="' + t.dataset.pick + '"]');
      if (inp) inp.value = t.value;
    }
  });

  /* Banner */
  function renderBanners(c) {
    c.innerHTML = '<div class="panel"><div class="panel-head"><h2>Banner 管理</h2><button id="addBn" class="btn btn-primary">+ 新增 Banner</button></div>' +
      '<div id="bnList"></div></div>';
    function draw() {
      $('#bnList').innerHTML = data.banners.length ? data.banners.map(function (b, i) {
        return '<div class="list-row"><img src="' + esc(imgPath(b.image)) + '" alt="">' +
          '<div class="list-main"><strong>' + esc(b.title) + (Number(b.enabled) ? '' : '<span class="badge off">已隐藏</span>') + '</strong>' +
          '<span>' + esc(b.subtitle || '') + '</span></div><div class="list-ops">' +
          '<button class="btn btn-sm" data-act="edit" data-i="' + i + '">编辑</button>' +
          '<button class="btn btn-sm" data-act="toggle" data-i="' + i + '">' + (Number(b.enabled) ? '隐藏' : '显示') + '</button>' +
          '<button class="btn btn-sm btn-danger" data-act="del" data-i="' + i + '">删除</button></div></div>';
      }).join('') : '<div style="color:var(--muted);padding:20px 0">暂无 Banner</div>';
    }
    draw();
    $('#addBn').addEventListener('click', function () { editBn(-1, draw); });
    $('#bnList').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-act]'); if (!b) return;
      var i = Number(b.dataset.i), act = b.dataset.act;
      if (act === 'edit') editBn(i, draw);
      if (act === 'toggle') { data.banners[i].enabled = Number(data.banners[i].enabled) ? 0 : 1; dirty(); draw(); }
      if (act === 'del' && confirm('删除该 Banner？')) { data.banners.splice(i, 1); dirty(); draw(); }
    });
  }
  function editBn(i, cb) {
    var b = i < 0 ? { id: uid('b'), title: '', subtitle: '', button_text: '了解详情', link: 'contact.html', image: 'assets/images/71.jpg', enabled: 1, sort: data.banners.length + 1 } : data.banners[i];
    modal(i < 0 ? '新增 Banner' : '编辑 Banner',
      '<div class="field"><label>标题</label><input name="title" required value="' + esc(b.title) + '"></div>' +
      '<div class="field"><label>副标题</label><textarea name="subtitle">' + esc(b.subtitle) + '</textarea></div>' +
      '<div class="field-row"><div class="field"><label>按钮文字</label><input name="button_text" value="' + esc(b.button_text) + '"></div>' +
      '<div class="field"><label>跳转链接</label><input name="link" value="' + esc(b.link) + '"></div></div>' +
      imagePicker('image', b.image) +
      '<div class="field-row"><div class="field"><label>排序（小在前）</label><input name="sort" type="number" value="' + esc(b.sort) + '"></div>' +
      '<div class="field"><label>显示</label><select name="enabled"><option value="1"' + (Number(b.enabled) ? ' selected' : '') + '>显示</option><option value="0"' + (!Number(b.enabled) ? ' selected' : '') + '>隐藏</option></select></div></div>',
      function (f) {
        ['title', 'subtitle', 'button_text', 'link', 'image'].forEach(function (k) { b[k] = f.elements[k].value; });
        b.sort = Number(f.elements.sort.value) || 1;
        b.enabled = Number(f.elements.enabled.value);
        if (i < 0) data.banners.push(b);
        dirty(); cb();
      });
  }

  /* 博客 */
  function renderPosts(c) {
    c.innerHTML = '<div class="panel"><div class="panel-head"><h2>博客管理</h2><button id="addPost" class="btn btn-primary">+ 写新文章</button></div>' +
      '<div id="postList"></div></div>';
    function draw() {
      $('#postList').innerHTML = data.posts.length ? data.posts.map(function (p, i) {
        return '<div class="list-row"><img src="' + esc(imgPath(p.cover)) + '" alt="">' +
          '<div class="list-main"><strong>' + esc(p.title) + (p.status === 'draft' ? '<span class="badge off">草稿</span>' : '') + '</strong>' +
          '<span>' + esc(p.category || '') + ' · ' + esc(p.date || '') + ' · ' + esc(p.slug) + '.html</span></div><div class="list-ops">' +
          '<button class="btn btn-sm" data-act="edit" data-i="' + i + '">编辑</button>' +
          '<button class="btn btn-sm" data-act="toggle" data-i="' + i + '">' + (p.status === 'draft' ? '发布' : '转草稿') + '</button>' +
          '<button class="btn btn-sm btn-danger" data-act="del" data-i="' + i + '">删除</button></div></div>';
      }).join('') : '<div style="color:var(--muted);padding:20px 0">暂无文章</div>';
    }
    draw();
    $('#addPost').addEventListener('click', function () { editPost(-1, draw); });
    $('#postList').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-act]'); if (!b) return;
      var i = Number(b.dataset.i), act = b.dataset.act;
      if (act === 'edit') editPost(i, draw);
      if (act === 'toggle') { data.posts[i].status = data.posts[i].status === 'draft' ? 'published' : 'draft'; dirty(); draw(); }
      if (act === 'del' && confirm('删除该文章？')) { data.posts.splice(i, 1); dirty(); draw(); }
    });
  }
  function editPost(i, cb) {
    var p = i < 0 ? { slug: uid('post'), title: '', category: '建站指南', date: new Date().toISOString().slice(0, 10), excerpt: '', content: '', cover: 'assets/images/71.jpg', status: 'published' } : data.posts[i];
    modal(i < 0 ? '写新文章' : '编辑文章',
      '<div class="field"><label>文章标题</label><input name="title" required value="' + esc(p.title) + '"></div>' +
      '<div class="field-row"><div class="field"><label>分类</label><input name="category" value="' + esc(p.category) + '"></div>' +
      '<div class="field"><label>日期</label><input name="date" type="date" value="' + esc(p.date) + '"></div></div>' +
      '<div class="field"><label>文件标识（slug，不含 .html）</label><input name="slug" value="' + esc(p.slug) + '"><div class="hint">生成路径：blog/' + esc(p.slug) + '.html</div></div>' +
      '<div class="field"><label>摘要</label><textarea name="excerpt" style="min-height:64px">' + esc(p.excerpt) + '</textarea></div>' +
      imagePicker('cover', p.cover) +
      '<div class="field"><label>正文（支持 Markdown：## 标题、**加粗**、- 列表、&gt; 引用、图片、链接）</label><textarea name="content" style="min-height:220px">' + esc(p.content) + '</textarea></div>' +
      '<div class="field"><label>状态</label><select name="status"><option value="published"' + (p.status !== 'draft' ? ' selected' : '') + '>发布</option><option value="draft"' + (p.status === 'draft' ? ' selected' : '') + '>草稿</option></select></div>',
      function (f) {
        var slug = f.elements.slug.value.trim().replace(/[^A-Za-z0-9_-]/g, '');
        if (!slug) { alert('文件标识不能为空且只能用字母、数字、-、_'); return false; }
        if (data.posts.some(function (x, j) { return x.slug === slug && j !== i; })) { alert('该文件标识已被其他文章使用'); return false; }
        ['title', 'category', 'date', 'excerpt', 'content', 'cover', 'status'].forEach(function (k) { p[k] = f.elements[k].value; });
        p.slug = slug;
        if (i < 0) data.posts.push(p);
        dirty(); cb();
      });
  }

  /* 模板 */
  var ALL_TAGS = ['服装', '美妆个护', '家居家具', '数码电子', '食品生鲜', '珠宝饰品', '母婴儿童', '宠物用品', '运动户外', '汽车配件', '玩具礼品', '综合商城'];
  function renderTemplates(c) {
    c.innerHTML = '<div class="panel"><div class="panel-head"><h2>模板管理（' + data.templates.length + ' 套）</h2></div>' +
      '<div class="toolbar"><input id="tplSearch" placeholder="搜索编号或名称，如 A193"><span id="tplCount" style="font-size:12px;color:var(--muted)"></span></div>' +
      '<div id="tplList"></div></div>';
    function draw() {
      var kw = ($('#tplSearch').value || '').toLowerCase();
      var list = data.templates.map(function (t, i) { return { t: t, i: i }; })
        .filter(function (x) { return !kw || (x.t.title + ' ' + x.t.code).toLowerCase().indexOf(kw) >= 0; });
      $('#tplCount').textContent = '显示 ' + list.length + ' / ' + data.templates.length;
      $('#tplList').innerHTML = list.slice(0, 60).map(function (x) {
        var t = x.t, i = x.i;
        return '<div class="list-row"><img src="' + esc(imgPath(t.img_local)) + '" alt="">' +
          '<div class="list-main"><strong>' + esc(t.code) + ' · ' + esc(t.name) + (Number(t.enabled) ? '' : '<span class="badge off">已隐藏</span>') + '</strong>' +
          '<span>' + esc((t.tags || []).join(' / ')) + '</span></div><div class="list-ops">' +
          '<button class="btn btn-sm" data-act="edit" data-i="' + i + '">编辑</button>' +
          '<button class="btn btn-sm" data-act="toggle" data-i="' + i + '">' + (Number(t.enabled) ? '隐藏' : '显示') + '</button></div></div>';
      }).join('') + (list.length > 60 ? '<p class="hint">仅显示前 60 条，请用上方搜索缩小范围</p>' : '');
    }
    draw();
    $('#tplSearch').addEventListener('input', draw);
    $('#tplList').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-act]'); if (!b) return;
      var i = Number(b.dataset.i);
      if (b.dataset.act === 'toggle') { data.templates[i].enabled = Number(data.templates[i].enabled) ? 0 : 1; dirty(); draw(); }
      else editTpl(i, draw);
    });
  }
  function editTpl(i, cb) {
    var t = data.templates[i];
    modal('编辑模板 ' + t.code,
      '<div class="field"><label>模板名称</label><input name="name" required value="' + esc(t.name) + '"></div>' +
      '<div class="field"><label>行业标签（逗号分隔）</label><input name="tags" value="' + esc((t.tags || []).join(', ')) + '"><div class="hint">可选：' + ALL_TAGS.join('、') + '</div></div>' +
      imagePicker('img_local', t.img_local) +
      '<div class="field"><label>在线演示链接</label><input name="demo" value="' + esc(t.demo || '') + '"></div>',
      function (f) {
        t.name = f.elements.name.value.trim();
        t.title = t.code + ' ' + t.name;
        t.tags = f.elements.tags.value.split(/[,，]/).map(function (x) { return x.trim(); }).filter(Boolean);
        t.img_local = f.elements.img_local.value.trim();
        t.demo = f.elements.demo.value.trim();
        dirty(); cb();
      });
  }

  /* 图片库 */
  function renderMedia(c) {
    c.innerHTML = '<div class="panel"><div class="panel-head"><h2>图片库</h2><span style="font-size:12px;color:var(--muted)">JPG / PNG / GIF / WebP，≤ 5MB</span></div>' +
      '<div id="dropZone" class="upload-zone">点击选择图片，或将图片拖拽到此处上传<input id="mediaFile" type="file" accept="image/*" multiple style="display:none"></div>' +
      '<div id="mediaGrid" class="media-grid"></div></div>';
    function draw() {
      $('#mediaGrid').innerHTML = (data.media || []).map(function (m, i) {
        return '<div class="media-item"><img src="' + esc(imgPath(m.path)) + '" alt="' + esc(m.name) + '">' +
          '<div class="m-info">' + esc(m.name) + '</div><div class="m-ops">' +
          '<button class="btn btn-sm" data-copy="' + esc(m.path) + '">复制路径</button>' +
          '<button class="btn btn-sm btn-danger" data-del="' + i + '">移除</button></div></div>';
      }).join('') || '<p class="hint">尚未上传自定义图片</p>';
    }
    draw();
    function upload(files) {
      var done = 0;
      Array.prototype.forEach.call(files, function (file) {
        if (!/^image\/(jpeg|png|gif|webp)$/.test(file.type)) { toast('不支持的文件类型：' + file.name, true); return; }
        if (file.size > 5 * 1024 * 1024) { toast('图片超过 5MB：' + file.name, true); return; }
        var ext = file.type.split('/')[1].replace('jpeg', 'jpg');
        var path = 'assets/uploads/' + uid('img') + '.' + ext;
        var reader = new FileReader();
        reader.onload = function () {
          pendingUploads[path] = new Uint8Array(reader.result);
          data.media.unshift({ path: path, name: file.name, size: file.size });
          done++;
          dirty(); draw();
          if (done) toast('已加入 ' + done + ' 张图片，点「保存并生成前台」写入');
        };
        reader.readAsArrayBuffer(file);
      });
    }
    $('#dropZone').addEventListener('click', function () { $('#mediaFile').click(); });
    $('#mediaFile').addEventListener('change', function () { upload(this.files); this.value = ''; });
    $('#dropZone').addEventListener('dragover', function (e) { e.preventDefault(); });
    $('#dropZone').addEventListener('drop', function (e) { e.preventDefault(); upload(e.dataTransfer.files); });
    $('#mediaGrid').addEventListener('click', function (e) {
      var cp = e.target.closest('[data-copy]');
      if (cp) {
        var txt = cp.dataset.copy;
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast('已复制：' + txt); });
        else prompt('复制路径：', txt);
        return;
      }
      var dl = e.target.closest('[data-del]');
      if (dl && confirm('从图片库移除该记录？（已上传的服务器文件不会自动删除）')) {
        data.media.splice(Number(dl.dataset.del), 1); dirty(); draw();
      }
    });
  }

  /* 账号安全 */
  function renderAccount(c) {
    c.innerHTML = '<div class="panel"><div class="panel-head"><h2>修改登录密码</h2></div>' +
      '<form id="pwdForm" style="max-width:420px">' +
      '<div class="field"><label>当前密码</label><input name="old" type="password" required></div>' +
      '<div class="field"><label>新密码（至少 6 位）</label><input name="n1" type="password" required minlength="6"></div>' +
      '<div class="field"><label>确认新密码</label><input name="n2" type="password" required minlength="6"></div>' +
      '<button class="btn btn-primary" type="submit">更新密码</button></form></div>' +
      '<div class="panel"><div class="panel-head"><h2>架构说明</h2></div>' +
      '<p style="font-size:13px;color:#4b5764">本后台为纯静态前端应用，内容保存在 <code>admin/data.json</code>，前台页面由 <code>admin/generator.js</code> 生成。全站不依赖 PHP、Node、数据库或任何常驻服务进程。</p>' +
      '<div class="note">若启用 Basic Auth 直连模式，修改密码后需同步更新服务器上的 <code>admin/.htpasswd</code> 文件，新密码才会对 PUT 请求生效。</div></div>';
    $('#pwdForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target;
      if (sha256(f.elements.old.value) !== data.admin.password_hash) { toast('当前密码不正确', true); return; }
      if (f.elements.n1.value !== f.elements.n2.value) { toast('两次新密码不一致', true); return; }
      data.admin.password_hash = sha256(f.elements.n1.value);
      authPass = f.elements.n1.value;
      dirty(); f.reset(); toast('密码已更新，请点「保存并生成前台」生效');
    });
  }

  /* 保存 / 生成 / 导出 */
  function buildFiles() {
    var files = HubenGen.generate(data);
    files['admin/data.json'] = JSON.stringify(data, null, 2) + '\n';
    return files;
  }
  function assetList() {
    var list = ['assets/style.css', 'assets/main.js', 'assets/config.js', 'assets/logo.png', 'assets/logo-full.png',
      'admin/index.html', 'admin/style.css', 'admin/app.js', 'admin/generator.js', 'admin/data.json',
      'admin/vendor/jszip.min.js', 'admin/.htpasswd', 'nginx-webdav.conf'];
    data.templates.forEach(function (t) { list.push(t.img_local); });
    (data.media || []).forEach(function (m) { list.push(m.path); });
    return Array.from(new Set(list.filter(Boolean)));
  }
  $('#btnSave').addEventListener('click', function () {
    var files = buildFiles();
    var paths = Array.from(new Set(Object.keys(files).concat(Object.keys(pendingUploads))));
    if (directMode) {
      var idx = 0, failed = [];
      function next() {
        if (idx >= paths.length) {
          if (failed.length) toast('有 ' + failed.length + ' 个文件写入失败：' + failed[0], true);
          else { synced(); toast('已直连保存 ' + paths.length + ' 个文件，前台已更新'); }
          return;
        }
        var rel = paths[idx++];
        var url = '../' + rel;
        var isBin = pendingUploads[rel] !== undefined;
        var body = isBin ? pendingUploads[rel] : files[rel];
        fetch(url, { method: 'PUT', headers: Object.assign({ 'Content-Type': isBin ? 'application/octet-stream' : 'text/plain;charset=utf-8' }, authHeader()), body: body })
          .then(function (r) { if (!r.ok) failed.push(rel + '(' + r.status + ')'); })
          .catch(function () { failed.push(rel); })
          .then(next);
      }
      next();
    } else {
      exportZip();
    }
  });
  $('#btnDeploy').addEventListener('click', exportZip);

  function exportZip() {
    toast('正在生成完整站点包…');
    var zip = new JSZip();
    var files = buildFiles();
    Object.keys(files).forEach(function (p) { zip.file(p, files[p]); });
    Object.keys(pendingUploads).forEach(function (p) { zip.file(p, pendingUploads[p]); });
    var assets = assetList();
    Promise.all(assets.map(function (p) {
      if (files[p] || pendingUploads[p]) return Promise.resolve();
      return fetch('../' + p).then(function (r) { return r.ok ? r.arrayBuffer() : null; })
        .then(function (buf) { if (buf) zip.file(p, buf); }).catch(function () {});
    })).then(function () {
      return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
    }).then(function (blob) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'hubensite_deploy.zip';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
      synced();
      toast('部署包已下载：解压后上传覆盖网站根目录即可生效');
    }).catch(function (e) { toast('打包失败：' + e.message, true); });
  }

  /* 启动 */
  fetch('data.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (json) {
    data = json;
    try {
      var draft = localStorage.getItem(DRAFT_KEY);
      if (draft) {
        var d = JSON.parse(draft);
        if (d && d.site && d.templates && d.templates.length === data.templates.length) data = d;
      }
    } catch (e) {}
    $('#loginView').style.display = 'flex';
  }).catch(function (e) {
    $('#loginErr').textContent = '无法加载 data.json：' + e.message;
  });
})();
