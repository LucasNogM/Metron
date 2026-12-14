/* Filters the cards of the home page as the visitor types.
   The search looks at the title and the summary, and ignores case and accents. */

const input = document.getElementById("search");
const empty = document.getElementById("search-empty");

if (input) {
  const cards = [...document.querySelectorAll(".group .card")];
  const sections = [...document.querySelectorAll(".group")];

  const plain = (text) =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const apply = () => {
    const query = plain(input.value.trim());
    let shown = 0;

    for (const card of cards) {
      const match = query === "" || plain(card.textContent || "").includes(query);
      card.hidden = !match;
      if (match) shown += 1;
    }

    // A section with no card left goes away with its title.
    for (const section of sections) {
      section.hidden = ![...section.querySelectorAll(".card")].some((card) => !card.hidden);
    }

    if (empty) empty.hidden = shown > 0;
  };

  input.addEventListener("input", apply);
  // The words of the cards change with the language, so the filter runs again.
  document.addEventListener("metron:lang", apply);
}
