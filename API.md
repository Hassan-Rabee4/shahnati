# واجهة برمجة التطبيقات (API) — شحنتي

> تصميم مقترح لـ REST API للنسخة الفعلية. كل الطلبات بصيغة JSON، والمبالغ بالهللة.

**العنوان الأساسي:** `https://api.shahnati.sa/v1`
**المصادقة:** `Authorization: Bearer <access_token>` (أو `X-API-Key` لعملاء باقة المؤسسات)

---

## الحسابات — Auth

| الطريقة | المسار | الوصف | الصلاحية |
|---|---|---|---|
| POST | `/auth/register` | تسجيل تاجر جديد | عام |
| POST | `/auth/verify-otp` | تأكيد رقم الجوال | عام |
| POST | `/auth/login` | تسجيل الدخول، ويعيد `access_token` | عام |
| POST | `/auth/refresh` | تجديد التوكن من الكوكي | عام |
| POST | `/auth/logout` | تسجيل الخروج | مسجّل |
| GET | `/me` | بيانات المستخدم ودوره | مسجّل |

```http
POST /v1/auth/login
{ "email": "store@rayhana.sa", "password": "••••••" }

200 OK
{ "access_token": "eyJ...", "user": { "id": "…", "role": "merchant", "merchant_id": "…" } }
```

---

## المتاجر — Stores (التاجر)

| الطريقة | المسار | الوصف |
|---|---|---|
| GET | `/stores` | المتاجر المربوطة |
| GET | `/stores/connect/:platform` | بدء ربط OAuth مع سلة أو زد أو Shopify |
| GET | `/stores/callback/:platform` | استقبال نتيجة الربط |
| POST | `/stores/:id/sync` | مزامنة الطلبات يدوياً |
| DELETE | `/stores/:id` | فك الربط |

## الطلبات — Orders (التاجر)

| الطريقة | المسار | الوصف |
|---|---|---|
| GET | `/orders?status=pending&store=…&page=1` | الطلبات بانتظار الشحن |
| POST | `/orders` | إنشاء طلب يدوي (بدون متجر) |
| GET | `/orders/:id` | تفاصيل طلب |
| PATCH | `/orders/:id` | تعديل الوزن أو العنوان قبل الشحن |

## الأسعار — Rates (التاجر)

```http
POST /v1/rates/quote
{ "order_ids": ["…", "…"] }
```
أو بدون طلبات (حاسبة الأسعار العامة):
```http
POST /v1/rates/quote
{ "to_city": "جدة", "weight_grams": 2500, "cod": true }

200 OK
{
  "quotes": [
    { "carrier": "jt",   "name": "J&T",  "price": 1800, "min_days": 2, "max_days": 4, "cod": true, "cheapest": true },
    { "carrier": "smsa", "name": "سمسا", "price": 2300, "min_days": 1, "max_days": 2, "cod": true }
  ],
  "excluded": [ { "carrier": "spl", "reason": "cod_not_supported" } ]
}
```
> سعر التاجر فقط يظهر هنا. التكلفة والهامش لا يرجعان أبداً في واجهات التاجر.

## الشحنات — Shipments (التاجر)

| الطريقة | المسار | الوصف |
|---|---|---|
| POST | `/shipments` | إصدار شحنة أو عدة شحنات دفعة واحدة |
| GET | `/shipments?status=…&q=…` | قائمة الشحنات مع البحث |
| GET | `/shipments/:id` | التفاصيل وسجل الحالات |
| GET | `/shipments/:id/label` | رابط ملف البوليصة PDF |
| POST | `/shipments/:id/cancel` | إلغاء قبل الاستلام، مع استرجاع المبلغ |
| POST | `/shipments/:id/return` | إنشاء مرتجع |

```http
POST /v1/shipments
Idempotency-Key: 8f1c2e9a-…
{ "order_ids": ["…"], "carrier": "smsa" }

202 Accepted
{ "batch_id": "…", "shipments": [ { "id": "…", "public_code": "SH7020502", "status": "processing" } ] }
```
> الإصدار يتم في الخلفية. تصل النتيجة عبر إشعار داخل اللوحة، أو عبر `GET /shipments/:id`.

