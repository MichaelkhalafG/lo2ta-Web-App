@php
    $locale = app()->getLocale();
    $dir = config("locales.supported.$locale.dir", 'rtl');
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', $locale) }}" dir="{{ $dir }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#090C11">
        <link rel="icon" href="/favicon.ico" sizes="48x48">
        <link rel="icon" href="/icon.svg" type="image/svg+xml">
        <meta name="robots" content="noindex, nofollow">
        <title inertia>{{ config('app.name') }}</title>
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="min-h-screen bg-neutral-950 text-neutral-100 antialiased">
        @inertia
    </body>
</html>
