/* ==========================================================================
   art.js — 손그림 파스텔 SVG 아트 (캐릭터 · 아이콘 · 괴이)
   ========================================================================== */
(function (CK) {
  'use strict';

  var INK = '#6b4a36';

  function svgWrap(inner, vb, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + inner + '</svg>';
  }

  /* ------------------------------ 캐릭터 ------------------------------ */
  function earsFor(kind, c, stroke) {
    if (kind === 'cat') {
      return '<circle cx="33" cy="39" r="15" fill="' + c + '" stroke="' + stroke + '" stroke-width="2.4"/>' +
             '<circle cx="87" cy="39" r="15" fill="' + c + '" stroke="' + stroke + '" stroke-width="2.4"/>' +
             '<circle cx="34" cy="40" r="7.5" fill="#f6b8ae"/>' +
             '<circle cx="86" cy="40" r="7.5" fill="#f6b8ae"/>';
    }
    if (kind === 'rabbit') {
      return '<g transform="rotate(-10 40 26)"><ellipse cx="40" cy="26" rx="10.5" ry="29" fill="' + c + '" stroke="' + stroke + '" stroke-width="2.4"/><ellipse cx="40" cy="27" rx="5" ry="20" fill="#f6b8ae"/></g>' +
             '<g transform="rotate(10 80 26)"><ellipse cx="80" cy="26" rx="10.5" ry="29" fill="' + c + '" stroke="' + stroke + '" stroke-width="2.4"/><ellipse cx="80" cy="27" rx="5" ry="20" fill="#f6b8ae"/></g>';
    }
    if (kind === 'round') {
      return '<circle cx="31" cy="43" r="12" fill="' + c + '" stroke="' + stroke + '" stroke-width="2.4"/>' +
             '<circle cx="89" cy="43" r="12" fill="' + c + '" stroke="' + stroke + '" stroke-width="2.4"/>' +
             '<circle cx="32" cy="44" r="6" fill="#f6b8ae"/>' +
             '<circle cx="88" cy="44" r="6" fill="#f6b8ae"/>';
    }
    return '';
  }

  function eyesFor(kind) {
    switch (kind) {
      case 'worried':
        return '<ellipse cx="47" cy="67" rx="3.6" ry="4.1" fill="' + INK + '"/><ellipse cx="73" cy="67" rx="3.6" ry="4.1" fill="' + INK + '"/>' +
               '<path d="M42 59 q5 -3.6 9 -1" fill="none" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>' +
               '<path d="M78 59 q-5 -3.6 -9 -1" fill="none" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>';
      case 'happy':
        return '<path d="M42 68 q5 -8 10 0" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
               '<path d="M68 68 q5 -8 10 0" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
      case 'star':
        return '<path d="M47 61 l2.4 5 5.4 .6 -4 3.7 1.1 5.3 -4.9 -2.8 -4.9 2.8 1.1 -5.3 -4 -3.7 5.4 -.6z" fill="' + INK + '"/>' +
               '<path d="M73 61 l2.4 5 5.4 .6 -4 3.7 1.1 5.3 -4.9 -2.8 -4.9 2.8 1.1 -5.3 -4 -3.7 5.4 -.6z" fill="' + INK + '"/>';
      case 'big':
        return '<circle cx="47" cy="67" r="5.4" fill="' + INK + '"/><circle cx="73" cy="67" r="5.4" fill="' + INK + '"/>' +
               '<circle cx="45" cy="65" r="1.9" fill="#fff"/><circle cx="71" cy="65" r="1.9" fill="#fff"/>';
      case 'sleepy':
        return '<path d="M41 67 q6 5 12 0" fill="none" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/>' +
               '<path d="M67 67 q6 5 12 0" fill="none" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/>';
      case 'calm':
        return '<path d="M42 66 q5 4 10 0" fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>' +
               '<path d="M68 66 q5 4 10 0" fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>' +
               '<circle cx="57" cy="62" r="0" fill="none"/>';
      case 'dot':
        return '<circle cx="48" cy="68" r="2.8" fill="' + INK + '"/><circle cx="72" cy="68" r="2.8" fill="' + INK + '"/>';
      default:
        return '<circle cx="47" cy="67" r="3.4" fill="' + INK + '"/><circle cx="73" cy="67" r="3.4" fill="' + INK + '"/>';
    }
  }

  function mouthFor(kind) {
    switch (kind) {
      case 'w':
        return '<path d="M54 80 q3 4.5 6 0 q3 4.5 6 0" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>';
      case 'open':
        return '<ellipse cx="60" cy="82" rx="6.5" ry="7.5" fill="' + INK + '"/><ellipse cx="60" cy="85.5" rx="4" ry="3.2" fill="#f19a9a"/>';
      case 'tiny':
        return '<path d="M56.5 82 q3.5 3 7 0" fill="none" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>';
      case 'smile':
        return '<path d="M53 81 q7 6 14 0" fill="none" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>';
      default:
        return '';
    }
  }

  function helmetFor(kind) {
    if (kind === 'bowl') {
      return '<path d="M27 52 q33 -34 66 0 q-4 9 -33 9 q-29 0 -33 -9z" fill="#f7f1e6" stroke="' + INK + '" stroke-width="2.6"/>' +
             '<path d="M27 52 q33 12 66 0" fill="none" stroke="#e29074" stroke-width="4"/>' +
             '<circle cx="60" cy="42" r="6" fill="#fff" stroke="#e29074" stroke-width="1.6"/>' +
             '<path d="M60 38 a4 4 0 1 1 -3.6 5.4" fill="none" stroke="#e29074" stroke-width="1.6"/>';
    }
    if (kind === 'labor') {
      return '<path d="M28 52 q6 -28 32 -28 q26 0 32 28 q-32 8 -64 0z" fill="#f7d774" stroke="' + INK + '" stroke-width="2.6"/>' +
             '<path d="M28 52 q32 10 64 0" fill="none" stroke="#d9ac45" stroke-width="4"/>' +
             '<rect x="56" y="26" width="8" height="16" rx="4" fill="#e8b84e" stroke="' + INK + '" stroke-width="2"/>';
    }
    if (kind === 'pouch') {
      return '<path d="M30 50 q0 -27 30 -27 q30 0 30 27 q-30 9 -60 0z" fill="#dfe5ea" stroke="' + INK + '" stroke-width="2.6"/>' +
             '<path d="M30 50 q30 10 60 0" fill="none" stroke="#9aa9b5" stroke-width="4"/>' +
             '<path d="M30 50 q30 10 60 0 l2 42 q-32 10 -64 0z" fill="#c9d3db" stroke="' + INK + '" stroke-width="2.6"/>' +
             '<rect x="52" y="80" width="16" height="12" rx="3" fill="#f2e3c9" stroke="' + INK + '" stroke-width="2"/>' +
             '<path d="M52 82 q8 5 16 0" fill="none" stroke="' + INK + '" stroke-width="1.8"/>';
    }
    return '';
  }

  CK.Art = {};

  CK.Art.char = function (id, o) {
    o = o || {};
    var c = CK.charById(id) || CK.CHARS[0];
    var fill = o.grey ? '#d8d8d8' : c.color;
    var body = earsFor(c.ear, fill, INK);
    var extras = '';
    if (c.mane) {
      extras += '<circle cx="60" cy="68" r="46" fill="#f7b980" stroke="' + INK + '" stroke-width="2.4" stroke-dasharray="3 7" stroke-linecap="round"/>';
    }
    body += '<ellipse cx="60" cy="132" rx="34" ry="5.5" fill="#8b6a52" opacity=".16"/>';
    // body
    body += '<ellipse cx="60" cy="112" rx="26" ry="22" fill="' + fill + '" stroke="' + INK + '" stroke-width="2.6"/>';
    // feet
    body += '<ellipse cx="45" cy="131" rx="10" ry="6" fill="' + fill + '" stroke="' + INK + '" stroke-width="2.4"/>' +
            '<ellipse cx="75" cy="131" rx="10" ry="6" fill="' + fill + '" stroke="' + INK + '" stroke-width="2.4"/>';
    // head
    body += '<ellipse cx="60" cy="66" rx="37" ry="35" fill="' + fill + '" stroke="' + INK + '" stroke-width="2.6"/>';
    // arms
    body += '<ellipse cx="30" cy="107" rx="8" ry="11" fill="' + fill + '" stroke="' + INK + '" stroke-width="2.4" transform="rotate(18 30 107)"/>' +
            '<ellipse cx="90" cy="107" rx="8" ry="11" fill="' + fill + '" stroke="' + INK + '" stroke-width="2.4" transform="rotate(-18 90 107)"/>';
    // ears above head after body? ears should be behind head: reorder
    var earPart = earsFor(c.ear, fill, INK);
    var headPart = '<ellipse cx="60" cy="66" rx="37" ry="35" fill="' + fill + '" stroke="' + INK + '" stroke-width="2.6"/>';
    var face = '';
    if (c.blush) face += '<ellipse cx="37" cy="80" rx="7" ry="4.4" fill="#f8ad9f" opacity=".75"/><ellipse cx="83" cy="80" rx="7" ry="4.4" fill="#f8ad9f" opacity=".75"/>';
    face += eyesFor(c.eye) + mouthFor(c.mouth);
    if (c.glasses) {
      face += '<circle cx="47" cy="67" r="10" fill="none" stroke="' + INK + '" stroke-width="2.2"/>' +
              '<circle cx="73" cy="67" r="10" fill="none" stroke="' + INK + '" stroke-width="2.2"/>' +
              '<path d="M57 67 h6" stroke="' + INK + '" stroke-width="2.2"/>';
    }
    if (c.hat === 'leaf') {
      face += '<path d="M60 30 q8 -14 18 -10 q-2 12 -18 10z" fill="#a8cf97" stroke="' + INK + '" stroke-width="2"/>';
    }
    var inner = extras + earPart + '<ellipse cx="60" cy="132" rx="34" ry="5.5" fill="#8b6a52" opacity=".16"/>' +
      '<ellipse cx="60" cy="112" rx="26" ry="22" fill="' + fill + '" stroke="' + INK + '" stroke-width="2.6"/>' +
      '<ellipse cx="45" cy="131" rx="10" ry="6" fill="' + fill + '" stroke="' + INK + '" stroke-width="2.4"/>' +
      '<ellipse cx="75" cy="131" rx="10" ry="6" fill="' + fill + '" stroke="' + INK + '" stroke-width="2.4"/>' +
      headPart + face;
    if (c.helmet) {
      inner += helmetFor(c.helmet);
    }
    if (o.pouch) {
      inner += '<path d="M78 96 q16 2 16 14 l-2 14 q-14 5 -26 -1 l-1 -12 q0 -12 13 -15z" fill="#f4c3b4" stroke="' + INK + '" stroke-width="2.2"/>' +
               '<path d="M78 96 q9 -10 16 0" fill="none" stroke="' + INK + '" stroke-width="2"/>' +
               '<path d="M75 110 q7 4 14 0" fill="none" stroke="' + INK + '" stroke-width="1.6"/>';
    }
    if (o.pajama) {
      var pj = o.pajama;
      inner += '<path d="M37 96 q23 9 46 0 l3 30 q-26 8 -52 0z" fill="' + pj + '" stroke="' + INK + '" stroke-width="2.2" opacity=".95"/>' +
               '<path d="M60 100 v24" stroke="' + INK + '" stroke-width="1.6" stroke-dasharray="3 4"/>' +
               '<path d="M50 33 q10 -22 20 0 z" fill="' + pj + '" stroke="' + INK + '" stroke-width="2.2"/>' +
               '<circle cx="71" cy="26" r="5" fill="#fff6e8" stroke="' + INK + '" stroke-width="2"/>';
    }
    var cls = 'char-svg ' + (o.cls || '');
    var style = o.size ? ' style="width:' + o.size + 'px;height:auto"' : '';
    return '<svg class="' + cls + '" viewBox="0 0 120 145" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"' + style + '>' + inner + '</svg>';
  };

  /* ------------------------------ 괴이 ------------------------------ */
  CK.Art.enemy = function (id) {
    var e = {
      e_weed: '<ellipse cx="70" cy="104" rx="42" ry="9" fill="#7c9a63" opacity=".25"/>' +
        '<path d="M22 96 q-6 -34 14 -44 q-2 -16 14 -18 q4 -14 20 -8 q14 -12 24 2 q18 -2 20 16 q16 8 10 26 q10 18 -6 26 q-4 14 -24 12 q-10 10 -26 4 q-16 8 -28 -2 q-20 2 -18 -14z" fill="#8fbb7c" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<path d="M44 46 q8 -14 16 -4 M84 44 q-6 -14 -16 -4" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<circle cx="56" cy="70" r="4" fill="' + INK + '"/><circle cx="84" cy="70" r="4" fill="' + INK + '"/>' +
        '<path d="M62 84 q8 8 16 0" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M30 100 q-10 10 -4 16 M106 100 q10 10 4 16" fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>',
      e_bee: '<ellipse cx="70" cy="104" rx="36" ry="8" fill="#c9a44e" opacity=".22"/>' +
        '<ellipse cx="40" cy="48" rx="22" ry="13" fill="#eaf4fb" stroke="' + INK + '" stroke-width="2.4" transform="rotate(-24 40 48)"/>' +
        '<ellipse cx="100" cy="48" rx="22" ry="13" fill="#eaf4fb" stroke="' + INK + '" stroke-width="2.4" transform="rotate(24 100 48)"/>' +
        '<ellipse cx="70" cy="72" rx="38" ry="32" fill="#f7d768" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<path d="M38 64 q32 10 64 0 M36 82 q34 10 68 0" fill="none" stroke="' + INK + '" stroke-width="5" opacity=".55"/>' +
        '<circle cx="56" cy="64" r="4" fill="' + INK + '"/><circle cx="84" cy="64" r="4" fill="' + INK + '"/>' +
        '<path d="M62 82 q8 6 16 0" fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M58 40 q-6 -14 2 -18 M82 40 q6 -14 -2 -18" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/><circle cx="58" cy="21" r="3" fill="' + INK + '"/><circle cx="82" cy="21" r="3" fill="' + INK + '"/>',
      e_mole: '<ellipse cx="70" cy="106" rx="44" ry="8" fill="#7a5b46" opacity=".2"/>' +
        '<ellipse cx="70" cy="78" rx="44" ry="34" fill="#b78c6b" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<ellipse cx="70" cy="88" rx="18" ry="14" fill="#e7c6ab" stroke="' + INK + '" stroke-width="2.2"/>' +
        '<circle cx="70" cy="82" r="4.5" fill="' + INK + '"/>' +
        '<circle cx="54" cy="62" r="4" fill="' + INK + '"/><circle cx="86" cy="62" r="4" fill="' + INK + '"/>' +
        '<path d="M28 96 q-10 8 -2 14 q10 4 10 -6z M112 96 q10 8 2 14 q-10 4 -10 -6z" fill="#e7c6ab" stroke="' + INK + '" stroke-width="2.2"/>' +
        '<path d="M30 46 l10 -10 M110 46 l-10 -10" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>',
      e_shroom: '<ellipse cx="70" cy="108" rx="40" ry="8" fill="#a34b4b" opacity=".18"/>' +
        '<path d="M46 102 q-6 -34 24 -34 q30 0 24 34 q-24 8 -48 0z" fill="#f4e6cd" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<path d="M20 70 q6 -46 50 -46 q44 0 50 46 q-50 16 -100 0z" fill="#e58b7d" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<circle cx="46" cy="44" r="7" fill="#fdf1dd"/><circle cx="86" cy="52" r="5.5" fill="#fdf1dd"/><circle cx="66" cy="32" r="4.5" fill="#fdf1dd"/>' +
        '<circle cx="58" cy="82" r="3.6" fill="' + INK + '"/><circle cx="82" cy="82" r="3.6" fill="' + INK + '"/>' +
        '<path d="M64 92 q6 5 12 0" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>',
      e_tree: '<ellipse cx="70" cy="108" rx="40" ry="8" fill="#5f7a4f" opacity=".2"/>' +
        '<path d="M58 108 q-4 -30 2 -46 h20 q6 16 2 46z" fill="#a97a52" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<circle cx="70" cy="44" r="36" fill="#9cc487" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<circle cx="44" cy="58" r="20" fill="#9cc487" stroke="' + INK + '" stroke-width="2.6"/>' +
        '<circle cx="96" cy="58" r="20" fill="#9cc487" stroke="' + INK + '" stroke-width="2.6"/>' +
        '<circle cx="60" cy="46" r="4" fill="' + INK + '"/><circle cx="82" cy="46" r="4" fill="' + INK + '"/>' +
        '<path d="M64 58 q6 6 12 0" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M70 74 v18 M58 84 h24" stroke="' + INK + '" stroke-width="2.2" opacity=".5"/>',
      e_squirrel: '<ellipse cx="70" cy="108" rx="38" ry="8" fill="#8a5f3d" opacity=".2"/>' +
        '<path d="M96 92 q34 -10 22 -44 q-10 -24 -30 -12 q16 24 -6 38z" fill="#d9a469" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<ellipse cx="64" cy="82" rx="34" ry="30" fill="#c68f5b" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<ellipse cx="54" cy="98" rx="14" ry="12" fill="#f2dcbc" stroke="' + INK + '" stroke-width="2"/>' +
        '<path d="M38 52 q-4 -18 8 -22 q8 10 2 20z M74 50 q4 -18 -8 -22 q-8 10 -2 20z" fill="#c68f5b" stroke="' + INK + '" stroke-width="2.4"/>' +
        '<circle cx="52" cy="72" r="4" fill="' + INK + '"/><circle cx="76" cy="72" r="4" fill="' + INK + '"/>' +
        '<circle cx="60" cy="92" r="3.6" fill="' + INK + '"/>' +
        '<path d="M44 100 q-8 4 -12 0 M84 100 q8 4 12 0" stroke="' + INK + '" stroke-width="2" fill="none" stroke-linecap="round"/>',
      e_bug: '<ellipse cx="70" cy="106" rx="40" ry="8" fill="#4f8f8a" opacity=".2"/>' +
        '<path d="M52 104 l-4 -40 l18 -20 l20 20 l-6 40z" fill="#9fe0d2" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<path d="M66 46 l6 -14 l8 14z" fill="#c8f2e8" stroke="' + INK + '" stroke-width="2.2"/>' +
        '<circle cx="62" cy="74" r="3.6" fill="' + INK + '"/><circle cx="82" cy="74" r="3.6" fill="' + INK + '"/>' +
        '<path d="M30 70 l16 10 M30 88 l16 4 M110 70 l-16 10 M110 88 l-16 4" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/>' +
        '<path d="M60 96 q10 8 20 0" fill="none" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>',
      e_bat: '<ellipse cx="70" cy="106" rx="36" ry="7" fill="#6b5a8a" opacity=".2"/>' +
        '<path d="M38 64 q-34 -18 -30 10 q2 22 28 18z M102 64 q34 -18 30 10 q-2 22 -28 18z" fill="#b7a3d8" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<ellipse cx="70" cy="76" rx="28" ry="30" fill="#9b86c4" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<path d="M50 50 l-4 -16 l14 8z M90 50 l4 -16 l-14 8z" fill="#9b86c4" stroke="' + INK + '" stroke-width="2.4"/>' +
        '<circle cx="60" cy="72" r="4" fill="' + INK + '"/><circle cx="80" cy="72" r="4" fill="' + INK + '"/>' +
        '<path d="M62 88 q8 6 16 0" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M58 86 l-3 6 M82 86 l3 6" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>',
      e_golem: '<ellipse cx="70" cy="110" rx="46" ry="8" fill="#5f6b68" opacity=".22"/>' +
        '<path d="M32 106 q-8 -22 10 -30 q-4 -18 14 -24 q2 -18 22 -16 q18 0 20 16 q18 4 16 24 q16 12 4 30z" fill="#a9b3ad" stroke="' + INK + '" stroke-width="2.8"/>' +
        '<path d="M50 52 q18 -8 38 2" fill="none" stroke="' + INK + '" stroke-width="2" opacity=".5"/>' +
        '<circle cx="56" cy="70" r="4.4" fill="' + INK + '"/><circle cx="84" cy="70" r="4.4" fill="' + INK + '"/>' +
        '<path d="M60 88 q10 6 20 0" fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M34 88 q-10 6 -8 16 M106 88 q10 6 8 16" fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M42 46 q6 -8 12 -2 M92 44 q6 -6 12 2" fill="none" stroke="#7fae86" stroke-width="3" stroke-linecap="round"/>'
    };
    return svgWrap(e[id] || e.e_weed, '0 0 140 120', 'enemy-svg');
  };

  /* ------------------------------ 아이콘 ------------------------------ */
  var ICONS = {
    /* 가구 */
    rug: '<ellipse cx="12" cy="12" rx="10" ry="6.5" fill="#f6d5c6" stroke="INK" stroke-width="1.7"/><ellipse cx="12" cy="12" rx="6" ry="3.4" fill="none" stroke="INK" stroke-width="1.3" stroke-dasharray="2 2"/>',
    cushion: '<rect x="4" y="5" width="16" height="14" rx="5" fill="#f8c9bd" stroke="INK" stroke-width="1.7"/><circle cx="12" cy="12" r="1.6" fill="INK"/>',
    table: '<rect x="3" y="7" width="18" height="4" rx="2" fill="#e3b98c" stroke="INK" stroke-width="1.7"/><path d="M6 11v8M18 11v8" stroke="INK" stroke-width="1.7" stroke-linecap="round"/>',
    lamp: '<path d="M8 4h8l3 7H5z" fill="#ffe3a3" stroke="INK" stroke-width="1.7"/><path d="M12 11v8M8 20h8" stroke="INK" stroke-width="1.7" stroke-linecap="round"/><path d="M9 7h6" stroke="#e8b45c" stroke-width="1.6"/>',
    plant: '<path d="M8 12h8l-1.4 8h-5.2z" fill="#e8a98c" stroke="INK" stroke-width="1.7"/><path d="M12 12V6M12 8C8 8 7 5 7 3c3 0 5 2 5 5zM12 8c4 0 5-3 5-5-3 0-5 2-5 5z" fill="#a9cf9a" stroke="INK" stroke-width="1.6"/>',
    bear: '<circle cx="7" cy="7" r="3" fill="#e2b184" stroke="INK" stroke-width="1.5"/><circle cx="17" cy="7" r="3" fill="#e2b184" stroke="INK" stroke-width="1.5"/><circle cx="12" cy="13" r="7" fill="#eec49a" stroke="INK" stroke-width="1.7"/><circle cx="10" cy="12" r="1" fill="INK"/><circle cx="14" cy="12" r="1" fill="INK"/><path d="M11 15q1 1.4 2 0" stroke="INK" stroke-width="1.3" fill="none"/>',
    clock: '<circle cx="12" cy="12" r="9" fill="#fbf1e2" stroke="INK" stroke-width="1.7"/><path d="M12 7v5l3 2" stroke="INK" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="12" r="1.2" fill="INK"/>',
    frame: '<rect x="4" y="4" width="16" height="16" rx="2.5" fill="#fbf1e2" stroke="INK" stroke-width="1.7"/><path d="M12 15c-3-2-4-4-4-1 0 2 2 3 4 4 2-1 4-2 4-4 0-3-1-1-4 1z" fill="#f2a49b"/>',
    flower: '<path d="M12 20V9" stroke="#7fa76e" stroke-width="1.8"/><path d="M12 14c-3 0-4-1-4-3 2 0 3 1 4 3zM12 16c3 0 4-1 4-3-2 0-3 1-4 3z" fill="#a9cf9a" stroke="INK" stroke-width="1.2"/><circle cx="12" cy="7" r="2" fill="#f7d774" stroke="INK" stroke-width="1.3"/><circle cx="8" cy="7" r="1.8" fill="#f6c0b6"/><circle cx="16" cy="7" r="1.8" fill="#f6c0b6"/><circle cx="12" cy="3.5" r="1.8" fill="#f6c0b6"/>',
    luckycat: '<path d="M6 9 4 4l5 2M18 9l2-5-5 2" fill="#fbf1e2" stroke="INK" stroke-width="1.6"/><circle cx="12" cy="13" r="7" fill="#fbf1e2" stroke="INK" stroke-width="1.7"/><path d="M8 10q1 1 2 0M14 10q1 1 2 0" stroke="INK" stroke-width="1.3" fill="none"/><path d="M11 13q1 1 2 0" stroke="INK" stroke-width="1.2" fill="none"/><circle cx="18" cy="16" r="1.6" fill="#f7d774" stroke="INK" stroke-width="1.1"/>',
    lights: '<path d="M3 6q5 5 9 0t9 0" fill="none" stroke="INK" stroke-width="1.4"/><circle cx="7" cy="10" r="2.2" fill="#ffe08a" stroke="INK" stroke-width="1.2"/><circle cx="12" cy="9" r="2.2" fill="#ffd0c0" stroke="INK" stroke-width="1.2"/><circle cx="17" cy="10" r="2.2" fill="#cfe4ff" stroke="INK" stroke-width="1.2"/>',
    futon: '<rect x="3" y="7" width="18" height="12" rx="4" fill="#dfeaf6" stroke="INK" stroke-width="1.7"/><path d="M3 12h18M7 7v5" stroke="INK" stroke-width="1.2"/><rect x="5" y="14" width="5" height="3" rx="1.5" fill="#fff" stroke="INK" stroke-width="1.1"/>',
    bookshelf: '<rect x="4" y="4" width="16" height="17" rx="2" fill="#e9c9a3" stroke="INK" stroke-width="1.7"/><path d="M4 10h16M4 15h16" stroke="INK" stroke-width="1.3"/><path d="M7 5v5M9 5v5M15 11v4M17 11v4" stroke="#c98a5b" stroke-width="2"/>',
    teapot: '<path d="M7 10h9v6a3 3 0 0 1-3 3h-3a3 3 0 0 1-3-3z" fill="#cfe0d4" stroke="INK" stroke-width="1.7"/><path d="M16 12q4 0 3 3M7 12H5" stroke="INK" stroke-width="1.6" fill="none"/><path d="M10 10V8h3v2" fill="#cfe0d4" stroke="INK" stroke-width="1.5"/><path d="M9 4q1 2 0 3M13 3q1 2 0 3" stroke="INK" stroke-width="1.2" fill="none" opacity=".5"/>',
    moon: '<path d="M15 3a9 9 0 1 0 6 14A7 7 0 0 1 15 3z" fill="#f7e6a8" stroke="INK" stroke-width="1.7"/><path d="M6 5l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#fff" opacity=".8"/>',
    /* 음식 */
    apple: '<circle cx="12" cy="14" r="7" fill="#f29a8e" stroke="INK" stroke-width="1.7"/><path d="M12 7c0-2 1-4 3-4" stroke="INK" stroke-width="1.7" fill="none"/><path d="M12 7c3-2 6-1 5 2-2 0-4 0-5-2z" fill="#a9cf9a" stroke="INK" stroke-width="1.3"/>',
    carrot: '<path d="M12 21 6 9h12z" fill="#f4a65f" stroke="INK" stroke-width="1.7"/><path d="M8 12h8M9.5 16h5" stroke="INK" stroke-width="1.1" opacity=".5"/><path d="M12 9c-1-3 0-5 2-6 0 2 0 4-2 6zM12 9c2-2 4-2 5 0-2 1-4 1-5 0z" fill="#a9cf9a" stroke="INK" stroke-width="1.2"/>',
    rice: '<path d="M4 12h16q-1 7-8 7t-8-7z" fill="#fdf3e2" stroke="INK" stroke-width="1.7"/><path d="M7 12q0-4 5-4t5 4" fill="#fff" stroke="INK" stroke-width="1.5"/><path d="M9 5q1 2 0 3M13 4q1 2 0 3" stroke="INK" stroke-width="1.2" opacity=".45" fill="none"/>',
    bread: '<path d="M5 12q-1-7 7-7t7 7v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill="#ecc389" stroke="INK" stroke-width="1.7"/><path d="M8 9q1-2 3-1M14 9q1-2 3-1" stroke="#c98a5b" stroke-width="1.3" fill="none"/>',
    dango: '<path d="M12 21V9" stroke="#c98a5b" stroke-width="1.8"/><circle cx="12" cy="6" r="2.6" fill="#f7d9c0" stroke="INK" stroke-width="1.4"/><circle cx="12" cy="10.5" r="2.6" fill="#fdf3e2" stroke="INK" stroke-width="1.4"/><circle cx="12" cy="15" r="2.6" fill="#a9cf9a" stroke="INK" stroke-width="1.4"/>',
    manju: '<path d="M4 16q0-7 8-7t8 7q0 3-8 3t-8-3z" fill="#d9a06d" stroke="INK" stroke-width="1.7"/><path d="M8 10q0-3 4-3t4 3" fill="#b97a4e" stroke="INK" stroke-width="1.5"/><path d="M10 7q2-2 4 0" stroke="INK" stroke-width="1.2" fill="none"/>',
    curry: '<path d="M4 12h16q-1 7-8 7t-8-7z" fill="#fbf1e2" stroke="INK" stroke-width="1.7"/><path d="M7 12q1-3 5-3t5 3" fill="#f0e0c0" stroke="INK" stroke-width="1.4"/><path d="M8 14q4 4 8 0" stroke="#c98a4b" stroke-width="3.4" fill="none"/><path d="M10 5q1 2 0 3M14 4q1 2 0 3" stroke="INK" stroke-width="1.2" opacity=".45" fill="none"/>',
    tea: '<path d="M5 9h12v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="#e8d4c4" stroke="INK" stroke-width="1.7"/><path d="M9 9V7h4v2" fill="none" stroke="INK" stroke-width="1.5"/><path d="M17 11q3 0 2 3" stroke="INK" stroke-width="1.5" fill="none"/><path d="M9 3q1 2 0 3M13 2q1 2 0 3" stroke="INK" stroke-width="1.2" opacity=".45" fill="none"/><path d="M4 21h14" stroke="INK" stroke-width="1.5" stroke-linecap="round"/>',
    acorn: '<ellipse cx="12" cy="15" rx="6" ry="6.5" fill="#d9a06d" stroke="INK" stroke-width="1.7"/><path d="M6 11q6-4 12 0" fill="#a97a52" stroke="INK" stroke-width="1.5"/><path d="M12 7V4" stroke="INK" stroke-width="1.6" stroke-linecap="round"/>',
    ramen: '<path d="M3 11h18q-2 8-9 8-7 0-9-8z" fill="#fdf3e2" stroke="INK" stroke-width="1.7"/><path d="M5 11q2-4 7-4t7 4" fill="#f2d9a6" stroke="INK" stroke-width="1.4"/><path d="M8 11q4 3 8 0" stroke="#e29074" stroke-width="2" fill="none"/><path d="M8 4q1 3-1 4M13 3q1 3-1 4" stroke="INK" stroke-width="1.2" opacity=".5" fill="none"/>',
    /* 장비 */
    spade: '<path d="M12 3v9" stroke="INK" stroke-width="1.8"/><path d="M8 5h8v3H8z" fill="#c9d3db" stroke="INK" stroke-width="1.5"/><path d="M8 12h8l-1 6q-3 3-6 0z" fill="#a8bfcf" stroke="INK" stroke-width="1.7"/>',
    fan: '<path d="M12 21 3 6q9-4 18 0z" fill="#f6c9bd" stroke="INK" stroke-width="1.7"/><path d="M12 21 3 6M12 21l9-15M12 21V5" stroke="INK" stroke-width="1.2" opacity=".5"/>',
    sasumata: '<path d="M12 21V7" stroke="INK" stroke-width="2.2" stroke-linecap="round"/><path d="M6 7h12" stroke="INK" stroke-width="2" stroke-linecap="round"/><path d="M6 7V3M18 7V3" stroke="INK" stroke-width="2" stroke-linecap="round"/><path d="M9 3h6" stroke="INK" stroke-width="1.8" stroke-linecap="round"/><path d="M8 15h8" stroke="#c98a5b" stroke-width="2.4" stroke-linecap="round"/>',
    hammer: '<rect x="4" y="4" width="10" height="6" rx="2" fill="#b7c0c7" stroke="INK" stroke-width="1.7"/><path d="M9 10v10" stroke="#c98a5b" stroke-width="2.6" stroke-linecap="round"/>',
    charm: '<rect x="7" y="4" width="10" height="16" rx="2" fill="#fdf3e2" stroke="INK" stroke-width="1.7"/><path d="M10 8h4M10 11h4M10 14h4" stroke="#e29074" stroke-width="1.4"/><path d="M7 6l-2-1M17 6l2-1" stroke="INK" stroke-width="1.3"/>',
    flame: '<path d="M12 3c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-4 3-7 1 2 3 2 3-3z" fill="#f6a06a" stroke="INK" stroke-width="1.7"/><path d="M12 12c-1 2-2 2-2 4a2 2 0 0 0 4 0c0-2-1-2-2-4z" fill="#ffe08a"/>',
    mooncharm: '<rect x="4" y="4" width="16" height="16" rx="4" fill="#e6e0f5" stroke="INK" stroke-width="1.7"/><path d="M14 7a6 6 0 1 0 3 9 5 5 0 0 1-3-9z" fill="#fff" stroke="INK" stroke-width="1.3"/>',
    pouch: '<path d="M6 9h12l-1 10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" fill="#f6c9bd" stroke="INK" stroke-width="1.7"/><path d="M8 9V7a4 4 0 0 1 8 0v2" fill="none" stroke="INK" stroke-width="1.6"/><path d="M12 13l1 2 2 .2-1.5 1.5.4 2-1.9-1-1.9 1 .4-2L9 15.2l2-.2z" fill="#fff6d0"/>',
    pajama: '<path d="M8 5h8l4 4-2 3-2-1v9H8v-9l-2 1-2-3z" fill="#ffe6a0" stroke="INK" stroke-width="1.7"/><circle cx="12" cy="12" r="1" fill="INK"/><circle cx="12" cy="16" r="1" fill="INK"/>',
    seat: '<path d="M5 10h14v4H5z" fill="#e3b98c" stroke="INK" stroke-width="1.7"/><path d="M7 14v6M17 14v6" stroke="INK" stroke-width="1.7" stroke-linecap="round"/>',
    broth: '<path d="M5 9h14l-1 9a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="#d9b28d" stroke="INK" stroke-width="1.7"/><path d="M4 7h16" stroke="INK" stroke-width="1.8" stroke-linecap="round"/><path d="M9 3q1 2 0 3M13 2q1 2 0 3" stroke="INK" stroke-width="1.2" opacity=".45" fill="none"/>',
    scroll: '<path d="M6 4h12v13a3 3 0 0 0 3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z" fill="#fdf3e2" stroke="INK" stroke-width="1.6"/><path d="M8 8h7M8 11h7M8 14h4" stroke="#e29074" stroke-width="1.3"/>',
    /* UI */
    home: '<path d="M4 11 12 4l8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M9.5 20v-5h5v5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>',
    bowl: '<path d="M3 10h18q-2 8-9 8t-9-8z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M8 6q2-2 8 0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M9 3v2M15 3v2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    broom: '<path d="M19 3.5L11.5 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M11 9.5l4.5 4.5-5.5 6-5-1-1-5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M5.5 19.5l-1 2M8 20l-.5 2M10.5 19.5l1 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    sword: '<path d="M21 3l-2.2.4-9 9 1.8 1.8 9-9z" fill="currentColor"/><path d="M8.4 11.6l4 4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M10.8 15.6l-6.2 6.2" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><path d="M4.2 20.4l-1.4 1.4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    shop: '<path d="M4 8h16l-1 12H5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M8 8V6a4 4 0 0 1 8 0v2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    book: '<path d="M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 0-3 3z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M5 17h12" stroke="currentColor" stroke-width="1.9"/>',
    gear: '<path d="M12.2 2h-.4a2 2 0 0 0-2 2v.2a2 2 0 0 1-1 1.7l-.4.3a2 2 0 0 1-2 0l-.2-.1a2 2 0 0 0-2.7.7l-.2.4a2 2 0 0 0 .7 2.7l.2.1a2 2 0 0 1 1 1.7v.5a2 2 0 0 1-1 1.7l-.2.1a2 2 0 0 0-.7 2.7l.2.4a2 2 0 0 0 2.7.7l.2-.1a2 2 0 0 1 2 0l.4.3a2 2 0 0 1 1 1.7V20a2 2 0 0 0 2 2h.4a2 2 0 0 0 2-2v-.2a2 2 0 0 1 1-1.7l.4-.3a2 2 0 0 1 2 0l.2.1a2 2 0 0 0 2.7-.7l.2-.4a2 2 0 0 0-.7-2.7l-.2-.1a2 2 0 0 1-1-1.7v-.5a2 2 0 0 1 1-1.7l.2-.1a2 2 0 0 0 .7-2.7l-.2-.4a2 2 0 0 0-2.7-.7l-.2.1a2 2 0 0 1-2 0l-.4-.3a2 2 0 0 1-1-1.7V4a2 2 0 0 0-2-2z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    coin: '<circle cx="12" cy="12" r="8" fill="#f7d774" stroke="#b58a34" stroke-width="1.6"/><path d="M12 8v8M9.5 10h5M9.5 14h5" stroke="#b58a34" stroke-width="1.4" stroke-linecap="round"/>',
    heart: '<path d="M12 20c-6-4-8-7-8-10a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 3-2 6-8 10z" fill="currentColor"/>',
    close: '<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    chevron: '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    plus: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 9h18M12 9v11" stroke="currentColor" stroke-width="1.8"/><path d="M12 9C9 9 7 7 8 5.5 9 4 12 6 12 9zM12 9c3 0 5-2 4-3.5C15 4 12 6 12 9z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    sleep: '<path d="M4 14h6l-6 6h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 4h6l-6 7h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    sun: '<circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    sunset: '<path d="M4 17h16M7 17a5 5 0 0 1 10 0" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 5v3M5 10l1.8 1.8M19 10l-1.8 1.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    moonui: '<path d="M15 3a9 9 0 1 0 6 14A7 7 0 0 1 15 3z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>',
    sound: '<path d="M4 9h4l5-4v14l-5-4H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    mute: '<path d="M4 9h4l5-4v14l-5-4H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    upload: '<path d="M12 20V9M7 13l5-5 5 5M5 4h14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    trash: '<path d="M5 7h14M9 7V5h6v2M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    clockui: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    star: '<path d="M12 3l2.7 5.7 6.3.8-4.6 4.4 1.2 6.1L12 17l-5.6 3 1.2-6.1L3 9.5l6.3-.8z" fill="currentColor"/>',
    sparkle: '<path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z" fill="#f7d774" stroke="#c98a3b" stroke-width="1.4"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" fill="#f6b49b"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-1.8 6.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M20 4.2V11h-6.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" stroke-width="1.8"/>',

    /* 재료 */
    men: '<path d="M4 8q8 3 16 0M4 12q8 3 16 0M4 16q8 3 16 0" fill="none" stroke="#c98a4b" stroke-width="2.4" stroke-linecap="round"/>',
    soup: '<path d="M5 8h14q-2 9-7 9T5 8z" fill="#e0aa6e" stroke="INK" stroke-width="1.6"/><path d="M9 3q1 2 0 3M14 2q1 2 0 3" stroke="INK" stroke-width="1.2" opacity=".45" fill="none"/>',
    garlic: '<path d="M12 4q-2 3-4 6c-2 3-1 7 4 7s6-4 4-7q-2-3-4-6z" fill="#fff6de" stroke="INK" stroke-width="1.6"/><path d="M12 4v13" stroke="INK" stroke-width="1.1" opacity=".4"/>',
    chashu: '<ellipse cx="12" cy="12" rx="8" ry="6.5" fill="#d98f74" stroke="INK" stroke-width="1.6"/><path d="M12 6.5c-3 1-3 10 0 11" fill="none" stroke="#f6c9b4" stroke-width="1.6"/><circle cx="12" cy="12" r="1.2" fill="#f6c9b4"/>',
    egg: '<path d="M5 13h14q-2 7-7 7t-7-7z" fill="#fdf3e2" stroke="INK" stroke-width="1.6"/><circle cx="12" cy="13" r="3.4" fill="#f6b45a" stroke="INK" stroke-width="1.3"/>',
    nori: '<rect x="6" y="4" width="12" height="16" rx="1.5" fill="#4e6b51" stroke="INK" stroke-width="1.4"/><path d="M9 8h6M9 12h6M9 16h4" stroke="#8fae8c" stroke-width="1.1" opacity=".7"/>',
    onion: '<path d="M12 21c-3 0-4-4-4-8 0-5 2-9 4-9s4 4 4 9c0 4-1 8-4 8z" fill="#a9d18e" stroke="INK" stroke-width="1.6"/><path d="M12 21V6M9 9l3 2M15 9l-3 2" stroke="#7fa76e" stroke-width="1.2" fill="none"/>'
  };

  CK.Art.icon = function (name, size) {
    var raw = ICONS[name] || ICONS.star;
    var inner = raw.replace(/INK/g, INK);
    if (!size) size = 24;
    return '<svg class="ico" viewBox="0 0 24 24" width="' + size + '" height="' + size + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + inner + '</svg>';
  };

  CK.Art.has = function (name) { return !!ICONS[name]; };

  /* ------------------------------ 라멘 그릇 ------------------------------ */
  CK.Art.bowl = function (layers) {
    layers = layers || [];
    var has = function (id) { return layers.indexOf(id) >= 0; };
    var s = '<svg viewBox="0 0 220 170" class="bowl-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    s += '<ellipse cx="110" cy="156" rx="78" ry="9" fill="#8b6a52" opacity=".18"/>';
    // 그릇 몸통
    s += '<path d="M24 78h172q-10 68-86 68T24 78z" fill="#fbf3e6" stroke="' + INK + '" stroke-width="3"/>';
    s += '<path d="M38 108q30 14 72 14t72-14" fill="none" stroke="#e6d3b8" stroke-width="3"/>';
    s += '<path d="M24 78q86 22 172 0" fill="none" stroke="#e29074" stroke-width="8" opacity=".35"/>';
    // 국물
    s += '<ellipse cx="110" cy="78" rx="86" ry="17" fill="#e0b184" stroke="' + INK + '" stroke-width="2.8"/>';
    s += '<ellipse cx="110" cy="77" rx="78" ry="13.5" fill="' + (has('soup') ? '#e9a860' : '#f2e3ca') + '"/>';
    if (has('soup')) s += '<ellipse cx="104" cy="74" rx="58" ry="8" fill="#f3bd7f" opacity=".65"/>';
    // 면
    if (has('men')) {
      s += '<path d="M50 78q18-18 36-2t36 0 38-2" fill="none" stroke="#d9a44e" stroke-width="14" stroke-linecap="round" opacity=".75"/>';
      s += '<path d="M50 76q18-18 36-2t36 0 38-2" fill="none" stroke="#f7dda6" stroke-width="10" stroke-linecap="round"/>';
      s += '<path d="M62 72q14-10 26 0M110 70q12-8 24 0M146 74q10-8 20 0" fill="none" stroke="#fff0c9" stroke-width="4" stroke-linecap="round" opacity=".9"/>';
    }
    // 김
    if (has('nori')) {
      s += '<g transform="rotate(-7 84 64)"><rect x="70" y="44" width="28" height="34" rx="3" fill="#48633f" stroke="' + INK + '" stroke-width="2.4"/><path d="M76 54h16M76 62h16M76 70h11" stroke="#8fae8c" stroke-width="1.6"/></g>';
      s += '<g transform="rotate(8 136 62)"><rect x="124" y="42" width="26" height="34" rx="3" fill="#3f5a39" stroke="' + INK + '" stroke-width="2.4"/><path d="M129 52h16M129 60h16" stroke="#8fae8c" stroke-width="1.6"/></g>';
    }
    // 차슈
    if (has('chashu')) {
      s += '<ellipse cx="90" cy="72" rx="21" ry="11" fill="#d98f74" stroke="' + INK + '" stroke-width="2.2" transform="rotate(-8 90 72)"/>';
      s += '<ellipse cx="90" cy="72" rx="10" ry="5" fill="none" stroke="#f6c9b4" stroke-width="2"/>';
      s += '<ellipse cx="128" cy="66" rx="19" ry="10" fill="#d98f74" stroke="' + INK + '" stroke-width="2.2" transform="rotate(6 128 66)"/>';
    }
    // 계란
    if (has('egg')) {
      s += '<ellipse cx="150" cy="84" rx="18" ry="12" fill="#fffdf7" stroke="' + INK + '" stroke-width="2.2"/>';
      s += '<circle cx="150" cy="84" r="7.5" fill="#f6a93b" stroke="#d98a23" stroke-width="1.6"/>';
      s += '<circle cx="147.5" cy="81.5" r="2.2" fill="#ffd27a"/>';
    }
    // 마늘
    if (has('garlic')) {
      s += '<circle cx="66" cy="70" r="4" fill="#fffbe8" stroke="#d9c08a" stroke-width="1.2"/>';
      s += '<circle cx="76" cy="64" r="3.4" fill="#fffbe8" stroke="#d9c08a" stroke-width="1.2"/>';
      s += '<circle cx="112" cy="62" r="3.6" fill="#fffbe8" stroke="#d9c08a" stroke-width="1.2"/>';
    }
    // 파
    if (has('onion')) {
      s += '<circle cx="70" cy="86" r="4.6" fill="#a9d18e"/>';
      s += '<circle cx="82" cy="90" r="4" fill="#badd9f"/>';
      s += '<circle cx="118" cy="88" r="4.4" fill="#a9d18e"/>';
      s += '<circle cx="132" cy="84" r="3.8" fill="#badd9f"/>';
      s += '<circle cx="102" cy="60" r="3.6" fill="#a9d18e"/>';
    }
    // 증기
    if (layers.length) {
      s += '<path d="M92 40q-9-14 2-21M116 36q-9-14 2-21M140 42q-8-12 0-19" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>';
    }
    s += '</svg>';
    return s;
  };

  /* ------------------------------ 장식 꽃/잎 ------------------------------ */
  CK.Art.sparkle = function () {
    return '<svg viewBox="0 0 24 24" class="sparkle" aria-hidden="true"><path d="M12 2l2 7 7 3-7 3-2 7-2-7-7-3 7-3z" fill="currentColor"/></svg>';
  };

})(window.CK = window.CK || {});
