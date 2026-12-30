const contents = document.querySelector(".contents");
const links = [...contents.querySelectorAll('a[href^="#"]')];
const sections = links.map(link => document.querySelector(link.hash));

function markSection() {
    const visible = sections.filter(section => !section.hidden);
    if (!visible.length) return;
    let section = visible.findLast(item => item.getBoundingClientRect().top <= innerHeight / 4) || visible[0];
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 1) {
        const target = visible.find(item => "#" + item.id === location.hash);
        section = target?.getBoundingClientRect().top >= 0 ? target : visible.at(-1);
    }
    selectSection(section);
}

function selectSection(section) {
    const active = links[sections.indexOf(section)];
    if (active.hasAttribute("aria-current")) return;
    contents.querySelector("[aria-current]")?.removeAttribute("aria-current");
    active.setAttribute("aria-current", "location");
    contents.dispatchEvent(new CustomEvent("sectionchange", { detail: section }));
    if (contents.scrollWidth > contents.clientWidth) {
        contents.scrollLeft = active.offsetLeft - (contents.clientWidth - active.offsetWidth) / 2;
    }
}

window.addEventListener("scroll", markSection, { passive: true });
window.addEventListener("hashchange", markSection);
window.addEventListener("resize", markSection);
markSection();
