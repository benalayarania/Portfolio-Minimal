/* Client reviews: shows approved reviews from reviews.json and lets visitors prepare a review email.
   Nothing is stored or sent by this page: the form opens the visitor's email app with the review ready to send to the owner,
   who checks it and adds it to reviews.json to publish it. */
(function () {
  "use strict";
  var OWNER_EMAIL = "raniabenalaaya@gmail.com";
  var $ = function (id) { return document.getElementById(id); };
  var list = $("rvList"), empty = $("rvEmpty"), summary = $("rvSummary"), form = $("rvForm");
  if (!list || !form) return;

  function stars(n) { return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n); }

  function render(items) {
    var ok = (Array.isArray(items) ? items : []).filter(function (r) {
      return r && typeof r.name === "string" && typeof r.text === "string" && Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 5;
    });
    list.textContent = "";
    ok.forEach(function (r) {
      var li = document.createElement("li"); li.className = "rv-card";
      var st = document.createElement("p"); st.className = "rv-stars"; st.setAttribute("role", "img"); st.setAttribute("aria-label", r.rating + " out of 5 stars"); st.textContent = stars(r.rating);
      var q = document.createElement("blockquote"); q.textContent = r.text;
      var by = document.createElement("p"); by.className = "rv-by";
      var strong = document.createElement("strong"); strong.textContent = r.name;
      by.appendChild(strong);
      if (r.role) by.appendChild(document.createTextNode(" · " + r.role));
      li.appendChild(st); li.appendChild(q); li.appendChild(by); list.appendChild(li);
    });
    empty.hidden = ok.length > 0;
    if (ok.length) {
      var avg = ok.reduce(function (s, r) { return s + r.rating; }, 0) / ok.length;
      summary.hidden = false;
      summary.textContent = avg.toFixed(1) + " / 5 from " + ok.length + (ok.length === 1 ? " review" : " reviews");
    }
  }
  fetch("reviews.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }).then(render);

  /* form */
  var err = $("rvErr"), status = $("rvStatus");
  function field(id) { return $(id); }
  function fail(msgs, firstEl) {
    err.textContent = "";
    var ul = document.createElement("ul");
    msgs.forEach(function (m) { var li = document.createElement("li"); li.textContent = m; ul.appendChild(li); });
    err.appendChild(ul); status.textContent = "";
    if (firstEl) firstEl.focus();
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = field("rvName").value.trim(), role = field("rvRole").value.trim(), text = field("rvText").value.trim();
    var rated = form.querySelector('input[name="rating"]:checked'), consent = field("rvConsent").checked;
    var msgs = [], first = null;
    ["rvName", "rvText", "rvConsent"].forEach(function (id) { field(id).removeAttribute("aria-invalid"); });
    function bad(el, m) { msgs.push(m); el.setAttribute("aria-invalid", "true"); if (!first) first = el; }
    if (!name) bad(field("rvName"), "Please enter your name.");
    if (!rated) { msgs.push("Please choose a rating from 1 to 5 stars."); if (!first) first = form.querySelector('input[name="rating"]'); }
    if (text.length < 20) bad(field("rvText"), "Please write at least 20 characters.");
    if (!consent) bad(field("rvConsent"), "Please confirm that Rania may publish your review.");
    if (msgs.length) { fail(msgs, first); return; }
    err.textContent = "";
    var subject = "Client review for Rania's portfolio (" + rated.value + "/5)";
    var body = "Name: " + name + "\nRole / company: " + (role || "-") + "\nRating: " + rated.value + "/5\n\nReview:\n" + text + "\n\nI agree that Rania may publish this review on her portfolio.";
    window.location.href = "mailto:" + OWNER_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    status.textContent = "Your email app should open with the review ready to send. If nothing opens, write your review to " + OWNER_EMAIL + ". Reviews appear on this page once Rania has checked them.";
  });
  var text = $("rvText"), counter = $("rvCount");
  if (text && counter) text.addEventListener("input", function () { counter.textContent = text.value.length + " / 600"; });
})();
