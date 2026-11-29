/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
// Choose the saved appearance before the first paint; otherwise follow the device.
(function () {
  'use strict';
  let choice;
  try {
    choice = localStorage.getItem('ropework-crossing-trainer.theme');
  } catch (_) { /* Storage is optional. */ }
  if (choice !== 'light' && choice !== 'dark') {
    choice = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = choice;
}());
