/**
 * ghanadi.cartridge.js
 * استخراج دقیق از کارگاه قنادی.html (کلاستر ۱ — بازی ۳)
 * منبع حقیقت (SSOT): کارگاه قنادی کسرها
 */
window.AFTAB_CARTRIDGE = {
  meta: {
    id: "ghanadi",
    title: "قنادی کسرها — کارگاه و بازی ریاضی آفتاب",
    skill: "مفهوم کسر متعارفی، کسرهای هم‌ارز، عدد مخلوط و مدل مساحتی",
    grades: [2, 3, 4, 5, 6],
    prompt: "کیک را برش بزن و قاچ‌های درخواستی را انتخاب کن",
    ops: null,
    range: {
      2: [1, 4],
      3: [1, 8],
      4: [1, 8],
      5: [1, 10],
      6: [1, 12]
    },
    nonScored: false,
    inputMode: "custom",
    displayMode: "text",
    noTimer: false,
    allowBuilder: true,
    scorePerCorrect: 100
  },
  bank: null,
  generator: function(ctx) {
    var g = (ctx && ctx.grade) ? Math.max(2, Math.min(6, ctx.grade)) : 3;
    var GRADE_DENOMS = {
      2: [2, 4],
      3: [2, 3, 4, 6, 8],
      4: [2, 3, 4, 5, 6, 8],
      5: [2, 3, 4, 5, 6, 8, 10],
      6: [2, 3, 4, 5, 6, 8, 10, 12]
    };
    var dens = GRADE_DENOMS[g];
    var den = dens[Math.floor(Math.random() * dens.length)];
    var num = 1 + Math.floor(Math.random() * (den - 1));
    var isMixed = g >= 4 && Math.random() < 0.35;

    if (isMixed) {
      return {
        id: "gen_" + Date.now(),
        grade: g,
        kind: "mixed",
        model: "circle",
        secondCake: true,
        targetValue: 1 + num / den,
        exactDenom: den,
        targetNum: num,
        q: "لطفاً ۱ واحد و " + num + "/" + den + " کیک آماده کن.",
        t: (1 + num / den).toFixed(4),
        opts: null,
        hint: "کیک اول را کامل انتخاب کن، بعد " + num + " قاچ از کیک دوم."
      };
    }

    return {
      id: "gen_" + Date.now(),
      grade: g,
      kind: "proper",
      model: "circle",
      secondCake: false,
      targetValue: num / den,
      exactDenom: den,
      targetNum: num,
      q: "لطفاً کیک با مقدار " + num + "/" + den + " آماده کن.",
      t: (num / den).toFixed(4),
      opts: null,
      hint: "کیک را به " + den + " قاچ مساوی برش بزن و " + num + " قاچ بردار."
    };
  },
  isCorrect: function(item, choice) {
    if (!item || choice === undefined || choice === null) return false;
    return window.AftabMath.compareExact(choice, item.t) === 0;
  },
  validateItem: function(item) {
    return !!(item && item.q && item.t !== undefined && item.t !== null);
  },
  completeOptions: function(item) {
    return item ? item.opts : null;
  },
  spreadOptions: function(items, existing) {
    return items;
  }
};
