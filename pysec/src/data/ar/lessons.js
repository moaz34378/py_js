import { moduleOf } from './modules.js';

/* ============ أداة بناء الدروس ============ */
function L(id, title, ex, im, ch, starter, hint, checks, expected){
  return {id, mod: moduleOf(id).id, title, ex, im, ch, starter, hint, checks, expected};
}
const RE = (src, flags, d) => ({r:new RegExp(src, flags||''), d});

/* ============ 70 درسًا ============ */
const LESSONS = [

/* ---------- الوحدة 1: أساسيات بايثون ---------- */
L(1,"المتغيرات والطباعة",
"المتغير حاوية لتخزين البيانات، وprint() تعرض القيم على الشاشة.",
"أنظمة الحماية تطبع سجلات الأحداث الأمنية باستمرار لتتبع كل ما يحدث في النظام.",
"أنشئ متغيرًا username بقيمة \"admin\" واطبع رسالة ترحيب تحتوي عليه باستخدام f-string.",
`username = "admin"
# اطبع رسالة ترحيب تحتوي على المتغير
`,
'print(f"Welcome, {username}")',
[RE('print\\(\\s*f["\']','','استخدام f-string داخل print'), RE('\\{username\\}','','تضمين {username} في النص')],
['Welcome, admin']),

L(2,"الأنواع الأساسية (str, int, float, bool)",
"بايثون تحدد نوع القيمة تلقائيًا: نص str، عدد صحيح int، عدد عشري float، منطقي bool.",
"معرفة النوع الصحيح ضرورية عند التحقق من صحة بيانات مدخلة من المستخدم لمنع أخطاء أمنية.",
"أنشئ متغير port بقيمة 443 واطبع نوعه باستخدام type().",
`port = 443
# اطبع نوع المتغير باستخدام type()
`,
'print(type(port))',
[RE('type\\(\\s*port\\s*\\)','','استخدام type(port)'), RE('print\\(','','استدعاء print')],
["<class 'int'>"]),

L(3,"العمليات الحسابية",
"بايثون تدعم +، -، *، /، //، %، ** لإجراء العمليات الحسابية.",
"تُستخدم العمليات الحسابية لحساب معدل الطلبات في تحليل حركة الشبكة واكتشاف الحمل غير الطبيعي.",
"لديك requests=1200 وduration=60. احسب المعدل rate = requests/duration واطبعه.",
`requests = 1200
duration = 60
# احسب المعدل واطبعه
`,
'rate = requests / duration\nprint(rate)',
[RE('requests\\s*/\\s*duration','','قسمة requests على duration'), RE('print\\(','','استدعاء print')],
['20.0']),

L(4,"الإدخال من المستخدم (مفهوم input)",
"الدالة input() تقرأ نصًا من المستخدم أثناء التشغيل. في بيئة المحاكاة نمثلها بمتغير جاهز.",
"كثير من أدوات الأمن تطلب من المحلل إدخال عنوان IP أو نطاق للفحص أثناء التشغيل.",
"لديك simulated_input يمثل قيمة قادمة من input(). خزّنها في user_ip واطبع رسالة تتضمنها.",
`simulated_input = "10.0.0.5"
user_ip = simulated_input  # في الواقع: input("Enter IP: ")
# اطبع رسالة تتضمن user_ip
`,
'print(f"Scanning {user_ip}...")',
[RE('print\\(\\s*f["\']','','استخدام f-string'), RE('\\{user_ip\\}','','تضمين {user_ip}')],
['Scanning 10.0.0.5...']),

L(5,"السلاسل النصية والـ Slicing",
"يمكن الوصول لأجزاء من النص باستخدام الفهرسة والتقطيع text[start:end].",
"تحليل السجلات الأمنية غالبًا يتطلب استخراج جزء معين من سطر نصي، مثل الطابع الزمني.",
"لديك log_line، استخرج أول 10 أحرف منه (الطابع الزمني) باستخدام slicing واطبعها.",
`log_line = "2026-08-05 Failed login attempt"
# استخرج أول 10 أحرف واطبعها
`,
'print(log_line[:10])',
[RE('log_line\\[\\s*:?\\s*0?\\s*:\\s*10\\s*\\]','','تقطيع log_line[:10]'), RE('print\\(','','استدعاء print')],
['2026-08-05']),

L(6,"f-strings المتقدمة",
"f-strings تسمح بدمج تعبيرات وعمليات مقارنة أو حسابية مباشرة داخل النص بين قوسين {}.",
"تنسيق رسائل تنبيه أمنية واضحة يسهّل على المحلل قراءتها بسرعة أثناء الحوادث.",
"لديك failed=15 وthreshold=10. اطبع رسالة تتضمن التعبير {failed > threshold} مباشرة داخل f-string.",
`failed = 15
threshold = 10
# اطبع رسالة تتضمن {failed > threshold} داخل f-string
`,
'print(f"Alert triggered: {failed > threshold}")',
[RE('f["\'][^"\']*\\{failed\\s*>\\s*threshold\\}','','تضمين المقارنة داخل f-string')],
['Alert triggered: True']),

L(7,"التحويل بين الأنواع (Casting)",
"يمكن تحويل القيم بين الأنواع باستخدام str()، int()، float().",
"بيانات السجلات غالبًا تصل كنصوص ويجب تحويلها لأرقام لإجراء مقارنات صحيحة.",
"لديك port_str=\"8080\" كنص. حوّله لعدد صحيح واطبع الناتج بعد إضافة 1 عليه.",
`port_str = "8080"
# حوّل القيمة لعدد صحيح واطبع الناتج بعد إضافة 1
`,
'print(int(port_str) + 1)',
[RE('int\\(\\s*port_str\\s*\\)','','تحويل port_str بـ int()'), RE('print\\(','','استدعاء print')],
['8081']),

L(8,"المقارنات والعوامل المنطقية",
"عوامل المقارنة (==, !=, >, <) وعوامل منطقية (and, or, not) تُستخدم لبناء شروط مركبة.",
"قواعد جدار الحماية غالبًا تجمع عدة شروط معًا لتحديد ما إذا كانت الحزمة مسموحة أم لا.",
"لديك port=22 وprotocol=\"TCP\". اطبع نتيجة الشرط المركب: port==22 and protocol==\"TCP\".",
`port = 22
protocol = "TCP"
# اطبع نتيجة الشرط المركب
`,
'print(port == 22 and protocol == "TCP")',
[RE('port\\s*==\\s*22','','مقارنة port==22'), RE('and','','استخدام and'), RE('print\\(','','استدعاء print')],
['True']),

L(9,"جملة الشرط if",
"الجملة if تنفذ كتلة كود فقط إذا كان الشرط صحيحًا (True).",
"أول خطوة في أي منطق حماية هي التحقق الشرطي، مثل: هل عدد المحاولات تجاوز الحد المسموح؟",
"تحقق إذا كانت attempts أكبر من 3، واطبع \"Blocked\" في هذه الحالة فقط.",
`attempts = 5
# اكتب شرط if لطباعة "Blocked" إذا كانت attempts > 3
`,
'if attempts > 3:\n    print("Blocked")',
[RE('if\\s+attempts\\s*>\\s*3','','شرط attempts>3'), RE('print\\(','','استدعاء print')],
['Blocked']),

L(10,"if / elif / else",
"يمكن ربط عدة شروط متتالية باستخدام elif، مع else كحالة افتراضية أخيرة.",
"تصنيف مستوى خطورة التنبيهات الأمنية (منخفض/متوسط/عالي) يعتمد على هذا المنطق مباشرة.",
"صنّف severity_score إلى \"High\" إذا >=8، \"Medium\" إذا >=4، وإلا \"Low\"، واطبع النتيجة.",
`severity_score = 6
# اكتب سلسلة if/elif/else وتطبع التصنيف المناسب
`,
'if severity_score >= 8:\n    print("High")\nelif severity_score >= 4:\n    print("Medium")\nelse:\n    print("Low")',
[RE('if\\s+severity_score\\s*>=\\s*8','','شرط if الأول'), RE('elif\\s+severity_score\\s*>=\\s*4','','شرط elif'), RE('else\\s*:','','حالة else')],
['Medium']),

L(11,"الحلقة while",
"حلقة while تكرر تنفيذ كتلة كود طالما الشرط صحيح.",
"تُستخدم لمحاكاة محاولات تسجيل الدخول المتكررة حتى الوصول لحد معين.",
"اكتب حلقة while تطبع رقم كل محاولة تنازليًا بدءًا من attempts=3 حتى الصفر.",
`attempts = 3
# اكتب حلقة while تعد تنازليًا وتطبع رقم كل محاولة
`,
'while attempts > 0:\n    print(attempts)\n    attempts -= 1',
[RE('while\\s+attempts\\s*>\\s*0','','شرط الحلقة'), RE('attempts\\s*(?:-=\\s*1|=\\s*attempts\\s*-\\s*1)','','إنقاص العداد'), RE('print\\(','','طباعة داخل الحلقة')],
['3','2','1']),

L(12,"الحلقة for مع range",
"for مع range(start, end) تكرر كتلة كود لعدد محدد من المرات.",
"أساس أي عملية مسح متكرر (Scanning Loop) على نطاق من القيم مثل المنافذ أو المحاولات.",
"اطبع الأرقام من 1 إلى 5 باستخدام for وrange.",
`# اكتب حلقة for تطبع الأرقام من 1 إلى 5
`,
'for i in range(1, 6):\n    print(i)',
[RE('for\\s+\\w+\\s+in\\s+range\\(\\s*1\\s*,\\s*6\\s*\\)','','حلقة for range(1,6)'), RE('print\\(','','طباعة i')],
['1','2','3','4','5']),

L(13,"break و continue",
"break تُنهي الحلقة فورًا، وcontinue تتخطى بقية الكود وتنتقل للتكرار التالي.",
"عند العثور على أول منفذ مفتوح خطير أثناء الفحص يمكن إيقاف المسح فورًا باستخدام break لتوفير الوقت.",
"امسح الأرقام من 1 إلى 10، واطبع كل رقم لكن أوقف الحلقة فور الوصول للرقم 7.",
`for i in range(1, 11):
    print(i)
    # أوقف الحلقة عند i == 7
`,
'if i == 7:\n    break',
[RE('if\\s+i\\s*==\\s*7','','شرط i==7'), RE('break','','استخدام break')],
['1','2','3','4','5','6','7']),

L(14,"القوائم Lists",
"القائمة list هي مجموعة مرتبة وقابلة للتعديل من القيم، تُنشأ بالأقواس المربعة [].",
"قوائم عناوين IP المشبوهة أو المنافذ المفتوحة هي هيكل بيانات أساسي في أدوات الأمن.",
"لديك suspicious_ips بها 3 عناوين. أضف عنوانًا رابعًا \"10.0.0.4\" باستخدام append() ثم اطبع القائمة.",
`suspicious_ips = ["10.0.0.1", "10.0.0.2", "10.0.0.3"]
# أضف "10.0.0.4" باستخدام append() ثم اطبع القائمة
`,
'suspicious_ips.append("10.0.0.4")\nprint(suspicious_ips)',
[RE('\\.append\\(','','استخدام append'), RE('print\\(\\s*suspicious_ips\\s*\\)','','طباعة القائمة كاملة')],
["['10.0.0.1', '10.0.0.2', '10.0.0.3', '10.0.0.4']"]),

L(15,"القواميس Dict",
"القاموس dict يخزن بيانات على شكل أزواج مفتاح-قيمة {key: value}.",
"تُستخدم القواميس لتمثيل بيانات منظمة مثل سجل حدث أمني كامل (IP، النوع، الوقت).",
"لديك event بمفاتيح ip وtype وtime. اطبع قيمة المفتاح type فقط.",
`event = {"ip": "192.168.1.1", "type": "Port Scan", "time": "10:45"}
# اطبع قيمة المفتاح type فقط
`,
'print(event["type"])',
[RE('event\\[\\s*["\']type["\']\\s*\\]','','الوصول للمفتاح type'), RE('print\\(','','استدعاء print')],
['Port Scan']),

/* ---------- الوحدة 2: تركيبات متقدمة ---------- */
L(16,"Tuples",
"tuple مثل القائمة لكنها غير قابلة للتعديل (immutable) بعد إنشائها، وتُنشأ بالأقواس ().",
"تُستخدم لتمثيل بيانات ثابتة لا يجب تغييرها، مثل زوج (IP, Port) في سجل اتصال.",
"أنشئ tuple باسم connection يحتوي (\"192.168.1.5\", 443) واطبعه.",
`# أنشئ tuple باسم connection يحتوي IP و Port ثم اطبعه
`,
'connection = ("192.168.1.5", 443)\nprint(connection)',
[RE('connection\\s*=\\s*\\(','','إنشاء tuple باسم connection'), RE('print\\(\\s*connection\\s*\\)','','طباعة connection')],
["('192.168.1.5', 443)"]),

L(17,"Sets",
"set هي مجموعة غير مرتبة من القيم الفريدة (بدون تكرار)، تُنشأ بـ set().",
"تُستخدم لإزالة عناوين IP المكررة تلقائيًا من قائمة سجلات كبيرة.",
"لديك ips بها تكرار. حوّلها لـ set لإزالة التكرار واطبع النتيجة.",
`ips = ["10.0.0.1", "10.0.0.2", "10.0.0.1", "10.0.0.3"]
# حوّل القائمة إلى set واطبعها
`,
'unique_ips = set(ips)\nprint(unique_ips)',
[RE('set\\(\\s*ips\\s*\\)','','تحويل ips إلى set'), RE('print\\(','','طباعة النتيجة')],
["{'10.0.0.1', '10.0.0.2', '10.0.0.3'}"]),

L(18,"List Comprehension",
"طريقة مختصرة لإنشاء قائمة جديدة من قائمة موجودة في سطر واحد: [expr for x in list if cond].",
"تُستخدم لتصفية قوائم كبيرة من المنافذ أو العناوين بسرعة وبكود مختصر واحترافي.",
"لديك ports. أنشئ قائمة open_high تحتوي فقط المنافذ الأكبر من 1000 باستخدام list comprehension.",
`ports = [21, 22, 80, 1433, 3306, 8080]
# أنشئ open_high بالمنافذ الأكبر من 1000 فقط ثم اطبعها
`,
'open_high = [p for p in ports if p > 1000]\nprint(open_high)',
[RE('\\[\\s*\\w+\\s+for\\s+\\w+\\s+in\\s+ports\\s+if\\s+\\w+\\s*>\\s*1000\\s*\\]','','list comprehension صحيحة'), RE('print\\(','','طباعة النتيجة')],
['[1433, 3306, 8080]']),

L(19,"الدوال def والمعاملات",
"الدالة def تُعرَّف مرة وتُستدعى عدة مرات، وتقبل مدخلات تسمى parameters.",
"أدوات الأمن الاحترافية تُبنى كدوال قابلة لإعادة الاستخدام بدل تكرار نفس الكود.",
"عرّف دالة is_valid_port(port) تُرجع True إذا كان port بين 0 و65535، ثم اطبع نتيجتها لـ 70000.",
`def is_valid_port(port):
    # أعد True إذا كان 0 <= port <= 65535
    pass

print(is_valid_port(70000))
`,
'return 0 <= port <= 65535',
[RE('def\\s+is_valid_port\\(','','تعريف الدالة'), RE('return','','استخدام return'), RE('print\\(\\s*is_valid_port\\(','','استدعاء الدالة داخل print')],
['False']),

L(20,"قيم الإرجاع return",
"return تُعيد قيمة من الدالة لتُستخدم خارجها، وبدونها تُعيد الدالة None تلقائيًا.",
"دوال تحليل الأمان يجب أن تُعيد نتيجة واضحة ليستخدمها باقي النظام في اتخاذ القرار.",
"عدّل classify_risk(score) لتُعيد \"High\" إذا score>=7 وإلا \"Low\"، ثم اطبع classify_risk(9).",
`def classify_risk(score):
    # استخدم return لإرجاع "High" أو "Low"
    pass

print(classify_risk(9))
`,
'return "High" if score >= 7 else "Low"',
[RE('def\\s+classify_risk\\(','','تعريف الدالة'), RE('return','','استخدام return'), RE('print\\(','','طباعة النتيجة')],
['High']),

L(21,"القيم الافتراضية Default Arguments",
"يمكن إعطاء parameter قيمة افتراضية تُستخدم إن لم يمررها المستدعي.",
"دالة فحص يمكن أن تستخدم منفذًا افتراضيًا (مثل 443) إن لم يحدد المستخدم غير ذلك.",
"عرّف scan(host, port=443) تطبع رسالة فحص، واستدعِها مرة بدون تمرير port.",
`def scan(host, port=443):
    print(f"Scanning {host}:{port}")

# استدعِ الدالة بدون تمرير port
`,
'scan("10.0.0.1")',
[RE('def\\s+scan\\(\\s*host\\s*,\\s*port\\s*=\\s*443\\s*\\)','','تعريف الدالة بقيمة افتراضية'), RE('scan\\(\\s*["\'][^"\']*["\']\\s*\\)','','استدعاء scan بوسيط واحد فقط')],
['Scanning 10.0.0.1:443']),

L(22,"*args و **kwargs",
"*args تجمع أي عدد من المدخلات في tuple، وkwargs تجمعها في dict بأسماء.",
"تُستخدم في دوال تسجيل الأحداث المرنة التي تقبل عددًا متغيرًا من التفاصيل الإضافية.",
"عرّف log_event(*details) تطبع كل عنصر في details على سطر منفصل، ثم استدعِها بثلاث قيم.",
`def log_event(*details):
    # اطبع كل عنصر في details باستخدام حلقة for
    pass

log_event("Login", "Failed", "10.0.0.1")
`,
'for d in details:\n    print(d)',
[RE('def\\s+log_event\\(\\s*\\*details\\s*\\)','','تعريف الدالة بـ *args'), RE('for\\s+\\w+\\s+in\\s+details','','حلقة على details')],
['Login','Failed','10.0.0.1']),

L(23,"الاستدعاء الذاتي Recursion",
"الدالة العودية تستدعي نفسها لحل مسألة أصغر تدريجيًا حتى تصل لحالة أساس.",
"بعض خوارزميات تتبع مسار هجوم عبر أنظمة متصلة تُبنى بمنطق عودي مشابه لهذا.",
"أكمل countdown(n) العودية: تطبع n ثم تستدعي نفسها بـ n-1 حتى تصل للصفر.",
`def countdown(n):
    if n <= 0:
        print("Done")
        return
    print(n)
    # استدعِ الدالة نفسها بـ n-1

countdown(3)
`,
'countdown(n - 1)',
[RE('def\\s+countdown\\(','','تعريف الدالة'), RE('countdown\\(\\s*n\\s*-\\s*1\\s*\\)','','الاستدعاء الذاتي بـ n-1')],
['3','2','1','Done']),

L(24,"الدوال المصغّرة lambda",
"lambda هي دالة مصغّرة بدون اسم تُكتب في سطر واحد: lambda args: expression.",
"تُستخدم غالبًا كمعيار فرز سريع، مثل ترتيب التنبيهات الأمنية حسب درجة الخطورة.",
"اكتب lambda باسم square تحسب مربع رقم، ثم اطبع square(5).",
`# عرّف lambda باسم square تحسب مربع الرقم

print(square(5))
`,
'square = lambda x: x * x',
[RE('square\\s*=\\s*lambda','','تعريف lambda'), RE('print\\(\\s*square\\(','','استدعاء square داخل print')],
['25']),

L(25,"map و filter",
"map() تطبّق دالة على كل عنصر في قائمة، وfilter() تُبقي فقط العناصر التي تحقق شرطًا.",
"تُستخدم لمعالجة قوائم ضخمة من سجلات الشبكة بسرعة دون حلقات صريحة.",
"لديك ports. استخدم filter مع lambda لإبقاء المنافذ الأكبر من 1024 فقط، ثم اطبع القائمة بعد list().",
`ports = [21, 22, 2048, 80, 8080]
# استخدم filter مع lambda لإبقاء المنافذ > 1024
`,
'result = list(filter(lambda p: p > 1024, ports))\nprint(result)',
[RE('filter\\(','','استخدام filter'), RE('lambda','','استخدام lambda'), RE('print\\(','','طباعة النتيجة')],
['[2048, 8080]']),

L(26,"معالجة الأخطاء try/except",
"try/except تسمح بمعالجة الأخطاء بدل توقف البرنامج بالكامل عند حدوث مشكلة.",
"أدوات الأمن يجب ألا تتوقف عند بيانات غير متوقعة في السجلات، بل تتعامل معها بأمان.",
"لديك port_str=\"abc\" (قيمة غير رقمية). حاول تحويلها لعدد داخل try، واطبع \"Invalid port\" داخل except.",
`port_str = "abc"
# استخدم try/except لتحويل القيمة والتعامل مع الخطأ
`,
'try:\n    print(int(port_str))\nexcept ValueError:\n    print("Invalid port")',
[RE('try\\s*:','','استخدام try'), RE('except','','استخدام except'), RE('int\\(\\s*port_str\\s*\\)','','محاولة تحويل port_str')],
['Invalid port']),

L(27,"الاستثناءات المخصصة",
"يمكن إنشاء استثناء مخصص عبر وراثة Exception لتمثيل خطأ خاص بمنطق برنامجك.",
"أدوات الأمن الاحترافية تُنشئ أخطاء مخصصة مثل InvalidIPError لتمييزها عن الأخطاء العامة.",
"عرّف كلاس InvalidIPError يرث من Exception، واستخدمه في raise إذا كانت ip فارغة.",
`class InvalidIPError(Exception):
    pass

ip = ""
# ارفع InvalidIPError إذا كانت ip فارغة باستخدام raise
`,
'if not ip:\n    raise InvalidIPError("IP is empty")',
[RE('class\\s+InvalidIPError\\(\\s*Exception\\s*\\)','','تعريف الاستثناء المخصص'), RE('raise\\s+InvalidIPError','','رفع الاستثناء')],
['⚠ Traceback: InvalidIPError: IP is empty']),

L(28,"قراءة الملفات (File Reading)",
"يمكن قراءة محتوى ملف باستخدام open(filename, \"r\") مع with لإغلاقه تلقائيًا.",
"سجلات الأمان (Log files) غالبًا تُخزَّن في ملفات نصية يجب قراءتها وتحليلها برمجيًا.",
"لديك file_content يمثل محتوى ملف سجل (محاكاة). اطبع عدد أسطره باستخدام split(\"\\n\") وlen().",
`file_content = "Login OK\\nLogin Failed\\nLogin Failed"
# اطبع عدد الأسطر في file_content
`,
'print(len(file_content.split("\\n")))',
[RE("\\.split\\(\\s*[\"']\\\\n[\"']\\s*\\)",'','تقسيم النص بالأسطر'), RE('len\\(','','استخدام len'), RE('print\\(','','استدعاء print')],
['3']),

L(29,"كتابة الملفات (File Writing)",
"يمكن الكتابة إلى ملف باستخدام open(filename, \"w\") ثم file.write(نص).",
"تسجيل الأحداث الأمنية في ملف دائم يسمح بمراجعتها لاحقًا خلال التحقيقات الجنائية الرقمية.",
"لديك report كنص. اطبع رسالة تؤكد أنه سيُكتب لملف report.txt، تتضمن محتوى report.",
`report = "Scan complete: 0 threats found"
# اطبع رسالة تؤكد الكتابة تتضمن report
`,
'print(f"Writing to report.txt: {report}")',
[RE('print\\(\\s*f["\']','','استخدام f-string'), RE('\\{report\\}','','تضمين المتغير report')],
['Writing to report.txt: Scan complete: 0 threats found']),

L(30,"الوحدات والاستيراد import",
"import تسمح باستخدام كود موجود في ملفات أو مكتبات أخرى داخل برنامجك الحالي.",
"كل أداة أمن سيبراني احترافية تعتمد على مكتبات جاهزة بدل إعادة كتابة كل شيء من الصفر.",
"استورد math واستخدم math.sqrt() لحساب الجذر التربيعي لعدد المحاولات attempts=169.",
`attempts = 169
# استورد مكتبة math واحسب الجذر التربيعي لـ attempts
`,
'import math\nprint(math.sqrt(attempts))',
[RE('import\\s+math','','استيراد math'), RE('math\\.sqrt\\(','','استخدام math.sqrt'), RE('print\\(','','استدعاء print')],
['13.0']),

/* ---------- الوحدة 3: OOP ---------- */
L(31,"الكلاسات والكائنات",
"الكلاس هو قالب لإنشاء كائنات (objects) تحمل بيانات وسلوكيات مشتركة.",
"أنظمة الأمن الكبيرة تُنمذج كل جهاز أو مستخدم ككائن له خصائص وصلاحيات محددة.",
"عرّف كلاس Device فارغ، ثم أنشئ منه كائن باسم firewall واطبع نوعه باستخدام type().",
`class Device:
    pass

# أنشئ كائن باسم firewall من Device واطبع نوعه
`,
'firewall = Device()\nprint(type(firewall))',
[RE('class\\s+Device','','تعريف الكلاس'), RE('firewall\\s*=\\s*Device\\(\\)','','إنشاء الكائن'), RE('print\\(','','طباعة النوع')],
["<class '__main__.Device'>"]),

L(32,"الدالة البانية __init__",
"الدالة __init__ تُستدعى تلقائيًا عند إنشاء كائن جديد لتهيئة بياناته الأولية.",
"كل جهاز في نظام الحماية يحتاج بيانات أولية مثل عنوانه عند تسجيله في النظام.",
"أضف __init__ لكلاس Device يستقبل ip ويخزنه في self.ip، ثم أنشئ كائنًا واطبع d.ip.",
`class Device:
    def __init__(self, ip):
        # خزّن ip في self.ip
        pass

d = Device("192.168.1.10")
print(d.ip)
`,
'self.ip = ip',
[RE('def\\s+__init__\\(\\s*self\\s*,\\s*ip\\s*\\)','','تعريف __init__'), RE('self\\.ip\\s*=\\s*ip','','تخزين القيمة في self.ip')],
['192.168.1.10']),

L(33,"الدوال داخل الكلاس Methods",
"الدوال المُعرَّفة داخل الكلاس تُسمى methods، وتعمل على بيانات الكائن عبر self.",
"يمكن لكائن Device أن يحتوي على دالة تفحص حالته الأمنية بنفسه.",
"أضف method باسم is_secure للكلاس Device تُرجع True إذا self.ip يبدأ بـ \"10.\"، ثم اطبع النتيجة.",
`class Device:
    def __init__(self, ip):
        self.ip = ip
    def is_secure(self):
        # أعد True إذا self.ip يبدأ بـ "10."
        pass

d = Device("10.0.0.5")
print(d.is_secure())
`,
'return self.ip.startswith("10.")',
[RE('def\\s+is_secure\\(\\s*self\\s*\\)','','تعريف is_secure'), RE('startswith\\(','','استخدام startswith'), RE('return','','استخدام return')],
['True']),

L(34,"الوراثة Inheritance",
"الوراثة تسمح لكلاس فرعي باستخدام خصائص ودوال كلاس أساسي دون إعادة كتابتها.",
"يمكن بناء كلاس Firewall يرث كل خصائص Device العامة ويضيف سلوكًا أمنيًا خاصًا به.",
"أنشئ كلاس Firewall يرث من Device، وأضف له method باسم block تطبع \"Blocking traffic\".",
`class Device:
    def __init__(self, ip):
        self.ip = ip

class Firewall(Device):
    # أضف method باسم block تطبع "Blocking traffic"
    pass

f = Firewall("10.0.0.1")
f.block()
`,
'def block(self):\n    print("Blocking traffic")',
[RE('class\\s+Firewall\\(\\s*Device\\s*\\)','','وراثة Firewall من Device'), RE('def\\s+block\\(\\s*self\\s*\\)','','تعريف block')],
['Blocking traffic']),

L(35,"الخصوصية Encapsulation",
"الخصوصية تُطبَّق بوضع شرطة سفلية مزدوجة __ قبل اسم الخاصية لمنع الوصول المباشر لها.",
"كلمات المرور وبيانات الاعتماد الحساسة يجب حمايتها داخل الكائن ومنع الوصول العشوائي لها.",
"خزّن كلمة المرور في self.__password، وأضف method باسم check تقارنها بقيمة مُمرَّرة.",
`class Account:
    def __init__(self, password):
        self.__password = password
    def check(self, value):
        # قارن value مع self.__password وأعد النتيجة
        pass

a = Account("Secret123")
print(a.check("wrong"))
`,
'return value == self.__password',
[RE('self\\.__password','','استخدام self.__password'), RE('def\\s+check\\(','','تعريف check'), RE('return','','استخدام return')],
['False']),

L(36,"تعدد الأشكال Polymorphism",
"تعدد الأشكال يسمح لكلاسات مختلفة بتعريف نفس اسم الدالة بسلوك مختلف لكل منها.",
"أنظمة الأمن قد تحتوي أجهزة مختلفة لكل منها دالة alert() بسلوك مختلف حسب نوعها.",
"عرّف كلاسي Router وFirewall لكل منهما method alert() برسالة مختلفة، ثم استدعِهما بحلقة for.",
`class Router:
    def alert(self):
        print("Router: traffic spike detected")

class Firewall:
    # أضف method alert() تطبع رسالة خاصة بالـ Firewall
    pass

devices = [Router(), Firewall()]
for d in devices:
    d.alert()
`,
'def alert(self):\n    print("Firewall: suspicious packet blocked")',
[RE('def\\s+alert\\(\\s*self\\s*\\)','','تعريف alert في Firewall'), RE('for\\s+\\w+\\s+in\\s+devices','','الحلقة على devices')],
['Router: traffic spike detected','Firewall: suspicious packet blocked']),

L(37,"الدوال الخاصة __str__",
"الدالة __str__ تحدد كيف يظهر الكائن عند طباعته مباشرة باستخدام print().",
"طباعة كائن تنبيه أمني بشكل مقروء ومنسق يسهّل على الفريق فهم الحادثة بسرعة.",
"أضف __str__ لكلاس Alert يُرجع f\"[ALERT] {self.message}\"، ثم اطبع الكائن مباشرة.",
`class Alert:
    def __init__(self, message):
        self.message = message
    # أضف __str__ تُرجع f"[ALERT] {self.message}"

a = Alert("Malware detected")
print(a)
`,
'def __str__(self):\n    return f"[ALERT] {self.message}"',
[RE('def\\s+__str__\\(\\s*self\\s*\\)','','تعريف __str__'), RE('return\\s+f["\']','','إرجاع نص منسق')],
['[ALERT] Malware detected']),

L(38,"@staticmethod",
"@staticmethod تُعرّف دالة تنتمي للكلاس دون الحاجة لكائن أو الوصول لـ self.",
"دوال مساعدة عامة مثل التحقق من صيغة عنوان IP لا تحتاج لبيانات كائن محدد.",
"أضف @staticmethod باسم is_valid_ip للكلاس IPTool تتحقق أن عدد النقاط في ip يساوي 3.",
`class IPTool:
    @staticmethod
    def is_valid_ip(ip):
        # أعد True إذا عدد النقاط في ip يساوي 3
        pass

print(IPTool.is_valid_ip("192.168.1.1"))
`,
'return ip.count(".") == 3',
[RE('@staticmethod','','استخدام @staticmethod'), RE('ip\\.count\\(\\s*["\']\\.["\']\\s*\\)','','عدّ النقاط في ip')],
['True']),

L(39,"تنظيم المشروع بالوحدات",
"تقسيم الكود إلى دوال أو وحدات منفصلة يجعل المشروع منظمًا وسهل الصيانة.",
"أدوات الأمن الاحترافية تُقسَّم إلى وحدات منفصلة: وحدة للفحص، ووحدة للتقارير.",
"لديك scan_module() وreport_module()، استدعِهما بالترتيب الصحيح لمحاكاة تدفق برنامج منظم.",
`def scan_module():
    print("Scanning...")

def report_module():
    print("Generating report...")

# استدعِ الدالتين بالترتيب الصحيح
`,
'scan_module()\nreport_module()',
[RE('scan_module\\(\\)','','استدعاء scan_module'), RE('report_module\\(\\)','','استدعاء report_module')],
['Scanning...','Generating report...']),

L(40,"اختبار الكود بـ assert",
"جملة assert تتحقق من صحة شرط معين، وتوقف البرنامج بخطأ واضح إذا كان خاطئًا.",
"قبل نشر أداة أمنية يجب اختبار كل دالة للتأكد أنها تعمل بشكل صحيح ولا تحتوي ثغرات منطقية.",
"اكتب assert يتحقق أن classify(5) تُرجع \"Low\" دون ظهور أي خطأ.",
`def classify(score):
    return "Low" if score < 7 else "High"

# اكتب assert للتحقق من أن classify(5) == "Low"
`,
'assert classify(5) == "Low"',
[RE('assert\\s+classify\\(\\s*5\\s*\\)\\s*==\\s*["\']Low["\']','','جملة assert صحيحة')],
['✅ Assertion passed (no error raised)']),

/* ---------- الوحدة 4: مكتبات وأدوات ---------- */
L(41,"مكتبة os",
"مكتبة os توفر أدوات للتعامل مع نظام التشغيل مثل المسارات والملفات.",
"أدوات الأمن تحتاج للتحقق من وجود ملفات حساسة أو مسارات نظام مشبوهة.",
"استورد os واستخدم os.path.exists() للتحقق من وجود المسار \"/etc/passwd\" واطبع النتيجة.",
`import os
path = "/etc/passwd"
# استخدم os.path.exists(path) واطبع النتيجة
`,
'print(os.path.exists(path))',
[RE('import\\s+os','','استيراد os'), RE('os\\.path\\.exists\\(','','استخدام os.path.exists')],
['True']),

L(42,"مكتبة sys وargv",
"مكتبة sys توفر وصولًا لمعطيات النظام مثل sys.argv التي تحمل الوسائط الممررة عند التشغيل.",
"أدوات الأمن السطرية مثل ماسحات الشبكة تعتمد على sys.argv لتحديد الهدف مثل عنوان IP.",
"استورد sys واطبع رسالة توضح استخدام sys.argv (محاكاة).",
`import sys
# اطبع رسالة تُظهر استخدام sys.argv
`,
'print(f"Args: {sys.argv}")',
[RE('import\\s+sys','','استيراد sys'), RE('sys\\.argv','','استخدام sys.argv')],
["Args: ['pysec_tool.py']"]),

L(43,"مكتبة datetime",
"مكتبة datetime تتعامل مع التواريخ والأوقات، وdatetime.now() تُعيد الوقت الحالي.",
"كل حدث أمني يجب أن يُسجَّل بطابع زمني دقيق لمعرفة ترتيب الأحداث أثناء التحقيق.",
"استورد datetime واطبع الوقت الحالي باستخدام datetime.datetime.now().",
`import datetime
# اطبع الوقت الحالي
`,
'print(datetime.datetime.now())',
[RE('import\\s+datetime','','استيراد datetime'), RE('datetime\\.now\\(\\)','','استخدام datetime.now()')],
['2026-08-05 12:00:00.000000']),

L(44,"مكتبة random",
"مكتبة random تُولّد قيمًا عشوائية، مثل random.randint(a,b) لعدد صحيح عشوائي بين a وb.",
"تُستخدم لتوليد رموز أمان مؤقتة (Tokens) أو لمحاكاة بيانات اختبار لأدوات الحماية.",
"استورد random واطبع رقمًا عشوائيًا بين 1000 و9999 يمثل رمز تحقق (OTP).",
`import random
# اطبع رقمًا عشوائيًا بين 1000 و9999
`,
'print(random.randint(1000, 9999))',
[RE('import\\s+random','','استيراد random'), RE('random\\.randint\\(\\s*1000\\s*,\\s*9999\\s*\\)','','استخدام randint بالنطاق الصحيح')],
['4827  (رقم عشوائي يتغير في كل تشغيل)']),

L(45,"مكتبة re الأساسية",
"مكتبة re تتعامل مع التعابير النمطية (Regex) لمطابقة الأنماط داخل النصوص.",
"التعابير النمطية هي الأداة الأساسية للبحث عن أنماط مشبوهة داخل كميات ضخمة من السجلات.",
"استورد re واستخدم re.search() للتحقق من وجود كلمة \"Failed\" داخل log_line.",
`import re
log_line = "10:45 Failed login from 10.0.0.5"
# استخدم re.search للتحقق من وجود "Failed"
`,
'print(re.search("Failed", log_line))',
[RE('import\\s+re','','استيراد re'), RE('re\\.search\\(','','استخدام re.search')],
['<re.Match object; span=(6, 12), match=\'Failed\'>']),

L(46,"تحليل السجلات باستخدام re",
"يمكن استخدام أنماط جاهزة مثل \\d+ لمطابقة الأرقام لاستخراج بيانات محددة من نص.",
"استخراج أرقام مثل رمز الخطأ أو عدد المحاولات من سطر سجل نصي يسهّل الأتمتة الأمنية.",
"استخدم re.findall(r\"\\d+\", log_line) لاستخراج كل الأرقام من log_line واطبعها.",
`import re
log_line = "User ID 4521 failed 3 times"
# استخرج كل الأرقام من log_line باستخدام re.findall
`,
'print(re.findall(r"\\d+", log_line))',
[RE('re\\.findall\\(\\s*r?["\']\\\\d\\+["\']','','استخدام re.findall بالنمط الصحيح')],
["['4521', '3']"]),

L(47,"التعامل مع JSON",
"مكتبة json تحوّل بين نصوص JSON وقواميس بايثون عبر json.loads() وjson.dumps().",
"كثير من أنظمة SIEM وواجهات برمجة الأمن تتبادل البيانات بصيغة JSON.",
"حوّل json_text إلى قاموس باستخدام json.loads()، ثم اطبع قيمة المفتاح \"ip\".",
`import json
json_text = '{"ip": "10.0.0.9", "status": "blocked"}'
# حوّل json_text لقاموس واطبع قيمة "ip"
`,
'data = json.loads(json_text)\nprint(data["ip"])',
[RE('import\\s+json','','استيراد json'), RE('json\\.loads\\(','','استخدام json.loads'), RE('\\[\\s*["\']ip["\']\\s*\\]','','الوصول للمفتاح ip')],
['10.0.0.9']),

L(48,"مفهوم مكتبة requests",
"مكتبة requests تُستخدم لإرسال طلبات HTTP، وresponse.status_code يُظهر نتيجة الطلب (200 يعني نجاح).",
"أدوات فحص المواقع الأمنية تتحقق من رموز الاستجابة لمعرفة إن كان الموقع يعمل أو محجوبًا.",
"لديك status_code=200 (محاكاة). اطبع \"OK\" إذا كانت القيمة 200 وإلا \"Error\".",
`status_code = 200
# اكتب شرط if/else يطبع "OK" أو "Error" حسب status_code
`,
'if status_code == 200:\n    print("OK")\nelse:\n    print("Error")',
[RE('if\\s+status_code\\s*==\\s*200','','شرط status_code==200'), RE('else\\s*:','','حالة else')],
['OK']),

L(49,"مفهوم Threading",
"Threading يسمح بتنفيذ عدة مهام في نفس الوقت تقريبًا بدلًا من التنفيذ المتتالي البطيء.",
"فحص عدة أجهزة على الشبكة في نفس الوقت أسرع بكثير من فحصها واحدًا تلو الآخر.",
"استورد threading، أنشئ Thread يشغّل scan_target ثم ابدأه باستخدام start().",
`import threading

def scan_target():
    print("Scanning target...")

# أنشئ Thread يشغّل scan_target وابدأه
`,
't = threading.Thread(target=scan_target)\nt.start()',
[RE('import\\s+threading','','استيراد threading'), RE('threading\\.Thread\\(','','إنشاء Thread'), RE('\\.start\\(\\)','','استدعاء start()')],
['Scanning target...']),

L(50,"مفهوم مكتبة socket",
"مكتبة socket هي الأساس الذي تُبنى عليه جميع برامج الاتصال الشبكي في بايثون.",
"فهم socket ضروري لفهم كيف تتواصل الأجهزة عبر الشبكة، وهو أساس أدوات فحص الشبكات الاحترافية.",
"استورد socket واطبع اسم الجهاز المضيف الحالي باستخدام socket.gethostname().",
`import socket
# اطبع اسم الجهاز المضيف الحالي
`,
'print(socket.gethostname())',
[RE('import\\s+socket','','استيراد socket'), RE('socket\\.gethostname\\(\\)','','استخدام gethostname')],
['pysec-workstation']),

/* ---------- الوحدة 5: تطبيقات الأمن السيبراني ---------- */
L(51,"مكتبة hashlib - SHA256",
"مكتبة hashlib توفر دوال تجزئة (Hash) مثل sha256، تحوّل أي نص إلى بصمة رقمية ثابتة الطول.",
"دوال التجزئة تُستخدم للتحقق من سلامة الملفات وتخزين كلمات المرور بأمان دون حفظها كنص صريح.",
"استورد hashlib واحسب بصمة SHA-256 للنص في data باستخدام sha256(...).hexdigest() ثم اطبعها.",
`import hashlib

data = "CyberSecurity"
# احسب الهاش هنا واطبعه باستخدام hashlib.sha256(...).hexdigest()
`,
'print(hashlib.sha256(data.encode()).hexdigest())',
[RE('import\\s+hashlib','','استيراد hashlib'), RE('hashlib\\.sha256\\(','','استخدام sha256'), RE('\\.encode\\(\\)','','ترميز النص'), RE('hexdigest\\(\\)','','استخراج الهاش النصي')],
['9336854cfa4f7ae5643412c75a1d17d5fb1c0c507452565f169d226225805771']),

L(52,"التحقق من سلامة الملفات",
"مقارنة هاش ملف قبل وبعد النقل تكشف أي تعديل أو تلاعب حدث فيه.",
"يُستخدم للتأكد أن ملفًا تنفيذيًا أو تحديثًا لم يتم التلاعب به من قبل مهاجم.",
"لديك hash1 وhash2. قارنهما واطبع \"Integrity OK\" إذا تساويا وإلا \"File Modified!\".",
`hash1 = "a1b2c3"
hash2 = "a1b2c3"
# قارن القيمتين واطبع النتيجة المناسبة
`,
'if hash1 == hash2:\n    print("Integrity OK")\nelse:\n    print("File Modified!")',
[RE('if\\s+hash1\\s*==\\s*hash2','','مقارنة hash1 و hash2'), RE('else\\s*:','','حالة else')],
['Integrity OK']),

L(53,"تشفير قيصر - التشفير",
"تشفير قيصر يُزيح كل حرف بمقدار ثابت shift ضمن الأبجدية باستخدام ord() وchr().",
"تشفير قيصر مدخل تعليمي لفهم خوارزميات التشفير الحديثة (مثل AES وRSA) التي تحمي البيانات الحساسة.",
"أكمل caesar_encrypt(text, shift) بالمعادلة: chr((ord(char) - 65 + shift) % 26 + 65)",
`def caesar_encrypt(text, shift):
    result = ""
    for char in text:
        # أكمل منطق التشفير هنا باستخدام ord() و chr()
        result += char
    return result

print(caesar_encrypt("HELLO", 3))
`,
'result += chr((ord(char) - 65 + shift) % 26 + 65)',
[RE('ord\\(\\s*\\w+\\s*\\)','','استخدام ord()'), RE('chr\\(','','استخدام chr'), RE('%\\s*26','','عملية % 26'), RE('\\+\\s*shift','','إضافة shift'), RE('return\\b','','إرجاع النتيجة')],
['KHOOR']),

L(54,"تشفير قيصر - فك التشفير",
"فك التشفير هو عكس عملية الإزاحة، بطرح shift بدلاً من إضافتها في نفس المعادلة.",
"فهم آلية الفك يساعد محللي الأمن على كسر تشفيرات كلاسيكية بسيطة تعليميًا.",
"أكمل caesar_decrypt(text, shift) بالمعادلة: chr((ord(char) - 65 - shift) % 26 + 65)",
`def caesar_decrypt(text, shift):
    result = ""
    for char in text:
        # أكمل منطق فك التشفير هنا (اطرح shift بدل إضافتها)
        result += char
    return result

print(caesar_decrypt("KHOOR", 3))
`,
'result += chr((ord(char) - 65 - shift) % 26 + 65)',
[RE('ord\\(\\s*\\w+\\s*\\)','','استخدام ord()'), RE('chr\\(','','استخدام chr'), RE('%\\s*26','','عملية % 26'), RE('-\\s*shift','','طرح shift'), RE('return\\b','','إرجاع النتيجة')],
['HELLO']),

L(55,"تشفير XOR البسيط",
"عملية XOR (^) تعكس نفسها: تشفير النص مرتين بنفس المفتاح يُعيده لأصله.",
"XOR هو أساس كثير من خوارزميات التشفير الحديثة المتقدمة رغم بساطته الشديدة بمفرده.",
"أكمل xor_encrypt(text, key) بتطبيق XOR بين ord(char) وkey لكل حرف، وأضف الناتج إلى result.",
`def xor_encrypt(text, key):
    result = []
    for char in text:
        # طبّق XOR بين ord(char) و key وأضف الناتج لـ result
        pass
    return result

print(xor_encrypt("HI", 5))
`,
'result.append(ord(char) ^ key)',
[RE('ord\\(\\s*char\\s*\\)\\s*\\^\\s*key','','عملية XOR الصحيحة'), RE('result\\.append\\(','','إضافة الناتج للقائمة'), RE('return\\s+result','','إرجاع result')],
['[77, 76]']),

L(56,"ترميز Base64",
"Base64 هو ترميز (وليس تشفيرًا حقيقيًا) يحوّل البيانات إلى صيغة نصية آمنة للنقل، ويمكن عكسه بسهولة.",
"يُستخدم غالبًا لترميز بيانات الإعدادات، لكنه لا يوفر حماية حقيقية ويجب عدم الاعتماد عليه كتشفير.",
"استورد base64 ورمّز data باستخدام base64.b64encode() بعد تحويله لـ bytes بـ .encode()، ثم اطبع الناتج.",
`import base64
data = "SecretConfig"
# رمّز data باستخدام base64.b64encode بعد .encode()
`,
'print(base64.b64encode(data.encode()))',
[RE('import\\s+base64','','استيراد base64'), RE('base64\\.b64encode\\(','','استخدام b64encode'), RE('\\.encode\\(\\)','','ترميز النص لـ bytes')],
["b'U2VjcmV0Q29uZmln'"]),

L(57,"فحص قوة كلمة مرور بـ regex",
"يمكن استخدام re للتحقق من شروط متعددة معًا مثل وجود رقم داخل كلمة المرور.",
"التحقق الآلي من قوة كلمات المرور يمنع المستخدمين من اختيار كلمات ضعيفة سهلة الاختراق.",
"استخدم re.search(r\"\\d\", password) للتحقق من وجود رقم واحد على الأقل داخل password.",
`import re
password = "Secure123"
# تحقق من وجود رقم في password باستخدام re.search
`,
'print(re.search(r"\\d", password))',
[RE('re\\.search\\(\\s*r?["\']\\\\d["\']\\s*,\\s*password\\s*\\)','','استخدام re.search على password')],
["<re.Match object; span=(6, 7), match='1'>"]),

L(58,"قائمة كلمات المرور الشائعة",
"قوائم الكلمات الشائعة تحتوي كلمات مرور سهل تخمينها ويجب رفضها فورًا عند التسجيل.",
"التحقق من قائمة سوداء لكلمات المرور خط دفاع أول قبل السماح للمستخدم بإنشاء حساب.",
"لديك common_passwords وpassword=\"123456\". اطبع \"Weak - Common Password!\" إذا كانت ضمن القائمة.",
`common_passwords = ["123456", "password", "qwerty"]
password = "123456"
# تحقق إن كانت password ضمن common_passwords واطبع تحذيرًا مناسبًا
`,
'if password in common_passwords:\n    print("Weak - Common Password!")',
[RE('if\\s+password\\s+in\\s+common_passwords','','التحقق من وجود password في القائمة')],
['Weak - Common Password!']),

L(59,"محاكاة قواعد جدار الحماية",
"قواعد جدار الحماية تُحدد أي المنافذ أو العناوين مسموح لها بالمرور وأيها يُرفض.",
"بناء منطق تصفية بسيط هو جوهر عمل أي جدار حماية حقيقي مهما كان معقدًا.",
"لديك allowed_ports. افحص كل منفذ في incoming_ports واطبع \"Allowed\" أو \"Blocked\" لكل منها.",
`allowed_ports = [80, 443]
incoming_ports = [22, 80, 3389, 443]
# افحص كل منفذ في incoming_ports واطبع Allowed أو Blocked
`,
'for p in incoming_ports:\n    print("Allowed" if p in allowed_ports else "Blocked")',
[RE('for\\s+\\w+\\s+in\\s+incoming_ports','','الحلقة على incoming_ports'), RE('in\\s+allowed_ports','','التحقق من allowed_ports')],
['Blocked','Allowed','Blocked','Allowed']),

L(60,"تحليل سجل - عدّ المحاولات الفاشلة",
"عدّ تكرار كلمة معينة داخل سجل نصي طويل يساعد على قياس حجم الهجوم.",
"عدد محاولات تسجيل الدخول الفاشلة خلال فترة قصيرة مؤشر قوي على هجوم Brute Force محتمل.",
"لديك logs. عدّ كم سطرًا يحتوي على كلمة \"Failed\" واطبع العدد.",
`logs = ["Login OK", "Login Failed", "Login Failed", "Login OK", "Login Failed"]
# عدّ عدد الأسطر التي تحتوي على "Failed" واطبع العدد
`,
'count = sum(1 for l in logs if "Failed" in l)\nprint(count)',
[RE('["\']Failed["\']\\s+in\\s+\\w+','','التحقق من وجود Failed داخل السطر'), RE('print\\(','','طباعة العدد')],
['3']),

L(61,"استخراج عناوين IP بـ regex",
"نمط regex مثل \\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3} يطابق صيغة عنوان IPv4 القياسية.",
"استخراج جميع عناوين IP من ملف سجل ضخم تلقائيًا خطوة أساسية في أي تحليل أمني للحوادث.",
"استخدم re.findall بالنمط الصحيح لاستخراج كل عناوين IP من log_text واطبعها.",
`import re
log_text = "Connection from 192.168.1.5 and 10.0.0.9 was blocked"
# استخرج كل عناوين IP باستخدام re.findall
`,
'print(re.findall(r"\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}", log_text))',
[RE('re\\.findall\\(\\s*r?["\']\\\\d\\{1,3\\}','','استخدام النمط الصحيح لعنوان IP')],
["['192.168.1.5', '10.0.0.9']"]),

L(62,"اكتشاف روابط التصيد",
"روابط التصيد غالبًا تحتوي كلمات مشبوهة أو نطاقات مزيفة تحاكي مواقع معروفة.",
"الكشف الآلي المبدئي عن الروابط المشبوهة يحمي المستخدمين قبل النقر عليها.",
"تحقق إن كانت url تحتوي على \"login\" و\"verify\" معًا (مؤشر تصيد شائع) واطبع تحذيرًا.",
`url = "http://secure-login-verify-account.com"
# تحقق من وجود "login" و "verify" معًا في url
`,
'if "login" in url and "verify" in url:\n    print("⚠ Possible Phishing Link")',
[RE('["\']login["\']\\s+in\\s+url','','التحقق من login'), RE('and','','استخدام and'), RE('["\']verify["\']\\s+in\\s+url','','التحقق من verify')],
['⚠ Possible Phishing Link']),

L(63,"القائمة السوداء لعناوين IP",
"القائمة السوداء تحتوي عناوين معروفة بأنها ضارة، ويُرفض أي اتصال منها فورًا.",
"التحقق من القائمة السوداء أسرع طريقة لرفض اتصالات معروفة الخطورة دون تحليل معقد.",
"لديك blacklist وincoming_ip. اطبع \"Connection Blocked\" إذا كان ضمن blacklist وإلا \"Connection Allowed\".",
`blacklist = ["45.33.12.9", "185.220.101.1"]
incoming_ip = "185.220.101.1"
# تحقق واطبع النتيجة المناسبة
`,
'if incoming_ip in blacklist:\n    print("Connection Blocked")\nelse:\n    print("Connection Allowed")',
[RE('if\\s+incoming_ip\\s+in\\s+blacklist','','التحقق من incoming_ip في blacklist'), RE('else\\s*:','','حالة else')],
['Connection Blocked']),

L(64,"صلاحيات الملفات (مفهوم rwx)",
"كل ملف في أنظمة Unix/Linux له صلاحيات قراءة r وكتابة w وتنفيذ x للمالك والمجموعة والآخرين.",
"ملف بصلاحيات تنفيذ مفتوحة للجميع (777) يُعد ثغرة أمنية خطيرة يجب اكتشافها ومنعها.",
"لديك permissions=\"777\". اطبع \"⚠ Insecure Permissions\" إذا كانت القيمة تساوي \"777\".",
`permissions = "777"
# تحقق إذا كانت permissions == "777" واطبع تحذيرًا
`,
'if permissions == "777":\n    print("⚠ Insecure Permissions")',
[RE('if\\s+permissions\\s*==\\s*["\']777["\']','','التحقق من الصلاحيات 777')],
['⚠ Insecure Permissions']),

L(65,"توليد كلمة مرور عشوائية",
"يمكن دمج random.randint() مع حلقة for لبناء كلمة مرور عشوائية من أرقام متعددة.",
"توليد كلمات مرور عشوائية قوية تلقائيًا أفضل بكثير من اعتماد المستخدم على كلمات يسهل تخمينها.",
"استخدم حلقة for لتوليد كلمة مرور من 8 أرقام عشوائية (0-9) وأضفها إلى password ثم اطبعها.",
`import random
password = ""
# أضف 8 أرقام عشوائية إلى password داخل حلقة for

print(password)
`,
'for i in range(8):\n    password += str(random.randint(0, 9))',
[RE('range\\(\\s*8\\s*\\)','','حلقة لتكرار 8 مرات'), RE('random\\.randint\\(','','توليد رقم عشوائي'), RE('(?:password\\s*\\+=|\\.join\\()','','بناء كلمة المرور')],
['57392018  (8 أرقام عشوائية تتغير في كل تشغيل)']),

L(66,"تحديد معدل المحاولات Rate Limiting",
"تحديد معدل المحاولات يمنع المستخدم أو المهاجم من إعادة المحاولة أكثر من عدد معين خلال فترة قصيرة.",
"هذا الأسلوب هو خط الدفاع الأساسي ضد هجمات التخمين المتكرر لكلمات المرور (Brute Force).",
"لديك attempts=6 وmax_attempts=5. اطبع \"Account Locked\" إذا تجاوزت المحاولات الحد الأقصى.",
`attempts = 6
max_attempts = 5
# قارن القيمتين واطبع "Account Locked" إذا لزم الأمر
`,
'if attempts > max_attempts:\n    print("Account Locked")',
[RE('if\\s+attempts\\s*>\\s*max_attempts','','مقارنة attempts مع max_attempts')],
['Account Locked']),

L(67,"الفرق بين الترميز والتشفير",
"الترميز مثل Base64 يمكن عكسه بسهولة دون مفتاح، بينما التشفير الحقيقي يتطلب مفتاحًا سريًا لفك التشفير.",
"خطأ شائع وخطير هو استخدام Base64 وحدها لحماية بيانات حساسة، بينما هي ترميز فقط وليست حماية حقيقية.",
"فك ترميز encoded_config باستخدام base64.b64decode()، ثم اطبع الناتج بعد decode(\"utf-8\").",
`import base64
encoded_config = base64.b64encode("db_password=123".encode())
# فك ترميز encoded_config واطبعه كنص
`,
'print(base64.b64decode(encoded_config).decode("utf-8"))',
[RE('base64\\.b64decode\\(','','استخدام b64decode'), RE('decode\\(\\s*["\']utf-8["\']\\s*\\)','','تحويل الناتج لنص utf-8')],
['db_password=123']),

L(68,"مشروع: أداة تدقيق كلمات المرور",
"مشروع شامل يجمع بين الشروط، len()، وregex لبناء أداة تدقيق كلمة مرور حقيقية متعددة المعايير.",
"هذا بالضبط ما تفعله أنظمة إنشاء الحسابات الاحترافية قبل قبول أي كلمة مرور جديدة.",
"اكتب audit_password(pw) تُرجع \"Strong\" فقط إذا len(pw)>=8 وتحتوي رقمًا (re.search(r\"\\d\", pw))، وإلا \"Weak\".",
`import re

def audit_password(pw):
    # أعد "Strong" إذا len(pw)>=8 وتحتوي رقمًا، وإلا "Weak"
    pass

print(audit_password("Secure123"))
`,
'if len(pw) >= 8 and re.search(r"\\d", pw):\n    return "Strong"\nreturn "Weak"',
[RE('def\\s+audit_password\\(','','تعريف الدالة'), RE('len\\(\\s*pw\\s*\\)\\s*>=\\s*8','','التحقق من الطول'), RE('re\\.search\\(','','التحقق من وجود رقم'), RE('return','','استخدام return')],
['Strong']),

L(69,"مشروع: محلل سجلات أمنية",
"مشروع يجمع بين القوائم وregex والحلقات لبناء محلل سجلات حقيقي يستخرج ويصنف الأحداث دفعة واحدة.",
"هذا هو جوهر عمل أنظمة SIEM المصغّرة: قراءة سجل، استخراج بيانات، وتصنيفها تلقائيًا.",
"لكل سطر في logs يحتوي كلمة \"Blocked\"، استخرج الـ IP باستخدام re.findall واطبعه.",
`import re
logs = ["10.0.0.1 - Blocked", "10.0.0.2 - Allowed", "10.0.0.3 - Blocked"]
# لكل سطر يحتوي "Blocked"، استخرج الـ IP باستخدام re.findall واطبعه
`,
'for line in logs:\n    if "Blocked" in line:\n        print(re.findall(r"\\d+\\.\\d+\\.\\d+\\.\\d+", line))',
[RE('for\\s+\\w+\\s+in\\s+logs','','الحلقة على logs'), RE('["\']Blocked["\']\\s+in','','التحقق من كلمة Blocked'), RE('re\\.findall\\(','','استخراج IP بـ regex')],
["['10.0.0.1']","['10.0.0.3']"]),

L(70,"مشروع التخرج: نظام تنبيه أمني متكامل",
"المشروع النهائي يجمع كل ما تعلمته: الدوال، hashlib، الشروط، والطباعة المنسقة في نظام واحد متكامل.",
"هذا يحاكي بناء أداة أمنية احترافية حقيقية من الصفر باستخدام بايثون فقط، وهي المهارة النهائية المطلوبة.",
"أكمل generate_alert(event, severity): احسب alert_id من hashlib، ثم اطبع تقريرًا يتضمن alert_id وseverity وevent.",
`import hashlib

def generate_alert(event, severity):
    alert_id = hashlib.sha256(event.encode()).hexdigest()[:8]
    # اطبع تقريرًا يتضمن alert_id و severity و event
    pass

generate_alert("Unauthorized Access", "High")
`,
'print(f"[{alert_id}] {severity}: {event}")',
[RE('hashlib\\.sha256\\(','','استخدام hashlib.sha256'), RE('alert_id','','استخدام المتغير alert_id'), RE('print\\(\\s*f["\']','','طباعة تقرير منسق بـ f-string')],
['[ae15c634] High: Unauthorized Access']),

];

