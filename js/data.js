/* ==========================================================================
   data.js — 치이카와 라이프 : 세계관 데이터
   캐릭터 · 음식 · 가구 · 장비 · 상점 · 적 · 레시피
   ========================================================================== */
(function (CK) {
  'use strict';

  CK.VERSION = '1.0.2';
  CK.SAVE_KEY = 'chiikawa_life_save_v1';

  /* ---------------- 캐릭터 ---------------- */
  CK.CHARS = [
    {
      id: 'chiikawa', name: '치이카와', role: '동네 친구',
      desc: '작고 여린 마음씨. 걱정이 많지만 늘 어떻게든 해내요.',
      color: '#fdfaf2', ear: 'cat', eye: 'worried', mouth: 'w', blush: true,
      hat: null, scale: 0.92, stats: { hp: 95, atk: 14, def: 6 },
      likes: ['food_curry', 'food_rice'],
      quotes: ['어떻게든 되겠지…', '오늘도 열심히 살았어요…', '같이 있으면 조금 안심돼요.', '무서운 꿈을 꿨어요…'],
      unlock: { type: 'start' }
    },
    {
      id: 'hachiware', name: '하치와레', role: '동네 친구',
      desc: '밝고 씩씩한 파란(?) 고양이. 사실은 노란색이에요.',
      color: '#ffe8a3', ear: 'cat', eye: 'happy', mouth: 'open', blush: true,
      hat: null, scale: 1.0, stats: { hp: 105, atk: 16, def: 7 },
      likes: ['food_apple', 'food_bread'],
      quotes: ['야하!', '치이카와, 힘내!', '배고파아… 뭐 먹을 거 없어?', '나 오늘 최고로 귀여운 것 같아!'],
      unlock: { type: 'start' }
    },
    {
      id: 'usagi', name: '우사기', role: '동네 친구',
      desc: '노란 토끼. 말보다 몸이 먼저 움직여요. 우라!',
      color: '#ffdf6b', ear: 'rabbit', eye: 'star', mouth: 'open', blush: true,
      hat: null, scale: 1.02, stats: { hp: 100, atk: 18, def: 6 },
      likes: ['food_carrot', 'food_dango'],
      quotes: ['우라!', '우라우라!', '놀자! 놀자!', '우라… (쿨쿨)'],
      unlock: { type: 'start' }
    },
    {
      id: 'momonga', name: '모몽가', role: '동네 친구',
      desc: '하늘을 나는 작은 친구. 관심받고 싶어요.',
      color: '#ffe1dc', ear: 'round', eye: 'big', mouth: 'tiny', blush: true,
      hat: null, scale: 0.9, stats: { hp: 85, atk: 15, def: 5 },
      likes: ['food_acorn', 'food_manju'],
      quotes: ['모몽~', '나 좀 귀여워해 봐!', '반짝반짝!', '높은 데서 보면 다 보여.'],
      unlock: { type: 'start' }
    },
    {
      id: 'kurimanju', name: '쿠리만주', role: '동네 친구',
      desc: '밤만주를 닮은 조용한 친구. 단것을 좋아해요.',
      color: '#c98a5b', ear: 'none', eye: 'sleepy', mouth: 'tiny', blush: true,
      hat: null, scale: 0.86, stats: { hp: 115, atk: 12, def: 10 },
      likes: ['food_manju', 'food_dango'],
      quotes: ['…응.', '만주 먹을래.', '조용한 게 좋아.', '…조금, 같이 있어도 돼?'],
      unlock: { type: 'served', n: 3 }
    },
    {
      id: 'rako', name: '라꼬', role: '어른 친구',
      desc: '차분한 수달. 말수가 적지만 누구보다 잘 챙겨 줘요.',
      color: '#f6c3b4', ear: 'round', eye: 'calm', mouth: 'smile', blush: true,
      hat: null, scale: 1.0, stats: { hp: 125, atk: 13, def: 11 },
      likes: ['food_tea', 'food_rice'],
      quotes: ['후우…', '차 한 잔 할까.', '무리하지 마.', '잘하고 있어.'],
      unlock: { type: 'wins', n: 1 }
    },
    {
      id: 'sisa', name: '시사', role: '랑 가게 점장',
      desc: '라멘 랑의 점장님. 불꽃처럼 열정적이에요.',
      color: '#f4a866', ear: 'round', eye: 'big', mouth: 'open', blush: true,
      mane: true, hat: null, scale: 1.06, stats: { hp: 135, atk: 17, def: 10 },
      likes: ['food_ramen', 'food_tea'],
      quotes: ['어서 오세요!', '라멘은 마음으로 끓이는 거야.', '국물 한 모금 어때?', '오늘도 최고의 한 그릇을!'],
      unlock: { type: 'served', n: 1 }
    },
    {
      id: 'armor_ramen', name: '라멘 갑옷 씨', role: '랑 가게 조리장',
      desc: '국물에 진심인 갑옷. 라멘 그릇 모자가 트레이드마크.',
      color: '#cfd6dd', ear: 'none', eye: 'dot', mouth: 'none', blush: false,
      helmet: 'bowl', scale: 1.04, stats: { hp: 145, atk: 16, def: 13 },
      likes: ['food_ramen', 'food_rice'],
      quotes: ['주문 받겠습니다!', '국물은 정성입니다.', '야채 더 드릴까요?', '한 그릇에 마음을 담아.'],
      unlock: { type: 'served', n: 1 }
    },
    {
      id: 'armor_pochette', name: '포셰트 갑옷 씨', role: '동네 어른',
      desc: '무엇이든 넣어 다니는 포셰트를 자랑해요.',
      color: '#d4dbe1', ear: 'none', eye: 'dot', mouth: 'none', blush: false,
      helmet: 'pouch', scale: 1.05, stats: { hp: 130, atk: 15, def: 12 },
      likes: ['food_bread', 'food_manju'],
      quotes: ['포셰트에 넣어 둘게.', '이건 내 자랑이야.', '무겁지? 내가 들어 줄게.'],
      unlock: { type: 'pochette' }
    },
    {
      id: 'armor_labor', name: '노동 갑옷 씨', role: '알바 선배',
      desc: '삽 하나면 무엇이든 해내는 알바의 달인.',
      color: '#c9d3d8', ear: 'none', eye: 'dot', mouth: 'none', blush: false,
      helmet: 'labor', scale: 1.06, stats: { hp: 150, atk: 14, def: 14 },
      likes: ['food_rice', 'food_apple'],
      quotes: ['안전 제일!', '삽질은 맡겨 주세요.', '잡초는 뿌리까지 뽑아야 해.', '쉬는 것도 일이야.'],
      unlock: { type: 'jobs', n: 1 }
    },
    {
      id: 'furuhonya', name: '후루혼야', role: '헌책방 주인',
      desc: '골목 끝 헌책방의 주인. 좋은 이야기를 모아 둬요.',
      color: '#c9a27d', ear: 'round', eye: 'calm', mouth: 'w', blush: true,
      hat: null, glasses: true, scale: 1.04, stats: { hp: 120, atk: 13, def: 9 },
      likes: ['food_tea', 'food_manju'],
      quotes: ['이 책, 좋은 책이에요.', '천천히 읽어도 돼요.', '이야기는 도망가지 않아요.'],
      unlock: { type: 'furniture', n: 5 }
    }
  ];

  CK.charById = function (id) {
    for (var i = 0; i < CK.CHARS.length; i++) if (CK.CHARS[i].id === id) return CK.CHARS[i];
    return null;
  };

  /* ---------------- 음식(선물) ---------------- */
  CK.FOODS = [
    { id: 'food_apple', name: '사과', price: 10, icon: 'apple', stack: true },
    { id: 'food_carrot', name: '당근', price: 10, icon: 'carrot', stack: true },
    { id: 'food_rice', name: '따뜻한 밥', price: 8, icon: 'rice', stack: true },
    { id: 'food_bread', name: '갓 구운 빵', price: 12, icon: 'bread', stack: true },
    { id: 'food_dango', name: '당고', price: 16, icon: 'dango', stack: true },
    { id: 'food_manju', name: '밤만주', price: 18, icon: 'manju', stack: true },
    { id: 'food_curry', name: '카레', price: 22, icon: 'curry', stack: true },
    { id: 'food_tea', name: '따뜻한 차', price: 14, icon: 'tea', stack: true },
    { id: 'food_acorn', name: '도토리', price: 6, icon: 'acorn', stack: true },
    { id: 'food_ramen', name: '랑 라멘', price: 26, icon: 'ramen' }
  ];

  /* ---------------- 가구 ---------------- */
  CK.FURNITURE = [
    { id: 'f_rug', name: '둥근 러그', slot: 'rug', price: 80, icon: 'rug', cozy: 2, desc: '발끝이 포근해지는 러그' },
    { id: 'f_cushion', name: '푹신 방석', slot: 'floor', price: 60, icon: 'cushion', cozy: 2, desc: '앉으면 잠들어 버려요' },
    { id: 'f_table', name: '낮은 탁자', slot: 'table', price: 120, icon: 'table', cozy: 3, desc: '간식 두기 딱 좋아요' },
    { id: 'f_lamp', name: '스탠드 램프', slot: 'table', price: 140, icon: 'lamp', cozy: 3, desc: '밤을 노랗게 물들여요' },
    { id: 'f_plant', name: '몬스테라 화분', slot: 'shelf', price: 90, icon: 'plant', cozy: 2, desc: '방에 숨을 불어넣어요' },
    { id: 'f_bear', name: '곰인형', slot: 'shelf', price: 110, icon: 'bear', cozy: 3, desc: '꼭 안고 자고 싶은' },
    { id: 'f_clock', name: '벽시계', slot: 'wall', price: 100, icon: 'clock', cozy: 1, desc: '느긋한 시간을 알려요' },
    { id: 'f_frame', name: '하트 액자', slot: 'wall', price: 90, icon: 'frame', cozy: 1, desc: '소중한 기억을 담아' },
    { id: 'f_flower', name: '말린 꽃다발', slot: 'table', price: 70, icon: 'flower', cozy: 1, desc: '들판의 향기가 남아 있어요' },
    { id: 'f_cat', name: '행운 고양이', slot: 'shelf', price: 180, icon: 'luckycat', cozy: 4, desc: '코인을 불러 온다는 소문' },
    { id: 'f_bowl', name: '랑 그릇', slot: 'shelf', price: 60, icon: 'ramen', cozy: 1, desc: '점장님의 선물' },
    { id: 'f_lights', name: '별 전구', slot: 'wall', price: 160, icon: 'lights', cozy: 4, desc: '밤마다 작은 별이 내려와요' },
    { id: 'f_futon', name: '포근 이불', slot: 'floor', price: 200, icon: 'futon', cozy: 5, desc: '이불 속은 또 다른 세계' },
    { id: 'f_bookshelf', name: '작은 책장', slot: 'shelf', price: 170, icon: 'bookshelf', cozy: 3, desc: '후루혼야가 골라 준 책' },
    { id: 'f_teapot', name: '티팟 세트', slot: 'table', price: 130, icon: 'teapot', cozy: 2, desc: '라꼬의 다과 세트' },
    { id: 'f_moon', name: '달 모빌', slot: 'ceiling', price: 150, icon: 'moon', cozy: 3, desc: '천장에서 달이 흔들려요' }
  ];

  /* ---------------- 장비 ---------------- */
  CK.GEAR = [
    { id: 'w_spade', name: '작은 삽', kind: 'weapon', price: 120, icon: 'spade', atk: 6, hp: 0, def: 0, desc: '노동 갑옷 씨의 애장품' },
    { id: 'w_fan', name: '큰 부채', kind: 'weapon', price: 180, icon: 'fan', atk: 8, hp: 0, def: 2, desc: '부채질로 바람을 일으켜요' },
    { id: 'w_hammer', name: '목공 망치', kind: 'weapon', price: 220, icon: 'hammer', atk: 10, hp: 0, def: 0, desc: '묵직한 한 방' },
    { id: 'w_sasumata', name: '사스마타', kind: 'weapon', price: 260, icon: 'sasumata', atk: 12, hp: 0, def: 2, desc: '갑옷 씨들의 든든한 장비' },
    { id: 'c_luck', name: '행운 부적', kind: 'charm', price: 150, icon: 'charm', atk: 0, hp: 30, def: 0, desc: '체력이 올라가요' },
    { id: 'c_flame', name: '불꽃 부적', kind: 'charm', price: 200, icon: 'flame', atk: 5, hp: 0, def: 0, desc: '공격력이 올라가요' },
    { id: 'c_moon', name: '달빛 부적', kind: 'charm', price: 240, icon: 'mooncharm', atk: 0, hp: 20, def: 5, desc: '수비가 단단해져요' },
    { id: 'p_star', name: '별 포셰트', kind: 'pochette', price: 100, icon: 'pouch', hp: 20, atk: 0, def: 0, desc: '별가루가 들어 있어요' },
    { id: 'p_cloud', name: '구름 포셰트', kind: 'pochette', price: 160, icon: 'pouch', hp: 0, atk: 4, def: 0, desc: '가볍고 튼튼해요' },
    { id: 'p_carrot', name: '당근 포셰트', kind: 'pochette', price: 200, icon: 'pouch', hp: 15, atk: 3, def: 0, desc: '당근 모양 자수가 귀여워요' }
  ];

  /* ---------------- 파자마 ---------------- */
  CK.PAJAMAS = [
    { id: 'pj_star', name: '별 파자마', price: 120, icon: 'pajama', color: '#ffe6a0', desc: '별이 총총 박힌 잠옷' },
    { id: 'pj_cloud', name: '구름 파자마', price: 150, icon: 'pajama', color: '#dfeaf6', desc: '구름처럼 폭신해요' },
    { id: 'pj_carrot', name: '당근 파자마', price: 180, icon: 'pajama', color: '#ffd2b0', desc: '우사기가 좋아할지도' }
  ];

  /* ---------------- 상점 업그레이드 ---------------- */
  CK.UPGRADES = [
    { id: 'up_seat', name: '좌석 늘리기', price: 280, icon: 'seat', desc: '손님이 더 오래 기다려요 (인내심 감소 -20%)', max: 2 },
    { id: 'up_broth', name: '특제 육수', price: 420, icon: 'broth', desc: '한 그릇마다 코인 +8', max: 2 },
    { id: 'up_charm', name: '랑의 비법', price: 640, icon: 'scroll', desc: '피버 지속 +4초, 콤보 보너스 +20%', max: 1 }
  ];

  /* ---------------- 재료 ---------------- */
  CK.INGREDIENTS = [
    { id: 'men', name: '면', color: '#f4dda6', icon: 'men' },
    { id: 'soup', name: '육수', color: '#e0aa6e', icon: 'soup' },
    { id: 'garlic', name: '마늘', color: '#fff0bd', icon: 'garlic' },
    { id: 'chashu', name: '차슈', color: '#d98f74', icon: 'chashu' },
    { id: 'egg', name: '계란', color: '#ffe7a1', icon: 'egg' },
    { id: 'nori', name: '김', color: '#6e8a67', icon: 'nori' },
    { id: 'onion', name: '파', color: '#a9d18e', icon: 'onion' }
  ];

  /* ---------------- 라멘 레시피 ---------------- */
  CK.RECIPES = [
    { id: 'r_basic', name: '기본 라멘', lv: 1, steps: ['men', 'soup', 'onion'], base: 1.0 },
    { id: 'r_garlic', name: '마늘 라멘', lv: 2, steps: ['men', 'soup', 'garlic', 'onion'], base: 1.15 },
    { id: 'r_chashu', name: '차슈 라멘', lv: 3, steps: ['men', 'soup', 'chashu', 'egg'], base: 1.3 },
    { id: 'r_special', name: '특제 랑 라멘', lv: 5, steps: ['men', 'soup', 'garlic', 'chashu', 'egg', 'nori'], base: 1.6 }
  ];

  /* ---------------- 토벌 지역 ---------------- */
  CK.AREAS = [
    {
      id: 'meadow', name: '꽃피는 들판', bg: 'bg-meadow', lv: 1, desc: '햇살 좋은 들판. 잡초 괴이가 어슬렁거려요.',
      enemies: [
        { id: 'e_weed', name: '잡초 몬스터', hp: 240, atk: 9, def: 2, coin: 70, aff: 2 },
        { id: 'e_bee', name: '꽃벌', hp: 280, atk: 11, def: 3, coin: 85, aff: 2 },
        { id: 'e_mole', name: '두더지', hp: 320, atk: 12, def: 5, coin: 100, aff: 2 }
      ]
    },
    {
      id: 'forest', name: '수런수런 숲', bg: 'bg-forest', lv: 4, desc: '나무가 수런거리는 숲. 버섯 냄새가 나요.',
      enemies: [
        { id: 'e_shroom', name: '버섯 몬스터', hp: 480, atk: 17, def: 6, coin: 150, aff: 3 },
        { id: 'e_tree', name: '나무 정령', hp: 560, atk: 19, def: 8, coin: 175, aff: 3 },
        { id: 'e_squirrel', name: '도토리 도둑', hp: 520, atk: 21, def: 7, coin: 190, aff: 3 }
      ]
    },
    {
      id: 'cave', name: '반짝반짝 동굴', bg: 'bg-cave', lv: 7, desc: '수정이 반짝이는 동굴. 조용히 걸어야 해요.',
      enemies: [
        { id: 'e_bug', name: '수정 벌레', hp: 760, atk: 25, def: 10, coin: 260, aff: 4 },
        { id: 'e_bat', name: '동굴 박쥐', hp: 700, atk: 29, def: 9, coin: 280, aff: 4 },
        { id: 'e_golem', name: '돌 골렘', hp: 980, atk: 27, def: 16, coin: 330, aff: 4 }
      ]
    }
  ];

  CK.areaById = function (id) {
    for (var i = 0; i < CK.AREAS.length; i++) if (CK.AREAS[i].id === id) return CK.AREAS[i];
    return CK.AREAS[0];
  };

  /* ---------------- 화면 도움말 ---------------- */
  CK.TIPS = [
    '캐릭터를 콕 찌르면 이야기를 해요. 선물을 주면 친밀도가 올라가요!',
    '라멘은 손님이 부른 순서대로 재료를 눌러야 해요. 틀리면 인내심이 뚝 떨어져요.',
    '5콤보를 넘기면 피버 타임! 코인이 두 배로 쌓여요.',
    '방을 꾸밀수록 포근함이 올라가 코인 보너스가 붙어요.',
    '토벌에서 이기면 희귀 가구와 레시피 재료를 얻을 수 있어요.',
    '하루 끝에 잠자기를 하면 다음 날 아침과 함께 선물이 와요.',
    '설정에서 세이브를 파일로 내보내 두면 안전해요.'
  ];

  CK.F = {
    pick: function (arr, rnd) { return arr[Math.floor((rnd || Math.random)() * arr.length)]; },
    clamp: function (v, a, b) { return Math.max(a, Math.min(b, v)); },
    range: function (a, b, rnd) { return a + Math.floor((rnd || Math.random)() * (b - a + 1)); },
    fmt: function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  };

})(window.CK = window.CK || {});
