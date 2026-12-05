/**
 * 主题工坊 2.0.0 —— 插件层四分块 UI 配置工作台
 *
 * 通过宿主提供的统一配置接口驱动全部细节：
 *   - SBZYB.ui.getConfig()
 *   - SBZYB.ui.setConfig(patch)
 *   - SBZYB.ui.resetComponent(key)
 *   - SBZYB.ui.resetSection(sec)
 */

var ROLES = [
  { k: 'primary',        n: '主色 Primary' },
  { k: 'onPrimary',      n: '主色字 OnPrimary' },
  { k: 'background',     n: '背景 Background' },
  { k: 'surface',        n: '表面 Surface' },
  { k: 'surfaceVariant', n: '次表面 Variant' },
  { k: 'outline',        n: '边框 Outline' },
  { k: 'text',           n: '主文字 Text' },
  { k: 'textSecondary',  n: '次文字 TextSec' },
  { k: 'success',        n: '成功 Success' },
  { k: 'warning',        n: '警告 Warning' },
  { k: 'danger',         n: '高危 Danger' },
  { k: 'onDanger',       n: '高危字 OnDanger' }
];

var curCfg = null;
var activeComp = 'button';

function $(id) { return document.getElementById(id); }

function status(msg) {
  var el = $('status');
  if (el) el.textContent = msg || '';
}

function markSeg(segId, attr, val) {
  var box = $(segId);
  if (!box) return;
  for (var i = 0; i < box.children.length; i++) {
    var b = box.children[i];
    if (b.getAttribute(attr) === String(val)) b.classList.add('on');
    else b.classList.remove('on');
  }
}

function syncUI(cfg) {
  if (!cfg || !cfg.resolved) return;
  curCfg = cfg;
  var raw = cfg.raw || {};
  var r = cfg.resolved;
  var dark = cfg.effectiveMode === 'dark';

  document.body.classList.toggle('light', !dark);
  if (r.colors) {
    document.documentElement.style.setProperty('--accent', r.colors.primary || '#6750A4');
    document.documentElement.style.setProperty('--on-accent', r.colors.onPrimary || '#ffffff');
    document.documentElement.style.setProperty('--bg', r.colors.background || (dark ? '#111214' : '#f4f5f8'));
    document.documentElement.style.setProperty('--card', r.colors.surface || (dark ? '#1b1d20' : '#ffffff'));
    document.documentElement.style.setProperty('--card2', r.colors.surfaceVariant || (dark ? '#24272c' : '#eef0f4'));
    document.documentElement.style.setProperty('--ink', r.colors.text || (dark ? '#f2f3f5' : '#16181b'));
    document.documentElement.style.setProperty('--mid', r.colors.textSecondary || '#9aa0a6');
    document.documentElement.style.setProperty('--line', r.colors.outline || '#2c3036');
  }

  if ($('effBadge')) {
    $('effBadge').textContent = '模式：' + (raw.mode || 'system') + '（实际' + (dark ? '深色' : '浅色') + '）';
  }

  markSeg('themeSeg', 'data-theme', r.themeId || 'm3');
  markSeg('modeSeg', 'data-mode', raw.mode || 'system');

  var fs = Number(r.fontScale || 1.0);
  if ($('fontScale')) $('fontScale').value = fs;
  if ($('fontScaleV')) $('fontScaleV').textContent = fs.toFixed(2) + 'x';

  renderColorRoles(r.colors || {}, dark);
  renderCompForm();

  var ic = r.icons || {};
  markSeg('iconSeg', 'data-icon', ic.set || 'material-symbols-rounded');
  if ($('iconSize')) $('iconSize').value = Math.round(ic.size || 21);
  if ($('iconSizeV')) $('iconSizeV').textContent = Math.round(ic.size || 21) + 'dp';
  if ($('iconStroke')) $('iconStroke').value = Number(ic.stroke || 2.0).toFixed(1);
  if ($('iconStrokeV')) $('iconStrokeV').textContent = Number(ic.stroke || 2.0).toFixed(1);

  var mo = r.motion || {};
  markSeg('motionSeg', 'data-motion', mo.preset || 'm3-emphasized');
  if ($('moDur')) $('moDur').value = mo.durationMs != null ? mo.durationMs : 400;
  if ($('moDurV')) $('moDurV').textContent = (mo.durationMs != null ? mo.durationMs : 400) + 'ms';
  if ($('moDamp')) $('moDamp').value = Number(mo.damping || 0.80).toFixed(2);
  if ($('moDampV')) $('moDampV').textContent = Number(mo.damping || 0.80).toFixed(2);
  if ($('moStiff')) $('moStiff').value = Math.round(mo.stiffness || 380);
  if ($('moStiffV')) $('moStiffV').textContent = String(Math.round(mo.stiffness || 380));
}