/* ============ محتوى إضافي: أمثلة وأخطاء شائعة لكل درس ============ */
const LESSON_EXTRAS = {
1:{ex:"لو غيّرت username لتصبح رقمًا مثل username = 123 فسيظل print(f'{username}') يعمل، لأن f-string تحوّل القيمة تلقائيًا إلى نص عند العرض.",
   mistakes:["نسيان وضع الحرف f قبل علامات التنصيص عند استخدام الأقواس {} — بدونه ستظهر {username} حرفيًا بدل القيمة الفعلية.","الخلط بين علامات التنصيص الفردية والمزدوجة داخل نفس السطر قد يسبب خطأ نحوي في بايثون الحقيقي."]},
2:{ex:"type(3.0) يُرجع <class 'float'> حتى لو كانت القيمة عددًا صحيحًا شكليًا، لأن وجود الفاصلة العشرية هو ما يحدد النوع فعليًا.",
   mistakes:["الاعتقاد أن '5' (كنص) و5 (كرقم) متماثلان — بايثون تفرّق بينهما تمامًا في كل العمليات الحسابية والمقارنات.","نسيان أن type() تُعيد كائن نوع خاص وليس نصًا عاديًا، فلا يمكن مقارنته مباشرة بنص."]},
3:{ex:"10 // 3 تساوي 3 (قسمة صحيحة)، بينما 10 / 3 تساوي 3.333 (قسمة عادية) — الفرق بين // و/ مهم جدًا في الحسابات الأمنية.",
   mistakes:["استخدام / عندما يكون المطلوب فعليًا القسمة الصحيحة //، فتظهر نتيجة عشرية غير متوقعة.","نسيان أولويات العمليات الحسابية، فمثلاً 2+3*4 تساوي 14 وليس 20."]},
4:{ex:"في بايثون الحقيقي، السطر port = int(input('Enter port: ')) يحوّل الإدخال النصي مباشرة إلى عدد صحيح قابل للمقارنة.",
   mistakes:["نسيان أن input() تُعيد دائمًا نصًا (str) حتى لو كتب المستخدم أرقامًا، فتحتاج لتحويلها بـ int() قبل أي عملية حسابية.","استخدام input() داخل حلقة طويلة دون التحقق من صحة المدخل يعرّض البرنامج للتوقف بخطأ."]},
5:{ex:"log_line[-10:] تُرجع آخر 10 أحرف من النص، والفهرسة السالبة تبدأ العد من نهاية النص بدل بدايته.",
   mistakes:["الخلط بين text[10] (حرف واحد) وtext[10:] (تقطيع)، فقد يظهر IndexError إن كان الفهرس خارج نطاق النص.","نسيان أن الفهرسة في بايثون تبدأ من 0 وليس من 1."]},
6:{ex:"يمكن أيضًا تنسيق الأرقام مباشرة داخل f-string مثل f'{3.14159:.2f}' لعرض رقمين عشريين فقط بدل الرقم الكامل.",
   mistakes:["كتابة f-string بدون الأقواس {} فتظهر النص حرفيًا دون تنفيذ أي تعبير بداخله.","نسيان الحرف f في بداية النص، فتتحول {} إلى نص عادي بدل أن تُفسَّر كتعبير برمجي."]},
7:{ex:"int('12.5') يسبب خطأ ValueError لأن int() لا تقبل نصًا يحتوي فاصلة عشرية مباشرة — يجب المرور عبر float() أولًا.",
   mistakes:["محاولة تحويل نص يحتوي أحرفًا غير رقمية إلى int() مباشرة، مما يوقف البرنامج بخطأ.","نسيان أن تحويل float إلى int يقطع الجزء العشري (truncate) ولا يقرّبه (round)."]},
8:{ex:"and تتحقق من تحقق الشرطين معًا، لكن or تكتفي بتحقق شرط واحد فقط: port==22 or port==443 صحيحة لو كان أحدهما فقط مطابقًا.",
   mistakes:["استخدام = بدلاً من == عند المقارنة، وهو من أشهر الأخطاء التي تسبب رسالة خطأ نحوي فورًا.","الخلط بين and وor عند بناء شروط جدار الحماية المركبة، مما يغيّر منطق القرار الأمني بالكامل."]},
9:{ex:"يمكن كتابة الشرط والنتيجة في سطر واحد أحيانًا مثل if attempts>3: print('Blocked')، لكن يُفضَّل الفصل لسطرين لسهولة القراءة.",
   mistakes:["نسيان النقطتين : في نهاية سطر if، وهو خطأ نحوي (SyntaxError) شائع جدًا للمبتدئين.","الخلط في المسافة البادئة (Indentation)، فبايثون تعتمد عليها بدل الأقواس {} لتحديد بداية ونهاية الكتلة."]},
10:{ex:"يمكن ترتيب عدة مستويات: if x>=9: 'Critical' elif x>=7: 'High' elif x>=4: 'Medium' else: 'Low' — بايثون تتوقف عند أول شرط صحيح.",
   mistakes:["كتابة الشروط بترتيب خاطئ (من الأصغر للأكبر) فيتوقف التنفيذ عند أول شرط صحيح خطأ.","استخدام if منفصلة بدل elif، مما يجعل بايثون تفحص كل الشروط حتى بعد تحقق أحدها مسبقًا."]},
11:{ex:"احذر من كتابة while True: بدون شرط توقف واضح داخلها (break) — ستستمر الحلقة للأبد وتُجمّد البرنامج تمامًا.",
   mistakes:["نسيان تحديث المتغير الذي يتحكم بالشرط (مثل attempts -= 1) فتصبح الحلقة لا نهائية.","استخدام while بدل for في حالات العدّ المحدد مسبقًا، رغم أن for أوضح وأقل عرضة للأخطاء هنا."]},
12:{ex:"range(0, 10, 2) تولّد 0,2,4,6,8 فقط — الوسيط الثالث الاختياري يحدد خطوة القفز بين الأرقام.",
   mistakes:["الاعتقاد أن range(1,6) تتضمن الرقم 6، بينما تتوقف فعليًا قبل الوصول إليه (تشمل حتى 5 فقط).","استخدام range(5) عندما يكون المطلوب فعليًا range(1,6)، فيبدأ العدّ من صفر بدل واحد."]},
13:{ex:"continue تختلف عن break: continue تتخطى العنصر الحالي فقط وتكمل الحلقة، بينما break تنهي الحلقة بالكامل فورًا.",
   mistakes:["الخلط بين break وcontinue، فيتوقف الفحص كليًا بدل تخطي عنصر واحد فقط.","وضع break خارج أي حلقة for/while، مما يسبب خطأ نحوي لأنها لا تعمل إلا داخل حلقة."]},
14:{ex:"suspicious_ips[0] تُعطيك أول عنصر، وsuspicious_ips[-1] تُعطيك آخر عنصر مباشرة دون حساب الطول يدويًا.",
   mistakes:["استخدام + بدل append() لإضافة عنصر واحد، وهذا يتطلب كتابة القيمة كقائمة أخرى وليس عنصرًا مفردًا.","محاولة الوصول لفهرس غير موجود أصلًا في القائمة، مما يسبب IndexError فورًا."]},
15:{ex:"event.get('type', 'Unknown') تُرجع 'Unknown' تلقائيًا إن لم يكن المفتاح موجودًا، بدل التوقف بخطأ مباشر.",
   mistakes:["محاولة الوصول لمفتاح غير موجود عبر event['xyz'] مباشرة، مما يسبب KeyError بدل استخدام get() الآمن.","الخلط بين المفاتيح (keys) والقيم (values) عند الطباعة، خصوصًا في القواميس الكبيرة."]},
16:{ex:"لا يمكن تعديل عنصر داخل tuple بعد إنشائه، فمحاولة connection[0] = 'x' تسبب خطأ TypeError مباشرة.",
   mistakes:["محاولة تعديل عنصر في tuple كأنه list عادي، رغم أن tuple غير قابلة للتعديل أصلًا.","نسيان الفاصلة عند إنشاء tuple بعنصر واحد: (5) تُعامل كرقم عادي، بينما (5,) هي الصيغة الصحيحة."]},
17:{ex:"لا يمكن الوصول لعنصر في set عبر فهرس مثل ips[0] لأن الـset غير مرتبة أصلًا — استخدم القوائم إن احتجت للترتيب.",
   mistakes:["توقع أن set تحافظ على ترتيب الإدخال مثل list، بينما هي غير مرتبة فعليًا في بايثون.","محاولة تخزين قائمة (list) داخل set مباشرة، وهذا يسبب خطأ لأن القوائم غير قابلة للتجزئة (unhashable)."]},
18:{ex:"يمكن كتابة شرط أكثر تعقيدًا: [p for p in ports if p>1000 and p!=8080] لتصفية أكثر من شرط معًا في سطر واحد.",
   mistakes:["نسيان القوسين المربعين [] حول الـcomprehension، مما يحوّلها لتعبير مولّد (generator) بسلوك مختلف قليلًا.","كتابة أكثر من شرط if/else بصيغة خاطئة داخل الـcomprehension، وهذا يسبب خطأ نحوي."]},
19:{ex:"الدالة نفسها يمكن استدعاؤها بقيم مختلفة عدة مرات: is_valid_port(80) وis_valid_port(99999) دون تكرار الكود إطلاقًا.",
   mistakes:["نسيان الأقواس () عند تعريف أو استدعاء الدالة، وهو خطأ نحوي شائع جدًا.","الخلط بين اسم المعامل (parameter) داخل تعريف الدالة والقيمة الممرَّرة فعليًا (argument) عند الاستدعاء."]},
20:{ex:"دالة بدون return صريح تُعيد None تلقائيًا، فإذا طبعت نتيجتها ستظهر كلمة None في الترمينال دون أي رسالة خطأ.",
   mistakes:["استخدام print() داخل الدالة بدل return لإخراج النتيجة، مما يمنع استخدام القيمة لاحقًا في باقي البرنامج.","وضع أكواد بعد return مباشرة داخل نفس المسار، وهي أكواد ميتة لن تُنفَّذ أبدًا."]},
21:{ex:"يمكن أيضًا استدعاء scan('10.0.0.1', 8080) لتجاوز القيمة الافتراضية 443 عند الحاجة لمنفذ مختلف.",
   mistakes:["وضع معامل بدون قيمة افتراضية بعد معامل له قيمة افتراضية، وهذا خطأ نحوي في بايثون.","الاعتقاد أن القيمة الافتراضية تتغيّر تلقائيًا مع كل استدعاء، بينما هي ثابتة ما لم تُمرَّر قيمة جديدة صراحة."]},
22:{ex:"log_event('Login','Failed','10.0.0.1','2026-08-05') تعمل بسلاسة بفضل *args، بغض النظر عن عدد القيم الممرَّرة.",
   mistakes:["توقع أن *args تُعيد قائمة (list)، بينما هي فعليًا tuple غير قابلة للتعديل.","استخدام *args في مكان غير أخير من قائمة المعاملات، وهذا يسبب خطأ نحوي."]},
23:{ex:"كل دالة عودية تحتاج حالة أساس (base case) توقف الاستدعاء، وإلا ستستمر للأبد حتى تنفد الذاكرة (RecursionError).",
   mistakes:["نسيان حالة الأساس (if n<=0) فتستمر الدالة باستدعاء نفسها إلى ما لا نهاية.","استدعاء الدالة بقيمة لا تقترب أبدًا من حالة الأساس، فلا تتوقف الحلقة العودية إطلاقًا."]},
24:{ex:"يمكن استخدام lambda مباشرة داخل sorted() بدون تخزينها في متغير: sorted(alerts, key=lambda a: a['severity']).",
   mistakes:["محاولة كتابة أكثر من سطر داخل lambda، فهي مصممة لتعبير واحد فقط وليست بديلاً كاملاً عن def.","استخدام return داخل lambda، وهذا خطأ نحوي لأنها تُعيد القيمة تلقائيًا دون كلمة return."]},
25:{ex:"list(map(lambda p: p+1000, ports)) تُرجع قائمة جديدة بعد إضافة 1000 لكل منفذ، دون تعديل القائمة الأصلية.",
   mistakes:["نسيان تغليف filter()/map() بـ list() عند الطباعة، فتظهر عبارة مثل filter object بدل القيم الفعلية.","الاعتقاد أن filter() تُعدّل القائمة الأصلية مباشرة، بينما هي تُنشئ نتيجة جديدة منفصلة."]},
26:{ex:"يمكن التقاط أكثر من نوع خطأ معًا: except (ValueError, TypeError): للتعامل مع عدة حالات بنفس الكود.",
   mistakes:["كتابة except: فارغة بدون تحديد نوع الخطأ، مما يُخفي أخطاء برمجية حقيقية غير متوقعة أيضًا.","وضع الكود الذي قد يفشل خارج try، فلا يُلتقط الخطأ أصلًا عند حدوثه."]},
27:{ex:"يمكن إضافة بيانات إضافية للاستثناء المخصص عبر __init__ خاص به، مثل تخزين عنوان IP المسبب للمشكلة مباشرة.",
   mistakes:["نسيان أن يرث الاستثناء المخصص من Exception، مما يمنعه من العمل الصحيح مع try/except.","استخدام raise بدون رسالة توضيحية، مما يصعّب على أي شخص آخر فهم سبب الخطأ لاحقًا."]},
28:{ex:"استخدام with open('log.txt') as f: يضمن إغلاق الملف تلقائيًا حتى لو حدث خطأ أثناء القراءة.",
   mistakes:["نسيان إغلاق الملف بعد فتحه (بدون with)، مما قد يسبب تسرّب موارد النظام في برامج طويلة التشغيل.","افتراض أن الملف موجود دائمًا دون معالجة استثناء FileNotFoundError المحتمل."]},
29:{ex:"الوضع 'a' (append) يضيف نصًا جديدًا في نهاية الملف دون حذف المحتوى القديم، بعكس 'w' الذي يستبدل الملف بالكامل.",
   mistakes:["استخدام الوضع 'w' بالخطأ بدل 'a' فيمحو محتوى ملف السجل القديم بالكامل عند كل تشغيل.","نسيان تحويل الأرقام إلى نص عبر str() قبل الكتابة، لأن write() تقبل نصوصًا فقط."]},
30:{ex:"import math as m يسمح باستخدام اسم مختصر مثل m.sqrt() بدل كتابة math.sqrt() بالكامل في كل مرة.",
   mistakes:["محاولة استيراد مكتبة غير مثبتة في البيئة، مما يسبب خطأ ModuleNotFoundError.","استيراد مكتبة كاملة بينما تحتاج دالة واحدة فقط منها، وهذا يبطئ التحميل قليلًا في المشاريع الكبيرة."]},
31:{ex:"يمكن إنشاء عدة كائنات من نفس الكلاس: router = Device() وfirewall = Device() — كل كائن مستقل تمامًا عن الآخر.",
   mistakes:["الخلط بين اسم الكلاس (Device) واسم الكائن الناتج عنه (d)، فهما شيئان مختلفان تمامًا.","نسيان الأقواس () عند إنشاء الكائن: Device بدل Device() لا ينشئ كائنًا فعليًا."]},
32:{ex:"self.ip = ip تحديدًا تخزّن القيمة داخل الكائن نفسه، بينما ip وحدها متغير مؤقت يختفي بعد انتهاء الدالة.",
   mistakes:["نسيان كتابة self كأول معامل في __init__، وهذا يسبب خطأ عند إنشاء أي كائن من الكلاس.","الخلط بين self.ip (خاصية الكائن الدائمة) وip (المتغير المؤقت الممرَّر للدالة فقط)."]},
33:{ex:"يمكن لأي method استخدام methods أخرى بنفس الكلاس عبر self، مثل self.is_secure() داخل method أخرى بنفس الكائن.",
   mistakes:["نسيان self كأول معامل في تعريف أي method داخل الكلاس، وهذا يسبب خطأ عند استدعائها.","محاولة استدعاء method دون قوسين: d.is_secure بدل d.is_secure() لا ينفذ الدالة فعليًا."]},
34:{ex:"الكلاس الفرعي يمكنه أيضًا إضافة method جديدة خاصة به فقط لا توجد في الكلاس الأساسي، مثل block() في Firewall.",
   mistakes:["نسيان تمرير اسم الكلاس الأساسي بين الأقواس، فـclass Firewall: بدل class Firewall(Device): يفقد كل الوراثة.","الاعتقاد أن الكلاس الفرعي يحتاج إعادة كتابة كل خصائص الأساسي، بينما الوراثة تمنحها تلقائيًا."]},
35:{ex:"محاولة الوصول المباشر لـ a.__password من خارج الكلاس تسبب خطأ AttributeError، وهذا بالضبط الهدف من الخصوصية.",
   mistakes:["استخدام شرطة سفلية واحدة _password فقط بدل مزدوجة __password، فهذه مجرد اصطلاح وليست حماية حقيقية.","محاولة الوصول للخاصية الخاصة مباشرة من خارج الكلاس متوقعًا أن تعمل كخاصية عادية."]},
36:{ex:"يمكن إضافة أي عدد من الكلاسات لقائمة devices طالما كل منها يحتوي method باسم alert، وستعمل نفس الحلقة للجميع.",
   mistakes:["كتابة اسم method مختلف قليلًا في كل كلاس (مثل Alert بدل alert)، مما يكسر فكرة تعدد الأشكال تمامًا.","توقع أن الحلقة تعرف نوع الكائن مسبقًا، بينما الفكرة الأساسية أنها لا تحتاج لمعرفة ذلك إطلاقًا."]},
37:{ex:"بدون __str__، طباعة الكائن مباشرة تُظهر شيئًا غير مفهوم مثل <__main__.Alert object> بدل رسالة واضحة.",
   mistakes:["نسيان return داخل __str__، فتُعيد الدالة None بدل النص المطلوب.","الخلط بين __str__ (لعرض الكائن كنص كامل) وطباعة خاصية واحدة فقط من الكائن."]},
38:{ex:"يمكن استدعاء IPTool.is_valid_ip() مباشرة من اسم الكلاس دون إنشاء أي كائن أولًا، وهذا الفرق الأساسي عن method عادية.",
   mistakes:["إضافة self كمعامل أول لدالة @staticmethod رغم أنها لا تحتاج له إطلاقًا.","نسيان @staticmethod نفسها، مما يجعل بايثون تتوقع self كمعامل أول فيسبب خطأ عند الاستدعاء من الكلاس مباشرة."]},
39:{ex:"في المشاريع الحقيقية تُقسَّم هذه الدوال إلى ملفات منفصلة (modules) ثم تُستورد عبر import بدل وضعها كلها بملف واحد.",
   mistakes:["استدعاء دالة قبل تعريفها في الكود، وهذا يسبب NameError لأن بايثون تنفذ الأكواد بالترتيب من الأعلى للأسفل.","خلط منطق أكثر من مسؤولية داخل دالة واحدة كبيرة بدل تقسيمها لدوال أصغر وواضحة."]},
40:{ex:"بعد اجتياز جميع الـ assert بنجاح، من الجيد إضافة print('All tests passed ✅') لتأكيد ذلك بصريًا في الترمينال.",
   mistakes:["الاعتقاد أن assert تطبع شيئًا تلقائيًا عند النجاح، بينما هي صامتة تمامًا ولا تُظهر مخرجات إلا عند الفشل.","استخدام assert في الكود النهائي (Production) بدل الاختبار فقط، رغم أنها قد تُعطَّل في بعض إعدادات التشغيل."]},
41:{ex:"os.getcwd() (لو استُخدمت) تُرجع المسار الحالي الذي يعمل منه البرنامج، مفيدة جدًا عند التعامل مع مسارات نسبية.",
   mistakes:["افتراض أن المسار يعمل بنفس الشكل على كل أنظمة التشغيل، فويندوز تستخدم \\\\ بينما لينكس تستخدم /.","عدم التحقق من وجود الملف قبل محاولة فتحه مباشرة، مما قد يسبب انهيار البرنامج."]},
42:{ex:"sys.argv[0] هو دائمًا اسم الملف نفسه، بينما sys.argv[1] يكون أول وسيط حقيقي تم تمريره من سطر الأوامر.",
   mistakes:["نسيان أن sys.argv[0] هو اسم البرنامج نفسه وليس أول وسيط فعلي أدخله المستخدم.","عدم التحقق من طول sys.argv قبل الوصول لعنصر معين، مما يسبب IndexError إن لم يُمرَّر وسيط كافٍ."]},
43:{ex:"يمكن أيضًا تنسيق التاريخ بشكل مخصص عبر strftime('%Y-%m-%d') لعرض التاريخ فقط دون الوقت الدقيق.",
   mistakes:["الخلط بين datetime.datetime.now() وdatetime.now() مباشرة (استيراد الوحدة الكاملة يتطلب المسار الكامل).","تخزين الوقت كنص عادي (str) بدل كائن datetime، مما يصعّب مقارنة الأوقات لاحقًا."]},
44:{ex:"random.choice(['low','medium','high']) تختار عنصرًا عشوائيًا من قائمة، مفيدة لمحاكاة بيانات اختبار متنوعة.",
   mistakes:["الاعتقاد أن random.randint(a,b) لا تتضمن الرقم b، بينما هي فعليًا تتضمنه (بعكس range).","استخدام قيم عشوائية في أماكن تتطلب نتائج قابلة للتكرار والاختبار، دون تثبيت seed معروف."]},
45:{ex:"re.search() تُرجع أول تطابق فقط وتتوقف، بينما re.findall() تجمع كل التطابقات الموجودة في النص كاملًا.",
   mistakes:["نسيان الحرف r قبل النمط النصي (raw string)، مما قد يسبب تفسيرًا خاطئًا للرموز الخاصة مثل \\\\d.","افتراض أن re.search() تُرجع نصًا مباشرة، بينما تُرجع كائن Match يحتاج تعاملًا خاصًا."]},
46:{ex:"\\\\d{3} تطابق بالضبط 3 أرقام متتالية، بينما \\\\d+ تطابق رقمًا واحدًا أو أكثر بدون حد أقصى.",
   mistakes:["استخدام \\\\d بدل \\\\d+ فتُطابق رقمًا واحدًا فقط بدل الرقم الكامل المكوّن من عدة خانات.","نسيان معالجة حالة عدم وجود أي تطابق إطلاقًا، فتُعيد findall قائمة فارغة وليس خطأ."]},
47:{ex:"json.dumps() تفعل عكس loads() تمامًا: تحوّل قاموس بايثون إلى نص JSON جاهز للإرسال أو التخزين.",
   mistakes:["الخلط بين قاموس بايثون ونص JSON، فهما يبدوان متشابهين لكنهما نوعان مختلفان قبل وبعد loads().","محاولة تحويل نص JSON غير صالح الصياغة، مما يسبب خطأ JSONDecodeError."]},
48:{ex:"الرموز الشائعة: 200 نجاح، 404 غير موجود، 500 خطأ في الخادم — معرفتها تساعد في تشخيص حالة أي خدمة بسرعة.",
   mistakes:["افتراض أن كل طلب سينجح دائمًا دون معالجة احتمال فشل الاتصال بالشبكة.","الخلط بين رمز 200 (نجاح) ورمز 401/403 (رفض صلاحية)، وكلاهما شائع جدًا في اختبارات الأمان."]},
49:{ex:"بدون threading، فحص 10 أجهزة يستغرق وقتًا تراكميًا لكل جهاز على حدة؛ بالـ threading يمكن فحصها شبه متزامن.",
   mistakes:["نسيان استدعاء .start() بعد إنشاء الـ Thread، فلا تُنفَّذ المهمة إطلاقًا.","الوصول لنفس البيانات المشتركة من عدة Threads دون حماية، مما قد يسبب نتائج غير متوقعة."]},
50:{ex:"معرفة اسم المضيف الحالي مفيدة عند كتابة تقارير أمنية تلقائية تحدد مصدر الفحص بدقة.",
   mistakes:["الخلط بين اسم المضيف (hostname) وعنوان IP الفعلي للجهاز، فهما ليسا نفس الشيء دائمًا.","افتراض أن socket تتطلب دائمًا اتصالاً فعليًا بالإنترنت، بينما بعض دوالها تعمل محليًا بالكامل."]},
51:{ex:"أي تغيير بسيط في النص، حتى حرف واحد، يُنتج بصمة SHA-256 مختلفة تمامًا — هذا ما يجعلها موثوقة لكشف أي تعديل.",
   mistakes:["نسيان .encode() قبل تمرير النص لـ sha256()، لأنها تتطلب bytes وليس str مباشرة.","الاعتقاد أن الهاش يمكن 'فك تشفيره' لاستعادة النص الأصلي، بينما هو اتجاه واحد فقط ولا يمكن عكسه."]},
52:{ex:"في الأنظمة الحقيقية تُحسب هذه الهاشات تلقائيًا بعد كل تحميل أو نقل ملف، وتُقارن قبل السماح بتشغيله.",
   mistakes:["مقارنة الهاشات بحساسية أحرف خاطئة، بينما الهاش الحقيقي حساس تمامًا لكل حرف صغيرًا كان أم كبيرًا.","الاكتفاء بمقارنة حجم الملف فقط بدل الهاش الكامل، وهذا لا يكشف تعديلات دقيقة."]},
53:{ex:"بتغيير shift إلى 13 نحصل على خوارزمية ROT13 الشهيرة، وهي حالة خاصة من تشفير قيصر لا تزال تُستخدم لتعمية النصوص البسيطة.",
   mistakes:["نسيان عملية % 26 فتخرج قيم ASCII خارج نطاق الحروف الإنجليزية عند الوصول لنهاية الأبجدية.","تطبيق المعادلة على الأحرف الصغيرة كما لو كانت كبيرة، بينما 65 هو رمز الحرف A الكبير فقط."]},
54:{ex:"فك تشفير نص مُشفَّر بـ shift=3 يتطلب بالضبط shift=3 نفسها في الفك — أي مفتاح خاطئ يُنتج نصًا عشوائيًا غير مفهوم.",
   mistakes:["استخدام + بدل - عند الفك، وهذا يزيد الإزاحة بدل عكسها فينتج نصًا مشفرًا أكثر لا نصًا مفكوكًا.","استخدام قيمة shift مختلفة عن تلك المستخدمة أصلًا في التشفير، فلا يمكن استرجاع النص الأصلي أبدًا."]},
55:{ex:"أعد تطبيق نفس الدالة على النتيجة بنفس المفتاح key=5 وستحصل على النص الأصلي HI مجددًا — هذه خاصية XOR الفريدة.",
   mistakes:["توقع أن نتيجة XOR تكون دائمًا حرفًا قابلًا للطباعة، بينما قد تكون رمزًا غير مرئيًا في بعض الحالات.","استخدام مفتاح key قصير جدًا (رقم واحد) في تطبيقات حقيقية، وهذا يجعل التشفير سهل الكسر."]},
56:{ex:"لاحظ أن نص base64 يحتوي أحيانًا على علامة = في النهاية — وهي حشو (padding) لضبط الطول وليست جزءًا من البيانات.",
   mistakes:["الاعتقاد أن Base64 توفر حماية أمنية حقيقية، بينما هي ترميز فقط يمكن لأي شخص عكسه فورًا دون مفتاح.","نسيان .encode() قبل الترميز، لأن b64encode تتطلب bytes وليس str مباشرة."]},
57:{ex:"يمكن الجمع بين عدة أنماط: re.search(r'[A-Z]', pw) للتحقق من حرف كبير، وre.search(r'[!@#$]', pw) لرمز خاص.",
   mistakes:["نسيان الحرف r قبل نمط regex، مما قد يغيّر معنى الرمز \\\\d إلى حرف d عادي بدل رمز خاص.","الاكتفاء بشرط واحد فقط لتقييم القوة، رغم أن كلمة المرور القوية تحتاج معايير متعددة معًا."]},
58:{ex:"في الأنظمة الحقيقية تحتوي هذه القوائم آلاف الكلمات المسرَّبة من اختراقات سابقة، وتُحدَّث بشكل مستمر.",
   mistakes:["التحقق من القائمة بحساسية أحرف خاطئة، فكلمة Password وpassword قد تُعاملان كمختلفتين رغم أنهما نفس الكلمة الضعيفة.","الاعتماد على قائمة قصيرة جدًا فقط، بينما كلمات المرور الضعيفة الشائعة فعليًا تتجاوز آلاف الاحتمالات."]},
59:{ex:"في الأنظمة الحقيقية تُفحص أيضًا عناوين IP المصدر بجانب المنفذ، وليس المنفذ وحده، لبناء قرار سماح/رفض أدق.",
   mistakes:["نسيان أن ترتيب القواعد يهم في جدران الحماية الحقيقية — القاعدة الأولى المطابقة غالبًا ما تُطبَّق أولًا.","الاعتماد على قائمة سماح صغيرة جدًا دون تحديثها بانتظام مع تغيّر احتياجات الشبكة."]},
60:{ex:"يمكن أيضًا حساب النسبة المئوية للمحاولات الفاشلة: (count/len(logs))*100 لمعرفة حدة المشكلة بدقة أكبر.",
   mistakes:["حساسية النص عند البحث (Failed بدل failed) قد تفوّت نتائج مطابقة فعليًا بصيغة مختلفة قليلًا.","الاكتفاء بالعدّ الإجمالي دون النظر للتوقيت الزمني للمحاولات، وهو ما يميّز الهجوم الحقيقي عن الأخطاء العادية."]},
61:{ex:"هذا النمط لا يتحقق من صحة الأرقام رياضيًا (999.999.999.999 قد تُطابق شكليًا رغم أنها ليست IP صالحًا فعليًا).",
   mistakes:["نسيان الفواصل المنقطة (\\\\.) في النمط، فتُفسَّر النقطة كرمز 'أي حرف' بدل نقطة حرفية.","الاعتقاد أن هذا النمط يتحقق من صحة IP كاملة (كل جزء بين 0-255)، بينما هو يطابق الشكل العام فقط."]},
62:{ex:"مواقع التصيد الحقيقية غالبًا تضيف كلمات كثيرة في النطاق نفسه (مثل bank-secure-verify-login) لتبدو موثوقة أكثر.",
   mistakes:["الاعتماد على كلمات مفتاحية قليلة فقط، رغم أن المهاجمين يغيّرون الصياغة باستمرار لتفادي الكشف.","الحكم على الرابط من الشكل الخارجي فقط دون التحقق الفعلي من النطاق (Domain) الحقيقي."]},
63:{ex:"في الأنظمة الحقيقية تُحدَّث القوائم السوداء تلقائيًا من مصادر تهديد عالمية يوميًا وليس يدويًا فقط.",
   mistakes:["الاعتماد على قائمة سوداء ثابتة دون تحديث، بينما عناوين المهاجمين تتغيّر باستمرار.","نسيان أن القائمة السوداء وحدها غير كافية أمنيًا، ويجب دمجها مع طبقات حماية أخرى."]},
64:{ex:"الصلاحية 644 (قراءة وكتابة للمالك، قراءة فقط للآخرين) أكثر أمانًا بكثير من 777 (صلاحيات كاملة للجميع).",
   mistakes:["إعطاء صلاحيات تنفيذ (x) لملفات لا تحتاجها إطلاقًا، مما يوسّع سطح الهجوم دون داعٍ.","استخدام 777 كحل سريع لمشاكل الصلاحيات دون فهم المخاطر الأمنية الحقيقية وراء ذلك."]},
65:{ex:"لزيادة الأمان يمكن دمج random.choice() مع أحرف وأرقام ورموز معًا، بدل الأرقام فقط، لكلمة مرور أقوى بكثير.",
   mistakes:["استخدام أرقام فقط لكلمة المرور، مما يجعلها ضعيفة وسهلة التخمين مقارنة بمزيج الأحرف والأرقام والرموز.","استخدام مكتبة random العادية (غير الآمنة تشفيريًا) بدل secrets في تطبيقات حقيقية حساسة."]},
66:{ex:"غالبًا يُضاف أيضًا عامل الوقت: قفل الحساب لمدة 15 دقيقة بعد تجاوز الحد، لا بشكل دائم، لتفادي إزعاج المستخدم الحقيقي.",
   mistakes:["عدم إعادة تصفير عداد المحاولات بعد تسجيل دخول ناجح، مما يمنع المستخدم من محاولات جديدة لاحقًا بغير داعٍ.","تحديد حد أقصى منخفض جدًا للمحاولات، مما قد يزعج المستخدمين الحقيقيين الذين ينسون كلمة مرورهم أحيانًا."]},
67:{ex:"أي شخص يعرف أن النص مُرمَّز بـ Base64 يمكنه فك ترميزه فورًا دون أي مفتاح سري — هذا الفرق الجوهري عن التشفير الحقيقي.",
   mistakes:["استخدام Base64 لتخزين كلمات مرور أو بيانات حساسة معتقدين أنها 'مشفرة'، بينما هي مكشوفة تمامًا لمن يعرف طريقة الفك.","الخلط بين مصطلحي Encoding وEncryption في المحادثات الأمنية، رغم أنهما مختلفان تمامًا في الغرض والحماية."]},
68:{ex:"يمكن توسيع الدالة لاحقًا لتتحقق أيضًا من وجود حرف كبير ورمز خاص معًا، لتصبح أداة تدقيق احترافية متكاملة.",
   mistakes:["التحقق من شرط واحد فقط (الطول) دون باقي المعايير، مما يسمح بكلمات مرور مثل 'aaaaaaaa' كـ'قوية' خطأً.","نسيان استيراد مكتبة re قبل استخدام re.search() داخل الدالة."]},
69:{ex:"يمكن توسيع المشروع لتخزين النتائج في قائمة أو ملف تقرير منفصل بدل الطباعة المباشرة فقط، تجهيزًا لتحليل لاحق.",
   mistakes:["نسيان أن re.findall() تُعيد قائمة حتى لو كان هناك تطابق واحد فقط، فتحتاج التعامل معها كقائمة دائمًا.","معالجة كل سطر بمعزل دون تجميع النتائج الكلية، مما يصعّب رؤية الصورة الكاملة لاحقًا."]},
70:{ex:"يمكن تمديد هذا النظام ليشمل أيضًا حفظ التنبيهات في ملف JSON دائم باستخدام ما تعلمته في وحدة المكتبات سابقًا.",
   mistakes:["الاعتماد فقط على أول 8 خانات من الهاش كمعرّف يقلل الفرادة قليلًا مقارنة بالهاش الكامل (لكنه مقبول تعليميًا).","نسيان تنسيق الرسالة النهائية بشكل واضح يسهل قراءته على محلل أمني حقيقي أثناء حادثة طارئة."]},
};
LESSONS.forEach(l => { const e = LESSON_EXTRAS[l.id]; if(e){ l.example = e.ex; l.mistakes = e.mistakes; } });

