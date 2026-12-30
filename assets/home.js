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
const desktop = matchMedia("(min-width: 1080px) and (hover: hover)");
let hoverTimer;
let openedOnHover = false;
sectionMenu.addEventListener("pointerenter", event => {
    if (!desktop.matches || sectionMenu.open || event.pointerType !== "mouse") return;
    hoverTimer = setTimeout(() => {
        openedOnHover = true;
        sectionMenu.open = true;
    }, 160);
});
sectionMenu.addEventListener("pointerleave", () => {
    clearTimeout(hoverTimer);
    if (openedOnHover) sectionMenu.open = false;
    openedOnHover = false;
});
sectionMenu.addEventListener("click", event => {
    clearTimeout(hoverTimer);
    if (openedOnHover && event.target.closest("summary")) event.preventDefault();
    openedOnHover = false;
    if (event.target.closest("a")) sectionMenu.open = false;
});
desktop.addEventListener("change", () => { sectionMenu.open = false; });
const masthead = document.querySelector(".masthead");
new IntersectionObserver(([entry]) => {
    if (desktop.matches && !sectionMenu.matches(":hover, :focus-within")) {
        sectionMenu.open = entry.boundingClientRect.bottom <= 0;
    }
}).observe(masthead);

function dismissOtherMenus(event) {
    if (desktop.matches && !sectionMenu.contains(event.target)) sectionMenu.open = false;
    const picker = document.querySelector(".picker[open]");
    if (picker && !picker.contains(event.target)) picker.open = false;
}
document.addEventListener("pointerdown", dismissOtherMenus);
document.addEventListener("focusin", dismissOtherMenus);
document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    for (const menu of document.querySelectorAll(".picker[open], .sections[open]")) {
        menu.open = false;
        if (menu.contains(event.target)) menu.querySelector("summary").focus({ preventScroll: true });
    }
});
