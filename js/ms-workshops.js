/* Hides dated promos once they end, so the site never advertises a past class.
 * Mark any element with data-ends="<ISO date>". Dates and prices live in the HTML:
 * index.html, workshops.html, workshop-register.html, events.html, llms.txt.
 */
(function () {
  'use strict';
  function init() {
    var now = new Date(), els = document.querySelectorAll('[data-ends]');
    for (var i = 0; i < els.length; i++) {
      if (new Date(els[i].getAttribute('data-ends')) < now) els[i].style.setProperty('display', 'none', 'important');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
