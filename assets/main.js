document.addEventListener('DOMContentLoaded', function(){
  var t=document.querySelector('.m-toggle'), n=document.querySelector('.m-nav');
  if(t) t.addEventListener('click',function(){ n.classList.toggle('show'); });
  var cards=[].slice.call(document.querySelectorAll('.card')),
      kw=document.getElementById('kw'), cnt=document.getElementById('count'),
      cur='全部';
  function apply(){
    var q=(kw?kw.value:'').trim().toLowerCase(), shown=0;
    cards.forEach(function(c){
      var tags=(c.dataset.tags||'').toLowerCase(), text=(c.dataset.text||'').toLowerCase();
      var okTag=(cur==='全部'||tags.indexOf(cur)>-1);
      var okKw=(!q||text.indexOf(q)>-1);
      c.style.display=(okTag&&okKw)?'':'none';
      if(okTag&&okKw) shown++;
    });
    if(cnt) cnt.textContent='共 '+shown+' 套模板';
    var e=document.getElementById('empty');
    if(e) e.style.display=shown?'none':'block';
  }
  document.querySelectorAll('.tag').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('.tag').forEach(function(x){x.classList.remove('active');});
      b.classList.add('active'); cur=b.dataset.tag; apply();
    });
  });
  if(kw) kw.addEventListener('input',apply);
  apply();
  // 联系页：从 config.js 渲染联系方式与选中模板编号
  var cfg=window.HUBEN_CONFIG||{};
  [['wechat','c-wechat'],['qq','c-qq'],['email','c-email'],['phone','c-phone'],['whatsapp','c-whatsapp']].forEach(function(pair){
    var el=document.getElementById(pair[1]);
    if(el && cfg[pair[0]]) el.textContent=cfg[pair[0]];
  });
  var m=location.search.match(/[?&]tpl=([A-Za-z0-9]+)/);
  var tpl=document.getElementById('c-tpl');
  if(tpl && m) tpl.textContent=m[1];
  // 详情页：按需加载在线交互演示，默认显示本地截图
  var loadBtn=document.querySelector('[data-demo]');
  if(loadBtn) loadBtn.addEventListener('click',function(){
    var st=document.getElementById('stage');
    if(!st) return;
    st.innerHTML='<iframe src="'+this.dataset.demo+'" title="在线交互演示"></iframe>';
    this.style.display='none';
  });
  // 博客分类筛选
  var bcards=[].slice.call(document.querySelectorAll('.blog-card')), bcur='全部';
  if(bcards.length){
    document.querySelectorAll('[data-btag]').forEach(function(b){
      if(!b.classList.contains('tag')) return;
      b.addEventListener('click',function(){
        document.querySelectorAll('.tag[data-btag]').forEach(function(x){x.classList.remove('active');});
        b.classList.add('active'); bcur=b.dataset.btag;
        var n=0;
        bcards.forEach(function(c){
          var ok=(bcur==='全部'||c.dataset.btag===bcur);
          c.style.display=ok?'':'none'; if(ok) n++;
        });
        var e=document.getElementById('blogEmpty'); if(e) e.style.display=n?'none':'block';
      });
    });
  }
});
