@extends('flarum.forum::layouts.basic')

@section('title', '404')

@section('content')
  <p class="code">404</p>
  <p>{{ $message }}</p>
  <a class="button" href="{{ $url->to('forum')->base() }}">
    {{ $translator->trans('core.views.error.not_found_return_link', ['forum' => $settings->get('forum_title')]) }}
  </a>
@endsection
