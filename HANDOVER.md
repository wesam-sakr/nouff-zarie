# Nouff Zarie: تسليم الفرونت

## التشغيل
- `npm install` ثم `npm run build` (أو `npm run watch:html` وقت الشغل).
- التعديل في `src/` بس. ملفات الـ HTML اللي بره `src/` متولّدة.
- Bootstrap: المستخدم بس في `scss/bootstrap-custom.scss`، والناتج `css/bootstrap.ltr.min.css` و `css/bootstrap.rtl.min.css`.

## الصفحات
| الصفحة | الحالة |
|---|---|
| `index.html` | جاهزة |
| `consultations.html` | جاهزة |
| `consultation_individual.html` | جاهزة |
| `consultation_fetal.html` | جاهزة |
| `consultation_coaching.html` | جاهزة |
| `sessions_package.html` | جاهزة |
| `my_services.html` | جاهزة |
| `session_preparation.html` | جاهزة (`#policy` = سياسة التأجيل والإلغاء) |
| `about_me.html` | جاهزة |
| `what_is_aaflj.html` | جاهزة |
| `testimonials.html` | جاهزة. الفيديو لسه: `data-video-src` فاضي |
| `contact.html` | جاهزة |
| `course_true_self.html` و `course_ethics.html` | جاهزين |
| `lectures.html` و `lecture_*.html` (8) | جاهزة. الثمانية قالب واحد، فتبقى صفحة Blade واحدة |
| `register_interest.html` | جاهزة |
| `c_suite_program.html` | جاهزة |
| `corporate_enquiry.html` | جاهزة |
| `booking*.html` (9 صفحات) | جاهزة. الترتيب تحت في «الحجز» |
| `books.html` و `book.html` | جاهزين، ومعاهم حالة «قريبًا» |
| `cart.html` و `checkout.html` و `order_confirmed.html` | جاهزين |
| `art_shop.html` و `artwork_*.html` (11) | جاهزة. الـ 11 قالب واحد، فتبقى صفحة Blade واحدة. مالهاش تصميم في Figma، فاتعملت بنفس شكل صفحات الكتب |
| `articles.html` و `article_*.html` (5) | جاهزين. الخمسة قالب واحد |
| `meditations.html` | جاهزة |
| `terms.html` و `privacy.html` | جاهزين. القايمة الجانبية بتتعلّم لوحدها مع السكرول |
| `404.html` | جاهزة. لازم ترجع status 404، واللينكات تبقى مطلقة |
| `aaflj_questionnaire.html` | مالهاش تصميم. اللينك في `booking_confirmation.html` |

## الأسلوب
- الـ layout كله Bootstrap: `container-fluid` و `row` و `col-*` والـ utilities. `css/style.css` للشكل بس.
- `py-5` و `py-6` (الصفحات الداخلية) و `gx-5` متظبطين على مسافات Figma في `scss/bootstrap-custom.scss`.
- العناوين: `title` جواها `secName` و `secTitle` (ومعاها `lg` أو `sm`)، والوصف `secDesc`.
- الزراير: `main-btn`، ومعاها `outline` أو `light` أو `gold`.
- الألوان: `--main` و `--secondary` و `--mainOp` في أول `style.css`.

## الملفات المشتركة
| الملف | المحتوى |
|---|---|
| `src/partials/header.html` | الـ navbar. الصفحة الحالية من `nav:` في أول ملف الصفحة، ولينك الدروب داون بياخد `active` لوحده (وصفحات التفاصيل من `menu:`) |
| `src/partials/footer.html` | الفوتر وفورم الاشتراك |
| `src/partials/meditation.html` | سكشن التأمل المجاني بكل حالاته |
| `src/partials/cta.html` | سكشن Begin today |
| `src/partials/speaker.html` | سكشن Your speaker في المحاضرات |
| `src/partials/preparing.html` | سكشن Preparing for your consultation |
| `src/partials/sprite.html` | الأيقونات |

## الكروت (كل واحد loop في Blade)
`stat-item` و `org-card` و `testimonial-card` و `offer-card`: الـ loop على الـ `col` كله.

في صفحات الاستشارات: `service-card` و `package-item` و `price-card` و `other-card` بنفس الطريقة، ومعاهم `num-card` و `offer-item` و `explore-card` و `quote-card` و `lecture-card` و `module-card`، و `info-item` و `line-list li` و `check-list li` و `tr` بتتكرر مباشرة.

- `card dark`: الكارت الغامق (الباقة المميزة).
- الجداول: كل `td` لازم يبقى عليه `data-label` باسم العمود، لأن الجدول بيتحول كروت على الموبايل. القيمة دي بتتترجم مع النصوص.

## الحجز
**المجاني:** `booking` ← `booking_free_review` ← `booking_free_confirmation`
**المدفوع:** `booking` ← (`booking_intake` للـ Fetal بس) ← `booking_appointment` ← `booking_details` ← `booking_review` ← `booking_payment` ← `booking_confirmation`

