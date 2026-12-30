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

    const label = card.querySelector(".card-head span");
    const kind = label.textContent;
    const title = preview.querySelector("h3");
    function showPosition() {
        const pastTitle = preview.scrollTop > title.offsetHeight;
        const text = pastTitle ? title.textContent : kind;
        if (label.textContent !== text) label.textContent = text;
        preview.classList.toggle("at-end", preview.scrollTop + preview.clientHeight >= preview.scrollHeight - 1);
    }
    preview.addEventListener("scroll", showPosition, { passive: true });
    new ResizeObserver(showPosition).observe(preview);
    preview.addEventListener("load", showPosition, true);
}
