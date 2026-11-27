window.AFTAB_CARTRIDGE = {
  meta: {
    id: "tarazoo",
    title: "کارگاه ترازوی تعادل آفتاب",
    skill: null,
    grades: [1, 2, 3, 4, 5, 6],
    prompt: "یک مقدار را روی ترازوی ریاضی امتحان کن؛ این تمرین امتیاز رقابتی ندارد.",
    ops: ["+", "-", "*", "/"],
    range: null,
    nonScored: true,
    inputMode: "custom",
    displayMode: "math",
    noTimer: true,
    allowBuilder: true,
    scorePerCorrect: null
  },
  bank: {
    1: [
      ["۵ = ۳+x", "2", ["4", "1", "2", "3"], "کفهٔ راست اکنون ۳ واحد دارد؛ آن را با ۵ مقایسه کن."],
      ["۴+۴ = x", "8", ["8", "9", "6", "7"], "دو دستهٔ ۴تایی را کنار هم در نظر بگیر."],
      ["۱۰ = ۶+x", "4", ["5", "3", "4", "2"], "برای رسیدن از ۶ به ۱۰ چند خانه باقی است؟"],
      ["۳+۲ = ۵", "0", ["0", "1", "3", "2"], "اول هر دو طرف را بشمار؛ شاید نیازی به چیزی نباشد."],
      ["۲+۲+۲ = ۵+x", "1", ["4", "1", "3", "2"], "سه دستهٔ دوتایی چند واحد می‌شود؟"],
      ["۷ = ۴+x", "3", ["4", "3", "5", "2"], "از ۴ تا ۷ بشمار."],
      ["۹ = ۲+۵+x", "2", ["3", "1", "4", "2"], "۲ و ۵ را با هم جمع کن."],
      ["۳+۳ = ۲+x", "4", ["6", "4", "3", "5"], "دو سه‌تایی، شش واحد هستند."],
      ["۴ = x", "4", ["4", "5", "3", "2"], "به مقدارِ کفهٔ چپ نگاه کن."],
      ["۱۰ = ۳+۳+x", "4", ["5", "3", "2", "4"], "۳ و ۳ با هم ۶ است."]
    ],
    2: [
      ["۳۰ = ۱۰+x", "20", ["30", "40", "20", "10"], "۳۰ را به سه ده‌تایی تقسیم کن."],
      ["۳۵ = ۲۰+x", "15", ["10", "25", "20", "15"], "دو ده‌تایی را از ۳۵ جدا کن."],
      ["۵۰ = ۲۵+x", "25", ["30", "25", "15", "20"], "۲۵ نصفِ ۵۰ است."],
      ["۴۰ = ۱۵+۱۰+x", "15", ["25", "15", "10", "20"], "۱۵ و ۱۰ را اول با هم جمع کن."],
      ["۲۰+۲۰ = ۱۰+x", "30", ["25", "20", "30", "35"], "دو ۲۰ را به ۴۰ تبدیل کن."],
      ["۶۰ = ۴۰+x", "20", ["30", "10", "40", "20"], "ده‌تایی‌های هر دو طرف را بشمار."],
      ["۴۵ = ۳۰+x", "15", ["20", "25", "10", "15"], "دهگان‌های مشترک را کنار بگذار."],
      ["۱۰۰ = ۷۰+x", "30", ["30", "20", "40", "50"], "از ۷ ده‌تایی تا ۱۰ ده‌تایی بشمار."],
      ["۵۰ = ۱۰+۲۰+x", "20", ["20", "10", "40", "30"], "۱۰ و ۲۰ روی هم ۳۰ است."],
      ["۸۰ = ۵۰+x", "30", ["40", "20", "30", "50"], "۸ ده‌تایی را با ۵ ده‌تایی مقایسه کن."]
    ],
    3: [
      ["۳*x = ۱۲", "4", ["4", "12", "3", "6"], "۱۲ را میان سه بستهٔ مساوی قسمت کن."],
      ["۱۵ = ۵+۲*x", "5", ["4", "15", "10", "5"], "پس از کنار گذاشتنِ ۵، ده واحد باقی می‌ماند."],
      ["۴*۵ = ۱۰+x", "10", ["15", "10", "5", "20"], "چهار دستهٔ ۵تایی روی هم ۲۰ است."],
      ["۴*۶ = x", "24", ["20", "18", "24", "28"], "چهار بار ۶ را جمع کن."],
      ["۳*۹ = ۹+x", "18", ["27", "9", "36", "18"], "سه دستهٔ نه‌تایی روی هم ۲۷ است."],
      ["۱۶ = ۸+x", "8", ["8", "6", "10", "4"], "سمت راست اکنون نصفِ ۱۶ را دارد."],
      ["۵*۷ = ۲۱+x", "14", ["21", "14", "28", "7"], "پنج بار ۷ روی هم ۳۵ می‌شود."],
      ["۴*۸ = ۱۶+x", "16", ["16", "8", "20", "12"], "۴ ضربدر ۸ برابر ۳۲ است."],
      ["۳*۸ = ۱۲+x", "12", ["6", "24", "12", "18"], "سه هشت‌تایی را حساب کن."],
      ["۶*۶ = ۱۸+x", "18", ["36", "27", "18", "9"], "شش بار ۶ را تصور کن."]
    ],
    4: [
      ["۱۲۰ = ۷۰+x", "50", ["30", "50", "60", "40"], "اختلافِ دو طرف را با دهگان‌ها پیدا کن."],
      ["۱۵۰ = ۵۰+۴۰+x", "60", ["40", "60", "70", "50"], "۵۰ و ۴۰ روی هم ۹۰ هستند."],
      ["۲۰۰ = ۱۲۰+x", "80", ["60", "90", "80", "70"], "از ۱۲۰ تا ۲۰۰ با دهگان‌ها بشمار."],
      ["۱۸۰ = ۶۰+x", "120", ["100", "140", "120", "80"], "از ۱۸۰، ۶۰ واحدِ معلوم را کنار بگذار."],
      ["۲۵۰ = ۱۵۰+x", "100", ["120", "50", "80", "100"], "صدگان و دهگان‌های مشترک را کنار بگذار."],
      ["۱۶۰ = ۳۰+۵۰+x", "80", ["80", "70", "60", "90"], "۳۰ و ۵۰ روی هم ۸۰ هستند."],
      ["۲۴۰ = ۱۴۰+x", "100", ["140", "100", "120", "80"], "از ۱۴۰ تا ۲۴۰ صد واحد فاصله است."],
      ["۳۰۰ = ۱۸۰+x", "120", ["100", "160", "140", "120"], "۱۸۰ را از ۳۰۰ کم کن."],
      ["۲۱۰ = ۷۰+x", "140", ["120", "130", "150", "140"], "دو بخش ۷۰تایی تا ۲۱۰ باقی است."],
      ["۴۰۰ = ۲۵۰+x", "150", ["150", "100", "200", "250"], "۲۵۰ تا ۴۰۰، صد و پنجاه فاصله دارد."]
    ],
    5: [
      ["۱ = ۱/۲+x", "1/2", ["3/4", "1/2", "1/4", "1"], "یک واحد از دو نیمه ساخته می‌شود."],
      ["۳/۴ = ۱/۴+x", "1/2", ["3/4", "1/4", "1/2", "1"], "صورت‌ها را با مخرج مشترکِ چهار مقایسه کن."],
      ["۲٫۵ = ۱٫۲+x", "1.3", ["1.1", "1.4", "1.2", "1.3"], "ممیزها را زیر هم قرار بده."],
      ["۱۰۰٪ = ۷۵٪+x", "25%", ["30%", "20%", "15%", "25%"], "از ۷۵ درصد تا یک واحدِ کامل چند درصد می‌ماند؟"],
      ["۳٫۴۵ = ۲٫۱۵+x", "1.3", ["1.1", "1.5", "1.2", "1.3"], "دهم و صدم را جداگانه مقایسه کن."],
      ["۱+۱/۲ = ۱/۲+x", "1", ["1", "1/2", "2", "3/2"], "از یک و نیم، نیم را جدا کن."],
      ["۲ = ۴/۵+x", "1.2", ["1.2", "1", "1.4", "1.1"], "چهارپنجم برابر ۰٫۸ واحد است."],
      ["۲ = ۱٫۴+x", "0.6", ["0.4", "0.5", "0.6", "0.8"], "۱٫۴ تا ۲ چقدر فاصله دارد؟"],
      ["۳+۱/۲ = ۱+۱/۲+x", "2", ["1", "2", "1.5", "2.5"], "نیم‌های دو طرف را کنار هم مقایسه کن."],
      ["۵ = ۳٫۲۵+x", "1.75", ["1.75", "1.25", "1.5", "2"], "از ۳٫۲۵ تا ۵ با صدم‌ها حساب کن."]
    ],
    6: [
      ["۲*x+۳ = ۱۱", "4", ["10", "4", "8", "6"], "ابتدا ۳ را از هر دو طرف بردار."],
      ["x+۵ = ۱۲", "7", ["5", "6", "8", "7"], "برای تنها گذاشتن مجهول، ۵ را از دو طرف بردار."],
      ["x−۲ = ۵", "7", ["9", "3", "5", "7"], "کم کردنِ ۲ را با افزودنِ ۲ جبران کن."],
      ["۳*x = x+۱۰", "5", ["15", "4", "5", "10"], "یک مجهولِ مشترک را از هر دو طرف کنار بگذار."],
      ["۱۸ = ۶+۳*y", "4", ["3", "6", "4", "5"], "ابتدا ۶ را از دو طرف کم کن."],
      ["۴ = −۴+x", "8", ["10", "8", "6", "4"], "عدد منفیِ چهار یک «کشش نمادین» است، نه وزن واقعی."],
      ["x/۲+۱ = ۵", "8", ["4", "8", "2", "6"], "پس از کنار گذاشتنِ ۱، نصفِ مجهول ۴ می‌شود."],
      ["۲*x+۴ = ۲۰", "8", ["8", "16", "20", "12"], "۴ را از دو طرف کنار بگذار."],
      ["۱۰ = −۵+x", "15", ["20", "10", "15", "5"], "عدد منفیِ پنج را با افزودنِ پنج جبران کن."],
      ["۳*x+۷ = ۲۵", "6", ["6", "24", "18", "12"], "ابتدا ۷ را از ۲۵ کم کن."]
    ]
  },
  generator: null,
  isCorrect: function(item, choice) {
    var A = window.AftabMath;
    if (!item || typeof item.q !== "string" || choice === undefined || choice === null) return false;
    var parts = item.q.split("=");
    if (parts.length !== 2) return false;
    var left = parts[0].trim(), right = parts[1].trim();
    if (!left || !right) return false;
    var names = Array.from(new Set(((left + right).match(/[xy]/gi) || []).map(function(c) { return c.toLowerCase(); })));
    if (names.length > 1) return false;
    var variable = names[0] || null;
    var toBig = function(r) { return r ? { n: BigInt(r.n), d: BigInt(r.d) } : null; };
    var absB = function(n) { return n < 0n ? -n : n; };
    var gcdB = function(a, b) { a = absB(a); b = absB(b); while (b) { var t = a % b; a = b; b = t; } return a || 1n; };
    var rat = function(n, d) { if (d < 0n) { n = -n; d = -d; } if (!d) return null; var g = gcdB(n, d); return { n: n / g, d: d / g }; };
    var plus = function(a, b) { return a && b ? rat(a.n * b.d + b.n * a.d, a.d * b.d) : null; };
    var neg = function(a) { return a ? rat(-a.n, a.d) : null; };
    var times = function(a, b) { return a && b ? rat(a.n * b.n, a.d * b.d) : null; };
    var divide = function(a, b) { return a && b && b.n !== 0n ? rat(a.n * b.d, a.d * b.n) : null; };
    var within = function(r) { return !!r && absB(r.n) <= 1000000n * r.d && r.d <= 10000n; };
    var printable = function(r) { return r ? (r.d === 1n ? String(r.n) : String(r.n) + "/" + String(r.d)) : null; };
    var affine = function(source) {
      var raw = A.toEn(source).replace(/٪/g, "%").trim();
      if (raw.length > 240) return null;
      var tokens = [], i = 0;
      while (i < raw.length) {
        var c = raw[i];
        if (/\s/.test(c)) { i++; continue; }
        var match = /^(?:\d+(?:\.\d*)?|\.\d+)%?/.exec(raw.slice(i));
        if (match) {
          var val = toBig(A.evaluateExact(match[0]));
          if (!within(val)) return null;
          tokens.push({ type: "num", value: val });
          i += match[0].length;
        } else if (variable && c.toLowerCase() === variable) {
          tokens.push({ type: "var" }); i++;
        } else if ("()+-*/÷".indexOf(c) >= 0) {
          tokens.push({ type: c }); i++;
        } else return null;
        if (tokens.length > 96) return null;
      }
      var zero = { n: 0n, d: 1n }, one = { n: 1n, d: 1n }, pos = 0;
      var make = function(a, b) { return within(a) && within(b) ? { a: a, b: b } : null; };
      var addL = function(u, v, sub) { return u && v ? make(plus(u.a, sub ? neg(v.a) : v.a), plus(u.b, sub ? neg(v.b) : v.b)) : null; };
      var mulL = function(u, v) { if (!u || !v || (u.a.n !== 0n && v.a.n !== 0n)) return null; return make(plus(times(u.a, v.b), times(v.a, u.b)), times(u.b, v.b)); };
      var divL = function(u, v) { if (!u || !v || v.a.n !== 0n || v.b.n === 0n) return null; return make(divide(u.a, v.b), divide(u.b, v.b)); };
      function primary(depth) {
        if (depth > 32) return null;
        if (tokens[pos] && (tokens[pos].type === "+" || tokens[pos].type === "-")) {
          var sign = tokens[pos++].type, u = primary(depth + 1);
          return sign === "-" && u ? make(neg(u.a), neg(u.b)) : u;
        }
        if (tokens[pos] && tokens[pos].type === "num") return make(zero, tokens[pos++].value);
        if (tokens[pos] && tokens[pos].type === "var") { pos++; return make(one, zero); }
        if (tokens[pos] && tokens[pos].type === "(") {
          pos++;
          var inner = addSub(depth + 1);
          if (!tokens[pos] || tokens[pos].type !== ")") return null;
          pos++;
          return inner;
        }
        return null;
      }
      function mulDiv(depth) {
        var u = primary(depth);
        while (u && tokens[pos] && (tokens[pos].type === "*" || tokens[pos].type === "/" || tokens[pos].type === "÷")) {
          var op = tokens[pos++].type, v = primary(depth);
          u = op === "*" ? mulL(u, v) : divL(u, v);
        }
        return u;
      }
      function addSub(depth) {
        var u = mulDiv(depth);
        while (u && tokens[pos] && (tokens[pos].type === "+" || tokens[pos].type === "-")) {
          var op = tokens[pos++].type;
          u = addL(u, mulDiv(depth), op === "-");
        }
        return u;
      }
      var res = addSub(0);
      return res && pos === tokens.length ? res : null;
    };
    var cand = toBig(A.evaluateExact(choice));
    if (!within(cand)) return false;
    var L = affine(left), R = affine(right);
    if (!L || !R) return false;
    var lVal = plus(times(L.a, cand), L.b);
    var rVal = variable ? plus(times(R.a, cand), R.b) : plus(R.b, cand);
    if (!within(lVal) || !within(rVal)) return false;
    if (A.compareExact(printable(lVal), printable(rVal)) !== 0) return false;
    return variable !== null || A.compareExact(choice, "0") === 0;
  },
  validateItem: function(item) {
    var A = window.AftabMath;
    if (!item || typeof item.q !== "string") return "صورت سؤال باید یک تساوی از دو عبارت با x یا y باشد (یا تساویِ از پیش برابر).";
    var parts = item.q.split("=");
    if (parts.length !== 2) return "صورت سؤال باید یک تساوی از دو عبارت با x یا y باشد (یا تساویِ از پیش برابر).";
    var left = parts[0].trim(), right = parts[1].trim();
    if (!left || !right) return "صورت سؤال باید یک تساوی از دو عبارت با x یا y باشد (یا تساویِ از پیش برابر).";
    var names = Array.from(new Set(((left + right).match(/[xy]/gi) || []).map(function(c) { return c.toLowerCase(); })));
    if (names.length > 1) return "صورت سؤال باید یک تساوی از دو عبارت با x یا y باشد (یا تساویِ از پیش برابر).";
    var variable = names[0] || null;
    if (!Array.isArray(item.opts) || item.opts.length !== 4) return "برای ترازوی سنتی دقیقاً چهار گزینه لازم است.";
    var toBig = function(r) { return r ? { n: BigInt(r.n), d: BigInt(r.d) } : null; };
    var absB = function(n) { return n < 0n ? -n : n; };
    var gcdB = function(a, b) { a = absB(a); b = absB(b); while (b) { var t = a % b; a = b; b = t; } return a || 1n; };
    var rat = function(n, d) { if (d < 0n) { n = -n; d = -d; } if (!d) return null; var g = gcdB(n, d); return { n: n / g, d: d / g }; };
    var plus = function(a, b) { return a && b ? rat(a.n * b.d + b.n * a.d, a.d * b.d) : null; };
    var neg = function(a) { return a ? rat(-a.n, a.d) : null; };
    var times = function(a, b) { return a && b ? rat(a.n * b.n, a.d * b.d) : null; };
    var divide = function(a, b) { return a && b && b.n !== 0n ? rat(a.n * b.d, a.d * b.n) : null; };
    var within = function(r) { return !!r && absB(r.n) <= 1000000n * r.d && r.d <= 10000n; };
    var printable = function(r) { return r ? (r.d === 1n ? String(r.n) : String(r.n) + "/" + String(r.d)) : null; };
    var affine = function(source) {
      var raw = A.toEn(source).replace(/٪/g, "%").trim();
      if (raw.length > 240) return null;
      var tokens = [], i = 0;
      while (i < raw.length) {
        var c = raw[i];
        if (/\s/.test(c)) { i++; continue; }
        var match = /^(?:\d+(?:\.\d*)?|\.\d+)%?/.exec(raw.slice(i));
        if (match) {
          var val = toBig(A.evaluateExact(match[0]));
          if (!within(val)) return null;
          tokens.push({ type: "num", value: val });
          i += match[0].length;
        } else if (variable && c.toLowerCase() === variable) {
          tokens.push({ type: "var" }); i++;
        } else if ("()+-*/÷".indexOf(c) >= 0) {
          tokens.push({ type: c }); i++;
        } else return null;
        if (tokens.length > 96) return null;
      }
      var zero = { n: 0n, d: 1n }, one = { n: 1n, d: 1n }, pos = 0;
      var make = function(a, b) { return within(a) && within(b) ? { a: a, b: b } : null; };
      var addL = function(u, v, sub) { return u && v ? make(plus(u.a, sub ? neg(v.a) : v.a), plus(u.b, sub ? neg(v.b) : v.b)) : null; };
      var mulL = function(u, v) { if (!u || !v || (u.a.n !== 0n && v.a.n !== 0n)) return null; return make(plus(times(u.a, v.b), times(v.a, u.b)), times(u.b, v.b)); };
      var divL = function(u, v) { if (!u || !v || v.a.n !== 0n || v.b.n === 0n) return null; return make(divide(u.a, v.b), divide(u.b, v.b)); };
      function primary(depth) {
        if (depth > 32) return null;
        if (tokens[pos] && (tokens[pos].type === "+" || tokens[pos].type === "-")) {
          var sign = tokens[pos++].type, u = primary(depth + 1);
          return sign === "-" && u ? make(neg(u.a), neg(u.b)) : u;
        }
        if (tokens[pos] && tokens[pos].type === "num") return make(zero, tokens[pos++].value);
        if (tokens[pos] && tokens[pos].type === "var") { pos++; return make(one, zero); }
        if (tokens[pos] && tokens[pos].type === "(") {
          pos++;
          var inner = addSub(depth + 1);
          if (!tokens[pos] || tokens[pos].type !== ")") return null;
          pos++;
          return inner;
        }
        return null;
      }
      function mulDiv(depth) {
        var u = primary(depth);
        while (u && tokens[pos] && (tokens[pos].type === "*" || tokens[pos].type === "/" || tokens[pos].type === "÷")) {
          var op = tokens[pos++].type, v = primary(depth);
          u = op === "*" ? mulL(u, v) : divL(u, v);
        }
        return u;
      }
      function addSub(depth) {
        var u = mulDiv(depth);
        while (u && tokens[pos] && (tokens[pos].type === "+" || tokens[pos].type === "-")) {
          var op = tokens[pos++].type;
          u = addL(u, mulDiv(depth), op === "-");
        }
        return u;
      }
      var res = addSub(0);
      return res && pos === tokens.length ? res : null;
    };
    var L = affine(left), R = affine(right);
    if (!L || !R) return "عبارت باید خطی و محاسبه‌پذیر باشد؛ مجهول در مخرج یا ضربِ دو مجهول مجاز نیست.";
    var slope = plus(L.a, neg(R.a));
    if (!variable && A.compareExact(printable(L.b), printable(R.b)) !== 0) return "بدون مجهول، تساوی باید از پیش برقرار باشد.";
    if (variable && A.compareExact(printable(slope), "0") === 0) return "تساوی باید فقط یک جوابِ مجهول داشته باشد.";
    var target = toBig(A.evaluateExact(item.t));
    if (!within(target)) return "پاسخ باید عدد، کسر یا درصدِ معتبر و در بازهٔ آموزشی باشد.";
    if (!variable && A.compareExact(item.t, "0") !== 0) return "برای تساویِ بدون مجهول، پاسخِ «بدون وزنه» باید صفر باشد.";
    if (!window.AFTAB_CARTRIDGE.isCorrect(item, item.t)) return "پاسخِ اعلام‌شده دو طرفِ تساوی را برابر نمی‌کند.";
    var good = 0;
    for (var idx = 0; idx < item.opts.length; idx++) {
      var opt = item.opts[idx];
      var val = toBig(A.evaluateExact(opt));
      if (!within(val)) return "همهٔ گزینه‌ها باید عدد، کسر، اعشار یا درصد معتبر باشند.";
      for (var prev = 0; prev < idx; prev++) {
        if (A.compareExact(item.opts[prev], opt) === 0) return "چهار گزینه باید از نظر مقدار ریاضی متفاوت باشند.";
      }
      if (window.AFTAB_CARTRIDGE.isCorrect(item, opt)) good++;
    }
    return good === 1 ? true : "گزینه‌ها باید دقیقاً یک پاسخِ درست داشته باشند.";
  },
  completeOptions: function(item) {
    var A = window.AftabMath;
    if (!item || !Array.isArray(item.opts) || item.opts.length < 2 || item.opts.length >= 4) return item ? item.opts : null;
    var toBig = function(r) { return r ? { n: BigInt(r.n), d: BigInt(r.d) } : null; };
    var absB = function(n) { return n < 0n ? -n : n; };
    var gcdB = function(a, b) { a = absB(a); b = absB(b); while (b) { var t = a % b; a = b; b = t; } return a || 1n; };
    var rat = function(n, d) { if (d < 0n) { n = -n; d = -d; } if (!d) return null; var g = gcdB(n, d); return { n: n / g, d: d / g }; };
    var plus = function(a, b) { return a && b ? rat(a.n * b.d + b.n * a.d, a.d * b.d) : null; };
    var neg = function(a) { return a ? rat(-a.n, a.d) : null; };
    var times = function(a, b) { return a && b ? rat(a.n * b.n, a.d * b.d) : null; };
    var within = function(r) { return !!r && absB(r.n) <= 1000000n * r.d && r.d <= 10000n; };
    var printable = function(r) { return r ? (r.d === 1n ? String(r.n) : String(r.n) + "/" + String(r.d)) : "؟"; };
    var target = toBig(A.evaluateExact(item.t));
    var opts = item.opts.slice();
    var values = opts.map(function(v) { return toBig(A.evaluateExact(v)); });
    if (!within(target) || values.some(function(v) { return !within(v); })) return opts;
    var distances = values.map(function(v) { return plus(v, neg(target)); }).filter(function(v) { return v && v.n !== 0n; }).map(function(v) { return rat(absB(v.n), v.d); });
    distances.sort(function(a, b) { return A.compareExact(printable(a), printable(b)); });
    var unit = distances[0] || { n: 1n, d: 1n };
    var allPercent = opts.every(function(v) { return String(v).indexOf("%") >= 0; }) && String(item.t).indexOf("%") >= 0;
    var decimalDigits = Math.min(4, Math.max.apply(null, [0].concat(opts.map(function(v) {
      var m = A.toEn(v).match(/\.(\d+)/);
      return m ? m[1].length : 0;
    }))));
    var format = function(r) {
      if (allPercent) {
        var pct = times(r, { n: 100n, d: 1n });
        if (pct && pct.d === 1n) return String(pct.n) + "%";
      }
      if (decimalDigits) {
        var scale = 10n ** BigInt(decimalDigits), scaled = r.n * scale;
        if (scaled % r.d === 0n) {
          var n = scaled / r.d, sign = n < 0n ? "-" : "", digits = String(absB(n)).padStart(decimalDigits + 1, "0");
          return sign + digits.slice(0, -decimalDigits) + "." + digits.slice(-decimalDigits);
        }
      }
      return printable(r);
    };
    var dirs = [1n, -1n];
    for (var k = 1; opts.length < 4 && k <= 64; k++) {
      for (var dIdx = 0; dIdx < dirs.length; dIdx++) {
        var delta = times(unit, { n: BigInt(k) * dirs[dIdx], d: 1n });
        var cand = plus(target, delta);
        if (!within(cand) || (item.grade <= 5 && cand.n < 0n)) continue;
        var text = format(cand);
        if (opts.some(function(o) { return A.compareExact(o, text) === 0; }) || window.AFTAB_CARTRIDGE.isCorrect(item, text)) continue;
        opts.push(text);
        if (opts.length === 4) break;
      }
    }
    return opts;
  },
  spreadOptions: function(items, existing) {
    var A = window.AftabMath;
    var shuffleLocal = function(values) {
      var a = values.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
      }
      return a;
    };
    var counts = [0, 0, 0, 0];
    var prev = Array.isArray(existing) ? existing : [];
    for (var e = 0; e < prev.length; e++) {
      var row = prev[e];
      var idx = row && Array.isArray(row.opts) ? row.opts.findIndex(function(v) { return A.compareExact(v, row.t) === 0; }) : -1;
      if (idx >= 0 && idx < 4) counts[idx]++;
    }
    var plan = [];
    for (var n = 0; n < items.length; n++) {
      var min = Math.min(counts[0], counts[1], counts[2], counts[3]), slots = [];
      for (var s = 0; s < 4; s++) if (counts[s] === min) slots.push(s);
      var position = slots[Math.floor(Math.random() * slots.length)];
      counts[position]++;
      plan.push(position);
    }
    var schedule = shuffleLocal(plan);
    return items.map(function(item, n) {
      var right = item.opts.findIndex(function(v) { return A.compareExact(v, item.t) === 0; });
      if (right < 0 || item.opts.length !== 4) throw new Error("چهار گزینه و پاسخ درست یکتا لازم است.");
      var wrong = shuffleLocal(item.opts.filter(function(_, i) { return i !== right; }));
      wrong.splice(schedule[n], 0, item.opts[right]);
      return Object.assign({}, item, { opts: wrong });
    });
  }
};
