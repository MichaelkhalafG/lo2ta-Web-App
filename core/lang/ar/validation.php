<?php

/*
| Validation messages (Arabic) for the rules the public forms use. The API answers in the language of ?locale=.
*/

return [
    'accepted' => 'لازم توافق على :attribute.',
    'array' => 'قيمة :attribute غير صحيحة.',
    'confirmed' => 'تأكيد :attribute غير مطابق.',
    'distinct' => 'توجد قيمة مكررة في :attribute.',
    'email' => 'اكتب :attribute صحيح.',
    'exists' => 'قيمة :attribute غير موجودة.',
    'in' => 'اختيار :attribute غير صحيح.',
    'integer' => ':attribute لازم يكون رقم صحيح.',
    'numeric' => ':attribute لازم يكون رقم.',
    'not_regex' => ':attribute لازم يكون في سطر واحد من غير رموز مخفية.',
    'max' => [
        'numeric' => ':attribute لازم يكون :max أو أقل.',
        'string' => ':attribute لازم يكون :max حرف أو أقل.',
        'array' => 'اختر :max أو أقل في :attribute.',
    ],
    'min' => [
        'numeric' => ':attribute لازم يكون :min أو أكثر.',
        'string' => ':attribute لازم يكون :min حروف على الأقل.',
        'array' => 'اختر :min على الأقل في :attribute.',
    ],
    // Passwords: at least one letter and one number, as the live rules under the field say (review round 2026-12-05).
    'password' => [
        'letters' => 'يجب أن تحتوي :attribute على حرف واحد على الأقل.',
        'numbers' => 'يجب أن تحتوي :attribute على رقم واحد على الأقل.',
    ],
    'prohibited' => 'يجب أن يبقى هذا الحقل فارغًا.',
    'required' => ':attribute مطلوب.',
    'string' => 'قيمة :attribute غير صحيحة.',
    'unique' => ':attribute مسجّل من قبل.',

    'custom' => [
        'phone' => [
            'phone' => 'اكتب رقم موبايل مصري صحيح (مثلًا 01012345678).',
        ],
        // Approved by Michael with the redesign boards (2026-11-29): the request form's fee consent and the message
        // of the contact and partnership forms.
        'fee_consent' => [
            'required' => 'لازم توافق على العمولة',
            'accepted' => 'لازم توافق على العمولة',
        ],
        'message' => [
            'required' => 'الرسالة مطلوبة.',
        ],
    ],

    'attributes' => [
        'name' => 'الاسم',
        'email' => 'البريد الإلكتروني',
        'phone' => 'رقم الموبايل',
        'password' => 'كلمة المرور',
        'terms' => 'الشروط وسياسة الخصوصية',
        'cash_available' => 'المبلغ المتاح كاش',
        'max_installment' => 'أقصى قسط مريح',
        'installment_frequency' => 'دورية القسط',
        'main_types' => 'أنواع الوحدات',
        'areas' => 'المناطق',
        'compounds' => 'الكمبوندات',
        'target_price' => 'سعر التعاقد المستهدف',
        'min_bedrooms' => 'أقل عدد غرف',
        'delivery_pref' => 'الاستلام',
        'code' => 'كود الوحدة',
        'total_price' => 'إجمالي سعر التعاقد',
        'paid_amount' => 'المبلغ المدفوع',
        'years_paid' => 'سنوات السداد',
        'overdue_amount' => 'المبلغ المتأخر',
        'developer' => 'المطور',
        'contract_price' => 'سعر التعاقد',
        'price_today' => 'سعر المطور اليوم',
    ],
];
