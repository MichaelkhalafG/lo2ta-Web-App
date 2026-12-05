@php
    $locale = app()->getLocale();
    $dir = config('locales.supported.'.$locale.'.dir', 'rtl');
    $site = config('locales.supported.'.$locale.'.site_name', 'Lokta');
    // The client's logo (2026-12-04), the version for dark backgrounds, in the reader's language. A sent mail carries
    // it as an embedded image (cid:, shown without "load images"); a page rendered outside a send (a preview) gets it
    // inline.
    $logoFile = resource_path('brand/mail-logo-'.($locale === 'en' ? 'en' : 'ar').'.png');
    $logoSrc = isset($message) ? $message->embed($logoFile) : 'data:image/png;base64,'.base64_encode((string) file_get_contents($logoFile));
@endphp
<!doctype html>
<html lang="{{ $locale }}" dir="{{ $dir }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="dark light">
    <title>{{ $title }}</title>
</head>
<body style="margin:0;padding:0;background:#090C11;color:#EDF1F6;font-family:'Segoe UI',Tahoma,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#090C11;">
        <tr>
            <td align="center" style="padding:32px 16px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#131922;border:1px solid #263142;" dir="{{ $dir }}">
                    <tr>
                        <td style="padding:20px 28px;border-bottom:1px solid #263142;text-align:start;">
                            <img src="{{ $logoSrc }}" width="132" height="83" alt="{{ $site }}" style="display:inline-block;border:0;outline:none;text-decoration:none;width:132px;height:83px;color:#EDF1F6;font-size:20px;font-weight:800;">
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:28px;font-size:15px;line-height:1.85;color:#AEB9C8;text-align:start;">
                            @yield('body')
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:18px 28px;border-top:1px solid #263142;font-size:12px;color:#8492A6;text-align:start;">
                            {{ __('mail.footer') }}
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