function renderColorRoles(cols, dark) {
  var box = $('colorGrid');
  if (!box) return;
  box.innerHTML = '';
  ROLES.forEach(function (item) {
    var hex = (cols[item.k] || '#6750A4').toUpperCase();
    var div = document.createElement('div');
    div.className = 'role-item';
    var inp = document.createElement('input');
    inp.type = 'color';
    inp.value = hex.length === 7 ? hex : '#6750A4';
    inp.addEventListener('change', function () {
      var v = inp.value.toUpperCase();
      var patch = { colors: {} };
      patch.colors[dark ? 'dark' : 'light'] = {};
      patch.colors[dark ? 'dark' : 'light'][item.k] = v;
      applyPatch(patch, '已更新 ' + item.k + ' → ' + v);
    });
    var meta = document.createElement('div');
    meta.className = 'role-meta';
    meta.innerHTML = '<div class="role-name">' + item.n + '</div><div class="role-hex">' + hex + '</div>';
    div.appendChild(inp);
    div.appendChild(meta);
    box.appendChild(div);
  });
}

function renderCompForm() {
  if (!curCfg || !curCfg.resolved) return;
  var rawComps = (curCfg.raw && curCfg.raw.components) || {};
  var ov = rawComps[activeComp] || {};
  var resComp = (curCfg.resolved.components && curCfg.resolved.components[activeComp]) || {};

  var tabs = $('compTabs');
  if (tabs) {
    for (var i = 0; i < tabs.children.length; i++) {
      var b = tabs.children[i];
      var k = b.getAttribute('data-comp');
      b.classList.toggle('on', k === activeComp);
    }
  }

  $('c_color').value = ov.color || '';
  $('c_color').placeholder = resComp.color || '#RRGGBB';
  $('c_textColor').value = ov.textColor || '';
  $('c_textColor').placeholder = resComp.textColor || '#RRGGBB';
  $('c_radius').value = ov.radius != null ? ov.radius : '';
  $('c_radius').placeholder = resComp.radius != null ? String(resComp.radius) : '16';
  $('c_borderWidth').value = ov.borderWidth != null ? ov.borderWidth : '';
  $('c_borderWidth').placeholder = resComp.borderWidth != null ? String(resComp.borderWidth) : '1';
  $('c_borderColor').value = ov.borderColor || '';
  $('c_borderColor').placeholder = resComp.borderColor || '#RRGGBB';
  $('c_paddingX').value = ov.paddingX != null ? ov.paddingX : '';
  $('c_paddingX').placeholder = resComp.paddingX != null ? String(resComp.paddingX) : '16';
  $('c_paddingY').value = ov.paddingY != null ? ov.paddingY : '';
  $('c_paddingY').placeholder = resComp.paddingY != null ? String(resComp.paddingY) : '12';
}

function applyPatch(patch, okMsg) {
  status('正在同步配置…');
  return SBZYB.ui.setConfig(patch).then(function (cfg) {
    syncUI(cfg);
    status(okMsg || '配置已生效');
  }).catch(function (e) {
    status('失败：' + (e && e.message ? e.message : e));
  });
}