- الفتح على خدمة معينة: `booking.html?service=individual|fetal|coaching|package`، ومع الباقات `&sessions=5|6|8`.
- كل الـ forms `POST`. الـ action في الخطوات الأولى هو الصفحة اللي بعدها عشان المعاينة. الإرسال النهائي على `/bookings/free` و `/bookings/pay` (مبدئي): صفحات التأكيد السيرفر بس اللي يفتحها.
- الأسعار والمدد في الـ HTML: `data-total` و `data-duration` على الاختيارات، و `data-online` و `data-person` على الـ `option`. الـ JS بيعرضها بس، والسيرفر لازم يحسب السعر من عنده.
- `data-panel="..."`: الجزء بيظهر مع اختياره. المخفي `disabled`، فمش بيتبعت.
- حقول الكارت من غير `name` عن قصد: لازم تتبدل بحقول بوابة الدفع، وبيانات الكارت ماتعديش على السيرفر.
- إجابات `booking_intake` بيانات صحية: تخزين مشفّر، ومن غير logs.

| الحالة | تتفعّل إزاي |
|---|---|
| ميعاد محجوز | `disabled` على الـ radio ومعاه كلمة Unavailable |
| يوم من غير مواعيد | شيل `hidden` من الرسالة اللي تحت المواعيد |
| غلط في حقل | `is-invalid` على الحقل |
| الدفع اترفض | شيل `hidden` من كل `[data-declined]`، وحطها على `[data-pay-label]`، و `is-invalid` على رقم الكارت |
| جاري تأكيد الدفع | بتظهر لوحدها وقت الإرسال |
| استبيان AAFLJ في التأكيد | مع الـ Coaching بس، احذف الكارت في الباقي |

| الصفحة | أسماء الحقول |
|---|---|
| `booking` | `type` `service` `format` `session` `agreed` `payment_option`، والمجاني: `name` `email` `phone` `preferred_time` `topic` |
| `booking_intake` | `topic` `therapy` `medication` `confirm` |
| `booking_appointment` | `date` `time` |
| `booking_details` | `name` `email` `phone` `notes` |
| `booking_review` | `store_details` `accept_terms` |
| `booking_payment` | `method` |

الصفحات دي `noindex` ما عدا `booking.html`، فـ SEO في Lighthouse بيقل فيها وده مقصود.

## الكتب والشراء
`book` ← `cart` ← `checkout` ← `order_confirmed`

- أيقونة السلة موجودة في هيدر كل الصفحات ومعاها `hidden`. لو السلة فيها حاجة: شيل `hidden` من الاتنين (ديسكتوب وموبايل) وحط العدد في `cart-count` والـ `aria-label`. في السلة والدفع بتظهر دايمًا (`cart:` في أول ملف الصفحة).
- `/orders/pay`: الحقول `first_name` `last_name` `email` `phone` `method`، ومع اللوحات `certificate_name`. بيانات الكارت من غير `name` زي الحجز (`src/partials/pay-methods.html` مشترك بينهم).
- السعر لازم يتحسب من السيرفر.

| الحالة | تتفعّل إزاي |
|---|---|
| الكتاب لسه مانزلش | في `books` و `book`: اخفي `[data-available]` وشيل `hidden` من `[data-coming]` |
| بلّغني لما ينزل | `POST /books/notify`، الحقول `book` `email` `agree`. النجاح: احذف الـ form وشيل `hidden` من `[data-form-success]` |
| السلة فاضية | اخفي `[data-cart-items]` وشيل `hidden` من كل `[data-cart-empty]` |
| الدفع اترفض | زي الحجز: `[data-declined]` و `[data-pay-label]` |

## متجر اللوحات
`art_shop` ← `artwork_*` ← `cart` ← `checkout` ← `order_confirmed`

- **الملفات الأصلية والشهادات الموقّعة مش في المشروع ده، ومايتحطوش في `public` ولا في git.** اللي في `images/art/` معاينات صغيرة بس (أكبر ضلع 800px).
- كل لوحة 22 نسخة. رقم النسخة بيتحجز جوه transaction بعد تأكيد الدفع، ومعاه unique على (اللوحة، الرقم)، عشان مايتباعش نفس الرقم مرتين.
- بعد الدفع: شهادة PDF بالاسم والتاريخ ورقم النسخة، وإيميل فيه الشهادة ولينك تحميل مؤقت خاص بالطلب.
- المتجر مايفتحش غير بعد بيعة تجريبية تتبعت لنوف وتوافق عليها.
- السلة ممكن يبقى فيها أكتر من منتج. الكمية دايمًا 1 لأنها ملفات رقمية.

| الحالة | تتفعّل إزاي |
|---|---|
| المتجر لسه مافتحش | في `art_shop`: اخفي `[data-available]` وشيل `hidden` من `[data-coming]` |
| الـ 22 نسخة خلصوا | في `artwork_*`: اخفي `[data-available]` وشيل `hidden` من `[data-sold-out]`. وفي الكارت: `<span class="label-badge sec">Sold out</span>` جوه `art-frame` |
| الطلب فيه لوحة | في السلة والدفع والتأكيد: شيل `hidden` من `[data-art-only]` (والـ `disabled` من الـ fieldset) واخفي `[data-books-only]` |

