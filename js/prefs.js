/* Load in <head> without defer: applies saved reader settings before the first
   paint so the text does not jump in size. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  ['text', 'reading'].forEach(function (key) {
    try {
      var value = localStorage.getItem('sbp-' + key);
      if (value) root.dataset[key] = value;
    } catch (e) { /* storage blocked: keep the defaults */ }
  });
})();
