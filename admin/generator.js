/* 虎贲网络 · 纯静态站生成器（Node 与浏览器共用，无后端依赖） */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.HubenGen = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function h(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safePath(p) {
    return String(p || '').replace(/\\/g, '/').replace(/^\/+/, '').replace(/\.\./g, '');
  }
  function nl2br(s) { return h(s).replace(/\n/g, '<br>'); }

  function md(s) {
    var lines = String(s || '').replace(/\r\n/g, '\n').split('\n');
    var out = [], inUl = false, inCode = false;
    function closeUl() { if (inUl) { out.push('</ul>'); inUl = false; } }
    function inline(t) {
      t = h(t);
      t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1">');
      t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
      t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      t = t.replace(/\*([^*]+)\*/g, '<em>$1</em>');
      t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
      return t;
    }
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i];
      if (/^```/.test(l)) { closeUl(); inCode = !inCode; out.push(inCode ? '<pre><code>' : '</code></pre>'); continue; }
      if (inCode) { out.push(h(l)); continue; }
      if (/^\s*$/.test(l)) { closeUl(); continue; }
      var m;
      if ((m = l.match(/^(#{1,4})\s+(.*)$/))) {
        closeUl(); var lv = m[1].length; out.push('<h' + lv + '>' + inline(m[2]) + '</h' + lv + '>'); continue;
      }
      if (/^>\s?/.test(l)) { closeUl(); out.push('<blockquote>' + inline(l.replace(/^>\s?/, '')) + '</blockquote>'); continue; }
      if ((m = l.match(/^\s*[-*+]\s+(.*)$/))) {
        if (!inUl) { out.push('<ul>'); inUl = true; }
        out.push('<li>' + inline(m[1]) + '</li>'); continue;
      }
      closeUl(); out.push('<p>' + inline(l) + '</p>');
    }
    closeUl();
    return out.join('\n');
  }

  function head(site, title, desc, depth) {
    var p = depth ? '../' : '';
    var logo = p + safePath(site.logo || 'assets/logo.png');
    var kw = site.seo_keywords || '外贸独立站模板,外贸建站,虎贲网络';
    return '<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<title>' + h(title) + '</title>\n<meta name="keywords" content="' + h(kw) + '">\n' +
      '<meta name="description" content="' + h(desc) + '">\n' +
      '<link rel="icon" href="' + h(p) + 'assets/logo.png">\n' +
      '<link rel="stylesheet" href="' + h(p) + 'assets/style.css">\n</head>\n<body>\n' +
      '<header class="site-head"><div class="container head-inner">\n' +
      '  <a href="' + h(p) + 'index.html" class="brand"><img src="' + h(logo) + '" alt="' + h(site.brand || '虎贲网络') + '"></a>\n' +
      '  <nav class="nav">' +
      '<a href="' + h(p) + 'index.html" class="' + (!depth ? 'active' : '') + '">模板中心</a>' +
      '<a href="' + h(p) + 'blog/index.html">博客</a>' +
      '<a href="' + h(p) + 'service.html">定制服务</a>' +
      '<a href="' + h(p) + 'contact.html">联系我们</a>' +
      '<a href="' + h(p) + 'contact.html" class="btn-nav">定制此风格</a></nav>\n' +
      '  <button class="m-toggle" aria-label="菜单"><span></span><span></span><span></span></button>\n' +
      '</div></header>\n' +
      '<div class="m-nav"><a href="' + h(p) + 'index.html">模板中心</a><a href="' + h(p) + 'blog/index.html">博客</a>' +
      '<a href="' + h(p) + 'service.html">定制服务</a><a href="' + h(p) + 'contact.html">联系我们</a></div>\n';
  }

  function foot(site, depth) {
    var p = depth ? '../' : '';
    var logo = p + safePath(site.logo || 'assets/logo.png');
    var footText = site.footer_text || '© 2026 虎贲网络 · 外贸独立站建站服务';
    return '<footer class="footer"><div class="container">\n' +
      '  <div class="foot-inner">\n' +
      '    <a href="' + h(p) + 'index.html" class="brand"><img src="' + h(logo) + '" alt="虎贲网络"></a>\n' +
      '    <div><a href="' + h(p) + 'index.html">模板中心</a> &nbsp;·&nbsp; <a href="' + h(p) + 'blog/index.html">博客</a> &nbsp;·&nbsp; ' +
      '<a href="' + h(p) + 'service.html">定制服务</a> &nbsp;·&nbsp; <a href="' + h(p) + 'contact.html">联系我们</a></div>\n' +
      '  </div>\n' +
      '  <div class="foot-bottom"><span>' + h(footText) + '</span><span>所选模板均按客户品牌定制开发，文案与图片由客户提供</span></div>\n' +
      '</div></footer>\n' +
      '<div class="float">\n  <a href="' + h(p) + 'contact.html" title="定制咨询">咨询</a>\n  <button id="toTop" title="返回顶部">↑</button>\n</div>\n' +
      '<script src="' + h(p) + 'assets/config.js"></script>\n' +
      '<script src="' + h(p) + 'assets/main.js"></script>\n' +
      '<script>document.getElementById("toTop").addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"})});</script>\n' +
      '</body></html>';
  }

  function configJs(site) {
    var c = site.contact || {};
    var cfg = {
      brand: site.brand || '虎贲网络',
      siteName: site.title || '虎贲网络 · 外贸独立站模板中心',
      domain: site.domain || 'https://www.hubensite.xyz',
      qq: c.qq || '', wechat: c.wechat || '', email: c.email || '', phone: c.phone || '', whatsapp: c.whatsapp || ''
    };
    return '/* 由纯静态后台自动生成，请勿手改 */\nwindow.HUBEN_CONFIG = ' + JSON.stringify(cfg, null, 2) + ';\n';
  }

  var TAGS = ['全部', '服装', '美妆个护', '家居家具', '数码电子', '食品生鲜', '珠宝饰品', '母婴儿童', '宠物用品', '运动户外', '汽车配件', '玩具礼品', '综合商城'];

  function home(site, banners, templates) {
    var html = head(site, site.title || '虎贲网络 · 外贸独立站模板中心', site.seo_description || site.hero_sub || '', 0);
    html += '<section class="hero"><div class="container hero-top">\n' +
      '  <div><h1>' + h(site.hero_prefix || '') + '<em>' + h(site.hero_highlight || '') + '</em></h1>' +
      '<p class="sub">' + nl2br(site.hero_sub || '') + '</p></div>\n  <div class="stats">';
    (site.stats || []).forEach(function (s) {
      html += '<div class="stat"><b>' + h(s.value) + '</b><span>' + h(s.label) + '</span></div>';
    });
    html += '</div></div></section>';
    var activeBn = (banners || []).filter(function (b) { return Number(b.enabled) !== 0; })
      .sort(function (a, b) { return (Number(a.sort) || 0) - (Number(b.sort) || 0); });
    if (activeBn.length) {
      html += '<section class="banner-wrap"><div class="container"><div class="banner-grid">';
      activeBn.forEach(function (b) {
        html += '<div class="banner-card"><div class="banner-img"><img loading="lazy" src="' + h(safePath(b.image || 'assets/images/71.jpg')) +
          '" alt="' + h(b.title) + '"></div>\n  <div class="banner-body"><h3>' + h(b.title) + '</h3><p>' + h(b.subtitle) +
          '</p><a class="btn btn-primary" href="' + h(b.link || 'contact.html') + '">' + h(b.button_text || '了解详情') + ' →</a></div></div>';
      });
      html += '</div></div></section>';
    }
    var list = (templates || []).filter(function (t) { return Number(t.enabled) !== 0; });
    html += '<main class="container">\n  <div class="toolbar">\n' +
      '    <div class="search"><input id="kw" type="search" placeholder="搜索模板编号或行业关键词，如 A193 / 服装 / 美妆"><button type="button">⌕</button></div>\n    <div class="tags">';
    TAGS.forEach(function (t, i) { html += '<button class="tag' + (i === 0 ? ' active' : '') + '" data-tag="' + h(t) + '">' + h(t) + '</button>'; });
    html += '</div><div class="result-count" id="count">共 ' + list.length + ' 套模板</div></div>\n  <div class="grid">';
    list.forEach(function (it) {
      var tags = (it.tags || ['综合商城']).join('|');
      html += '<article class="card" data-tags="' + h(tags) + '" data-text="' + h(it.title + ' ' + tags) + '">\n' +
        '  <div class="card-thumb"><a href="templates/' + h(it.code) + '.html"><img loading="lazy" src="' + h(safePath(it.img_local)) +
        '" alt="' + h(it.title) + '"></a><span class="code">' + h(it.code) + '</span></div>\n' +
        '  <div class="card-body"><div class="card-title"><a href="templates/' + h(it.code) + '.html">' + h(it.name) + '</a></div>\n' +
        '  <div class="card-meta">' + (it.tags || []).map(function (t) { return '<span>' + h(t) + '</span>'; }).join('') + '</div>\n' +
        '  <div class="card-actions"><a class="btn btn-primary" href="templates/' + h(it.code) + '.html">查看详情</a>' +
        '<a class="btn" href="contact.html?tpl=' + h(it.code) + '">定制同款</a></div>\n  </div></article>';
    });
    html += '<div class="empty" id="empty" style="display:none">没有匹配的模板，换个关键词试试</div></div></main>';
    return html + foot(site, 0);
  }

  function service(site) {
    return head(site, '定制服务 - ' + (site.brand || '虎贲网络'), '外贸独立站定制流程：选模板、换文案图片、部署上线。', 0) +
      '<main class="container page">\n<h1>定制服务流程</h1><p class="lead">选一套喜欢的版式，其余交给' + h(site.brand || '虎贲网络') + '。四步交付属于您自己的外贸独立站。</p>\n' +
      '<div class="steps">\n' +
      '  <div class="step"><b>1</b><h3>选定模板</h3><p>在模板库中挑选风格，可指定多套组合参考。</p></div>\n' +
      '  <div class="step"><b>2</b><h3>提供素材</h3><p>提交品牌 Logo、VI 主色、产品图片、文案与联系信息。</p></div>\n' +
      '  <div class="step"><b>3</b><h3>定制开发</h3><p>按选定版式独立开发，替换为您的品牌内容，适配多端。</p></div>\n' +
      '  <div class="step"><b>4</b><h3>部署上线</h3><p>配置域名、SSL 与 SEO 基础项，验收后正式上线。</p></div>\n</div>\n' +
      '<div class="info-panel"><h2>交付内容</h2><ul><li>独立定制的前端页面，无第三方主题授权包袱</li>' +
      '<li>完整品牌文案与产品图片替换</li><li>PC / 平板 / 手机响应式适配</li>' +
      '<li>站点地图、基础 SEO 与统计接入</li><li>域名解析、HTTPS 证书与上线部署</li>' +
      '<li>交付后可自行维护，或由' + h(site.brand || '虎贲网络') + '持续代运维</li></ul>\n' +
      '<div class="tip">预览页中的演示内容仅作风格参考；正式交付的站点不包含第三方主题源码、图片与品牌标识。</div></div>\n</main>' + foot(site, 0);
  }

  function contact(site) {
    var c = site.contact || {};
    var fields = [['wechat', '业务微信'], ['qq', '客服 QQ'], ['email', '业务邮箱'], ['phone', '联系电话'], ['whatsapp', 'WhatsApp']];
    var html = head(site, '联系我们 - ' + (site.brand || '虎贲网络'), '联系我们定制外贸独立站，选定模板编号快速报价。', 0);
    html += '<main class="container page">\n<h1>联系我们 · 定制咨询</h1><p class="lead">告诉我您选中的模板编号与品牌资料，我们会尽快给出方案与报价。</p>\n' +
      '<div class="contact-grid">\n  <div class="contact-box"><h2>联系方式</h2>';
    fields.forEach(function (f) { html += '<div class="info-row"><b>' + f[1] + '</b><span>' + h(c[f[0]] || '待配置') + '</span></div>'; });
    html += '</div>\n  <div class="contact-box"><h2>咨询时请提供</h2>' +
      '<div class="info-row"><b>模板编号</b><span id="c-tpl">如 A193（从模板页进入会自动填入）</span></div>' +
      '<div class="info-row"><b>品牌名称</b><span>用于替换 Logo 与站点标题</span></div>' +
      '<div class="info-row"><b>产品资料</b><span>产品图、型号、价格或分类</span></div>' +
      '<div class="info-row"><b>目标市场</b><span>语言、币种与结算/询盘方式</span></div>' +
      '<div class="info-row"><b>域名情况</b><span>已有域名或需要新注册</span></div>\n  </div>\n</div></main>';
    return html + foot(site, 0);
  }

  function blogIndex(site, posts) {
    var pub = (posts || []).filter(function (p) { return p.status !== 'draft'; });
    var cats = ['全部'];
    pub.forEach(function (p) { if (p.category && cats.indexOf(p.category) < 0) cats.push(p.category); });
    var html = head(site, '博客 - ' + (site.brand || '虎贲网络'), '外贸独立站建站经验、模板选择与运营技巧。', 1);
    html += '<main class="container page">\n<h1>博客与资讯</h1><p class="lead">外贸独立站建站、选品与运营的实用内容，由后台可视化发布。</p>\n<div class="tags" style="margin-bottom:26px">';
    cats.forEach(function (c, i) { html += '<button class="tag' + (i === 0 ? ' active' : '') + '" data-btag="' + h(c) + '">' + h(c) + '</button>'; });
    html += '</div><div class="blog-grid" id="blogGrid">';
    pub.forEach(function (p) {
      html += '<article class="blog-card" data-btag="' + h(p.category || '') + '">\n' +
        '  <a href="' + h(p.slug) + '.html" class="blog-cover"><img loading="lazy" src="' + h('../' + safePath(p.cover || 'assets/images/71.jpg')) +
        '" alt="' + h(p.title) + '"></a>\n  <div class="blog-body"><div class="blog-meta"><span>' + h(p.category || '资讯') +
        '</span><span>' + h(p.date || '') + '</span></div>\n  <h3><a href="' + h(p.slug) + '.html">' + h(p.title) +
        '</a></h3><p>' + h(p.excerpt || '') + '</p>\n  <a class="btn" href="' + h(p.slug) + '.html">阅读全文 →</a></div></article>';
    });
    html += '</div><div class="empty" id="blogEmpty" style="display:none">暂无文章</div></main>';
    return html + foot(site, 1);
  }

  function blogPost(site, post, all) {
    var html = head(site, post.title + ' - ' + (site.brand || '虎贲网络') + '博客', post.excerpt || '', 1);
    html += '<div class="container"><div class="breadcrumb"><a href="../index.html">首页</a><i>/</i><a href="index.html">博客</a><i>/</i><span>' + h(post.title) + '</span></div>\n' +
      '<article class="post">\n  <div class="post-meta">' + h(post.category || '资讯') + ' · ' + h(post.date || '') + '</div>\n' +
      '  <h1>' + h(post.title) + '</h1>\n' +
      '  <img class="post-cover" src="' + h('../' + safePath(post.cover || 'assets/images/71.jpg')) + '" alt="' + h(post.title) + '">\n' +
      '  <div class="post-content">' + md(post.content || '') + '</div>\n</article><div class="pager"><a href="index.html"><small>← 返回</small><strong>博客列表</strong></a>';
    for (var i = 0; i < all.length; i++) {
      if (all[i].slug === post.slug) {
        if (all[i + 1]) html += '<a class="next" href="' + h(all[i + 1].slug) + '.html"><small>下一篇 →</small><strong>' + h(all[i + 1].title) + '</strong></a>';
        break;
      }
    }
    return html + '</div></div>' + foot(site, 1);
  }

  function templatePage(site, t, prev, next) {
    var html = head(site, t.code + ' ' + t.name + ' - ' + (site.brand || '虎贲网络') + '模板中心', t.title + ' 外贸独立站模板预览与定制', 1);
    var img = '../' + safePath(t.img_local || 'assets/images/' + t.id + '.jpg');
    var demo = t.demo || '';
    html += '<div class="container">\n<div class="breadcrumb"><a href="../index.html">模板中心</a><i>/</i><span>' + h(t.title) + '</span></div>\n' +
      '<div class="detail-head"><div><span class="code-lg">' + h(t.code) + '</span><h1>' + h(t.name) + '</h1></div>\n' +
      '  <div class="detail-actions"><a class="btn" href="' + h(demo) + '" target="_blank" rel="noopener noreferrer">新窗口打开在线演示 ↗</a>' +
      '<a class="btn btn-primary" href="../contact.html?tpl=' + h(t.code) + '">定制同款风格</a></div></div>\n' +
      '<div class="preview-box"><div class="preview-bar"><strong>模板预览 · ' + h(t.code) + '</strong>\n' +
      '  <div class="preview-actions"><button class="btn" data-demo="' + h(demo) + '">加载在线交互演示</button>' +
      '<a class="btn" href="' + h(demo) + '" target="_blank" rel="noopener noreferrer">新窗口打开 ↗</a></div></div>\n' +
      '  <div class="preview-stage" id="stage"><img src="' + h(img) + '" alt="' + h(t.title) + ' 预览图"></div></div>\n' +
      '<div class="detail-info"><div class="info-panel"><h2>模板说明</h2>\n' +
      '  <ul><li>外贸独立站版式，适配 PC 与移动端</li><li>按客户 VI 调整主色、字体与间距</li>' +
      '<li>替换为客户自己的文案与产品图片</li><li>支持多语言与 SEO 基础配置</li>' +
      '<li>可对接购物车 / 询盘表单</li><li>交付静态站点或 WordPress 版本</li></ul>\n' +
      '  <div class="tip">本页为风格预览，演示内容版权归原始主题方所有。正式交付版本为按您品牌独立定制开发，不含第三方素材。</div></div>\n' +
      '  <div class="cta-panel"><h2>喜欢这套风格？</h2><p>告诉我们您的品牌名、产品资料与联系方式，' + h(site.brand || '虎贲网络') +
      '按 ' + h(t.code) + ' 的风格为您定制专属外贸独立站。</p><a class="btn" href="../contact.html?tpl=' + h(t.code) + '">立即咨询定制 →</a></div></div>\n' +
      '<div class="pager">\n  ' + (prev ? '<a href="' + h(prev.code) + '.html"><small>← 上一套</small><strong>' + h(prev.title) + '</strong></a>' : '<span></span>') +
      '  ' + (next ? '<a class="next" href="' + h(next.code) + '.html"><small>下一套 →</small><strong>' + h(next.title) + '</strong></a>' : '<span></span>') +
      '\n</div></div>';
    return html + foot(site, 1);
  }

  function generate(data) {
    var site = data.site || {}, banners = data.banners || [], posts = data.posts || [], templates = data.templates || [];
    var files = {};
    files['index.html'] = home(site, banners, templates);
    files['service.html'] = service(site);
    files['contact.html'] = contact(site);
    files['assets/config.js'] = configJs(site);
    var pub = posts.filter(function (p) { return p.status !== 'draft'; });
    files['blog/index.html'] = blogIndex(site, pub);
    pub.forEach(function (p, i) { files['blog/' + p.slug + '.html'] = blogPost(site, p, pub); });
    var enabled = templates.filter(function (t) { return Number(t.enabled) !== 0; });
    enabled.forEach(function (t, i) { files['templates/' + t.code + '.html'] = templatePage(site, t, enabled[i - 1], enabled[i + 1]); });
    return files;
  }

  return { generate: generate, md: md, h: h };
});
