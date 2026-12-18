import { RE } from './fundamentals.js';

/* ============ الفريق الأزرق: 50 مستوى في الدفاع ضد هجمات الحقن ============ */
const BLUE_CATEGORIES = [
  {id:1, name:"تعقيم سياق النص (HTML Escaping)", range:[1,5]},
  {id:2, name:"تعقيم سياق الخصائص (Attribute)", range:[6,10]},
  {id:3, name:"حماية الـDOM (APIs الآمنة)", range:[11,15]},
  {id:4, name:"حماية البيانات المخزَّنة", range:[16,20]},
  {id:5, name:"تجنّب حقن الأكواد", range:[21,25]},
  {id:6, name:"الدفاع ضد حقن SQL", range:[26,30]},
  {id:7, name:"الدفاع ضد حقن NoSQL", range:[31,35]},
  {id:8, name:"الدفاع ضد حقن الأوامر", range:[36,40]},
  {id:9, name:"منع تسميم النموذج الأولي", range:[41,45]},
  {id:10, name:"الدفاع ضد حقن الترويسات", range:[46,50]},
];
function blueCategoryOf(id){ return BLUE_CATEGORIES.find(c => id >= c.range[0] && id <= c.range[1]); }
function BL(id, title, explain, note, scenario, challenge, starter, hint, checks){
  return {id, cat:blueCategoryOf(id).id, title, ex:explain, note, scenario, ch:challenge, starter, hint, checks};
}

