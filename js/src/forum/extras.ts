import app from 'flarum/forum/app';
import extractText from 'flarum/common/utils/extractText';
/** Pro: a back-to-top button and a reading progress bar on discussions. */
export function backToTop() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'AlpineToTop';
  button.setAttribute('aria-label', extractText(app.translator.trans('tedem-alpine.forum.back_to_top')));
  button.innerHTML = '<i class="fas fa-arrow-up" aria-hidden="true"></i>';
  button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.body.appendChild(button);

  const update = () => button.classList.toggle('visible', window.scrollY > 600);
  window.addEventListener('scroll', update, { passive: true });
  update();
}

export function readingProgress() {
  const bar = document.createElement('div');
  bar.className = 'AlpineProgress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  const update = () => {
    const onDiscussion = document.querySelector('.DiscussionPage') !== null;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${onDiscussion && max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  setInterval(update, 1000);
}