/* ---------- الوحدة 6: الاحتراف والمواضيع المتقدمة ---------- */
LESSONS.push(

L(71,"Decorators - أساسيات",
"الـDecorator دالة تُغلّف دالة أخرى لتضيف سلوكًا إضافيًا حولها دون تعديل كودها الأصلي، وتُطبَّق بوضع @اسم_الديكوريتور فوق تعريف الدالة مباشرة.",
"تُستخدم لإضافة تسجيل (Logging) أو قياس زمن أو تحقق من الصلاحيات تلقائيًا لأي دالة أمنية دون تكرار نفس الكود في كل دالة.",
"عرّف decorator باسم log_call يطبع رسالة قبل تنفيذ أي دالة يُطبَّق عليها، ثم استخدمه على دالة scan().",
`def log_call(func):
    def wrapper():
        # اطبع "Calling scan()..." قبل استدعاء func()
        return func()
    return wrapper

@log_call
def scan():
    print("Scanning...")

scan()
`,
'print("Calling scan()...")',
[RE('def\\s+log_call\\(\\s*func\\s*\\)','','تعريف الدالة الخارجية'), RE('@log_call','','استخدام الديكوريتور'), RE('print\\(','','طباعة رسالة قبل التنفيذ')]),

L(72,"Decorators مع معاملات",
"لكي تعمل الدالة المُغلَّفة (wrapper) مع أي عدد من المعاملات، يجب أن تقبل *args و**kwargs وتمررها بدورها للدالة الأصلية عند استدعائها.",
"أدوات الأمن الحقيقية تحتاج ديكوريتورات تعمل مع أي دالة بغض النظر عن عدد معاملاتها، مثل قياس زمن تنفيذ أي دالة فحص.",
"عدّل log_call ليقبل *args, **kwargs ويمررها لـfunc، ثم استخدمه على دالة scan(host) تقبل معاملًا.",
`def log_call(func):
    def wrapper(*args, **kwargs):
        print("Calling...")
        # مرّر args و kwargs لـ func() وأعد النتيجة
    return wrapper

@log_call
def scan(host):
    print(f"Scanning {host}")

scan("10.0.0.1")
`,
'return func(*args, **kwargs)',
[RE('def\\s+wrapper\\(\\s*\\*args\\s*,\\s*\\*\\*kwargs\\s*\\)','','قبول *args و **kwargs'), RE('func\\(\\s*\\*args\\s*,\\s*\\*\\*kwargs\\s*\\)','','تمرير المعاملات للدالة الأصلية')]),

L(73,"Generators - yield",
"الدالة المولّدة (Generator) تستخدم yield بدل return لإنتاج قيم واحدة تلو الأخرى دون حفظ كل النتائج في الذاكرة دفعة واحدة.",
"عند فحص ملايين عناوين IP، استخدام generator يوفر الذاكرة بشكل كبير مقارنة ببناء قائمة كاملة بكل العناوين أولًا.",
"اكتب دالة مولّدة port_generator(start, end) تُنتج كل رقم منفذ بين start وend باستخدام yield، ثم اطبع كل قيمة بحلقة for.",
`def port_generator(start, end):
    for port in range(start, end):
        # أنتج port باستخدام yield
        pass

for p in port_generator(20, 25):
    print(p)
`,
'yield port',
[RE('def\\s+port_generator\\(','','تعريف الدالة المولّدة'), RE('yield\\s+port','','استخدام yield لإنتاج القيمة')]),

L(74,"Generator Expressions",
"مثل list comprehension لكن بأقواس عادية () بدل مربعة []، وتُنشئ generator بدل قائمة كاملة، موفّرة للذاكرة عند التعامل مع بيانات ضخمة.",
"sum(x for x in logs if 'Failed' in x) يحسب العدد مباشرة دون بناء قائمة وسيطة كاملة في الذاكرة أولًا.",
"استخدم generator expression لحساب مجموع المنافذ الأكبر من 1000 في ports=[21,1433,80,3306] عبر sum().",
`ports = [21, 1433, 80, 3306]
# استخدم generator expression مع sum() لحساب مجموع المنافذ > 1000
`,
'print(sum(p for p in ports if p > 1000))',
[RE('sum\\(\\s*\\w+\\s+for\\s+\\w+\\s+in\\s+ports\\s+if','','استخدام generator expression داخل sum'), RE('print\\(','','طباعة النتيجة')]),

L(75,"Context Managers - استخدام with",
"جملة with تضمن تنفيذ إجراء تنظيف (مثل إغلاق ملف أو اتصال) تلقائيًا عند الخروج من الكتلة، حتى لو حدث خطأ أثناء التنفيذ.",
"إغلاق الاتصالات الشبكية أو ملفات السجلات تلقائيًا يمنع تسرّب الموارد (Resource Leaks) في أدوات الأمن طويلة التشغيل.",
"(محاكاة) لديك متغير log_content يمثل محتوى ملف. اطبع رسالة تؤكد أن with ستُستخدم لضمان إغلاق الملف تلقائيًا.",
`log_content = "Scan started\\nScan complete"
# اطبع رسالة تؤكد استخدام with لإدارة الملف بأمان
`,
'print("Using with statement to safely manage the file")',
[RE('print\\(','','طباعة رسالة توضيحية'), RE('with','','ذكر with في الرسالة أو الكود')]),

L(76,"Context Managers مخصصة",
"يمكن إنشاء context manager خاص بك عبر تعريف كلاس يحتوي method باسم __enter__ (يُنفَّذ عند الدخول) وmethod باسم __exit__ (يُنفَّذ عند الخروج دائمًا).",
"أداة فحص أمني يمكن أن تستخدم context manager مخصص لضمان تسجيل بداية ونهاية كل عملية فحص تلقائيًا مهما حدث أثناءها.",
"عرّف كلاس ScanSession بـ__enter__ يطبع 'Scan started' ويُعيد self، و__exit__ يطبع 'Scan ended'، ثم استخدمه بـwith.",
`class ScanSession:
    def __enter__(self):
        print("Scan started")
        return self
    def __exit__(self, exc_type, exc_val, exc_tb):
        # اطبع "Scan ended"
        pass

with ScanSession() as s:
    print("Scanning...")
`,
'print("Scan ended")',
[RE('def\\s+__enter__\\(\\s*self\\s*\\)','','تعريف __enter__'), RE('def\\s+__exit__\\(','','تعريف __exit__'), RE('with\\s+ScanSession\\(\\)','','استخدام الكلاس مع with')]),

L(77,"Type Hints أساسية",
"تلميحات الأنواع (Type Hints) تُكتب بعد النقطتين : لتوضح النوع المتوقَّع للمعامل أو القيمة المُعادة، دون أن تفرضها بايثون فعليًا عند التشغيل.",
"توضيح الأنواع في دوال الأمن (مثل is_valid_ip(ip: str) -> bool) يجعل الكود أوضح لأي مطوّر آخر ويكشف أخطاءً محتملة عبر أدوات فحص مثل mypy.",
"عرّف دالة is_valid_port(port: int) -> bool تتحقق أن القيمة بين 0 و65535، مستخدمًا type hints بشكل صحيح.",
`def is_valid_port(port: int) -> bool:
    # أعد True إذا كان port بين 0 و65535
    pass

print(is_valid_port(8080))
`,
'return 0 <= port <= 65535',
[RE('def\\s+is_valid_port\\(\\s*port\\s*:\\s*int\\s*\\)\\s*->\\s*bool','','استخدام type hints في التوقيع'), RE('return','','استخدام return')]),

L(78,"Dataclasses",
"@dataclass ديكوريتور جاهز يُولّد تلقائيًا __init__ وdunder methods أخرى للكلاسات التي تُستخدم أساسًا لتخزين بيانات، دون كتابتها يدويًا.",
"تمثيل سجل حدث أمني كامل (IP، النوع، الوقت) كـdataclass أوضح وأقصر بكثير من كتابة كلاس عادي مع __init__ يدوي.",
"استورد dataclass من dataclasses، وعرّف SecurityEvent بحقلين ip:str وseverity:str، ثم أنشئ كائنًا واطبعه.",
`from dataclasses import dataclass

@dataclass
class SecurityEvent:
    ip: str
    severity: str

event = SecurityEvent("10.0.0.1", "High")
print(event)
`,
'print(event)',
[RE('from\\s+dataclasses\\s+import\\s+dataclass','','استيراد dataclass'), RE('@dataclass','','استخدام الديكوريتور'), RE('ip\\s*:\\s*str','','تعريف حقل ip بنوعه')]),

L(79,"مكتبة itertools",
"مكتبة itertools توفر أدوات جاهزة للتعامل مع التكرارات، مثل chain() لدمج عدة قوائم في تكرار واحد دون بناء قائمة جديدة كاملة.",
"دمج قوائم منافذ من مصادر متعددة (مثل نتائج فحوصات مختلفة) عبر itertools.chain أكفأ من دمجها يدويًا بعامل +.",
"استورد itertools واستخدم chain لدمج ports1=[21,22] وports2=[80,443] في قائمة واحدة عبر list().",
`import itertools
ports1 = [21, 22]
ports2 = [80, 443]
# استخدم itertools.chain لدمجهما ثم حوّل الناتج لقائمة واطبعها
`,
'print(list(itertools.chain(ports1, ports2)))',
[RE('itertools\\.chain\\(\\s*ports1\\s*,\\s*ports2\\s*\\)','','استخدام itertools.chain'), RE('list\\(','','تحويل الناتج لقائمة')]),

L(80,"functools - lru_cache",
"@lru_cache ديكوريتور جاهز يخزّن نتائج استدعاءات سابقة لدالة تلقائيًا، فلا تُعاد حساب نفس المدخلات مرة أخرى — يُسرّع الدوال الثقيلة أو المتكررة كثيرًا.",
"دالة تتحقق من سمعة عنوان IP عبر استعلام بطيء يمكن تسريعها بشدة عبر lru_cache إن كان نفس العنوان يُفحَص عدة مرات متتالية.",
"استورد lru_cache من functools واستخدمه على دالة slow_check(ip) تطبع 'Computing...' ثم تُعيد True، واستدعِها مرتين بنفس القيمة.",
`from functools import lru_cache

@lru_cache
def slow_check(ip):
    print("Computing...")
    return True

slow_check("10.0.0.1")
slow_check("10.0.0.1")
`,
'from functools import lru_cache',
[RE('from\\s+functools\\s+import\\s+lru_cache','','استيراد lru_cache'), RE('@lru_cache','','استخدام الديكوريتور')]),

L(81,"Dict و Set Comprehension",
"مثل list comprehension تمامًا لكن بأقواس {} وبصيغة key:value للقاموس أو قيمة واحدة فقط للمجموعة، لبناء قواميس أو مجموعات في سطر واحد.",
"بناء قاموس يربط كل IP بعدد مرات ظهوره في السجلات مباشرة عبر dict comprehension أوضح من حلقة for تقليدية مع تهيئة يدوية.",
"لديك ports=[21,22,80]. أنشئ قاموسًا port_status عبر dict comprehension يربط كل منفذ بالنص 'open' كقيمة، ثم اطبعه.",
`ports = [21, 22, 80]
# أنشئ port_status عبر dict comprehension: كل منفذ مفتاح وقيمته "open"
`,
'port_status = {p: "open" for p in ports}\nprint(port_status)',
[RE('\\{\\s*p\\s*:\\s*["\']open["\']\\s*for\\s+p\\s+in\\s+ports\\s*\\}','','استخدام dict comprehension بشكل صحيح'), RE('print\\(','','طباعة النتيجة')]),

L(82,"global و nonlocal",
"داخل دالة، الكتابة على متغير من نفس اسم متغير عام (global) تُنشئ متغيرًا محليًا جديدًا افتراضيًا؛ كلمة global تُجبر بايثون على الكتابة على المتغير العام الأصلي بدلًا من ذلك.",
"عدّاد إجمالي لعدد التنبيهات الأمنية عبر كامل البرنامج يحتاج غالبًا global لتحديثه من داخل دوال مختلفة دون إعادة تمريره يدويًا في كل مرة.",
"لديك alert_count=0 عام. اكتب دالة increment_alerts() تستخدم global لزيادة القيمة بمقدار 1، ثم استدعِها واطبع النتيجة.",
`alert_count = 0

def increment_alerts():
    # استخدم global لزيادة alert_count بمقدار 1
    pass

increment_alerts()
print(alert_count)
`,
'global alert_count\nalert_count += 1',
[RE('global\\s+alert_count','','استخدام global'), RE('alert_count\\s*\\+=\\s*1','','زيادة القيمة')]),

L(83,"الوراثة المتعددة و MRO",
"بايثون تسمح لكلاس بالوراثة من أكثر من كلاس أساسي معًا: class C(A, B)، وترتيب البحث عن method عند التعارض يُحدَّد عبر خوارزمية MRO (Method Resolution Order).",
"يمكن دمج سلوك جهاز شبكي (NetworkDevice) مع سلوك قابل للتسجيل (Loggable) في كلاس واحد عبر الوراثة المتعددة بدل تكرار الكود في كل كلاس.",
"عرّف NetworkDevice بmethod connect()، وLoggable بmethod log()، ثم Router يرث من الاثنين معًا، واستدعِ method من كل منهما.",
`class NetworkDevice:
    def connect(self):
        print("Connected")

class Loggable:
    def log(self):
        print("Logging...")

class Router(NetworkDevice, Loggable):
    pass

r = Router()
r.connect()
r.log()
`,
'class Router(NetworkDevice, Loggable):\n    pass',
[RE('class\\s+Router\\(\\s*NetworkDevice\\s*,\\s*Loggable\\s*\\)','','الوراثة من كلاسين معًا'), RE('r\\.connect\\(\\)','','استدعاء method من الأول'), RE('r\\.log\\(\\)','','استدعاء method من الثاني')]),

L(84,"Abstract Base Classes",
"الكلاس المجرد (باستخدام ABC وabstractmethod) يُجبر أي كلاس فرعي على تنفيذ methods معينة إلزاميًا، وإلا يرفض بايثون إنشاء كائن منه أصلًا.",
"تصميم واجهة موحّدة لكل 'أدوات الفحص' (Scanners) في نظام أمني كبير يضمن أن كل أداة جديدة تُطبّق method scan() إلزاميًا عبر كلاس مجرد أساسي.",
"استورد ABC وabstractmethod، عرّف Scanner المجرد بmethod scan() مجردة، ثم PortScanner يرثه وينفّذ scan() فعليًا.",
`from abc import ABC, abstractmethod

class Scanner(ABC):
    @abstractmethod
    def scan(self):
        pass

class PortScanner(Scanner):
    def scan(self):
        print("Scanning ports...")

s = PortScanner()
s.scan()
`,
'class PortScanner(Scanner):\n    def scan(self):\n        print("Scanning ports...")',
[RE('from\\s+abc\\s+import\\s+ABC\\s*,\\s*abstractmethod','','استيراد ABC وabstractmethod'), RE('@abstractmethod','','تعريف method مجردة'), RE('class\\s+PortScanner\\(\\s*Scanner\\s*\\)','','الوراثة وتنفيذ method المجردة')]),

L(85,"Enum",
"Enum يُنشئ مجموعة ثابتة من القيم المسمّاة، تمنع الأخطاء الإملائية الشائعة عند استخدام نصوص حرة مثل 'high' أو 'High' أو 'HIGH' كقيم خطورة.",
"تصنيف مستوى خطورة التنبيهات الأمنية عبر Enum (Severity.HIGH بدل النص 'high') يمنع كتابة قيمة غير موجودة أصلًا بالخطأ.",
"استورد Enum، عرّف Severity(Enum) بأعضاء LOW وMEDIUM وHIGH، ثم اطبع Severity.HIGH.",
`from enum import Enum

class Severity(Enum):
    LOW = 1
    MEDIUM = 2
    HIGH = 3

print(Severity.HIGH)
`,
'from enum import Enum',
[RE('from\\s+enum\\s+import\\s+Enum','','استيراد Enum'), RE('class\\s+Severity\\(\\s*Enum\\s*\\)','','تعريف Enum جديد'), RE('HIGH\\s*=','','تعريف عضو HIGH')]),

L(86,"مكتبة logging",
"مكتبة logging المدمجة توفر نظام تسجيل احترافي بمستويات خطورة مختلفة (DEBUG, INFO, WARNING, ERROR, CRITICAL)، أفضل بكثير من الاعتماد على print() في مشاريع حقيقية.",
"نظام أمني حقيقي يحتاج تسجيل كل الأحداث بمستويات واضحة، ليتمكن المحلل من تصفية الأحداث الحرجة فقط عند مراجعة سجل ضخم لاحقًا.",
"استورد logging واستخدم logging.warning() لطباعة رسالة تحذير 'Suspicious activity detected'.",
`import logging
# استخدم logging.warning() لطباعة رسالة تحذير مناسبة
`,
'logging.warning("Suspicious activity detected")',
[RE('import\\s+logging','','استيراد logging'), RE('logging\\.warning\\(','','استخدام logging.warning')]),

L(87,"مكتبة argparse",
"argparse تبني واجهة سطر أوامر احترافية لأداتك، تقرأ الوسائط الممرَّرة عند التشغيل (مثل --host و--port) وتتحقق من صحتها تلقائيًا.",
"أدوات الأمن الاحترافية تُشغَّل غالبًا من سطر الأوامر بوسائط مرنة مثل: python scanner.py --host 10.0.0.1 --port 443، وargparse هي الأداة القياسية لهذا.",
"استورد argparse، أنشئ ArgumentParser، أضف وسيطًا --host بـadd_argument، ثم اطبع رسالة تؤكد إعداد المحلل.",
`import argparse

parser = argparse.ArgumentParser()
# أضف وسيطًا --host باستخدام parser.add_argument
print("Parser configured")
`,
'parser.add_argument("--host")',
[RE('import\\s+argparse','','استيراد argparse'), RE('ArgumentParser\\(\\)','','إنشاء ArgumentParser'), RE('add_argument\\(\\s*["\']--host["\']','','إضافة وسيط --host')]),

L(88,"subprocess آمن",
"subprocess.run() تُشغّل أوامر نظام خارجية؛ تمرير الأمر كقائمة (['ping','-c','1',host]) بدل نص واحد مع shell=True يمنع حقن الأوامر تمامًا مهما كان محتوى host.",
"استخدام shell=True مع دمج مدخل مستخدم في نص أمر واحد هو بالضبط ثغرة حقن الأوامر (Command Injection) التي تعلّمتها سابقًا — subprocess بصيغة القائمة يحلّها جذريًا.",
"استورد subprocess، واستخدم subprocess.run بصيغة القائمة الآمنة ['echo', 'test'] بدل نص واحد مع shell=True.",
`import subprocess
# استخدم subprocess.run بصيغة القائمة الآمنة: ["echo", "test"]
`,
'subprocess.run(["echo", "test"])',
[RE('import\\s+subprocess','','استيراد subprocess'), RE('subprocess\\.run\\(\\s*\\[','','استخدام صيغة القائمة الآمنة بدل shell=True')]),

L(89,"متغيرات البيئة os.environ",
"متغيرات البيئة (Environment Variables) تخزّن إعدادات حساسة (مثل مفاتيح API) خارج الكود المصدري نفسه، وتُقرَأ عبر os.environ.get('NAME').",
"تخزين كلمات مرور أو مفاتيح API مباشرة داخل الكود المصدري (Hardcoding) خطأ أمني شائع وخطير؛ متغيرات البيئة تحل هذه المشكلة جذريًا.",
"استورد os واستخدم os.environ.get() لقراءة متغير باسم 'API_KEY' مع قيمة افتراضية 'not_set'، واطبع النتيجة.",
`import os
# اقرأ متغير البيئة API_KEY بقيمة افتراضية "not_set" باستخدام os.environ.get()
`,
'print(os.environ.get("API_KEY", "not_set"))',
[RE('import\\s+os','','استيراد os'), RE('os\\.environ\\.get\\(\\s*["\']API_KEY["\']','','استخدام os.environ.get بأمان')]),

L(90,"asyncio أساسيات",
"asyncio مكتبة مدمجة للبرمجة غير المتزامنة في بايثون، تسمح بتنفيذ عدة عمليات (مثل فحص عدة أجهزة) شبه متزامن دون استخدام threading كامل.",
"فحص مئات الأجهزة على الشبكة أسرع بكثير عبر asyncio مقارنة بفحصها واحدًا تلو الآخر بشكل متتالي وبطيء.",
"استورد asyncio، عرّف دالة async باسم scan_async() تطبع 'Scan complete'، ثم شغّلها عبر asyncio.run().",
`import asyncio

async def scan_async():
    print("Scan complete")

# شغّل الدالة باستخدام asyncio.run()
`,
'asyncio.run(scan_async())',
[RE('import\\s+asyncio','','استيراد asyncio'), RE('async\\s+def\\s+scan_async','','تعريف دالة async'), RE('asyncio\\.run\\(','','تشغيل الدالة عبر asyncio.run')]),

L(91,"مفهوم Sockets",
"الـSocket هو نقطة نهاية اتصال شبكي بين جهازين، ومكتبة socket المدمجة هي الأساس الذي تُبنى عليه كل برامج الشبكات في بايثون تقريبًا.",
"فهم socket.AF_INET (عائلة عناوين IPv4) وsocket.SOCK_STREAM (بروتوكول TCP) أساسي لفهم كيف تُبنى أدوات فحص الشبكات الاحترافية من الصفر.",
"استورد socket، أنشئ كائن socket بـAF_INET وSOCK_STREAM، واطبع رسالة تؤكد إنشاءه بنجاح.",
`import socket
# أنشئ كائن socket بـ socket.AF_INET و socket.SOCK_STREAM
print("Socket created")
`,
's = socket.socket(socket.AF_INET, socket.SOCK_STREAM)',
[RE('import\\s+socket','','استيراد socket'), RE('socket\\.socket\\(\\s*socket\\.AF_INET\\s*,\\s*socket\\.SOCK_STREAM\\s*\\)','','إنشاء socket بشكل صحيح')]),

L(92,"تحليل الحزم (محاكاة)",
"حزمة الشبكة (Packet) تحتوي بيانات مُهيكَلة مثل عنوان المصدر والوجهة ونوع البروتوكول؛ تحليلها يعني استخراج هذه الحقول من البيانات الخام المُستلَمة.",
"أدوات تحليل حركة الشبكة (مثل Wireshark) تقوم بالضبط بهذا: تفكيك البيانات الخام لحزم مفهومة يمكن للمحلل الأمني قراءتها وتفسيرها.",
"لديك packet قاموس يحاكي حزمة شبكية بمفاتيح src وdst وprotocol. اطبع رسالة منسقة تلخّص هذه الحقول الثلاثة.",
`packet = {"src": "10.0.0.5", "dst": "10.0.0.1", "protocol": "TCP"}
# اطبع رسالة منسقة تلخّص src و dst و protocol
`,
'print(f"{packet[\'protocol\']}: {packet[\'src\']} -> {packet[\'dst\']}")',
[RE('packet\\[', '', 'الوصول لحقول القاموس'), RE('print\\(','','طباعة ملخص الحزمة')]),

L(93,"صلاحيات الملفات المتقدمة",
"os.stat(path) تُعيد معلومات تفصيلية عن ملف، بما فيها st_mode الذي يحتوي بيانات الصلاحيات؛ يمكن تحويلها لصيغة مقروءة مثل rwxr-xr-x عبر مكتبة stat.",
"مراجعة صلاحيات ملفات النظام الحساسة تلقائيًا (بحثًا عن ملفات بصلاحيات كتابة مفتوحة للجميع مثلًا) جزء من أي عملية تدقيق أمني شامل للخادم.",
"(محاكاة) لديك permissions_octal = 0o777. اطبع رسالة تحذير 'Insecure: world-writable' لأن هذه الصلاحية تسمح للجميع بالكتابة.",
`permissions_octal = 0o777
# اطبع تحذيرًا لأن 0o777 تعني صلاحيات كاملة للجميع (غير آمنة)
`,
'print("Insecure: world-writable")',
[RE('permissions_octal','','استخدام المتغير المُعطى'), RE('print\\(','','طباعة رسالة التحذير')]),

L(94,"تحليل YAML/Config آمن",
"ملفات الإعدادات (مثل YAML أو JSON) يجب تحليلها دائمًا عبر محلّلات آمنة مخصصة (yaml.safe_load بدل yaml.load العادية) لتفادي تنفيذ كود خبيث محتمل داخل الملف.",
"بعض صيغ YAML القديمة تسمح بتضمين استدعاءات بايثون كاملة داخل الملف نفسه؛ yaml.safe_load() تحظر هذه الميزة الخطرة وتقرأ البيانات فقط بأمان.",
"(محاكاة بدون مكتبة yaml فعلية) اطبع رسالة تؤكد أهمية استخدام yaml.safe_load() بدل yaml.load() عند قراءة ملفات إعدادات خارجية.",
`# اطبع رسالة تؤكد استخدام yaml.safe_load() الآمنة
`,
'print("Always use yaml.safe_load() instead of yaml.load()")',
[RE('safe_load','','ذكر safe_load في الرسالة'), RE('print\\(','','طباعة الرسالة')]),

L(95,"اختبار الوحدات بـ unittest",
"مكتبة unittest المدمجة توفر إطار عمل احترافي لكتابة اختبارات منظمة، عبر كلاس يرث من unittest.TestCase وmethods تبدأ بـtest_.",
"قبل نشر أداة أمنية، كتابة اختبارات رسمية بـunittest (بدل assert مبعثرة) تضمن أن كل تعديل مستقبلي في الكود لا يكسر الوظائف الموجودة بصمت.",
"استورد unittest، عرّف كلاس TestSecurity(unittest.TestCase) بmethod test_port_valid تتحقق عبر assertTrue أن 443 بين 0 و65535.",
`import unittest

class TestSecurity(unittest.TestCase):
    def test_port_valid(self):
        # استخدم self.assertTrue للتحقق من أن 0 <= 443 <= 65535
        pass
`,
'self.assertTrue(0 <= 443 <= 65535)',
[RE('import\\s+unittest','','استيراد unittest'), RE('class\\s+TestSecurity\\(\\s*unittest\\.TestCase\\s*\\)','','الوراثة من TestCase'), RE('self\\.assertTrue\\(','','استخدام assertTrue')]),

L(96,"Mocking أساسي",
"الـMocking يستبدل جزءًا حقيقيًا من النظام (مثل استدعاء شبكي بطيء) بكائن وهمي يحاكي سلوكه أثناء الاختبار، لتفادي الاعتماد على موارد خارجية حقيقية بطيئة أو غير موثوقة.",
"اختبار دالة تعتمد على استدعاء API خارجي حقيقي بطيء أو مكلف يصبح سريعًا وموثوقًا عبر استبداله بـMock يُعيد نتيجة ثابتة معروفة مسبقًا.",
"استورد Mock من unittest.mock، أنشئ كائنًا وهميًا fake_api واضبط fake_api.return_value = 'OK'، ثم استدعِه واطبع النتيجة.",
`from unittest.mock import Mock

fake_api = Mock()
# اضبط fake_api.return_value إلى "OK" ثم استدعِه واطبع النتيجة
`,
'fake_api.return_value = "OK"\nprint(fake_api())',
[RE('from\\s+unittest\\.mock\\s+import\\s+Mock','','استيراد Mock'), RE('fake_api\\.return_value\\s*=','','ضبط قيمة الإرجاع الوهمية')]),

L(97,"Rate Limiting متقدم (Token Bucket)",
"خوارزمية Token Bucket تمنح 'رموزًا' (tokens) بمعدل ثابت، وكل طلب يستهلك رمزًا واحدًا؛ إن نفدت الرموز، يُرفَض الطلب حتى تتجدد — أكثر مرونة من عدّاد بسيط لأنها تسمح بدفعات قصيرة (Bursts) معقولة.",
"أنظمة API الحقيقية تستخدم Token Bucket أو خوارزميات مشابهة بدل عدّاد المحاولات البسيط الذي تعلمته سابقًا، لتحقيق توازن أفضل بين الأمان وتجربة المستخدم.",
"لديك tokens=3 وrequested=5. اطبع 'Rate limited' إذا كانت requested أكبر من tokens المتاحة حاليًا.",
`tokens = 3
requested = 5
# قارن requested مع tokens المتاحة واطبع "Rate limited" إذا لزم الأمر
`,
'if requested > tokens:\n    print("Rate limited")',
[RE('if\\s+requested\\s*>\\s*tokens','','مقارنة الطلبات المتاحة بالرموز')]),

L(98,"مشروع: أداة فحص شبكة متكاملة",
"مشروع يجمع بين الدوال والقوائم والشروط لبناء أداة فحص منافذ متكاملة تصنف كل منفذ وتُنتج تقريرًا نهائيًا منظمًا دفعة واحدة.",
"هذا يحاكي بالضبط الخطوة الأولى في أي أداة فحص أمني احترافية حقيقية: مسح نطاق، تصنيف النتائج، ثم عرض تقرير مقروء وواضح.",
"اكتب دالة scan_report(ports, open_ports) تُعيد قائمة نصوص تصنّف كل منفذ في ports كـ'Open' أو'Closed' بناءً على open_ports.",
`def scan_report(ports, open_ports):
    report = []
    for p in ports:
        # أضف "Port {p}: Open" أو "Port {p}: Closed" إلى report
        pass
    return report

print(scan_report([21, 22, 80], [22, 80]))
`,
'report.append(f"Port {p}: Open" if p in open_ports else f"Port {p}: Closed")',
[RE('def\\s+scan_report\\(','','تعريف الدالة'), RE('for\\s+p\\s+in\\s+ports','','الحلقة على المنافذ'), RE('report\\.append\\(','','إضافة النتيجة للتقرير')]),

L(99,"مشروع: نظام تسجيل أحداث احترافي",
"مشروع يجمع logging وdatetime وclasses لبناء نظام تسجيل أحداث أمنية احترافي يحفظ كل حدث بطابع زمني ومستوى خطورة واضحين.",
"هذا يحاكي الطبقة الأساسية لأي نظام SIEM حقيقي: كل شيء يبدأ بتسجيل منظم وموثوق للأحداث قبل أي تحليل أو تنبيه لاحق.",
"اكتب دالة log_event(severity, message) تطبع رسالة بصيغة [severity] message باستخدام f-string.",
`def log_event(severity, message):
    # اطبع بصيغة [severity] message
    pass

log_event("HIGH", "Unauthorized access attempt")
`,
'print(f"[{severity}] {message}")',
[RE('def\\s+log_event\\(','','تعريف الدالة'), RE('print\\(\\s*f["\']','','طباعة بصيغة f-string منسقة')]),

L(100,"مشروع التخرج: لوحة SOC محاكاة",
"المشروع النهائي يجمع كل ما تعلمته عبر الوحدة كاملة: classes، decorators، logging، وdataclasses، لبناء محاكاة مصغّرة للوحة مراقبة أمنية (SOC Dashboard) حقيقية.",
"هذا يمثّل قمة ما تعلمته: دمج عدة مفاهيم متقدمة معًا (وليس كل مفهوم بمعزل عن الآخرين) لبناء نظام متكامل، تمامًا كما تعمل الأدوات الأمنية الاحترافية الحقيقية.",
"أكمل دالة dashboard_summary(events) تُعيد عدد الأحداث ذات severity='HIGH' فقط من قائمة قواميس events.",
`events = [{"severity": "HIGH", "msg": "Breach attempt"}, {"severity": "LOW", "msg": "Login OK"}, {"severity": "HIGH", "msg": "Malware detected"}]

def dashboard_summary(events):
    # عدّ الأحداث ذات severity == "HIGH" فقط وأعد العدد
    pass

print(dashboard_summary(events))
`,
'return sum(1 for e in events if e["severity"] == "HIGH")',
[RE('def\\s+dashboard_summary\\(','','تعريف الدالة'), RE('severity["\']?\\s*\\]?\\s*==\\s*["\']HIGH["\']','','التحقق من severity=HIGH'), RE('return','','استخدام return')]),

);

