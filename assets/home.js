let reading;
let dwell;
let dismiss;

function showPreview(card) {
    clearTimeout(dwell);
    clearTimeout(dismiss);
    if (reading === card || card?.hidden) return;
    reading?.classList.remove("reading");
    reading = card;
    if (!card) return;
    card.classList.add("reading");
    const row = rows.get(card.closest(".shelf"));
    if (row.cards[row.current] !== card) row.highlight(row.cards.indexOf(card));
}

for (const card of document.querySelectorAll(".card")) {
    card.addEventListener("pointermove", event => {
        if (event.pointerType !== "mouse") return;
        clearTimeout(dismiss);
        if (card === reading) return;
        clearTimeout(dwell);
        dwell = setTimeout(() => showPreview(card), reading ? 85 : 155);
    });
    card.addEventListener("pointerleave", event => {
        clearTimeout(dwell);
        if (event.pointerType === "mouse" && reading) {
            clearTimeout(dismiss);
            dismiss = setTimeout(() => showPreview(null), 155);
        }
    });
    card.addEventListener("focusin", event => {
        if (event.target.matches(":focus-visible")) showPreview(card);
    });
    card.addEventListener("click", event => {
        if (event.target.closest("a, button, video")) return;
        const collapse = reading === card && event.target.closest(".card-intro");
        showPreview(collapse ? null : card);
    });

    const preview = card.querySelector(".prose");
    if (!preview) continue;
    function showPosition() {
        preview.classList.toggle("at-end", preview.scrollTop + preview.clientHeight >= preview.scrollHeight - 1);
    }
    preview.addEventListener("scroll", showPosition, { passive: true });
    new ResizeObserver(showPosition).observe(preview);
    preview.addEventListener("load", showPosition, true);
}

function leavePreview(event) {
    if (reading && !reading.contains(event.target)) showPreview(null);
}
document.addEventListener("click", leavePreview);
document.addEventListener("focusin", leavePreview);
window.addEventListener("scroll", () => clearTimeout(dwell), { passive: true });

const sectionMenu = document.querySelector(".sections");
sectionMenu.open = desktop.matches;
desktop.addEventListener("change", () => { sectionMenu.open = desktop.matches; });
sectionMenu.addEventListener("click", event => {
    if (!desktop.matches && event.target.closest("a")) sectionMenu.open = false;
});

function dismissTitles(event) {
    if (desktop.matches) return;
    const marks = document.querySelector('.marks[aria-expanded="true"]');
    if (!marks || marks.closest(".spine").contains(event.target)) return;
    rows.get(marks.closest(".shelf")).toggleTitles(false);
}
document.addEventListener("pointerdown", dismissTitles);
document.addEventListener("focusin", dismissTitles);
document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    if (reading) {
        if (reading.contains(document.activeElement)) reading.querySelector(".card-head").focus({ preventScroll: true });
        showPreview(null);
        return;
    }
    if (desktop.matches) return;
    const marks = document.querySelector('.marks[aria-expanded="true"]');
    if (marks) rows.get(marks.closest(".shelf")).toggleTitles(false);
    else if (sectionMenu.open) {
        sectionMenu.open = false;
        sectionMenu.querySelector("summary").focus({ preventScroll: true });
    }
});
