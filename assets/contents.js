const contents = document.querySelector(".contents");
const links = [...contents.querySelectorAll('a[href^="#"]')];
const sections = links.map(link => document.querySelector(link.hash));

function markSection() {
    const positions = sections.map(section => section.getBoundingClientRect().top);
    let index = Math.max(0, positions.findLastIndex(top => top <= innerHeight / 4));
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 1) {
        const target = links.findIndex(link => link.hash === location.hash);
        index = positions[target] >= 0 ? target : links.length - 1;
    }

    const active = links[index];
    if (active.hasAttribute("aria-current")) return;
    contents.querySelector("[aria-current]")?.removeAttribute("aria-current");
    active.setAttribute("aria-current", "location");
    if (contents.scrollWidth > contents.clientWidth) {
        contents.scrollLeft = active.offsetLeft - (contents.clientWidth - active.offsetWidth) / 2;
    }
}

window.addEventListener("scroll", markSection, { passive: true });
window.addEventListener("hashchange", markSection);
window.addEventListener("resize", markSection);
markSection();
