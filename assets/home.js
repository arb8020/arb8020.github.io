const controlsTemplate = document.querySelector("#shelf-controls");

for (const shelf of document.querySelectorAll(".shelf")) {
    const cards = shelf.querySelector(".cards");
    const controls = controlsTemplate.content.firstElementChild.cloneNode(true);
    const [previous, next] = controls.children;
    cards.id = shelf.id + "-cards";
    previous.setAttribute("aria-controls", cards.id);
    next.setAttribute("aria-controls", cards.id);
    shelf.querySelector(".shelf-heading").append(controls);

    function step(direction) {
        const [first, second] = cards.children;
        cards.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft) });
    }

    previous.onclick = () => step(-1);
    next.onclick = () => step(1);
    cards.addEventListener("keydown", event => {
        if (event.metaKey || event.altKey || event.ctrlKey) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        if (event.target.closest("video, input, textarea, button, select, pre, table")) return;
        const card = event.target.closest(".card");
        if (!card) return;
        event.preventDefault();
        const neighbor = event.key === "ArrowLeft" ? card.previousElementSibling : card.nextElementSibling;
        neighbor?.querySelector(".card-head").focus();
    });

    function updateControls() {
        const end = cards.scrollWidth - cards.clientWidth;
        controls.hidden = end <= 1;
        previous.disabled = cards.scrollLeft < 1;
        next.disabled = cards.scrollLeft >= end - 1;
    }

    new ResizeObserver(updateControls).observe(cards);
    cards.addEventListener("scroll", updateControls, { passive: true });
}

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
        label.textContent = pastTitle ? title.textContent : kind;
        preview.classList.toggle("at-end", preview.scrollTop + preview.clientHeight >= preview.scrollHeight - 1);
    }
    preview.addEventListener("scroll", showPosition, { passive: true });
    new ResizeObserver(showPosition).observe(preview);
    preview.addEventListener("load", showPosition, true);
}
