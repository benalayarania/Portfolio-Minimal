/* Project filter pills: toggles visibility, keeps aria-pressed and a live count in sync. */
(function () {
  "use strict";
  var chips = document.querySelectorAll(".chip[data-filter]"), cards = document.querySelectorAll(".card"), count = document.getElementById("count");
  function apply(f) {
    var n = 0;
    cards.forEach(function (c) { var show = f === "all" || c.dataset.cat === f; c.hidden = !show; if (show) n++; });
    chips.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.filter === f ? "true" : "false"); });
    count.textContent = "Showing " + n + " of " + cards.length + " projects";
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }
  chips.forEach(function (b) { b.addEventListener("click", function () { apply(b.dataset.filter); }); });
})();
