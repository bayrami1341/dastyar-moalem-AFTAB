window.AFTAB_CARTRIDGE = {
  meta: {
    id: "marpelle",
    title: "بازی‌ساز مار و پله ریاضی آفتاب | نسخه یکپارچه AftabMathKit",
    skill: null,
    grades: null,
    prompt: "پاسخ را بنویس...",
    ops: ["+", "-", "×", "÷"],
    range: null,
    nonScored: true,
    inputMode: "numeric",
    displayMode: "math",
    noTimer: true,
    allowBuilder: true,
    scorePerCorrect: null
  },
  bank: null,
  generator: function(ctx) {
    var A = window.AftabMath;
    var toFa = function(v) {
      return (A && typeof A.toFa === "function")
        ? A.toFa(v)
        : String(v).replace(/\d/g, function(d) { return "۰۱۲۳۴۵۶۷۸۹"[+d]; });
    };
    var subject = (ctx && ctx.subject) ? ctx.subject : "multiply";
    if (subject === "mixed") {
      subject = ["multiply", "add", "divide", "fraction"][Math.floor(Math.random() * 4)];
    }

    if (subject === "multiply") {
      var ma = 2 + Math.floor(Math.random() * 8);
      var mb = 2 + Math.floor(Math.random() * 9);
      return {
        id: "mp_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
        q: toFa(ma) + " × " + toFa(mb),
        t: String(ma * mb),
        opts: null,
        hint: "راهنما: تعداد دسته‌های مساوی را در هم ضرب کن.",
        meta: { op: "multiply", a: ma, b: mb, ans: ma * mb }
      };
    }

    if (subject === "add") {
      var aa = 5 + Math.floor(Math.random() * 20);
      var ab = 3 + Math.floor(Math.random() * 15);
      if (Math.random() > 0.45) {
        return {
          id: "mp_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
          q: toFa(aa) + " + " + toFa(ab),
          t: String(aa + ab),
          opts: null,
          hint: "راهنما: دهگان‌ها و یکان‌ها را با دقت جمع کن.",
          meta: { op: "add", a: aa, b: ab, ans: aa + ab }
        };
      }
      return {
        id: "mp_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
        q: toFa(aa + ab) + " − " + toFa(ab),
        t: String(aa),
        opts: null,
        hint: "راهنما: از عدد اول به اندازهٔ عدد دوم کم کن.",
        meta: { op: "sub", a: aa + ab, b: ab, ans: aa }
      };
    }

    if (subject === "divide") {
      var db = 2 + Math.floor(Math.random() * 8);
      var dq = 2 + Math.floor(Math.random() * 9);
      var da = db * dq;
      return {
        id: "mp_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
        q: toFa(da) + " ÷ " + toFa(db),
        t: String(dq),
        opts: null,
        hint: "راهنما: چه عددی ضربدر " + toFa(db) + " برابر " + toFa(da) + " می‌شود؟",
        meta: { op: "divide", a: da, b: db, ans: dq }
      };
    }

    if (subject === "fraction") {
      var den = [3, 4, 5, 6, 7, 8][Math.floor(Math.random() * 6)];
      var n1 = 1 + Math.floor(Math.random() * Math.max(1, den - 2));
      var n2 = 1 + Math.floor(Math.random() * Math.max(1, den - n1));
      var sumNum = n1 + n2;
      return {
        id: "mp_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
        q: toFa(n1) + "/" + toFa(den) + " + " + toFa(n2) + "/" + toFa(den),
        t: String(sumNum) + "/" + String(den),
        opts: null,
        hint: "پاسخ را به صورت کسر (مثلاً " + toFa(sumNum) + "/" + toFa(den) + ") بنویس.",
        meta: { op: "frac_add", n1: n1, n2: n2, den: den, sumNum: sumNum }
      };
    }

    return null;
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
