const search = document.querySelector('input[type="search"]');
const topics = document.querySelector(".filters select");
const empty = document.querySelector(".empty");
const clearFilters = document.querySelector(".clear-filters");
const searchable = new Map();

function normalize(text) {
    return text.toLowerCase().replaceAll("’", "'").replace(/\s+/g, " ");
}

for (const card of document.querySelectorAll(".card")) {
    searchable.set(card, normalize(card.textContent));
}

function filterImpressions() {
    const query = normalize(search.value.trim());
    for (const [section, row] of rows) {
        row.filter(card => (!query || searchable.get(card).includes(query))
            && (!topics.value || card.dataset.tags.split(" ").includes(topics.value)));
        const link = links[sections.indexOf(section)];
        link.hidden = section.hidden;
        link.querySelector("small").textContent = row.cards.length;
    }
    empty.hidden = sections.some(section => !section.hidden);
    clearFilters.hidden = !query && !topics.value;
    markSection();
}

function openImpression() {
    const hash = location.hash.slice(1);
    if (hash.startsWith("tag-")) {
        search.value = "";
        topics.value = hash.slice(4);
        filterImpressions();
        window.scrollTo(0, 0);
        return;
    }
    const card = document.getElementById(hash);
    if (!card?.matches(".card")) return;
    if (card.hidden) clearFilters.click();
    const row = rows.get(card.closest(".shelf"));
    row.jump(row.cards.indexOf(card), "instant");
    row.section.scrollIntoView({ behavior: "instant" });
    selectSection(row.section);
}

search.addEventListener("input", filterImpressions);
topics.addEventListener("change", filterImpressions);
clearFilters.onclick = () => {
    search.value = "";
    topics.value = "";
    if (location.hash.startsWith("#tag-")) history.replaceState(null, "", location.pathname);
    filterImpressions();
    search.focus();
};
window.addEventListener("hashchange", openImpression);
openImpression();
