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
const desktop = matchMedia("(min-width: 1080px)");
sectionMenu.open = desktop.matches;
desktop.addEventListener("change", () => { sectionMenu.open = desktop.matches; });
sectionMenu.addEventListener("click", event => {
    if (!desktop.matches && event.target.closest("a")) sectionMenu.open = false;
});

function dismissPicker(event) {
    const picker = document.querySelector(".picker[open]");
    if (picker && !picker.contains(event.target)) picker.open = false;
}
document.addEventListener("pointerdown", dismissPicker);
document.addEventListener("focusin", dismissPicker);
document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    const menu = document.querySelector(".picker[open]") ?? (!desktop.matches && sectionMenu);
    if (!menu?.open) return;
    menu.open = false;
    if (menu.contains(event.target)) menu.querySelector("summary").focus({ preventScroll: true });
});
