const search = document.querySelector('input[type="search"]');
const topics = document.querySelector("select");
const formats = [...document.querySelectorAll("[data-format]")];
const entries = [...document.querySelectorAll("article")];
const empty = document.querySelector(".empty");
const searchable = entries.map(entry => normalize(
    entry.querySelector(".item-title").textContent + " " + entry.querySelector(".thoughts").textContent
));

function normalize(text) {
    return text.toLowerCase().replaceAll("’", "'").replace(/\s+/g, " ");
}

function filter() {
    const format = formats.find(link => link.hash === location.hash) || formats[0];
    const query = normalize(search.value.trim());
    for (const link of formats) {
        if (link === format) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
    }

    let count = 0;
    for (const [index, entry] of entries.entries()) {
        const { kind, tags } = entry.dataset;
        entry.hidden = (format.dataset.format && format.dataset.format !== kind)
            || (topics.value && !tags.split(" ").includes(topics.value))
            || (query && !searchable[index].includes(query));
        if (!entry.hidden) count++;
    }
    empty.hidden = count > 0;
}

function navigate() {
    const hash = location.hash.slice(1);
    const entry = entries.find(item => item.id === hash);
    if (entry || hash.startsWith("tag-")) {
        search.value = "";
        topics.value = entry ? "" : hash.slice(4);
    }
    filter();
    const active = formats.find(link => link.hasAttribute("aria-current"));
    const contents = active.parentElement;
    if (contents.scrollWidth > contents.clientWidth) {
        contents.scrollLeft = active.offsetLeft - (contents.clientWidth - active.offsetWidth) / 2;
    }
    if (entry) {
        entry.querySelector("details").open = true;
        entry.scrollIntoView();
    } else {
        window.scrollTo(0, 0);
    }
}

search.addEventListener("input", filter);
topics.addEventListener("change", filter);
window.addEventListener("hashchange", navigate);
empty.querySelector("a").addEventListener("click", () => {
    search.value = "";
    topics.value = "";
    if (location.hash === "#all") navigate();
    search.focus();
});
for (const link of formats) {
    link.addEventListener("click", () => {
        if (link.hash === location.hash) navigate();
    });
}
navigate();
