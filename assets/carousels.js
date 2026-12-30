const controlsTemplate = document.querySelector("#shelf-controls");
const indexItem = document.querySelector("#index-item");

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
        this.picker = controls.querySelector(".picker");
        this.count = this.picker.querySelector("summary");
        this.list = this.picker.querySelector("ol");
        this.orderOptions = controls.querySelectorAll(".order button");
        const previous = controls.querySelector(".previous");
        const next = controls.querySelector(".next");
        for (const button of [previous, next]) button.setAttribute("aria-controls", this.track.id);
        section.querySelector(".shelf-heading").append(controls);
        this.picker.addEventListener("toggle", () => {
            if (this.picker.open) this.showTitles();
        });
        this.picker.addEventListener("keydown", event => this.browseTitles(event));
        for (const option of this.orderOptions) option.onclick = () => this.sort(option.value);
        previous.onclick = () => this.step(-1);
        next.onclick = () => this.step(1);
        this.updateArrows = () => {
            const end = this.track.scrollWidth - this.track.clientWidth;
            previous.disabled = this.current === 0;
            next.disabled = this.current === this.cards.length - 1;
            previous.hidden = next.hidden = end <= 1;
        };
        this.updateCount();
        new ResizeObserver(this.updateArrows).observe(this.track);
        let settling;
        this.track.addEventListener("scroll", () => {
            clearTimeout(settling);
            settling = setTimeout(() => this.syncPosition(), 100);
        }, { passive: true });
        this.track.addEventListener("keydown", event => this.navigateWithKeys(event));

        let hover;
        const endHover = () => {
            clearTimeout(hover);
            hover = null;
        };
        section.addEventListener("pointermove", event => {
            if (event.pointerType !== "mouse" || hover) return;
            hover = setTimeout(() => {
                if (!section.hidden) selectSection(section);
                hover = null;
            }, 130);
        });
        window.addEventListener("scroll", endHover, { passive: true });
        section.addEventListener("pointerleave", endHover);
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
        if (this.picker.open) this.showTitles();
    }

    jump(i, behavior = "auto") {
        const left = this.cards[i].offsetLeft - this.cards[0].offsetLeft;
        if (Math.abs(left - this.track.scrollLeft) > this.track.clientWidth * 2) behavior = "instant";
        this.track.scrollTo({ left, behavior });
        this.highlight(i);
    }

    step(direction) {
        const i = this.current + direction;
        if (this.cards[i]) this.jump(i);
    }

    highlight(i) {
        this.track.querySelector(".current")?.classList.remove("current");
        this.current = i;
        this.cards[i].classList.add("current");
        this.updateCount();
        this.updateArrows();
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

    updateCount() {
        this.picker.hidden = this.cards.length < 2;
        this.count.textContent = (this.current + 1) + " / " + this.cards.length;
        this.count.setAttribute("aria-label", this.name + ", card " + (this.current + 1) + " of " + this.cards.length + ". Browse titles and sort");
        if (!this.picker.open) return;
        this.list.querySelector("[aria-current]")?.removeAttribute("aria-current");
        this.list.children[this.current]?.firstElementChild.setAttribute("aria-current", "true");
    }

    browseTitles(event) {
        if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
        event.preventDefault();
        if (!this.picker.open) {
            this.picker.addEventListener("toggle", () => {
                this.list.querySelector("[aria-current]")?.focus();
            }, { once: true });
            this.picker.open = true;
            return;
        }
        const buttons = [...this.list.querySelectorAll("button")];
        const index = buttons.indexOf(event.target);
        const next = index === -1 ? this.current : index + (event.key === "ArrowDown" ? 1 : -1);
        buttons.at(next % buttons.length).focus();
    }

    showTitles() {
        const items = this.cards.map((card, i) => {
            const item = indexItem.content.firstElementChild.cloneNode(true);
            const title = card.getAttribute("aria-label");
            const [jump, link] = item.children;
            jump.textContent = title;
            jump.onclick = () => {
                this.picker.open = false;
                this.count.focus({ preventScroll: true });
                this.jump(i);
                const bounds = this.section.getBoundingClientRect();
                if (bounds.top < 0 || bounds.bottom > innerHeight) this.section.scrollIntoView();
            };
            link.href = card.querySelector(".card-head").href;
            link.setAttribute("aria-label", "Open " + title);
            return item;
        });
        this.list.replaceChildren(...items);
        for (const option of this.orderOptions) {
            option.setAttribute("aria-pressed", option.value === this.order);
        }
        this.updateCount();
        this.placeTitles();
        const selected = items[this.current];
        this.list.scrollTop = selected.offsetTop - (this.list.clientHeight - selected.offsetHeight) / 2;
    }

    placeTitles() {
        this.picker.style.removeProperty("--menu-height");
        const bounds = this.count.getBoundingClientRect();
        const below = innerHeight - bounds.bottom - 16;
        const above = bounds.top - 16;
        const openAbove = below < this.list.parentElement.offsetHeight && above > below;
        this.picker.classList.toggle("above", openAbove);
        this.picker.style.setProperty("--menu-height", (openAbove ? above : below) + "px");
    }
}

const rows = new Map(sections.map(section => [section, new Carousel(section)]));
window.addEventListener("resize", () => {
    for (const row of rows.values()) {
        if (row.picker.open) row.placeTitles();
    }
});