/* ---------- امتداد LESSON_EXTRAS للوحدة 6 (71-100) ---------- */
Object.assign(LESSON_EXTRAS, {
71:{ex:"يمكن أيضًا تطبيق أكثر من ديكوريتور على نفس الدالة معًا، بالترتيب من الأقرب للدالة إلى الأبعد عند التنفيذ الفعلي.",
   mistakes:["نسيان return wrapper في نهاية الديكوريتور الخارجي، فيُعيد None بدل الدالة المُغلَّفة الجديدة.","الخلط بين اسم الدالة الأصلية func واسم الدالة المُغلِّفة wrapper عند الاستدعاء داخل الديكوريتور."]},
72:{ex:"يمكن أيضًا كتابة ديكوريتور يقبل هو نفسه معاملات (مثل @retry(times=3))، وهذا يتطلب مستوى تغليف إضافي حول ما تعلمته هنا.",
   mistakes:["نسيان @functools.wraps(func) فوق wrapper في الكود الاحترافي، مما يفقد الدالة الناتجة اسمها ووثائقها الأصلية.","الاعتقاد أن *args, **kwargs إلزامية دائمًا حتى لو كانت الدالة المستهدفة لا تقبل أي معاملات."]},
73:{ex:"يمكن استخدام next(gen) لسحب قيمة واحدة يدويًا من المولّد في كل مرة، بدل المرور عبر حلقة for كاملة دفعة واحدة.",
   mistakes:["محاولة تكرار نفس الـgenerator مرتين، فبعد استهلاكه بالكامل مرة واحدة يصبح فارغًا ولا يُعيد أي قيم إضافية.","الخلط بين yield وyield from عند محاولة تفويض التوليد لمولّد آخر داخلي."]},
74:{ex:"يمكن أيضًا استخدام max()/min() مع generator expression مباشرة: max(x for x in ports) دون تخزين وسيط.",
   mistakes:["إضافة أقواس مربعة [] بدل الأقواس العادية ()، مما يحوّلها لقائمة كاملة تفقد ميزة توفير الذاكرة.","محاولة استخدام نفس الـgenerator expression أكثر من مرة، فهو يُستهلك مرة واحدة فقط مثل أي generator."]},
75:{ex:"with open('f.txt') as file: تضمن إغلاق الملف حتى لو حدث استثناء أثناء قراءته، بعكس open()/close() اليدوية المعرَّضة للنسيان.",
   mistakes:["فتح ملف بدون with ونسيان استدعاء close() يدويًا لاحقًا، خصوصًا إن حدث استثناء يمنع الوصول لسطر close().","الاعتقاد أن with تعمل مع أي كائن تلقائيًا، بينما تتطلب دعم بروتوكول __enter__/__exit__ تحديدًا."]},
76:{ex:"يمكن لـ__exit__ أن تُعيد True لتكتم أي استثناء حدث داخل كتلة with بدل السماح له بالانتشار خارجها.",
   mistakes:["نسيان تعريف أحد الطريقتين (__enter__ أو __exit__) رغم أن كلتيهما مطلوبتان معًا لتفعيل بروتوكول with الكامل.","نسيان أن __enter__ يجب أن تُعيد قيمة (غالبًا self) لتكون متاحة عبر as داخل جملة with."]},
77:{ex:"يمكن استخدام Optional[str] من مكتبة typing للإشارة إلى أن القيمة قد تكون str أو None معًا.",
   mistakes:["الاعتقاد أن بايثون ترفض تلقائيًا القيم ذات النوع الخاطئ بسبب type hints، بينما هي تلميحات غير مُلزَمة وقت التشغيل الفعلي.","نسيان -> لتحديد نوع القيمة المُعادة، فتُكتب فقط أنواع المعاملات دون توضيح نوع الإرجاع."]},
78:{ex:"يمكن إضافة قيم افتراضية للحقول: severity: str = 'Low'، تمامًا كمعاملات الدوال العادية ذات القيم الافتراضية.",
   mistakes:["نسيان استيراد dataclass من مكتبة dataclasses قبل استخدام @dataclass مباشرة فوق الكلاس.","نسيان كتابة type hint لكل حقل، فهي مطلوبة إلزاميًا لتعريف حقول dataclass بشكل صحيح."]},
79:{ex:"itertools.count(start=1) تُنشئ عدّادًا لا نهائيًا يبدأ من 1، مفيد جدًا عند دمجه مع break للتحكم اليدوي في متى يتوقف.",
   mistakes:["نسيان استيراد itertools قبل استخدام أي من دوالها المتعددة.","محاولة طباعة نتيجة itertools.chain() مباشرة متوقعًا رؤية قائمة، بينما تحتاج تحويلها عبر list() أولًا للعرض الكامل."]},
80:{ex:"يمكن مسح الذاكرة المؤقتة المخزَّنة يدويًا عبر slow_check.cache_clear()، مفيد عند تغيّر البيانات الأساسية فعليًا.",
   mistakes:["استخدام lru_cache على دالة تُعيد نتائج مختلفة لنفس المدخلات بمرور الوقت، مما يُخزِّن نتيجة قديمة خاطئة دون تحديثها.","نسيان أن lru_cache تتطلب معاملات قابلة للتجزئة (hashable)، فتمرير قائمة كمعامل يسبب خطأ TypeError."]},
81:{ex:"يمكن أيضًا إضافة شرط تصفية داخل dict comprehension: {p:'open' for p in ports if p>1000} لتضمين عناصر مختارة فقط.",
   mistakes:["الخلط بين dict comprehension ({k:v for...}) وset comprehension ({x for...})، فالفرق الوحيد هو وجود النقطتين : أم لا.","نسيان أن نتيجة set comprehension غير مرتبة، فلا يجب الاعتماد على ترتيب عناصرها لاحقًا في الكود."]},
82:{ex:"nonlocal تُستخدم للحالة المشابهة تمامًا لكن مع الدوال المتداخلة (دالة داخل دالة)، للكتابة على متغير الدالة الخارجية المحيطة.",
   mistakes:["نسيان كلمة global قبل محاولة تعديل متغير عام داخل دالة، فتنشأ نسخة محلية منفصلة دون أي رسالة خطأ تنبّه لذلك.","الإفراط في استخدام global لتبسيط الكود، رغم أنه يجعل تتبع من يُعدّل المتغير أصعب بكثير في البرامج الكبيرة."]},
83:{ex:"ClassName.__mro__ تعرض ترتيب البحث الفعلي بين الكلاسات الأساسية المتعددة، مفيدة جدًا لفهم أي method ستُستدعى فعليًا عند التعارض.",
   mistakes:["الإفراط في استخدام الوراثة المتعددة لعدة مستويات معقدة، مما يجعل تتبع مصدر أي method صعبًا جدًا لاحقًا.","الاعتقاد أن ترتيب الوراثة class C(A, B) لا يهم، بينما هو يحدد بالضبط أي method تُستخدم أولًا عند تعارض الأسماء."]},
84:{ex:"محاولة إنشاء كائن مباشرة من كلاس يرث من ABC ويحتوي method مجردة غير مُطبَّقة بالكامل تسبب TypeError فورًا يمنع الإنشاء الخاطئ.",
   mistakes:["نسيان @abstractmethod فوق الدالة المجردة، فبدونها لا يُجبَر الكلاس الفرعي فعليًا على تنفيذها.","محاولة إنشاء كائن مباشرة من الكلاس المجرد نفسه، وهذا ممنوع دائمًا إن احتوى method مجردة واحدة على الأقل."]},
85:{ex:"يمكن مقارنة قيم Enum مباشرة بـ== أو is، وكلاهما يعمل بشكل موثوق لأن كل عضو Enum فريد وثابت طوال تشغيل البرنامج.",
   mistakes:["استخدام نصوص حرة (strings) بدل Enum لتمثيل حالات ثابتة محدودة، مما يسمح بأخطاء إملائية صامتة تمر دون أي تحذير.","نسيان استيراد Enum من مكتبة enum قبل استخدامه لتعريف كلاس جديد يرث منها."]},
86:{ex:"logging.basicConfig(level=logging.INFO) تحدد الحد الأدنى لمستوى الخطورة الذي سيُطبَع فعليًا؛ أي رسالة أقل من هذا المستوى تُتجاهَل صامتة.",
   mistakes:["استخدام print() للتسجيل في مشاريع حقيقية كبيرة بدل logging، مما يصعّب التحكم بمستوى التفصيل لاحقًا دون تعديل الكود.","نسيان استدعاء logging.basicConfig() أولًا، فبعض الرسائل قد لا تظهر بالمستوى المتوقَّع دون هذا الإعداد."]},
87:{ex:"argparse تُولّد تلقائيًا رسالة مساعدة (--help) توضح كل الوسائط المتاحة، دون الحاجة لكتابتها يدويًا بنفسك.",
   mistakes:["نسيان استدعاء parser.parse_args() في النهاية لتفعيل قراءة الوسائط الفعلية بعد تعريفها جميعًا.","عدم تحديد type=int لوسيط رقمي مثل المنفذ، فتصل القيمة كنص افتراضيًا وتحتاج تحويلًا يدويًا لاحقًا."]},
88:{ex:"subprocess.run(cmd_list, capture_output=True) تلتقط ناتج الأمر (stdout/stderr) كنص يمكن معالجته برمجيًا بدل طباعته مباشرة فقط.",
   mistakes:["استخدام subprocess.run(cmd_string, shell=True) مع مدخل مستخدم مباشرة، وهذا يفتح ثغرة حقن أوامر خطيرة جدًا.","نسيان تحويل كل عناصر قائمة الأمر لنصوص، فتمرير رقم صحيح مباشرة داخل القائمة قد يسبب خطأ نوع."]},
89:{ex:"os.environ.get('KEY', 'default') تُعيد قيمة افتراضية آمنة إن لم يكن المتغير معرّفًا، بدل التسبب في خطأ KeyError مباشر.",
   mistakes:["كتابة مفاتيح API أو كلمات مرور مباشرة كنصوص ثابتة في الكود المصدري، مما يعرّضها للتسرّب عند رفع الكود لمستودع عام.","استخدام os.environ['KEY'] المباشرة بدل .get()، مما يسبب توقف البرنامج بخطأ إن لم يكن المتغير معرّفًا أصلًا."]},
90:{ex:"await تُستخدم فقط داخل دالة مُعرَّفة بـasync def، وتنتظر اكتمال عملية غير متزامنة أخرى دون تجميد باقي البرنامج أثناء الانتظار.",
   mistakes:["نسيان كلمة async قبل def عند تعريف دالة تحتوي await بداخلها، مما يسبب خطأ نحوي مباشر.","محاولة استدعاء دالة async عادية دون await أو asyncio.run()، فتُعيد كائن coroutine غير مُنفَّذ بدل النتيجة الفعلية."]},
91:{ex:"socket.settimeout(seconds) يمنع الأداة من التجمد للأبد بانتظار استجابة من جهاز لا يستجيب، وهي خطوة أمان ضرورية في أي أداة فحص حقيقية.",
   mistakes:["نسيان تحديد timeout عند إنشاء اتصال socket، مما قد يجعل الأداة تنتظر إلى ما لا نهاية بانتظار استجابة من جهاز غير متجاوب.","الخلط بين SOCK_STREAM (TCP، موثوق ومرتب) وSOCK_DGRAM (UDP، أسرع لكن غير مضمون الترتيب أو الوصول)."]},
92:{ex:"في بايثون الحقيقية، تُستخدم مكتبات متخصصة مثل scapy لتحليل الحزم الحقيقية؛ هذا الدرس يحاكي المفهوم الأساسي فقط بقاموس بسيط.",
   mistakes:["الخلط بين تحليل الحزم الحقيقي (الذي يتطلب صلاحيات خاصة والتعامل مع بايتات خام) ومحاكاته التعليمية المبسّطة هنا.","افتراض أن كل الحزم لها نفس البنية الثابتة، بينما البروتوكولات المختلفة (TCP, UDP, ICMP) لها حقول مختلفة تمامًا."]},
93:{ex:"stat.filemode(mode) تحوّل الرقم الثماني للصلاحيات إلى النص المألوف مثل '-rwxr-xr-x' الذي تراه في أوامر ls -l على Unix/Linux.",
   mistakes:["الخلط بين الرقم الثماني للصلاحيات (مثل 0o755) وتمثيله النصي المقروء (مثل rwxr-xr-x)، فهما تمثيلان مختلفان لنفس المعنى.","افتراض أن os.stat تعمل بنفس الطريقة على كل أنظمة التشغيل، بينما بعض الحقول خاصة بأنظمة Unix/Linux تحديدًا."]},
94:{ex:"نفس مبدأ 'JSON.parse بدل eval' الذي تعلمته سابقًا ينطبق هنا تمامًا: استخدم دائمًا المحلّل الآمن المخصص للبيانات، وتجنّب أي محلّل يسمح بتنفيذ كود.",
   mistakes:["استخدام yaml.load() العادية بدل yaml.safe_load()، رغم أن الأولى قد تسمح بتنفيذ كود خبيث من ملف غير موثوق.","الوثوق بملفات إعدادات قادمة من مصدر خارجي دون فحص محتواها، تمامًا كأي مدخل مستخدم آخر غير موثوق."]},
95:{ex:"self.assertEqual(a, b) داخل method اختبار تتحقق أن a يساوي b، وتُظهر رسالة فشل واضحة تتضمن القيمتين الفعليتين إن لم يتطابقا.",
   mistakes:["تسمية methods الاختبار بأسماء لا تبدأ بـtest_، فـunittest تتعرف تلقائيًا فقط على methods تبدأ بهذه البادئة تحديدًا.","كتابة اختبار واحد ضخم يفحص كل شيء معًا بدل تقسيمه لعدة اختبارات صغيرة كل منها يفحص حالة واحدة محددة."]},
96:{ex:"من unittest.mock import patch تسمح باستبدال دالة حقيقية مؤقتًا بـMock أثناء الاختبار فقط، ثم تعود الدالة الأصلية تلقائيًا بعده.",
   mistakes:["اختبار دوال تعتمد على موارد خارجية حقيقية (شبكة، قاعدة بيانات) دون Mocking، مما يجعل الاختبارات بطيئة وغير موثوقة.","الإفراط في استخدام Mock حتى للأجزاء البسيطة التي لا تحتاجه، مما يُعقّد الاختبارات دون داعٍ حقيقي."]},
97:{ex:"على عكس العدّاد البسيط الذي يُصفَّر دفعة واحدة، تتجدد الرموز في Token Bucket تدريجيًا بمرور الوقت، مما يمنح مرونة أكبر لحركة استخدام طبيعية متفاوتة.",
   mistakes:["الخلط بين Token Bucket (يسمح بدفعات قصيرة معقولة) والعدّاد البسيط (يرفض فورًا عند تجاوز حد ثابت دون أي مرونة).","تصميم النظام دون التفكير في كيفية 'تجدد' الرموز بمرور الوقت، وهو جوهر الفرق عن مجرد عدّاد يُصفَّر دوريًا."]},
98:{ex:"يمكن توسيع هذه الأداة لاحقًا بإضافة تسجيل logging وargparse لقراءة النطاق من سطر الأوامر، بدل النطاق الثابت هنا.",
   mistakes:["نسيان تصنيف النتائج (مفتوح/مغلق) بوضوح في التقرير النهائي، فتقرير بلا تصنيف واضح أقل فائدة عمليًا لمحلل الأمن.","كتابة منطق الفحص والتقرير في دالة واحدة ضخمة بدل تقسيمه لدوال أصغر مسؤولة كل منها عن مهمة واحدة."]},
99:{ex:"يمكن توسيع هذا النظام لاحقًا ليكتب السجلات فعليًا لملف عبر logging.FileHandler بدل الطباعة المباشرة فقط في وحدة التحكم.",
   mistakes:["الاعتماد على print() البسيطة بدل نظام logging حقيقي في مشروع يُفترَض أن يكون احترافيًا وقابلًا للصيانة.","نسيان تضمين مستوى الخطورة (severity) بوضوح في كل رسالة مُسجَّلة، مما يصعّب التصفية لاحقًا حسب الأهمية."]},
100:{ex:"يمكن تخيّل توسيع هذه اللوحة لاحقًا لتشمل واجهة ويب حقيقية (عبر Flask مثلًا) تعرض هذه التنبيهات بشكل تفاعلي بدل الطباعة النصية فقط.",
   mistakes:["الاكتفاء بدمج ميزة واحدة أو ميزتين فقط بدل الاستفادة الحقيقية من تكامل كل ما تعلمته عبر الوحدة بأكملها في هذا المشروع الختامي.","عدم اختبار المشروع النهائي بسيناريوهات متعددة قبل اعتباره مكتملًا وجاهزًا."]},
});
LESSONS.forEach(l => { const e = LESSON_EXTRAS[l.id]; if(e){ l.example = e.ex; l.mistakes = e.mistakes; } });

export { LESSONS, LESSON_EXTRAS };
