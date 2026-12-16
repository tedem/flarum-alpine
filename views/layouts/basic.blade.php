{{--
  Alpine replaces core's plain layout for the pages Flarum renders on the
  server: errors (404, maintenance), password reset, email confirmation,
  unsubscribe. Same brand mark and palette as the forum, light or dark by
  the visitor's system setting.
--}}
@php
  $accent = resolve(Tedem\Alpine\Less\AccentVar::class);
  $primaryColor = Tedem\Alpine\Less\AccentVar::HEX[$accent->name($settings->get('tedem-alpine.accent'))];
  $forumTitle = $settings->get('forum_title');
  $forumUrl = resolve(Flarum\Http\UrlGenerator::class)->to('forum')->base();
@endphp
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>@hasSection('title') @yield('title') - @endif{{ $forumTitle }}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light dark">
    <style>
      :root {
        --primary: {{ $primaryColor }};
        --bg: #f8fafc;
        --card: #fff;
        --fg: #0f172a;
        --muted: #64748b;
        --border: #e2e8f0;
        --field: #fff;
      }
      @media (prefers-color-scheme: dark) {
        :root {
          --bg: #0b0b0f;
          --card: #141418;
          --fg: #f4f4f5;
          --muted: #a1a1aa;
          --border: #27272a;
          --field: #0f0f12;
        }
      }
      * { box-sizing: border-box; }
      html, body { height: 100%; }
      body {
        margin: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 24px 16px;
        font-family: "Barlow", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        font-size: 16px;
        line-height: 1.55;
        text-align: center;
        color: var(--fg);
        background:
          radial-gradient(40rem 18rem at 0% 0%, color-mix(in oklab, var(--primary) 22%, transparent), transparent 70%),
          radial-gradient(36rem 16rem at 100% 100%, color-mix(in oklab, var(--primary) 12%, transparent), transparent 70%),
          var(--bg);
      }
      body::before {
        content: "";
        position: fixed;
        inset: 0 0 auto;
        height: 3px;
        background: linear-gradient(90deg, var(--primary), color-mix(in oklab, var(--primary) 30%, transparent));
      }
      .brand {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 24px;
        font-size: 18px;
        font-weight: 700;
        color: var(--fg);
        text-decoration: none;
      }
      .brand:hover { text-decoration: none; }
      .mark {
        display: inline-flex;
        width: 38px;
        height: 38px;
        padding: 3px;
        border-radius: 11px;
        background: linear-gradient(135deg, color-mix(in oklab, var(--primary) 70%, #fff), color-mix(in oklab, var(--primary) 75%, #000));
        box-shadow: 0 8px 20px -10px var(--primary);
      }
      .mark .back { fill: #fff; opacity: .5; }
      .mark .front { fill: #fff; }
      .mark .snow { fill: color-mix(in oklab, var(--primary) 25%, #fff); }
      .container {
        width: 100%;
        max-width: 440px;
        padding: 32px 28px;
        border: 1px solid var(--border);
        border-radius: 18px;
        background: var(--card);
        box-shadow: 0 24px 48px -28px rgba(0, 0, 0, .35);
      }
      .container > :first-child { margin-top: 0; }
      .container > :last-child { margin-bottom: 0; }
      .code {
        margin: 0 0 6px;
        font-size: 64px;
        font-weight: 800;
        line-height: 1;
        letter-spacing: -.04em;
        background: linear-gradient(135deg, var(--primary), color-mix(in oklab, var(--primary) 45%, var(--fg)));
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
      p { margin: 0 0 16px; color: var(--muted); }
      a {
        color: var(--primary);
        font-weight: 600;
        text-decoration: none;
        cursor: pointer;
      }
      a:hover { text-decoration: underline; }
      input, button, select, textarea { font: inherit; }
      .button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 11px 22px;
        border: 0;
        border-radius: 10px;
        background: var(--primary);
        font-weight: 600;
        color: #fff;
        white-space: nowrap;
        cursor: pointer;
        text-decoration: none;
        box-shadow: 0 10px 20px -12px var(--primary);
      }
      .button:hover { text-decoration: none; filter: brightness(1.08); }
      .form { max-width: 320px; margin: 0 auto; }
      .form .button { display: flex; width: 100%; }
      .form-group { margin: 0 0 12px; }
      .form-control {
        display: block;
        width: 100%;
        padding: 11px 14px;
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--field);
        color: var(--fg);
        text-align: left;
        outline: none;
        transition: border-color .15s, box-shadow .15s;
      }
      .form-control:focus {
        border-color: var(--primary);
        box-shadow: 0 0 0 3px color-mix(in oklab, var(--primary) 25%, transparent);
      }
      .errors {
        margin-bottom: 16px;
        padding: 10px 14px;
        border-radius: 10px;
        background: color-mix(in oklab, #ef4444 12%, transparent);
        color: #ef4444;
        text-align: left;
      }
      .errors ul { list-style: none; margin: 0; padding: 0; }
      .footer { margin-top: 20px; font-size: 13px; color: var(--muted); }
    </style>
  </head>
  <body>
    <a class="brand" href="{{ $forumUrl }}">
      <span class="mark" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="100%" height="100%">
          <path class="back" d="M30.5 27.5 39 16.5a1.6 1.6 0 0 1 2.6.1L54.5 46h-25Z"/>
          <path class="front" d="M9.5 46 23.6 18.3a1.6 1.6 0 0 1 2.8 0L40.5 46Z"/>
          <path class="snow" d="M19.2 27 23.6 18.3a1.6 1.6 0 0 1 2.8 0l4.4 8.7-3.3 2.4L25 26.8l-2.6 2.6Z"/>
        </svg>
      </span>
      {{ $forumTitle }}
    </a>
    <div class="container">
      @yield('content')
    </div>
  </body>
</html>
