const indexPanel = document.querySelector("#shelf-index");
const indexList = indexPanel.querySelector("ol");
const indexItem = document.querySelector("#index-item");
const order = indexPanel.querySelector(".order details");
const orderLabel = order.querySelector("summary");
const orderOptions = [...order.querySelectorAll("button")];
const slider = indexPanel.querySelector("input");
const compact = matchMedia("(max-width: 1079px)");
const controlsTemplate = document.querySelector("#shelf-controls");
let activeRow;

function shuffled(cards) {
    const result = [...cards];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    if (result.length > 1 && result.every((card, i) => card === cards[i])) result.push(result.shift());
    return result;
}

class Carousel {
    constructor(section) {
        this.section = section;
        this.name = section.querySelector("h2").textContent;
        this.track = section.querySelector(".cards");
        this.newestFirst = [...this.track.children];
        this.cards = this.newestFirst;
        this.ordered = this.newestFirst;
        this.matches = () => true;
        this.order = "newest";
        this.current = 0;
        this.track.id = section.id + "-cards";

        const controls = controlsTemplate.content.firstElementChild.cloneNode(true);
        const [browse, previous, next] = controls.children;
        for (const button of [previous, next]) button.setAttribute("aria-controls", this.track.id);
        section.querySelector(".shelf-heading").append(controls);
        browse.setAttribute("aria-label", "List and sort " + this.name);
        browse.onclick = () => {
            selectSection(section);
            indexPanel.showModal();
            updatePosition();
        };
        previous.onclick = () => this.step(-1);
        next.onclick = () => this.step(1);
        this.updateArrows = () => {
            const end = this.track.scrollWidth - this.track.clientWidth;
            browse.hidden = this.cards.length < 2;
            previous.disabled = this.track.scrollLeft < 1;
            next.disabled = this.track.scrollLeft >= end - 1;
            previous.hidden = next.hidden = end <= 1;
        };
        new ResizeObserver(this.updateArrows).observe(this.track);
        this.track.addEventListener("scroll", this.updateArrows, { passive: true });
        this.track.addEventListener("scrollend", () => this.syncPosition());
        this.track.addEventListener("keydown", event => this.navigateWithKeys(event));

        let hover;
        section.addEventListener("pointerenter", event => {
            if (event.pointerType === "mouse") hover = setTimeout(() => {
                if (!section.hidden) selectSection(section);
            }, 130);
        });
        section.addEventListener("pointerleave", () => clearTimeout(hover));
        section.addEventListener("focusin", event => {
            selectSection(section);
            const card = event.target.closest(".card");
            if (card) this.highlight(this.cards.indexOf(card));
        });
    }

    sort(mode) {
        this.order = mode;
        if (mode === "random") {
            this.ordered = shuffled(this.ordered);
        } else if (mode === "oldest") {
            this.ordered = [...this.newestFirst].sort((a, b) => Date.parse(a.dataset.date) - Date.parse(b.dataset.date));
        } else {
            this.ordered = this.newestFirst;
        }
        for (const card of this.ordered) {
            if (this.track.moveBefore) this.track.moveBefore(card, null);
            else this.track.append(card);
        }
        this.filter(this.matches);
    }

    filter(matches) {
        this.matches = matches;
        this.cards = this.ordered.filter(matches);
        for (const card of this.ordered) card.hidden = !this.cards.includes(card);
        this.section.hidden = this.cards.length === 0;
        if (this.section.hidden) return;
        this.jump(0, "instant");
        if (activeRow === this) showIndex(this);
        this.updateArrows();
    }

    jump(i, behavior = "auto") {
        const left = this.cards[i].offsetLeft - this.cards[0].offsetLeft;
        if (Math.abs(left - this.track.scrollLeft) > this.track.clientWidth * 2) behavior = "instant";
        this.track.scrollTo({ left, behavior });
        this.highlight(i);
    }

    step(direction) {
        const x = this.track.scrollLeft + this.cards[0].offsetLeft;
        const i = direction > 0
            ? this.cards.findIndex(card => card.offsetLeft > x + 2)
            : this.cards.findLastIndex(card => card.offsetLeft < x - 2);
        if (i !== -1) this.jump(i);
    }

    highlight(i) {
        this.track.querySelector(".current")?.classList.remove("current");
        this.current = i;
        this.cards[i].classList.add("current");
        if (this === activeRow) updatePosition();
    }

    syncPosition() {
        if (this.section.hidden) return;
        const left = this.track.scrollLeft + this.cards[0].offsetLeft;
        const current = this.cards[this.current];
        if (Math.abs(current.offsetLeft - left) < 2) return;
        const atEnd = this.track.scrollLeft + this.track.clientWidth >= this.track.scrollWidth - 1;
        if (atEnd && current.offsetLeft >= left - 1) return;
        const first = this.cards.findIndex(card => card.offsetLeft >= left - 2);
        if (first !== -1) this.highlight(first);
    }