function bind() {
  $('resetAllBtn').addEventListener('click', function () {
    SBZYB.ui.resetSection('all').then(function (cfg) {
      syncUI(cfg);
      status('已恢复全部默认外观');
      SBZYB.ui.toast('已恢复默认外观');
    });
  });

  $('themeSeg').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : e.target;
    if (!b || !b.getAttribute('data-theme')) return;
    var tid = b.getAttribute('data-theme');
    // 一次 patch 清空旧覆盖；不覆盖用户选择的 light/dark/system。
    applyPatch({ themeId: tid, colors: null, radius: null, components: null,
      icons: null, motion: null, nav: null, fontScale: 1.0 },
      '已一键应用主题：' + tid.toUpperCase() + '（无需手动调参）');
  });

  $('modeSeg').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : e.target;
    if (!b || !b.getAttribute('data-mode')) return;
    var m = b.getAttribute('data-mode');
    applyPatch({ mode: m }, '已切换色彩模式：' + m);
  });

  $('fontScale').addEventListener('input', function () {
    $('fontScaleV').textContent = Number(this.value).toFixed(2) + 'x';
  });
  $('fontScale').addEventListener('change', function () {
    applyPatch({ fontScale: Number(this.value) }, '字号倍率已更新');
  });

  $('resetColorsBtn').addEventListener('click', function () {
    SBZYB.ui.resetSection('colors').then(function (cfg) {
      syncUI(cfg);
      status('已重置颜色细调');
    });
  });

  $('compTabs').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : e.target;
    if (!b || !b.getAttribute('data-comp')) return;
    activeComp = b.getAttribute('data-comp');
    renderCompForm();
  });

  $('saveCompBtn').addEventListener('click', function () {
    var o = {};
    function hexOrNull(id, k) {
      var v = $(id).value.trim();
      o[k] = /^#[0-9a-fA-F]{6,8}$/.test(v) ? v.toUpperCase() : null;
    }
    function numOrNull(id, k) {
      var v = $(id).value.trim();
      o[k] = v === '' ? null : Number(v);
    }
    hexOrNull('c_color', 'color');
    hexOrNull('c_textColor', 'textColor');
    numOrNull('c_radius', 'radius');
    numOrNull('c_borderWidth', 'borderWidth');
    hexOrNull('c_borderColor', 'borderColor');
    numOrNull('c_paddingX', 'paddingX');
    numOrNull('c_paddingY', 'paddingY');

    var p = { components: {} };
    p.components[activeComp] = o;
    applyPatch(p, '已保存控件样式：' + activeComp);
  });

  $('resetCompBtn').addEventListener('click', function () {
    SBZYB.ui.resetComponent(activeComp).then(function (cfg) {
      syncUI(cfg);
      status('已重置控件：' + activeComp);
    });
  });

  $('resetMotionIconBtn').addEventListener('click', function () {
    SBZYB.ui.resetSection('icons').then(function () {
      return SBZYB.ui.resetSection('motion');
    }).then(function (cfg) {
      syncUI(cfg);
      status('已重置图标与动效');
    });
  });

  $('iconSeg').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : e.target;
    if (!b || !b.getAttribute('data-icon')) return;
    var s = b.getAttribute('data-icon');
    applyPatch({ icons: { set: s } }, '已切换图标集：' + s);
  });

  $('iconSize').addEventListener('input', function () { $('iconSizeV').textContent = this.value + 'dp'; });
  $('iconSize').addEventListener('change', function () {
    applyPatch({ icons: { size: Number(this.value) } }, '图标尺寸已更新');
  });

  $('iconStroke').addEventListener('input', function () { $('iconStrokeV').textContent = Number(this.value).toFixed(1); });
  $('iconStroke').addEventListener('change', function () {
    applyPatch({ icons: { stroke: Number(this.value) } }, '图标线宽已更新');
  });

  $('motionSeg').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : e.target;
    if (!b || !b.getAttribute('data-motion')) return;
    var mp = b.getAttribute('data-motion');
    applyPatch({ motion: { preset: mp, durationMs: null, damping: null, stiffness: null } }, '已切换动效预设：' + mp);
  });

  $('moDur').addEventListener('input', function () { $('moDurV').textContent = this.value + 'ms'; });
  $('moDur').addEventListener('change', function () {
    applyPatch({ motion: { durationMs: Number(this.value) } }, '动效时长已更新');
  });

  $('moDamp').addEventListener('input', function () { $('moDampV').textContent = Number(this.value).toFixed(2); });
  $('moDamp').addEventListener('change', function () {
    applyPatch({ motion: { damping: Number(this.value) } }, '弹簧阻尼已更新');
  });

  $('moStiff').addEventListener('input', function () { $('moStiffV').textContent = this.value; });
  $('moStiff').addEventListener('change', function () {
    applyPatch({ motion: { stiffness: Number(this.value) } }, '弹簧刚度已更新');
  });

  $('springPreview').addEventListener('click', function () {
    var box = this;
    box.style.transition = 'none';
    box.style.transform = 'scale(0.90) translateY(8px)';
    setTimeout(function () {
      box.style.transition = 'transform 420ms cubic-bezier(0.18, 1.35, 0.4, 1)';
      box.style.transform = 'scale(1) translateY(0)';
    }, 20);
    SBZYB.ui.overlay({
      title: '弹簧动效与悬浮窗预览',
      text: '当前主题：' + ((curCfg && curCfg.resolved && curCfg.resolved.themeId) || 'm3') + ' · 四边安全留白已启用',
      buttons: [{ text: '好的', value: 'ok' }]
    }).catch(function () {});
  });
}

window.onConfigChange = function (cfg) {
  syncUI(cfg);
};

window.onReady = function (plugin) {
  if (plugin && $('ver')) $('ver').textContent = 'v' + plugin.version;
  bind();
  loadDevice();
  if (window.SBZYB && SBZYB.ui && SBZYB.ui.current) {
    syncUI(SBZYB.ui.current);
  }
  return SBZYB.ui.getConfig().then(syncUI).catch(function () {});
};

window.onBack = function () { return false; };

window.onRun = function () {
  return SBZYB.ui.toast('请在插件中心点「打开界面」使用四分块主题工作台');
};

function loadDevice() {
  var box = $('dev');
  if (!box) return;
  Promise.all([SBZYB.device.info(), SBZYB.device.battery()]).then(function (r) {
    var d = r[0] || {}, b = r[1] || {};
    var scr = d.screen || {}, mem = d.memory || {};
    function gb(n) { return n ? (n / 1073741824).toFixed(1) + ' GB' : '—'; }
    box.innerHTML = [
      '型号：' + (d.manufacturer || '') + ' ' + (d.model || '') + ' · Android ' + (d.android || '?'),
      '屏幕：' + (scr.widthPx || '?') + '×' + (scr.heightPx || '?') + ' (' + (scr.densityDpi || '?') + ' dpi) · 内存：' + gb(mem.avail) + ' / ' + gb(mem.total),
      '电量：' + (typeof b.level === 'number' ? b.level + '%' : '—') + (b.charging ? ' (充电中)' : '')
    ].join('<br>');
  }).catch(function () {});
}
