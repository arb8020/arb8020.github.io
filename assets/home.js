for (const preview of document.querySelectorAll(".window")) {
    const card = preview.closest(".card");
    let dwell;
    card.addEventListener("pointerenter", event => {
        if (event.pointerType === "touch") return;
        dwell = setTimeout(() => card.classList.add("reading"), 240);
    });
    card.addEventListener("pointerleave", () => {
        clearTimeout(dwell);
        card.classList.remove("reading");
    });
    preview.addEventListener("click", () => card.classList.add("reading"));
    if (!preview.classList.contains("prose")) continue;

    function showPosition() {
        preview.classList.toggle("at-end", preview.scrollTop + preview.clientHeight >= preview.scrollHeight - 1);
    }
    preview.addEventListener("scroll", showPosition, { passive: true });
    new ResizeObserver(showPosition).observe(preview);
    preview.addEventListener("load", showPosition, true);
}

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
    if (desktop.matches || event.key !== "Escape" || event.defaultPrevented) return;
    const marks = document.querySelector('.marks[aria-expanded="true"]');
    if (marks) rows.get(marks.closest(".shelf")).toggleTitles(false);
    else if (sectionMenu.open) {
        sectionMenu.open = false;
        sectionMenu.querySelector("summary").focus({ preventScroll: true });
    }
});