const BLUE_LESSONS = [

BL(1,"تعقيم HTML أساسي (htmlEscape)",
"أبسط دفاع ضد XSS في سياق النص هو استبدال الأحرف الخطرة (< > & \" ') برموزها المُرمَّزة (HTML Entities) قبل إدراج أي نص مستخدم في الصفحة.",
"دالة htmlEscape جيدة يجب أن تستبدل كل الأحرف الخمسة الخطرة معًا، وليس فقط < و> — فالأمان الحقيقي يبدأ بفهم القائمة الكاملة.",
`function htmlEscape(str) {
  // أكمل الدالة لتستبدل < > & " ' برموزها HTML
}`,
"أكمل htmlEscape لتستبدل < بـ&lt; و> بـ&gt; و& بـ&amp;، ثم اختبرها على '<script>'.",
`function htmlEscape(str) {
  // استبدل الأحرف الخطرة بالترتيب: & أولًا ثم < و>
  return str;
}
console.log(htmlEscape("<script>alert(1)<\/script>"));
`,
'return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");',
[RE('&amp;','','يستبدل &'), RE('&lt;','','يستبدل <'), RE('&gt;','','يستبدل >')]),

BL(2,"تعقيم كامل يشمل علامات التنصيص",
"تعقيم كامل وآمن حقًا يجب أن يشمل أيضًا علامتي التنصيص \" و' لمنع كسر أي سياق خاصية HTML لاحقًا، وليس فقط الأقواس المثلثة.",
"دالة تعقيم ناقصة (تستبدل < > فقط) تحمي من XSS في سياق النص لكنها تترك ثغرة مفتوحة تمامًا في سياق الخصائص كما رأيت في دروس الفريق الأحمر.",
`function fullEscape(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}`,
"وسّع fullEscape لتستبدل أيضًا \" بـ&quot; و' بـ&#39;.",
`function fullEscape(str) {
  let result = str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  // أضف استبدال " و '
  return result;
}
console.log(fullEscape('" onmouseover="alert(1)'));
`,
'result = result.replace(/"/g, "&quot;").replace(/\'/g, "&#39;");',
[RE('&quot;','','يستبدل علامة التنصيص المزدوجة'), RE('&#39;','','يستبدل علامة التنصيص المفردة')]),

BL(3,"استخدام textContent بدل innerHTML",
"أفضل دفاع ضد XSS في المتصفح ليس التعقيم اليدوي أصلًا، بل تجنّب innerHTML كليًا واستخدام textContent الذي لا يُفسَّر كـHTML إطلاقًا مهما كان محتواه.",
"textContent = userInput آمنة دائمًا مهما كان محتوى userInput بالضبط، لأن المتصفح يعاملها كنص خام بحت لا كأكواد قابلة للتنفيذ.",
`const el = {};
function unsafeRender(element, text) {
  element.innerHTML = text; // خطر: يُفسَّر كـHTML
}`,
"اكتب دالة safeRender(element, text) تستخدم element.textContent بدل innerHTML، ثم اختبرها بمحاولة حقن وسم script.",
`function safeRender(element, text) {
  // استخدم element.textContent بدل innerHTML
}
const el2 = {};
safeRender(el2, "<script>alert(1)<\/script>");
console.log(el2.textContent);
`,
'element.textContent = text;',
[RE('\\.textContent\\s*=','','استخدام textContent الآمن')]),

BL(4,"دالة تعقيم عامة قابلة لإعادة الاستخدام",
"في تطبيق حقيقي، يجب بناء دالة تعقيم واحدة موثوقة (أو استخدام مكتبة مُختبَرة مثل DOMPurify) واستخدامها في كل مكان، بدل كتابة منطق تعقيم مختلف في كل صفحة.",
"إعادة اختراع منطق التعقيم في كل مرة يزيد احتمالية نسيان حالة حافة (Edge Case) في مكان ما، بينما دالة مركزية واحدة مُختبَرة جيدًا أكثر أمانًا بكثير.",
`const dangerousChars = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };`,
"اكتب دالة escapeHtml(str) تستخدم dangerousChars وreplace مع regex شامل [&<>\"'] لاستبدال كل حرف خطر دفعة واحدة عبر دالة callback.",
`function escapeHtml(str) {
  // استخدم str.replace(/[&<>"']/g, ch => dangerousChars[ch])
}
console.log(escapeHtml("<script>alert('x')<\/script>"));
`,
'return str.replace(/[&<>"\']/g, (ch) => dangerousChars[ch]);',
[RE('dangerousChars\\[','','استخدام جدول dangerousChars')]),

BL(5,"التحقق من طول وشكل المدخل قبل العرض",
"طبقة دفاع إضافية (وليست بديلة عن التعقيم) هي رفض أي مدخل يتجاوز طولًا منطقيًا أو يحتوي أنماطًا مشبوهة صريحة قبل حتى الوصول لمرحلة العرض.",
"الدفاع المتعدد الطبقات (Defense in Depth) يعني عدم الاعتماد على إجراء أمني واحد فقط، بل تركيب عدة طبقات متتالية تقلل احتمالية نجاح أي هجوم.",
`function looksLikeScript(input) {
  return /<script|onerror\\s*=|onload\\s*=|javascript:/i.test(input);
}`,
"اكتب دالة validateComment(text) تُعيد false إذا looksLikeScript(text) صحيحة أو كان طول النص أكبر من 500، وإلا true.",
`function looksLikeScript(input) { return /<script|onerror\\s*=|onload\\s*=|javascript:/i.test(input); }
function validateComment(text) {
  // أعد false إذا looksLikeScript(text) أو text.length>500، وإلا true
}
console.log(validateComment("<script>alert(1)<\/script>"));
`,
'if (looksLikeScript(text) || text.length > 500) return false;\n  return true;',
[RE('looksLikeScript\\(\\s*text\\s*\\)','','استخدام looksLikeScript للتحقق'), RE('text\\.length\\s*>\\s*500','','التحقق من الطول')]),

BL(6,"تعقيم خاص بسياق خاصية HTML",
"سياق الخاصية يحتاج تعقيمًا يشمل علامتي التنصيص بالإضافة إلى < و>، لأن كسر السياق هنا قد يعتمد على إغلاق علامة التنصيص المحيطة أو الوسم.",
"دائمًا استخدم دالة تعقيم مخصصة لكل سياق (نص، خاصية، JavaScript، URL) بدل دالة واحدة عامة، لأن كل سياق له أحرف خطرة مختلفة قليلًا.",
`function attrEscape(str) {
  // يجب أن تستبدل " و ' و < و > على الأقل
}`,
"أكمل attrEscape لتستبدل \" بـ&quot; و' بـ&#39; و< بـ&lt; و> بـ&gt;، ثم اختبرها على مدخل يحاول كسر خاصية value.",
`function attrEscape(str) {
  // استبدل " و ' و < و >
  return str;
}
console.log(attrEscape('" onfocus="alert(1)"><script>'));
`,
'return str.replace(/"/g, "&quot;").replace(/\'/g, "&#39;").replace(/</g, "&lt;").replace(/>/g, "&gt;");',
[RE('&quot;','','يستبدل علامة التنصيص المزدوجة'), RE('&#39;','','يستبدل علامة التنصيص المفردة'), RE('&lt;','','يستبدل <'), RE('&gt;','','يستبدل >')]),

BL(7,"استخدام setAttribute الآمن بدل بناء HTML يدويًا",
"بدل بناء نص HTML كامل يدويًا ثم إدراجه (ما يفتح الباب لكسر السياق)، استخدم DOM APIs مثل setAttribute() التي تتعامل مع القيمة كنص خام دائمًا بغض النظر عن محتواها.",
"element.setAttribute('value', userInput) آمنة دائمًا مهما كان محتوى userInput، لأن المتصفح لا يُفسّر القيمة الممرَّرة كـHTML إطلاقًا في هذا السياق.",
`const inputEl = {};
function unsafeSetValue(el, value) {
  return \`<input value="\${value}">\`;
}`,
"اكتب دالة safeSetValue(el, value) تستخدم el.setAttribute('value', value) بدل بناء نص HTML يدويًا.",
`function safeSetValue(el, value) {
  // استخدم setAttribute بدل بناء HTML يدويًا
}
const inputEl2 = { attrs: {}, setAttribute(name, val) { this.attrs[name] = val; } };
safeSetValue(inputEl2, '" onfocus="alert(1)');
console.log(inputEl2.attrs);
`,
'el.setAttribute("value", value);',
[RE('\\.setAttribute\\(','','استخدام setAttribute الآمن')]),

BL(8,"منع مخطط javascript: في الروابط",
"قبل قبول أي رابط من مستخدم لوضعه في href، تحقق أنه يبدأ بمخطط آمن معروف (http:, https:, mailto:) وارفض أي شيء آخر مثل javascript: صراحة.",
"القائمة البيضاء للمخططات المسموحة (Allow-list) أكثر أمانًا بكثير من محاولة حظر javascript: فقط، لأن هناك مخططات خطرة أخرى قد تُنسى في قائمة حظر جزئية.",
`function isUnsafeUrl(url) {
  return url.trim().toLowerCase().startsWith("javascript:");
}`,
"اكتب دالة isSafeUrl(url) تُعيد true فقط إذا كان الرابط يبدأ بـ http:// أو https:// (قائمة بيضاء بدل حظر جزئي).",
`function isSafeUrl(url) {
  // أعد true فقط إذا يبدأ بـ http:// أو https://
}
console.log(isSafeUrl("javascript:alert(1)"));
console.log(isSafeUrl("https://example.com"));
`,
'return /^https?:\\/\\//i.test(url.trim());',
[RE('https\\?','','استخدام قائمة بيضاء للمخططات المسموحة'), RE('test\\(','','تطبيق الفحص على url')]),

BL(9,"دائمًا استخدم علامات تنصيص حول قيم الخصائص",
"عدم وضع أي علامة تنصيص حول قيمة خاصية HTML يجعل الحقن أسهل بكثير (يكفي مسافة واحدة)؛ تأكد دائمًا أن أي كود يولّد HTML يستخدم علامات تنصيص صريحة حول كل قيمة.",
"هذا خط دفاع بنيوي (في طريقة كتابة الكود نفسه) لا يعتمد على تعقيم المدخل، لكنه يقلل بشدة سطح الهجوم حتى لو نسي المطوّر تعقيمًا في مكان ما.",
`function unquotedTemplate(value) {
  return \`<input value=\${value}>\`;
}`,
"اكتب دالة quotedTemplate(value) تضع علامتي تنصيص مزدوجتين حول value دائمًا في القالب الناتج.",
`function quotedTemplate(value) {
  // ضع علامتي تنصيص حول value في القالب
}
console.log(quotedTemplate("test"));
`,
'return `<input value="${value}">`;',
[RE('value="\\$\\{value\\}"','','وضع علامات تنصيص حول القيمة في القالب')]),

BL(10,"تعقيم يشمل كل علامات التنصيص معًا",
"دفاع نهائي شامل يجمع كل ما تعلمته: علامات تنصيص إلزامية حول القيم + تعقيم يستبدل كل من \" و' و< و> و& معًا — طبقات متعددة تعمل معًا.",
"لا يوجد 'حل واحد نهائي' لـXSS؛ الحماية الحقيقية تأتي من الجمع بين عدة ممارسات جيدة معًا: تعقيم صحيح، تنصيص إلزامي، وAPIs آمنة مثل textContent.",
`const escapeMap = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };`,
"اكتب دالة fullyProtect(value) تُعقّم value بالكامل باستخدام escapeMap، ثم تُعيده محاطًا بعلامتي تنصيص مزدوجتين ضمن نص خاصية كامل.",
`function fullyProtect(value) {
  const escaped = value.replace(/[&<>"']/g, (ch) => escapeMap[ch]);
  // أعد النص محاطًا بعلامتي تنصيص ضمن خاصية value كاملة
}
console.log(fullyProtect('" onfocus="alert(1)'));
`,
'return `value="${escaped}"`;',
[RE('value="\\$\\{escaped\\}"','','إحاطة القيمة المُعقَّمة بعلامتي تنصيص')]),

BL(11,"استخدام createElement بدل بناء HTML من نصوص",
"بدل بناء نص HTML كامل بدمج نصوص (عرضة للحقن)، استخدم document.createElement() وتعيين الخصائص برمجيًا — لا يوجد نص HTML يُحلَّل إطلاقًا في هذا الأسلوب.",
"هذا الأسلوب (المعروف بـDOM API الآمن) يقضي على فئة كاملة من ثغرات XSS من جذورها، لأنه لا يمر أبدًا بمرحلة 'تحليل نص كـHTML'.",
`function buildCommentSafely(text) {
  const el = { tagName: "p", content: null };
  el.content = text;
  return el;
}`,
"استدعِ buildCommentSafely مع نص يحاول حقن script، ثم اطبع النتيجة.content لإثبات أنه بقي نصًا خامًا آمنًا دون تنفيذ.",
`function buildCommentSafely(text) {
  const el = { tagName: "p", content: null };
  el.content = text;
  return el;
}
// استدعِ الدالة بنص يحاول الحقن ثم اطبع result.content
`,
'const result = buildCommentSafely("<script>alert(1)<\/script>");\nconsole.log(result.content);',
[RE('buildCommentSafely\\(','','استدعاء الدالة الآمنة'), RE('console\\.log\\(','','طباعة النتيجة')]),

BL(12,"استبدال document.write بطرق DOM آمنة",
"بدل document.write() الخطرة والقديمة، استخدم document.createElement() مع appendChild() أو حتى textContent لإدراج محتوى ديناميكي بأمان تام.",
"document.write() لا تتيح فقط خطر XSS، بل أيضًا تُعيد كتابة الصفحة بالكامل إن استُدعيت بعد اكتمال التحميل — سبب إضافي لتجنّبها في الكود الحديث تمامًا.",
`function unsafeInsert(param) {
  return \`<div>\${param}</div>\`;
}`,
"اكتب دالة safeInsert(param) تُعيد كائنًا محاكيًا {tagName:'div', textContent: param} بدل بناء نص HTML.",
`function safeInsert(param) {
  // أعد كائنًا محاكيًا بخاصية textContent بدل بناء HTML نصي
}
console.log(safeInsert("<script>alert(1)<\/script>"));
`,
'return { tagName: "div", textContent: param };',
[RE('textContent\\s*:\\s*param','','استخدام textContent بدل بناء HTML')]),

BL(13,"التحقق من الأصل (Origin) قبل الوثوق بـ postMessage",
"يجب دائمًا التحقق من event.origin مقابل قائمة نطاقات موثوقة معروفة قبل استخدام أي بيانات قادمة من postMessage، ورفض أي رسالة من مصدر غير متوقع فورًا.",
"تجاهل التحقق من origin يعني الوثوق ضمنيًا بأي موقع في الإنترنت يمكنه فتح نافذة أو إطار وإرسال رسائل لتطبيقك — خطر جسيم يسهل تفاديه بفحص بسيط.",
`const trustedOrigins = ["https://example.com"];
function unsafeHandler(eventOrigin, eventData) {
  return eventData;
}`,
"اكتب دالة safeHandler(eventOrigin, eventData) تُعيد eventData فقط إذا كان eventOrigin ضمن trustedOrigins، وإلا null.",
`function safeHandler(eventOrigin, eventData) {
  // أعد eventData فقط إذا trustedOrigins.includes(eventOrigin)
}
console.log(safeHandler("https://evil.example", "data"));
`,
'if (trustedOrigins.includes(eventOrigin)) {\n    return eventData;\n  }\n  return null;',
[RE('trustedOrigins\\.includes\\(\\s*eventOrigin\\s*\\)','','التحقق من origin مقابل القائمة الموثوقة')]),

BL(14,"استخدام URL API للتحقق من الروابط بأمان",
"بدل فحص نص الرابط يدويًا بـregex هش، استخدم new URL(link) المدمجة في جافاسكريبت للتحقق من صحة بنية الرابط ثم افحص u.protocol للتأكد من أنه http: أو https: فقط (لأن new URL('javascript:alert(1)') لا يرفع استثناءً!).",
"new URL() يحلّل أي رابط صالح البنية بما في ذلك javascript: وdata:، لذا يجب دائمًا الجمع بين try/catch وفحص قائمة بيضاء للبروتوكول (http: وhttps:).",
`function checkUrlNaive(str) {
  return str.includes("://");
}`,
"اكتب دالة isValidUrl(str) تستخدم try/catch مع new URL(str) وتتحقق أن u.protocol هو http: أو https: فقط.",
`function isValidUrl(str) {
  // استخدم try { const u = new URL(str); return u.protocol === "http:" || u.protocol === "https:"; } catch { return false; }
}
console.log(isValidUrl("javascript:alert(1)"));
console.log(isValidUrl("https://example.com"));
`,
'try {\n    const u = new URL(str);\n    return u.protocol === "http:" || u.protocol === "https:";\n  } catch (e) {\n    return false;\n  }',
[RE('new\\s+URL\\(\\s*str\\s*\\)','','استخدام URL API للتحقق'), RE('protocol','','التحقق من البروتوكول الآمن (http/https)'), RE('catch','','التقاط الاستثناء عند فشل التحليل')]),

BL(15,"سياسة عدم الوثوق بأي مدخل خارجي افتراضيًا",
"المبدأ الذهبي في أمن الويب: عامل كل بيانات قادمة من خارج نطاق تحكمك المباشر (روابط، postMessage، استجابات APIs خارجية) كبيانات غير موثوقة افتراضيًا، حتى تثبت العكس.",
"هذا التحول الذهني (Zero Trust) من 'ثق افتراضيًا إلا إن ثبت العكس' إلى 'لا تثق افتراضيًا حتى تتحقق' هو أساس التفكير الأمني السليم في تصميم أي نظام.",
`function trustByDefault(externalData) {
  return externalData;
}`,
"اكتب دالة validateExternalData(data) تتحقق أن typeof data === 'string' وطولها أقل من 1000 قبل الوثوق بها، وإلا تُعيد null.",
`function validateExternalData(data) {
  // تحقق من النوع والطول قبل الوثوق بالبيانات
}
console.log(validateExternalData({ malicious: true }));
`,
'if (typeof data === "string" && data.length < 1000) {\n    return data;\n  }\n  return null;',
[RE('typeof\\s+data\\s*===?\\s*["\']string["\']','','التحقق من النوع أولًا'), RE('data\\.length\\s*<\\s*1000','','التحقق من الطول')]),

BL(16,"تعقيم البيانات قبل التخزين وليس فقط قبل العرض",
"أفضل ممارسة هي تعقيم (أو على الأقل التحقق من) البيانات في أقرب نقطة ممكنة لدخولها للنظام (عند التخزين)، وليس الاعتماد فقط على تعقيمها لاحقًا عند كل عرض.",
"تعقيم عند التخزين يحمي كل مكان يُعرَض فيه ذلك المحتوى لاحقًا تلقائيًا، بينما الاعتماد على تعقيم نقطة العرض فقط يخاطر بنسيان مكان عرض واحد لاحقًا.",
`const commentsDb = [];
function unsafeSave(text) { commentsDb.push(text); }`,
"اكتب دالة safeSave(text) تُعقّم text عبر استبدال < بـ&lt; و> بـ&gt; قبل push إلى commentsDb.",
`function safeSave(text) {
  // عقّم النص أولًا قبل push
}
safeSave("<script>alert(1)<\/script>");
console.log(commentsDb);
`,
'const clean = text.replace(/</g, "&lt;").replace(/>/g, "&gt;");\n  commentsDb.push(clean);',
[RE('commentsDb\\.push\\(\\s*clean\\s*\\)','','تخزين النسخة المُعقَّمة فقط')]),

BL(17,"تعقيم شامل يحمي كل الزوار من الأثر المُخزَّن",
"عندما تُعقّم البيانات بشكل صحيح ومركزي عند التخزين، فإن كل زائر لاحق للصفحة يكون محميًا تلقائيًا، لأن المحتوى الخطر لم يصل أصلًا لقاعدة البيانات بصيغته الخام.",
"هذا يوضح لماذا التعقيم عند نقطة الدخول (Input) أقوى استراتيجيًا من محاولة تذكّر تعقيم كل نقطة عرض (Output) لاحقة بشكل منفصل.",
`const postsDb = [];
function unsafeAddPost(content) { postsDb.push({content}); }`,
"اكتب دالة safeAddPost(content) تُعقّم content باستخدام escapeHtml (افترض وجودها كدالة مساعدة) قبل push.",
`function escapeHtml(str) { return str.replace(/[&<>"']/g, (ch) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch])); }
function safeAddPost(content) {
  // استخدم escapeHtml قبل push
}
safeAddPost('<svg onload="alert(1)">');
console.log(postsDb);
`,
'const clean = escapeHtml(content);\n  postsDb.push({ content: clean });',
[RE('escapeHtml\\(\\s*content\\s*\\)','','استخدام escapeHtml على المحتوى')]),

BL(18,"حماية خاصة للمحتوى المُعرَض في لوحات المشرفين",
"المحتوى المُعرَض في صفحات ذات صلاحيات عالية (لوحة تحكم، تقارير أخطاء) يستحق تعقيمًا صارمًا بشكل خاص، لأن استغلاله هناك أشد خطورة من صفحة عامة عادية.",
"يمكن تطبيق معايير أكثر صرامة (مثل رفض أي وسم HTML كليًا بدل مجرد تعقيمه) في السياقات عالية الحساسية هذه تحديدًا.",
`const supportTickets = [];
function unsafeSubmit(message) { supportTickets.push(message); }`,
"اكتب دالة safeSubmitTicket(message) ترفض الرسالة كليًا (تُعيد false) إذا احتوت على '<' أو '>'، وإلا تحفظها وتُعيد true.",
`function safeSubmitTicket(message) {
  // ارفض إذا احتوت < أو > كليًا، وإلا احفظ
}
console.log(safeSubmitTicket("<img src=x onerror=alert(1)>"));
`,
'if (message.includes("<") || message.includes(">")) {\n    return false;\n  }\n  supportTickets.push(message);\n  return true;',
[RE('includes\\(\\s*["\']<["\']\\s*\\)','','التحقق من عدم وجود <'), RE('includes\\(\\s*["\']>["\']\\s*\\)','','التحقق من عدم وجود >')]),

BL(19,"تعقيم شامل بدل حظر كلمة script فقط",
"دفاع صحيح يجب أن يعقّم كل الأحرف الخطرة (< > \" ' &) دائمًا، بدل محاولة حظر كلمات مفتاحية محددة مثل 'script' التي يسهل تجاوزها كما رأيت في دروس الفريق الأحمر.",
"القاعدة الذهبية: عقّم بناءً على القائمة البيضاء لما هو آمن، أو استبدل كل الأحرف الخطرة المعروفة، وليس فقط كلمات مفتاحية معينة.",
`function weakFilter(input) {
  return input.replace(/<script.*?<\\/script>/gi, "");
}`,
"اكتب دالة strongFilter(input) تستبدل كل الأحرف < > بترميزها HTML بدل محاولة حذف كلمة script فقط.",
`function strongFilter(input) {
  // استبدل < و > بترميزها بدل حذف كلمة script فقط
}
console.log(strongFilter('<img src=x onerror="alert(1)">'));
`,
'return input.replace(/</g, "&lt;").replace(/>/g, "&gt;");',
[RE('replace\\(\\s*/</g','','استبدال شامل لـ<'), RE('replace\\(\\s*/>/g','','استبدال شامل لـ>')]),

BL(20,"تعقيم متسق في كل نقاط عرض البيانات بالتطبيق",
"يجب تطبيق نفس دالة التعقيم في كل مكان تُعرَض فيه بيانات المستخدم بالتطبيق (وليس فقط الصفحة الأصلية)، لتفادي XSS المخزَّن متعدد المراحل الذي رأيته سابقًا.",
"أفضل طريقة عملية لضمان هذا الاتساق هي بناء دالة تعقيم مركزية واحدة موثوقة، واستدعاؤها في كل نقطة عرض دون استثناء بدل الاعتماد على الذاكرة.",
`const escapeHtml = (str) => str.replace(/[&<>"']/g, (ch) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const users = {};
function unsafeRegister(name) { users[name] = { visits: 0 }; }`,
"اكتب دالة safeRegister(name) تستخدم escapeHtml على name قبل استخدامه كمفتاح في users، لضمان الحماية أينما عُرض لاحقًا.",
`function safeRegister(name) {
  // استخدم escapeHtml على name قبل تخزينه
}
safeRegister('<img src=x onerror="alert(1)">');
console.log(Object.keys(users));
`,
'const cleanName = escapeHtml(name);\n  users[cleanName] = { visits: 0 };',
[RE('escapeHtml\\(\\s*name\\s*\\)','','استخدام escapeHtml على name')]),

BL(21,"تجنّب eval كليًا واستخدام بدائل آمنة",
"في الغالبية العظمى من الحالات، لا حاجة حقيقية لـeval() إطلاقًا؛ لحساب تعبيرات رياضية بسيطة توجد مكتبات آمنة متخصصة، ولتحليل بيانات توجد JSON.parse.",
"القاعدة العملية: إن وجدت نفسك تكتب eval() أو new Function() لحل مشكلة، توقف وابحث عن بديل آمن مخصص لتلك المشكلة تحديدًا بدل التنفيذ الديناميكي العام.",
`function unsafeCalculate(expr) {
  return eval(expr);
}`,
"اكتب دالة safeAdd(a, b) بسيطة تجمع رقمين مباشرة كبديل آمن لعملية حسابية شائعة بدل eval() العامة الخطرة.",
`function safeAdd(a, b) {
  // اجمع a و b مباشرة بدل استخدام eval على نص
}
console.log(safeAdd(5, 3));
`,
'return a + b;',
[RE('return\\s+a\\s*\\+\\s*b','','عملية حسابية مباشرة بدل eval')]),

BL(22,"استخدام JSON.parse بدل Function constructor للبيانات",
"إن كان الهدف الفعلي هو تحليل بيانات هيكلية (وليس تنفيذ منطق برمجي)، فإن JSON.parse دائمًا البديل الآمن الصحيح مقارنة بـnew Function أو eval.",
"JSON.parse لا تُنفّذ أي كود إطلاقًا مهما كان محتوى النص؛ أقصى ما يمكن أن يحدث هو رفع استثناء SyntaxError إن كان النص غير صالح كـJSON، دون أي تنفيذ خطر.",
`function unsafeParseData(dataString) {
  return new Function("return " + dataString)();
}`,
"اكتب دالة safeParseData(dataString) تستخدم JSON.parse بدل Function constructor، مع try/catch للتعامل مع نص غير صالح.",
`function safeParseData(dataString) {
  // استخدم JSON.parse مع try/catch
}
console.log(safeParseData('{"ip":"10.0.0.1"}'));
`,
'try {\n    return JSON.parse(dataString);\n  } catch (e) {\n    return null;\n  }',
[RE('JSON\\.parse\\(\\s*dataString\\s*\\)','','استخدام JSON.parse بدل Function'), RE('try','','معالجة الأخطاء المحتملة')]),

BL(23,"تمرير دوال حقيقية لـsetTimeout بدل نصوص",
"استخدم دائمًا صيغة setTimeout(() => {...}, ms) بدل تمرير نص مباشرة كوسيط أول — الصيغة القائمة على الدوال لا تُعرَّض أبدًا لخطر تفسير نص كأكواد.",
"هذه القاعدة بسيطة جدًا للتطبيق ولا تكلف أي جهد إضافي حقيقي، لذا لا عذر لاستخدام صيغة setTimeout بالنصوص المباشرة في أي كود حديث.",
`function unsafeDelay(userCode) {
  setTimeout(userCode, 100);
}`,
"اكتب دالة safeDelay(callback) تستخدم setTimeout مع دالة حقيقية (وليس نصًا) كوسيط أول.",
`function safeDelay(callback) {
  // استخدم setTimeout مع دالة حقيقية بدل نص
}
safeDelay(() => console.log("Executed safely"));
`,
'setTimeout(callback, 100);',
[RE('setTimeout\\(\\s*callback','','تمرير دالة حقيقية لـ setTimeout')]),

BL(24,"عزل منطق البناء الديناميكي عن التنفيذ",
"إن احتجت فعليًا لبناء تعبير ديناميكي، افصل بوضوح بين جزء البيانات (القيم المتغيرة) وجزء المنطق الثابت، ولا تسمح مطلقًا لبيانات المستخدم بالتأثير على 'شكل' الكود نفسه الذي سيُنفَّذ.",
"استخدام متغيرات ودوال حقيقية (بدل بناء نص كود ثم تنفيذه) يفصل تلقائيًا بين البيانات والمنطق، وهو نفس المبدأ وراء المعاملات المُجهَّزة في SQL التي ستراها لاحقًا.",
`function unsafeFormula(varName) {
  const code = \`let x = 5; console.log(\${varName});\`;
  return eval(code);
}`,
"اكتب دالة safeFormula(value) تطبع مباشرة قيمة x=5 مع value كوسيطين منفصلين لـconsole.log، بدل بناء نص كود وتنفيذه.",
`function safeFormula(value) {
  const x = 5;
  // اطبع x و value كوسيطين منفصلين لـ console.log بدل eval
}
safeFormula("test");
`,
'console.log(x, value);',
[RE('console\\.log\\(\\s*x\\s*,\\s*value\\s*\\)','','فصل البيانات عن المنطق دون eval')]),

BL(25,"عدم بناء دوال من نصوص المستخدم إطلاقًا",
"إن كنت تحتاج فعليًا لسلوك 'قابل للتخصيص' يحدده المستخدم، استخدم بنية بيانات محددة مسبقًا (مثل خريطة من أسماء لدوال معروفة) بدل السماح ببناء دالة كاملة من نص حر.",
"هذا النمط (خريطة أوامر معروفة مسبقًا Command Map) يمنح مرونة حقيقية للمستخدم دون فتح باب تنفيذ كود عشوائي كامل غير محدود.",
`function unsafeReviverFromCode(code) {
  return new Function("key", "value", code);
}`,
"اكتب commandMap يحتوي دالتين آمنتين معروفتين مسبقًا ('upper' و'lower')، ودالة runCommand(name, text) تستدعي الدالة المطابقة من commandMap فقط.",
`const commandMap = {
  upper: (text) => text.toUpperCase(),
  lower: (text) => text.toLowerCase(),
};
function runCommand(name, text) {
  // استدعِ commandMap[name] فقط إن كانت موجودة، وإلا أعد null
}
console.log(runCommand("upper", "hello"));
`,
'if (commandMap[name]) {\n    return commandMap[name](text);\n  }\n  return null;',
[RE('commandMap\\[\\s*name\\s*\\]','','استخدام خريطة أوامر معروفة مسبقًا بدل بناء كود حر')]),

BL(26,"استخدام معاملات مُجهَّزة بدل دمج النصوص",
"الدفاع الحقيقي والوحيد الموثوق ضد حقن SQL هو المعاملات المُجهَّزة (Parameterized Queries)، حيث تُرسَل بيانات المستخدم منفصلة تمامًا عن بنية الاستعلام نفسها.",
"في المعاملات المُجهَّزة، القيمة (حتى لو كانت ' OR '1'='1) تُعامَل دائمًا كنص حرفي خام فقط، ولا يمكنها أبدًا تغيير بنية الاستعلام مهما كان محتواها.",
`function unsafeQuery(username, password) {
  return \`SELECT * FROM users WHERE username='\${username}' AND password='\${password}'\`;
}`,
"اكتب دالة safeParameterizedQuery(username, password) تُعيد كائنًا {sql, params} يفصل نص الاستعلام (بعلامات ?) عن القيم الفعلية في مصفوفة منفصلة.",
`function safeParameterizedQuery(username, password) {
  // أعد {sql: '...WHERE username=? AND password=?', params: [username, password]}
}
console.log(safeParameterizedQuery("admin' OR '1'='1", "x"));
`,
'return { sql: "SELECT * FROM users WHERE username=? AND password=?", params: [username, password] };',
[RE('username=\\?\\s*AND\\s*password=\\?','','فصل بنية الاستعلام عن القيم'), RE('params:\\s*\\[\\s*username\\s*,\\s*password\\s*\\]','','تمرير القيم كمصفوفة منفصلة')]),

BL(27,"استخدام قائمة بيضاء لأسماء الأعمدة/الجداول الديناميكية",
"عندما يحتاج التطبيق لاسم عمود أو جدول ديناميكي، استخدم قائمة بيضاء صارمة من الأسماء المسموحة فقط بدل قبول أي نص، لأن المعاملات المُجهَّزة تحل مشكلة القيم فقط وليس أسماء الكائنات.",
"معاملات مُجهَّزة تحل مشكلة القيم فقط (WHERE x = ?)؛ أسماء الأعمدة والجداول نفسها تحتاج حلًا مختلفًا تمامًا وهو التحقق مقابل قائمة بيضاء محددة سلفًا.",
`function unsafeSortQuery(column) {
  return \`SELECT * FROM products ORDER BY \${column}\`;
}`,
"اكتب دالة safeSortQuery(column) تتحقق أن column ضمن allowedColumns=['name','price','date'] قبل استخدامه، وإلا تستخدم 'name' كافتراضي آمن.",
`const allowedColumns = ["name", "price", "date"];
function safeSortQuery(column) {
  // تحقق من allowedColumns، وإلا استخدم "name" كافتراضي
}
console.log(safeSortQuery("price; DROP TABLE users"));
`,
'const safeColumn = allowedColumns.includes(column) ? column : "name";\n  return `SELECT * FROM products ORDER BY ${safeColumn}`;',
[RE('allowedColumns\\.includes\\(\\s*column\\s*\\)','','التحقق من القائمة البيضاء')]),

BL(28,"عدم الاعتماد على -- أو أي رمز تعليق كحماية",
"محاولة 'تنظيف' مدخل المستخدم بإزالة رموز التعليق (-- أو #) يدويًا نهج هش وغير موثوق مقارنة بالحل الجذري وهو استخدام معاملات مُجهَّزة من الأساس.",
"أي محاولة 'تنظيف يدوي' لمدخلات SQL ستفشل غالبًا أمام مهاجم مصمم؛ الحل الوحيد الموثوق فعليًا هو المعاملات المُجهَّزة دائمًا.",
`function weakSanitize(input) {
  return input.replace(/--/g, "");
}`,
"اكتب دالة buildSafeQuery(username) تُعيد كائن معاملات مُجهَّزة {sql, params} بدل أي محاولة تنظيف يدوي للنص.",
`function buildSafeQuery(username) {
  // استخدم معاملات مُجهَّزة بدل أي تنظيف يدوي
}
console.log(buildSafeQuery("admin' -- "));
`,
'return { sql: "SELECT * FROM users WHERE username=?", params: [username] };',
[RE('username=\\?','','استخدام معامل مُجهَّز بدل دمج النص'), RE('params:\\s*\\[\\s*username\\s*\\]','','تمرير username كمعامل منفصل')]),

BL(29,"التحقق من نوع البيانات الرقمية قبل الاستعلام",
"حتى مع معاملات مُجهَّزة، من الجيد التحقق أن القيمة المتوقَّعة رقمية فعلًا (Number(id)) قبل استخدامها، كطبقة دفاع إضافية ولمنع أخطاء منطقية أخرى أيضًا.",
"التحقق من النوع طبقة دفاع رخيصة وسريعة تضيفها فوق المعاملات المُجهَّزة، دون أن تكون بديلًا عنها بالطبع.",
`function unsafeIdQuery(id) {
  return \`SELECT * FROM products WHERE id = \${id}\`;
}`,
"اكتب دالة safeIdQuery(id) تتحقق عبر Number.isInteger(Number(id)) أولًا، وتُعيد null إن لم يكن id رقمًا صحيحًا صالحًا.",
`function safeIdQuery(id) {
  // تحقق أن id رقم صحيح صالح أولًا
}
console.log(safeIdQuery("1 OR 1=1"));
`,
'if (!Number.isInteger(Number(id))) {\n    return null;\n  }\n  return { sql: "SELECT * FROM products WHERE id=?", params: [Number(id)] };',
[RE('Number\\.isInteger\\(\\s*Number\\(\\s*id\\s*\\)\\s*\\)','','التحقق من أن id رقم صحيح صالح')]),

BL(30,"عدم كشف تفاصيل الأخطاء لمنع الحقن الأعمى",
"رسائل خطأ مفصّلة تكشف بنية قاعدة البيانات تسهّل هجمات الحقن الأعمى بشكل كبير؛ يجب دائمًا عرض رسالة خطأ عامة للمستخدم وتسجيل التفاصيل الحقيقية في سجل داخلي فقط.",
"الفرق بين 'حدث خطأ، حاول لاحقًا' ورسالة تكشف اسم عمود داخلي هائل من ناحية المعلومات التي يحصل عليها مهاجم محتمل بالمجان.",
`function unsafeErrorHandler(dbError) {
  return dbError.message;
}`,
"اكتب دالة safeErrorHandler(dbError) تُسجّل dbError.message داخليًا (عبر console.log فقط كمحاكاة) وتُعيد رسالة عامة 'An error occurred' للمستخدم.",
`function safeErrorHandler(dbError) {
  // سجّل التفاصيل داخليًا (console.log) وأعد رسالة عامة فقط
}
console.log(safeErrorHandler({ message: "SQL syntax error near active_flag" }));
`,
'console.log("Internal log:", dbError.message);\n  return "An error occurred";',
[RE('return\\s*["\']An error occurred["\']','','إعادة رسالة عامة للمستخدم فقط')]),

BL(31,"التحقق من نوع القيمة قبل استخدامها في استعلام NoSQL",
"الدفاع الأهم والأبسط ضد حقن NoSQL هو التحقق الصارم أن القيمة القادمة من المستخدم هي نص فعلي (typeof === 'string')، ورفضها فورًا إن كانت كائنًا يحتوي عوامل استعلام مثل $ne أو $gt.",
"هذا الفحص البسيط جدًا يمنع كل تقنيات حقن NoSQL التي رأيتها في وحدة الفريق الأحمر دفعة واحدة.",
`function unsafeFind(query) {
  return { matched: true };
}`,
"اكتب دالة safeFind(query) تتحقق أن typeof query.password === 'string' قبل المتابعة، وإلا تُعيد {matched:false, reason:'Invalid input type'}.",
`function safeFind(query) {
  // تحقق أن query.password نص فعلي
}
console.log(safeFind({ username: "admin", password: { "$ne": null } }));
`,
'if (typeof query.password !== "string") {\n    return { matched: false, reason: "Invalid input type" };\n  }\n  return { matched: true };',
[RE('typeof\\s+query\\.password\\s*!==?\\s*["\']string["\']','','التحقق من نوع password كنص')]),

BL(32,"استخدام مكتبة ODM/تحقق مخطط (Schema Validation)",
"مكتبات مثل Mongoose تفرض مخططًا (Schema) صارمًا على البيانات قبل وصولها لقاعدة البيانات، فترفض تلقائيًا أي حقل يحتوي نوعًا غير متوقع (مثل كائن بدل نص).",
"الاعتماد على مخطط مُعرَّف مسبقًا (بدل تحقق يدوي متناثر في كل دالة) يضمن اتساق الحماية عبر التطبيق بالكامل تلقائيًا.",
`const userSchema = { username: "string", password: "string" };`,
"اكتب دالة validateAgainstSchema(data, schema) تتحقق أن كل قيمة في data تطابق typeof المحدد في schema، وتُعيد false عند أول مخالفة.",
`function validateAgainstSchema(data, schema) {
  for (const key in schema) {
    // أكمل هنا: تحقق أن typeof data[key] يطابق schema[key]
  }
  return true;
}
console.log(validateAgainstSchema({ username: "admin", password: { "$ne": null } }, userSchema));
`,
'if (typeof data[key] !== schema[key]) {\n      return false;\n    }',
[RE('typeof\\s+data\\[key\\]\\s*!==?\\s*schema\\[key\\]','','مقارنة نوع كل حقل بالمخطط المتوقع')]),

BL(33,"رفض أي كائن حيث يُتوقَّع نص صراحة",
"أبسط سطر دفاعي ممكن: التحقق من typeof value مقابل 'string' — فحص واحد صريح يمنع كل أشكال 'تمرير كائن بدل نص' التي هي جوهر حقن NoSQL بالكامل.",
"لا تفترض أبدًا نوع البيانات القادمة من طلب خارجي (حتى لو كان 'المفروض' نصًا حسب توثيق API)؛ تحقق دائمًا صراحة قبل الاستخدام.",
`function unsafeLogin(credentials) {
  return credentials.password;
}`,
"اكتب دالة safeLogin(credentials) ترفض الطلب (تُعيد null) إذا لم يكن credentials.password من نوع string.",
`function safeLogin(credentials) {
  // ارفض إذا لم يكن password نصًا
}
console.log(safeLogin({ password: { "$ne": null } }));
`,
'if (typeof credentials.password !== "string") {\n    return null;\n  }\n  return credentials.password;',
[RE('typeof\\s+credentials\\.password\\s*!==?\\s*["\']string["\']','','التحقق الصريح من نوع password')]),

BL(34,"تعطيل عوامل الاستعلام الخطرة مثل $where تمامًا",
"إن كنت تدير قاعدة بيانات NoSQL بنفسك، عطّل عوامل قوية وخطرة مثل $where تمامًا في إعدادات قاعدة البيانات إن لم تكن تحتاجها فعليًا في تطبيقك.",
"تعطيل ميزة خطرة غير مستخدَمة على مستوى الإعدادات يحمي حتى لو فشلت طبقات التحقق الأخرى في الكود لسبب ما.",
`function unsafeWhereQuery(condition) {
  return { "$where": condition };
}`,
"اكتب دالة safeQueryBuilder(field, value) لا تستخدم $where إطلاقًا، بل تبني استعلام بسيط ومباشر {[field]: value} فقط.",
`function safeQueryBuilder(field, value) {
  // ابنِ استعلامًا بسيطًا ومباشرًا بدل $where
}
console.log(safeQueryBuilder("username", "admin"));
`,
'return { [field]: value };',
[RE('\\{\\s*\\[field\\]:\\s*value\\s*\\}','','بناء استعلام مباشر بدون $where')]),

BL(35,"تعقيم متعدد الطبقات: نوع + قائمة بيضاء للعوامل",
"دفاع شامل يجمع بين التحقق من النوع والفحص المتكرر (recursive) لعدم وجود أي مفتاح يبدأ بـ$ في الكائن أو أي كائن متداخل بداخله.",
"الجمع بين الفحص المتكرر للكائنات المتداخلة والتحقق من بادئة $ يضمن كشف هجمات مثل { password: { \"$ne\": null } } وليس فقط المفاتيح السطحية.",
`function unsafeMultiCheck(input) {
  return input;
}`,
"اكتب دالة hasOperatorInjection(obj) تفحص بشكل متكرر (recursive) إن كان أي مفتاح في الكائن أو الكائنات المتداخلة بداخله يبدأ بـ$، وتُعيد true إن وُجد.",
`function hasOperatorInjection(obj) {
  if (typeof obj !== "object" || obj === null) return false;
  // افحص كل مفتاح بشكل متكرر: هل يبدأ بـ $ أو يحتوي كائنًا متداخلًا فيه $
  return Object.keys(obj).some(k => false);
}
console.log(hasOperatorInjection({ password: { "$ne": null } }));
`,
'return Object.keys(obj).some(k => k.startsWith("$") || hasOperatorInjection(obj[k]));',
[RE('startsWith\\(\\s*["\']\\$["\']\\s*\\)','','التحقق من مفاتيح تبدأ بـ$'), RE('hasOperatorInjection\\(','','فحص متكرر (recursive) للكائنات المتداخلة')]),

BL(36,"استخدام execFile بدل exec لتفادي تفسير Shell",
"execFile() (بعكس exec()) تشغّل البرنامج مباشرة دون تمرير النص عبر مفسّر Shell كامل، مما يجعل رموز التسلسل مثل ; و&& و| مجرد نص عادي غير قابل للتنفيذ كأوامر.",
"هذا الفرق التقني البسيط (تجاوز Shell تمامًا) يقضي على فئة كاملة من ثغرات حقن الأوامر من جذورها، بدل محاولة فلترة كل رمز خطير يدويًا.",
`function unsafeExec(host) {
  return \`exec("ping -c 1 " + host)\`;
}`,
"اكتب دالة safeExecFile(host) تُعيد {command:'ping', args:['-c','1', host]} — أي تمرير host كمعامل منفصل وليس مدمجًا في نص أمر واحد.",
`function safeExecFile(host) {
  // أعد {command: 'ping', args: ['-c', '1', host]} بدل نص أمر مدمج
}
console.log(safeExecFile("127.0.0.1; whoami"));
`,
'return { command: "ping", args: ["-c", "1", host] };',
[RE('args:\\s*\\[\\s*["\']-c["\']\\s*,\\s*["\']1["\']\\s*,\\s*host\\s*\\]','','تمرير host كمعامل منفصل وليس نصًا مدمجًا')]),

BL(37,"قائمة بيضاء صارمة لمدخلات تُستخدم في أوامر",
"إن كان المدخل يُفترَض أن يكون قيمة محدودة (مثل اسم مضيف معروف مسبقًا)، تحقق منه مقابل قائمة بيضاء صريحة بدل قبول أي نص حر إطلاقًا.",
"القيمة الحقيقية للقائمة البيضاء هنا أنها ترفض حتى المحاولات التي 'لم تتوقعها' بعد؛ أي شيء خارج القائمة يُرفض تلقائيًا بغض النظر عن شكله.",
`const allowedHosts = ["127.0.0.1", "localhost", "192.168.1.1"];
function unsafeHostCheck(host) {
  return true;
}`,
"اكتب دالة safeHostCheck(host) تتحقق أن host موجود حرفيًا ضمن allowedHosts وإلا تُعيد false.",
`function safeHostCheck(host) {
  // تحقق أن host ضمن allowedHosts فقط
}
console.log(safeHostCheck("127.0.0.1; whoami"));
`,
'return allowedHosts.includes(host);',
[RE('allowedHosts\\.includes\\(\\s*host\\s*\\)','','التحقق من القائمة البيضاء الصارمة')]),

BL(38,"رفض أي مدخل يحتوي رموز تسلسل Shell معروفة",
"إن كان لا بد من قبول نص حر جزئيًا، ارفض المدخل بالكامل (لا تحاول 'تنظيفه') إن احتوى أيًا من الرموز الخطرة المعروفة مثل ; و& و| و$ و` و( و) و< و>.",
"الرفض الكامل للمدخل المشبوه أكثر أمانًا بكثير من محاولة 'إصلاحه' أو حذف الرموز الخطرة منه فقط، لأن هذا الإصلاح قد يفوت حالة لم تتوقعها.",
`function weakClean(input) {
  return input.replace(/;/g, "");
}`,
"اكتب دالة containsShellMetachar(input) تتحقق من وجود أي من الرموز الخطرة باستخدام regex واحد شامل، وتُعيد true إن وُجد أي منها.",
`function containsShellMetachar(input) {
  // تحقق من وجود أي رمز خطر باستخدام regex شامل يغطي ; & | $ ( )
}
console.log(containsShellMetachar("127.0.0.1 && whoami"));
`,
'return /[;&|$()<>]/.test(input);',
[RE('/\\[;&','','استخدام regex شامل للرموز الخطرة')]),

BL(39,"التحقق من صيغة عنوان IP قبل استخدامه في أمر",
"إن كان المدخل المتوقَّع تحديدًا عنوان IP، تحقق من صيغته بدقة قبل استخدامه إطلاقًا في أي أمر — هذا يرفض تلقائيًا أي محاولة حقن مهما كان شكلها.",
"التحقق الصارم من الصيغة المتوقَّعة تحديدًا استراتيجية قائمة بيضاء قوية جدًا حين يكون شكل المدخل المتوقَّع معروفًا ومحددًا بدقة.",
`function weakIpCheck(host) {
  return host.length > 0;
}`,
"اكتب دالة isValidIpFormat(host) تستخدم regex دقيق يتحقق من 4 مجموعات أرقام مفصولة بنقاط بالضبط، دون أي أحرف إضافية.",
`function isValidIpFormat(host) {
  // استخدم /^\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}$/ فقط
}
console.log(isValidIpFormat("127.0.0.1; whoami"));
`,
'return /^\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}$/.test(host);',
[RE('\\^\\\\d\\{1,3\\}','','استخدام نمط IP صارم بمرساة بداية'), RE('\\$/','','استخدام مرساة نهاية للنمط')]),

BL(40,"عدم بناء أوامر ديناميكية إطلاقًا حين يمكن تفاديها",
"أفضل دفاع في كثير من الحالات هو عدم بناء أمر Shell ديناميكي أصلًا؛ استخدم مكتبات ووظائف لغة البرمجة المباشرة حيثما أمكن ذلك بدل استدعاء أوامر خارجية.",
"تقليل الاعتماد على استدعاء أوامر نظام التشغيل الخارجية كليًا يقضي على فئة حقن الأوامر من الأساس في تلك الأجزاء من التطبيق، وهو الحل الأقوى الممكن.",
`function unsafePingViaShell(host) {
  return \`exec("ping -c 1 " + host)\`;
}`,
"اكتب دالة checkHostReachableSimulated(host) تحاكي فحص الوصول دون استدعاء أي أمر Shell، فقط تتحقق أن isValidIpFormat(host) صحيحة (افترض وجودها) ثم تُعيد {checked:true, host}.",
`function isValidIpFormat(host) { return /^\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}$/.test(host); }
function checkHostReachableSimulated(host) {
  // تحقق من الصيغة فقط دون استدعاء أي أمر Shell خارجي
}
console.log(checkHostReachableSimulated("127.0.0.1"));
`,
'if (!isValidIpFormat(host)) return { checked: false };\n  return { checked: true, host };',
[RE('isValidIpFormat\\(\\s*host\\s*\\)','','التحقق من الصيغة بدل تنفيذ أمر Shell')]),

BL(41,"استخدام Object.create(null) لكائنات بلا نموذج أولي",
"Object.create(null) تُنشئ كائنًا لا يرث من Object.prototype إطلاقًا؛ محاولة حقن __proto__ فيه لا تؤثر على أي كائن آخر في النظام لأنه لا يملك نموذجًا أوليًا مشتركًا من الأساس.",
"هذا النمط مثالي تحديدًا للكائنات المستخدَمة كخرائط (Maps) لتخزين بيانات مستخدم كمفاتيح، حيث يكون خطر تسميم النموذج الأولي مرتفعًا بطبيعة الاستخدام.",
`function unsafeMapCreation() {
  return {};
}`,
"اكتب دالة safeMapCreation() تُعيد Object.create(null) بدل {} العادية.",
`function safeMapCreation() {
  // استخدم Object.create(null) بدل {}
}
const safeMap = safeMapCreation();
console.log(safeMap.toString);
`,
'return Object.create(null);',
[RE('Object\\.create\\(\\s*null\\s*\\)','','استخدام Object.create(null)')]),

BL(42,"تجميد Object.prototype لمنع أي تعديل عليه",
"Object.freeze(Object.prototype) يمنع أي محاولة إضافة أو تعديل خصائص على النموذج الأولي الأساسي لكل الكائنات، مما يوقف تسميم النموذج الأولي من مصدره تمامًا مهما كانت طريقة الحقن.",
"هذا دفاع قوي جدًا على مستوى التطبيق بالكامل، لكن يجب تطبيقه بحذر شديد في بداية تشغيل التطبيق قبل أي كود آخر لضمان تفعيله دائمًا.",
`function deepMerge(target, source) {
  for (const key in source) {
    if (typeof source[key] === "object" && source[key] !== null) {
      if (!target[key]) target[key] = {};
      deepMerge(target[key], source[key]);
    } else {
      try { target[key] = source[key]; } catch(e) {}
    }
  }
  return target;
}
function beforeProtection() {
  const evil = JSON.parse('{"__proto__": {"hacked": true}}');
  deepMerge({}, evil);
  return {}.hacked;
}`,
"اكتب دالة applyProtection() تستدعي Object.freeze(Object.prototype)، ثم اختبر أن محاولة تسميم لاحقة عبر deepMerge + JSON.parse لا تنجح.",
`function deepMerge(target, source) {
  for (const key in source) {
    if (typeof source[key] === "object" && source[key] !== null) {
      if (!target[key]) target[key] = {};
      deepMerge(target[key], source[key]);
    } else {
      try { target[key] = source[key]; } catch(e) {}
    }
  }
  return target;
}
function applyProtection() {
  // جمّد Object.prototype لمنع أي تعديل مستقبلي
}
applyProtection();
const evil = JSON.parse('{"__proto__": {"hacked": true}}');
deepMerge({}, evil);
console.log({}.hacked);
`,
'Object.freeze(Object.prototype);',
[RE('Object\\.freeze\\(\\s*Object\\.prototype\\s*\\)','','تجميد Object.prototype كليًا')]),

BL(43,"التحقق من المفاتيح الخطرة قبل أي عملية دمج",
"قبل دمج أي كائن مصدر في كائن هدف، افحص كل مفتاح ورفض صراحة أي مفتاح يساوي __proto__ أو constructor أو prototype قبل تعيينه.",
"هذا الفحص الصريح بسيط وفعّال جدًا تحديدًا لأن أسماء هذه المفاتيح الخطرة معروفة ومحدودة العدد، بعكس محاولة حظر كل حقن ممكن بشكل عام.",
`function unsafeMerge(target, source) {
  for (const key in source) {
    target[key] = source[key];
  }
  return target;
}`,
"اكتب دالة safeMerge(target, source) تتخطى (continue) أي مفتاح ضمن ['__proto__','constructor','prototype'] أثناء الدمج.",
`const dangerousKeys = ["__proto__", "constructor", "prototype"];
function safeMerge(target, source) {
  for (const key in source) {
    // تخطَّ المفاتيح الخطرة
    target[key] = source[key];
  }
  return target;
}
console.log(safeMerge({}, { "__proto__": { isAdmin: true } }));
`,
'if (dangerousKeys.includes(key)) continue;',
[RE('dangerousKeys\\.includes\\(\\s*key\\s*\\)','','التحقق من المفتاح مقابل القائمة الخطرة')]),

BL(44,"استخدام Map بدل الكائن العادي لتخزين بيانات ديناميكية",
"Map لا تملك نموذجًا أوليًا مشتركًا بنفس طريقة الكائنات العادية فيما يخص المفاتيح المخزَّنة بداخلها؛ استخدامها بدل {} لتخزين بيانات مفاتيحها من مصدر خارجي غير موثوق يقضي على خطر تسميم النموذج الأولي كليًا لهذا الاستخدام.",
"map.set(key, value) وmap.get(key) يتعاملان مع أي مفتاح (حتى '__proto__') كنص عادي فحسب، دون أي تأثير خاص أو سحري على النموذج الأولي للنظام.",
`const unsafeStore = {};
function unsafeSet(key, value) { unsafeStore[key] = value; }`,
"اكتب safeStore كـ Map جديدة، ودالة safeSet(key, value) تستخدم safeStore.set() بدل التخزين في كائن عادي.",
`const safeStore = new Map();
function safeSet(key, value) {
  // استخدم safeStore.set() بدل كائن عادي
}
safeSet("__proto__", { isAdmin: true });
console.log(({}).isAdmin);
`,
'safeStore.set(key, value);',
[RE('safeStore\\.set\\(','','استخدام Map.set بدل كائن عادي')]),

BL(45,"فحص عودي (Recursive) للمفاتيح الخطرة في الدمج العميق",
"عند بناء دالة دمج عميق (Deep Merge)، طبّق فحص المفاتيح الخطرة في كل مستوى من التكرار العودي، وليس فقط في المستوى الأول من الكائن.",
"نسيان تطبيق الفحص داخل الاستدعاء العودي نفسه يترك الأبواب الخلفية مفتوحة تمامًا لتسميم عبر مستويات تداخل أعمق كما رأيت في وحدة الفريق الأحمر.",
`function unsafeDeepMerge(target, source) {
  for (const key in source) {
    if (typeof source[key] === "object" && source[key] !== null) {
      target[key] = target[key] || {};
      unsafeDeepMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}`,
"اكتب دالة safeDeepMerge(target, source) تتخطى المفاتيح الخطرة في كل مستوى (حتى داخل الاستدعاء العودي نفسه).",
`const dangerousKeys = ["__proto__", "constructor", "prototype"];
function safeDeepMerge(target, source) {
  for (const key in source) {
    // تخطَّ المفتاح الخطر عبر continue قبل أي معالجة أخرى
    if (typeof source[key] === "object" && source[key] !== null) {
      target[key] = target[key] || {};
      safeDeepMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}
console.log(safeDeepMerge({}, { settings: { "__proto__": { isAdmin: true } } }));
`,
'if (dangerousKeys.includes(key)) continue;',
[RE('dangerousKeys\\.includes\\(\\s*key\\s*\\)','','فحص المفتاح الخطر في كل مستوى بما فيه الاستدعاء العودي')]),

BL(46,"إزالة رموز CRLF من أي قيمة تُدرَج في ترويسة",
"قبل إدراج أي قيمة مستخدم في ترويسة HTTP، احذف رموز \\r و\\n منها تمامًا؛ لا وجود لسبب مشروع لوجود سطر جديد داخل قيمة ترويسة واحدة.",
"هذا الفحص البسيط يمنع كل تقنيات حقن CRLF التي رأيتها في وحدة الفريق الأحمر، بما فيها تقسيم الاستجابة الكامل.",
`function unsafeSetHeader(value) {
  return \`X-Custom-Header: \${value}\`;
}`,
"اكتب دالة safeSetHeader(value) تحذف \\r و\\n من value باستخدام replace مع regex قبل بنائها في الترويسة.",
`function safeSetHeader(value) {
  // احذف \\r و \\n من value أولًا
}
console.log(safeSetHeader("value\\r\\nX-Injected: true"));
`,
'const clean = value.replace(/[\\r\\n]/g, "");\n  return `X-Custom-Header: ${clean}`;',
[RE('replace\\(\\s*/\\[\\\\r\\\\n\\]/g','','حذف \\r و \\n من القيمة')]),

BL(47,"استخدام encodeURIComponent قبل إدراج القيمة في ترويسة",
"encodeURIComponent() تحوّل الأحرف الخاصة (بما فيها \\r و\\n) لصيغتها المُرمَّزة بالنسبة المئوية، مما يمنعها من أن تُفسَّر حرفيًا كفواصل ترويسات من قبل الخادم أو المتصفح.",
"هذا حل عام أوسع من مجرد حذف \\r\\n فقط؛ الترميز يحمي أيضًا من رموز أخرى قد تسبب مشاكل تحليل غير متوقعة في سياقات مختلفة.",
`function unsafeHeaderValue(value) {
  return \`X-Data: \${value}\`;
}`,
"اكتب دالة safeHeaderValue(value) تستخدم encodeURIComponent(value) قبل بناء الترويسة.",
`function safeHeaderValue(value) {
  // استخدم encodeURIComponent على value أولًا
}
console.log(safeHeaderValue("value\\r\\nLocation: http://evil.example"));
`,
'const encoded = encodeURIComponent(value);\n  return `X-Data: ${encoded}`;',
[RE('encodeURIComponent\\(\\s*value\\s*\\)','','استخدام encodeURIComponent على القيمة')]),

BL(48,"استخدام مكتبات HTTP الحديثة التي ترفض CRLF تلقائيًا",
"معظم أطر عمل الويب الحديثة ترفض تلقائيًا محاولات إدراج \\r أو \\n في قيم الترويسات وترفع استثناءً، طالما تُستخدم واجهاتها البرمجية الرسمية بدل بناء الترويسات كنص خام يدويًا.",
"استخدام واجهات المكتبة الرسمية بدل بناء نص استجابة HTTP خام بنفسك يمنحك هذه الحماية المدمجة تلقائيًا دون جهد إضافي.",
`function unsafeRawResponse(value) {
  return \`Header: \${value}\\r\\n\\r\\n<html>...</html>\`;
}`,
"اكتب دالة safeSetHeaderAPI(value) تحاكي واجهة setHeader آمنة: ترفض القيمة (تُعيد null) إن احتوت \\r أو \\n، وإلا تُعيدها كما هي.",
`function safeSetHeaderAPI(value) {
  // ارفض القيمة إن احتوت \\r أو \\n
}
console.log(safeSetHeaderAPI("value\\r\\n\\r\\n<html>Fake</html>"));
`,
'if (/[\\r\\n]/.test(value)) {\n    return null;\n  }\n  return value;',
[RE('\\[\\\\r\\\\n\\]/\\.test\\(\\s*value\\s*\\)','','رفض أي قيمة تحتوي \\r أو \\n')]),

BL(49,"عدم السماح بتعيين Set-Cookie من مدخل مستخدم مباشرة",
"قيم الكوكيز (خصوصًا معرّفات الجلسة) يجب أن تُولَّد دائمًا من جهة الخادم بعشوائية آمنة تشفيريًا، ولا يجب السماح لأي مدخل مستخدم بالتأثير على قيمة أو اسم كوكي Set-Cookie إطلاقًا.",
"هذا يمنع ليس فقط حقن CRLF لكوكيز مزيفة، بل أيضًا هجمات تثبيت الجلسة الأوسع التي قد تعتمد على أساليب أخرى غير CRLF أيضًا.",
`function unsafeCookieFromInput(userValue) {
  return \`Set-Cookie: session=\${userValue}\`;
}`,
"اكتب دالة generateServerSideSessionId() تُولّد معرّف جلسة عشوائيًا من جهة الخادم فقط (باستخدام Math.random كمحاكاة تعليمية)، دون أي مدخل من المستخدم إطلاقًا.",
`function generateServerSideSessionId() {
  // ولّد معرّفًا عشوائيًا من الخادم فقط، بدون أي مدخل مستخدم
}
console.log(generateServerSideSessionId());
`,
'return "sess_" + Math.random().toString(36).slice(2);',
[RE('Math\\.random\\(\\)','','توليد المعرّف من الخادم عشوائيًا دون أي مدخل مستخدم')]),

BL(50,"تعقيم يشمل الصيغ المُرمَّزة أيضًا وليس فقط الحرفية",
"دفاع كامل ضد CRLF يجب أن يرفض أو يُنظّف كلًا من \\r\\n الحرفية وصيغها المُرمَّزة بالنسبة المئوية (%0d %0a) معًا، بعد فك ترميز أي مدخل أولًا قبل الفحص، وليس قبل ذلك.",
"الفحص يجب أن يحدث دائمًا بعد فك أي ترميز محتمل وليس قبله، وإلا فإن القيمة المُرمَّزة تتجاوز الفحص بسهولة كما رأيت في دروس الفريق الأحمر.",
`function weakDecodedCheck(input) {
  return input.replace(/[\\r\\n]/g, "");
}`,
"اكتب دالة strongDecodedCheck(input) تفك ترميز input أولًا عبر decodeURIComponent، ثم تحذف \\r و\\n من الناتج.",
`function strongDecodedCheck(input) {
  // فك الترميز أولًا، ثم احذف \\r و \\n من الناتج
}
console.log(strongDecodedCheck("value%0d%0aX-Injected: true"));
`,
'const decoded = decodeURIComponent(input);\n  return decoded.replace(/[\\r\\n]/g, "");',
[RE('decodeURIComponent\\(\\s*input\\s*\\)','','فك الترميز أولًا قبل الفحص'), RE('replace\\(\\s*/\\[\\\\r\\\\n\\]/g','','حذف \\r و \\n بعد فك الترميز')]),

];

export { BLUE_CATEGORIES, blueCategoryOf, BLUE_LESSONS };
