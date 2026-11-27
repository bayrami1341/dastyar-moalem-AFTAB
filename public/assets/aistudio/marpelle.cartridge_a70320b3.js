/**
 * marpelle.cartridge.js
 * استخراج دقیق از ماروپله.html (کلاستر ۱ — بازی ۲)
 * منبع حقیقت (SSOT): مار و پله ریاضی آفتاب (makeQuestion)
 */
window.AFTAB_CARTRIDGE = {
  meta: {
    id: "marpelle",
    title: "بازی‌ساز مار و پله ریاضی آفتاب",
    skill: "تمرین جامع موضوعی چهار عمل اصلی و کسرها با شانس و حرکت در صفحه",
    grades: [1, 2, 3, 4, 5, 6],
    prompt: "پاسخ عبارت ریاضی را بنویس",
    ops: ["+", "-", "×", "÷"],
    range: null,
    nonScored: false,
    inputMode: "numeric",
    displayMode: "math",
    noTimer: true,
    allowBuilder: true,
    scorePerCorrect: null
  },
  bank: null,
  generator: function(ctx) {
    var subject = (ctx && ctx.subject) ? ctx.subject : "multiply";
    var a, b, q, ans, hint;

    if (subject === "multiply") {
      a = 2 + Math.floor(Math.random() * 8);
      b = 2 + Math.floor(Math.random() * 8);
      q = a + " × " + b;
      ans = String(a * b);
      hint = a + " را " + b + " بار جمع کن.";
    } else if (subject === "add") {
      a = 3 + Math.floor(Math.random() * 45);
      b = 2 + Math.floor(Math.random() * 35);
      if (Math.random() < 0.5) {
        q = a + " + " + b;
        ans = String(a + b);
        hint = "یکان‌ها را با هم و دهگان‌ها را با هم جمع کن.";
      } else {
        var big = Math.max(a, b);
        var small = Math.min(a, b);
        q = big + " − " + small;
        ans = String(big - small);
        hint = "از عدد بزرگ‌تر، عدد کوچک‌تر را کم کن.";
      }
    } else if (subject === "divide") {
      b = 2 + Math.floor(Math.random() * 8);
      var quot = 2 + Math.floor(Math.random() * 8);
      a = b * quot;
      q = a + " ÷ " + b;
      ans = String(quot);
      hint = "چه عددی در " + b + " ضرب شود تا " + a + " شود؟";
    } else if (subject === "fraction") {
      var d = [2, 3, 4, 5, 6, 8, 10][Math.floor(Math.random() * 7)];
      var n1 = 1 + Math.floor(Math.random() * (d - 1));
      var n2 = 1 + Math.floor(Math.random() * (d - n1));
      q = n1 + "/" + d + " + " + n2 + "/" + d;
      ans = (n1 + n2) + "/" + d;
      hint = "مخرج ثابت است؛ فقط صورت‌ها جمع می‌شوند.";
    } else { // mixed
      var r = Math.random();
      if (r < 0.35) {
        a = 2 + Math.floor(Math.random() * 8);
        b = 2 + Math.floor(Math.random() * 8);
        q = a + " × " + b;
        ans = String(a * b);
        hint = "ضرب جدول‌ضرب پایه.";
      } else if (r < 0.7) {
        a = 5 + Math.floor(Math.random() * 40);
        b = 3 + Math.floor(Math.random() * 30);
        q = a + " + " + b;
        ans = String(a + b);
        hint = "جمع دو عدد.";
      } else {
        var divB = 2 + Math.floor(Math.random() * 7);
        var divQ = 2 + Math.floor(Math.random() * 7);
        q = (divB * divQ) + " ÷ " + divB;
        ans = String(divQ);
        hint = "تقسیم دقیق بدون باقی‌مانده.";
      }
    }

    return {
      id: "mp_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      q: q,
      t: ans,
      opts: null,
      hint: hint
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