## المحفظة — Wallet (التاجر)

| الطريقة | المسار | الوصف |
|---|---|---|
| GET | `/wallet` | الرصيد |
| GET | `/wallet/ledger?from=…&to=…` | كشف الحساب |
| POST | `/wallet/topup` | شحن الرصيد، ويعيد رابط بوابة الدفع |
| GET | `/invoices` | الفواتير الضريبية |

## التتبع العام — Public Tracking (بدون تسجيل دخول)

```http
GET /v1/track/SH7020413

200 OK
{
  "public_code": "SH7020413",
  "merchant": { "name": "متجر ريحانة للعطور", "logo": "…" },
  "carrier": "سمسا",
  "status": "out_for_delivery",
  "events": [
    { "status": "created",          "at": "2026-11-26T10:12:00+03:00" },
    { "status": "picked_up",        "at": "2026-11-26T16:40:00+03:00" },
    { "status": "in_transit",       "at": "2026-11-27T08:05:00+03:00" },
    { "status": "out_for_delivery", "at": "2026-11-28T09:30:00+03:00" }
  ]
}
```
> لا يظهر اسم العميل الكامل ولا رقمه ولا عنوانه في التتبع العام، حمايةً لخصوصيته.

---

## بوابة شركة الشحن — Carrier

| الطريقة | المسار | الوصف |
|---|---|---|
| GET | `/carrier/shipments?status=active` | الشحنات المسندة للشركة (بالتكلفة فقط) |
| PATCH | `/carrier/shipments/:id/status` | تحديث الحالة يدوياً |
| GET | `/carrier/settlements` | المستحقات والتسويات |

---

## الإدارة — Admin

| الطريقة | المسار | الوصف |
|---|---|---|
| GET | `/admin/dashboard` | الإيرادات، والهوامش، وعدد الشحنات لكل شركة |
| GET / POST / PATCH | `/admin/carriers` | إدارة الشركات وتفعيلها |
| PUT | `/admin/carriers/:id/rate-cards` | جداول الأسعار والمناطق |
| PATCH | `/admin/carriers/:id/margin` | الهامش الافتراضي |
| PUT | `/admin/merchants/:id/margins` | هامش خاص لتاجر |
| GET / PATCH | `/admin/merchants` | التجار، وتغيير الباقة، والتجميد |
| GET / POST | `/admin/users` | الحسابات وإنشاء حسابات الشركات والإدارة |
| POST | `/admin/wallets/:merchant_id/adjust` | تسوية رصيد، وتُسجل في سجل التدقيق |
| GET | `/admin/audit-logs` | سجل التدقيق |

---

## Webhooks الواردة

| المسار | المصدر | الحدث |
|---|---|---|
| `POST /webhooks/salla` | سلة | طلب جديد، تعديل طلب، إلغاء التطبيق |
| `POST /webhooks/zid` | زد | طلب جديد، تعديل طلب |
| `POST /webhooks/carriers/:code` | شركات الشحن | تحديث حالة شحنة، تحصيل مبلغ |

كل Webhook وارد يُتحقق من توقيعه (HMAC) قبل معالجته، ويُعالج في الطابور، ويُرد عليه فوراً بـ `200` لتجنب إعادة الإرسال.

---

## رموز الأخطاء

```json
{ "error": { "code": "INSUFFICIENT_BALANCE", "message": "رصيد المحفظة غير كافٍ لإصدار 3 شحنات" } }
```

| الرمز | الحالة | المعنى |
|---|---|---|
| `VALIDATION_ERROR` | 422 | بيانات ناقصة أو غير صحيحة |
| `UNAUTHORIZED` | 401 | لم يتم تسجيل الدخول أو انتهت الجلسة |
| `FORBIDDEN` | 403 | لا تملك صلاحية هذا المورد |
| `INSUFFICIENT_BALANCE` | 402 | الرصيد غير كافٍ |
| `CARRIER_UNAVAILABLE` | 503 | شركة الشحن لا ترد، وستُعاد المحاولة تلقائياً |
| `RATE_LIMITED` | 429 | طلبات كثيرة في وقت قصير |
