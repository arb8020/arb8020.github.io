const desktop = matchMedia("(min-width: 1080px)");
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

        const headings = [...this.track.querySelectorAll(".card-intro")];
        if (headings.length) {
            const fitTitles = new ResizeObserver(() => {
                const tallest = Math.max(...headings.map(heading => heading.offsetHeight));
                section.style.setProperty("--title-height", (tallest + 2) + "px");
            });
            for (const heading of headings) fitTitles.observe(heading);
        }

        const controls = controlsTemplate.content.firstElementChild.cloneNode(true);
        this.spine = controls.querySelector(".spine");
        this.marks = controls.querySelector(".marks");
        this.titles = controls.querySelector(".title-list");
        this.titles.id = section.id + "-titles";
        this.marks.setAttribute("aria-controls", this.titles.id);
        this.list = this.titles.querySelector("ol");
        this.orderOptions = controls.querySelectorAll(".order button");
        const previous = controls.querySelector(".previous");
        const next = controls.querySelector(".next");
        for (const button of [previous, next]) button.setAttribute("aria-controls", this.track.id);
        section.querySelector(".shelf-heading").append(controls);
        this.marks.onclick = event => {
            if (!desktop.matches) this.toggleTitles(this.marks.getAttribute("aria-expanded") !== "true");
            else if (event.target.matches("span")) this.jump([...this.marks.children].indexOf(event.target));
        };
        this.spine.addEventListener("keydown", event => this.browseTitles(event));
        desktop.addEventListener("change", () => this.toggleTitles(false));
        for (const option of this.orderOptions) option.onclick = () => this.sort(option.value);
        previous.onclick = () => this.step(-1);
        next.onclick = () => this.step(1);
        this.updateArrows = () => {
            const end = this.track.scrollWidth - this.track.clientWidth;
            previous.disabled = this.current === 0;
            next.disabled = this.current === this.cards.length - 1;
            previous.hidden = next.hidden = end <= 1;
        };
        this.showTitles();
        new ResizeObserver(() => {
            this.updateArrows();
            this.positionSpine();
        }).observe(this.track);
        let settling;
        this.track.addEventListener("scroll", () => {
            clearTimeout(settling);
            settling = setTimeout(() => this.syncPosition(), 100);
        }, { passive: true });
        this.track.addEventListener("keydown", event => this.navigateWithKeys(event));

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
        this.current = 0;
        this.showTitles();
        this.jump(0, "instant");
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
        this.markPosition();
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

    showTitles() {
        this.spine.hidden = this.cards.length < 2;
        const items = this.cards.map((card, i) => {
            const item = indexItem.content.firstElementChild.cloneNode(true);
            const title = card.getAttribute("aria-label");
            const jump = item.querySelector("button");
            jump.textContent = title;
            jump.setAttribute("aria-controls", this.track.id);
            jump.onclick = () => {
                if (!desktop.matches) this.toggleTitles(false);
                this.jump(i);
                const bounds = this.section.getBoundingClientRect();
                if (bounds.top < 0 || bounds.bottom > innerHeight) this.section.scrollIntoView();
            };
            return item;
        });
        this.list.replaceChildren(...items);
        this.marks.replaceChildren(...this.cards.map(() => document.createElement("span")));
        for (const option of this.orderOptions) {
            option.setAttribute("aria-pressed", option.value === this.order);
        }
        this.positionSpine();
        this.markPosition();
    }

    markPosition() {
        this.marks.setAttribute("aria-label", this.name + ", card " + (this.current + 1) + " of " + this.cards.length + ". Browse titles and sort");
        this.marks.querySelector(".active")?.classList.remove("active");
        this.marks.children[this.current].classList.add("active");
        this.list.querySelector("[aria-current]")?.removeAttribute("aria-current");
        this.list.children[this.current].firstElementChild.setAttribute("aria-current", "true");
        this.revealCurrentTitle();
    }

    positionSpine() {
        this.marks.tabIndex = desktop.matches ? -1 : 0;
        this.spine.classList.toggle("long", this.list.scrollHeight > this.list.clientHeight + 1);
        this.revealCurrentTitle();
    }

    revealCurrentTitle() {
        if (!this.list.clientHeight) return;
        const item = this.list.children[this.current];
        const bottom = item.offsetTop + item.offsetHeight;
        if (item.offsetTop < this.list.scrollTop) this.list.scrollTop = item.offsetTop;
        if (bottom > this.list.scrollTop + this.list.clientHeight) this.list.scrollTop = bottom - this.list.clientHeight;
    }

    toggleTitles(open) {
        if (!open && this.titles.contains(document.activeElement) && !desktop.matches) {
            this.marks.focus({ preventScroll: true });
        }
        this.marks.setAttribute("aria-expanded", open);
        this.positionSpine();
    }

    browseTitles(event) {
        if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
        event.preventDefault();
        if (!desktop.matches) this.toggleTitles(true);
        const buttons = [...this.list.querySelectorAll("button")];
        const index = buttons.indexOf(event.target);
        const next = index === -1 ? this.current : index + (event.key === "ArrowDown" ? 1 : -1);
        buttons.at(next % buttons.length).focus();
    }
}

const rows = new Map(sections.map(section => [section, new Carousel(section)]));