## المعاينة من غير باك إند
`js/preview.js` بيكمّل الـ forms على `github.io` والجهاز المحلي بس: بيفتح صفحة التأكيد أو بيظهر رسالة النجاح، ومابيبعتش حاجة. وبينقل اختيار الحجز بين الخطوات. `[data-b]` بيحدد كل مكان محتاج بيانات الحجز (الاسم، المدة، الميعاد، السعر…)، فمكانه هيتكتب من السيرفر. **احذف الملف والـ script بتاعه لما تربط الـ forms.**

## لو المحتوى اتغير
الصفحات متجربة بنصوص أطول وأقصر، وكلمة طويلة، وصور ناقصة، و 1 و 2 و 7 عناصر في كل صف، وعربي، على 7 مقاسات.
- الكارت أو العنصر اللي جوه `col` ياخد `h-100` عشان الصف يفضل متساوي.
- في AAFLJ: `col-auto col-md` بيقسّم الأعمدة لوحده حسب العدد.
- عنصر مالهوش نص أو صورة: ماتطبعش التاج بتاعه خالص.

## Forms
- التأمل والفوتر: `POST /meditations/subscribe`، الحقل `email`.
- التواصل: `POST /contact`، الحقول `name` `email` `phone` `enquiry_type` `message` `agree`.
- تسجيل الاهتمام: `POST /interest`، الحقول `program` `name` `email` `phone` `notes` `agree`. الفتح على برنامج معين: `register_interest.html?program=ethics`، والقيم هي `value` الـ `option`، واسم الملخص من `data-name`.
- طلب عرض سعر: `POST /corporate-enquiry`، الحقول `about` `organization` `name` `job_title` `email` `phone` `participants` `message` `agree`. الفتح على موضوع معين: `corporate_enquiry.html?about=cla|workshop|lecture|coaching`.
- الـ action مبدئي. اختيارات `enquiry_type` و `about` محتاجة تأكيد من العميل: التصميم فيه أول اختيار بس.
- خطأ السيرفر: `is-invalid` على الـ input، والرسالة اللي تحته بتظهر لوحدها.
- الإرسال: `is-sending` على الـ form (الـ JS بيحطها).
- النجاح: شيل `hidden` من `[data-form-success]`، وفي التأمل والتواصل وتسجيل الاهتمام وطلب عرض السعر احذف الـ form من الصفحة. الـ JS مابيظهرش نجاح من نفسه.

## تفعيل العربي
1. `<html lang="ar" dir="rtl">`
2. `bootstrap.ltr.min.css` ← `bootstrap.rtl.min.css`، والـ preload للخط العربي بدل اللاتيني.
3. النصوص المترجمة (كلها في الـ HTML، ومنها `aria-label` و `placeholder`).

الخط العربي (IBM Plex Sans Arabic) اختيار مبدئي لأن التصميم مافيهوش عربي.

## مفتوح
- `grep -rn "TODO(backend)" src`
- الدومين `nouffzarie.com` مستنتج من الإيميل: محتاج تأكيد (canonical, OG, JSON-LD, sitemap, robots, llms.txt).
- فيديو Meet Nouff وفيديو Eliza في الـ Testimonials: `data-video-src` فاضي.
- لينكات Instagram و YouTube و LinkedIn مش موجودة في Figma.
- الصور متاخدة من Figma بمقاس 1x. `video-poster*.webp` جواها زرار التشغيل والنص مطبوعين، ولازم تتبدل بالأصل قبل النشر.

## ملفات التحميل
كل اللي في `files/` عينات. `appointment.ics` ميعاد المثال بتوقيت UTC. `certificate-sample.pdf` من غير توقيع نوف عن قصد. `ebook-sample.pdf` غلاف بس: **ملف الكتاب الحقيقي مايتحطش في مكان public**، وينزل بلينك مؤقت بعد الدفع.

`files/receipt-*.pdf` عينة ببيانات المثال ومكتوب عليها Sample. القالب `tools/receipt.html`: حوّله لـ Blade وطلّع منه الـ PDF بالبيانات الحقيقية، وبدّل اللينك في `[data-receipt]`.

## الصور والحركة
- شكل كل صورة ثابت من الـ CSS (`aspect-ratio` و `object-fit`)، فأي صورة تترفع من لوحة التحكم بتتقص على المكان ومابتغيرش الصفحة. غلاف الكتاب بيبان كامل من غير قص.
- الأقسام بتظهر مع السكرول تلقائي من `script.js` (جزء Reveal on scroll)، من غير كلاسات في الـ HTML. أي قسم جديد جوه `main > section > .container-fluid` بياخدها لوحده.
- الحجز والدفع والسلة والمقالات والشروط من غير حركة. ولو الزائر قافل الحركة في جهازه أو الـ JS واقف، كله بيبان عادي.
