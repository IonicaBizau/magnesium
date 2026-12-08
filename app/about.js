"use strict";

document.getElementById("close").addEventListener("click", () => window.close());

document.querySelectorAll("a[href], button[data-url]").forEach(el => {
    el.addEventListener("click", ev => {
        ev.preventDefault();
        window.magnesium.openExternal(el.getAttribute("href") || el.dataset.url);
    });
});
