window.AFTAB_CARTRIDGE = {
  meta: {
    id: "ghanadi",
    title: "قنادی کسرها — کارگاه و بازی ریاضی آفتاب (نسخه نهایی)",
    skill: null,
    grades: [2, 3, 4, 5, 6],
    prompt: null,
    ops: null,
    range: null,
    nonScored: false,
    inputMode: "custom",
    displayMode: "text",
    noTimer: false,
    allowBuilder: true,
    scorePerCorrect: 100
  },
  bank: null,
  generator: function(ctx) {
    var A = window.AftabMath;
    var toFa = function(v) {
      return (A && typeof A.toFa === "function")
        ? A.toFa(v)
        : String(v).replace(/\d/g, function(d) { return "۰۱۲۳۴۵۶۷۸۹"[+d]; });
    };
    var g = Math.max(2, Math.min(6, (ctx && ctx.grade) || 3));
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
        id: "gen_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
        grade: g,
        kind: "mixed",
        model: "circle",
        secondCake: true,
        exactDenom: den,
        targetNum: num,
        q: "لطفاً ۱ و " + toFa(num) + "/" + toFa(den) + " کیک آماده کن.",
        t: String(den + num) + "/" + String(den),
        opts: null,
        hint: "کیک اول را کامل انتخاب کن، بعد " + toFa(num) + " قاچ از کیک دوم."
      };
    }

    return {
      id: "gen_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      grade: g,
      kind: "proper",
      model: "circle",
      secondCake: false,
      exactDenom: den,
      targetNum: num,
      q: "لطفاً کیک با مقدار " + toFa(num) + "/" + toFa(den) + " آماده کن.",
      t: String(num) + "/" + String(den),
      opts: null,
      hint: "کیک را به " + toFa(den) + " قاچ مساوی برش بزن و " + toFa(num) + " قاچ بردار."
    };
  },
  isCorrect: function(item, choice) {
    if (!item || choice === undefined || choice === null) return false;
    return window.AftabMath.compareExact(choice, item.t) === 0;
  },
  validateItem: function(item) {
    if (!item || typeof item.q !== "string" || !item.q.trim()) return false;
    if (item.t === undefined || item.t === null) return false;
    return window.AftabMath.evaluateExact(item.t) !== null;
  },
  completeOptions: function(item) {
    return item && Array.isArray(item.opts) ? item.opts : null;
  },
  spreadOptions: function(items, existing) {
    return Array.isArray(items) ? items : [];
  }
};