    navigateWithKeys(event) {
        if (event.metaKey || event.altKey || event.ctrlKey) return;
        if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        if (event.target.closest("video, input, textarea, button, select, pre, table")) return;
        const card = event.target.closest(".card");
        if (!card) return;
        event.preventDefault();
        const direction = event.key === "ArrowLeft" ? -1 : 1;
        const i = this.cards.indexOf(card) + direction;
        if (!this.cards[i]) return;
        this.cards[i].querySelector(".card-head").focus({ preventScroll: true });
        this.jump(i);
    }
}

function showIndex(row) {
    activeRow = row;
    indexPanel.querySelector("h2").textContent = row.name;
    order.open = false;
    const selected = orderOptions.find(option => option.value === row.order);
    orderLabel.textContent = selected?.textContent ?? "shuffled";
    for (const option of orderOptions) {
        option.setAttribute("aria-pressed", option === selected);
    }
    order.parentElement.hidden = row.cards.length < 2;
    slider.parentElement.hidden = row.cards.length < 2;
    slider.max = row.cards.length;
    const showDates = row.order !== "random" && row.cards.some(card =>
        card.dataset.date.slice(0, 10) !== row.cards[0].dataset.date.slice(0, 10));
    const items = row.cards.map((card, i) => {
        const item = indexItem.content.firstElementChild.cloneNode(true);
        const title = card.getAttribute("aria-label");
        const [jump, link] = item.children;
        jump.textContent = title;
        jump.setAttribute("aria-label", "Show " + title);
        if (showDates) {
            const stamp = document.createElement("time");
            stamp.dateTime = card.dataset.date.slice(0, 10);
            stamp.textContent = stamp.dateTime;
            jump.append(stamp);
        }
        jump.onclick = () => {
            if (compact.matches) indexPanel.close();
            row.jump(i);
            const bounds = row.section.getBoundingClientRect();
            const top = getComputedStyle(contents).position === "sticky" ? contents.offsetHeight : 0;
            if (bounds.top < top || bounds.bottom > innerHeight) {
                row.section.scrollIntoView({ block: "start" });
            }
        };
        link.href = card.querySelector(".card-head").href;
        link.setAttribute("aria-label", "Open " + title);
        return item;
    });
    indexList.replaceChildren(...items);
    indexList.scrollTop = 0;
    updatePosition();
}

function updatePosition() {
    const i = activeRow.current;
    const item = indexList.children[i];
    if (!item || activeRow.section.hidden) return;
    indexList.querySelector("[aria-current]")?.removeAttribute("aria-current");
    item.firstElementChild.setAttribute("aria-current", "true");
    slider.value = i + 1;
    slider.setAttribute("aria-valuetext", activeRow.cards[i].getAttribute("aria-label"));
    indexPanel.querySelector("output").textContent = (i + 1) + " / " + activeRow.cards.length;
    if (item.offsetTop < indexList.scrollTop) indexList.scrollTop = item.offsetTop;
    const bottom = item.offsetTop + item.offsetHeight;
    if (bottom > indexList.scrollTop + indexList.clientHeight) indexList.scrollTop = bottom - indexList.clientHeight;
}

function positionIndex() {
    if (indexPanel.open) indexPanel.close();
    if (!compact.matches) indexPanel.open = true;
    updatePosition();
}

const rows = new Map(sections.map(section => [section, new Carousel(section)]));
contents.addEventListener("sectionchange", event => showIndex(rows.get(event.detail)));
for (const option of orderOptions) {
    option.onclick = () => {
        activeRow.sort(option.value);
        orderLabel.focus({ preventScroll: true });
    };
}
order.onkeydown = event => {
    if (event.key === "Escape" && order.open) {
        event.preventDefault();
        order.open = false;
        orderLabel.focus();
    }
    if (!["ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    order.open = true;
    const current = orderOptions.indexOf(event.target);
    const next = event.key === "ArrowDown" ? current + 1 : Math.max(0, current) - 1;
    orderOptions.at(next % orderOptions.length).focus();
};
function dismissOrder(event) {
    if (order.open && !order.contains(event.target)) order.open = false;
}
document.addEventListener("pointerdown", dismissOrder);
document.addEventListener("focusin", dismissOrder);
indexPanel.addEventListener("close", () => { order.open = false; });
indexPanel.querySelector(".shuffle").onclick = () => activeRow.sort("random");
slider.oninput = () => activeRow.jump(Number(slider.value) - 1, "instant");
indexPanel.querySelector(".close-index").onclick = () => indexPanel.close();
indexPanel.onclick = event => {
    if (compact.matches && event.target === indexPanel && !indexPanel.matches(":hover")) indexPanel.close();
};
showIndex(rows.get(document.querySelector(contents.querySelector("[aria-current]").hash)));
compact.addEventListener("change", positionIndex);
positionIndex();
