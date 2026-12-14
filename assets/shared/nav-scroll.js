/* The header menu runs sideways when it does not fit, mainly on a phone.
   An arrow button appears on each side only when more menu is hidden on that
   side. The user clicks the arrow to move the menu, never the page. */
const shell = document.querySelector(".nav-shell");
const nav = document.querySelector(".site-nav");
const prevButton = document.querySelector('[data-nav-arrow="prev"]');
const nextButton = document.querySelector('[data-nav-arrow="next"]');

if (shell && nav && prevButton && nextButton) {
  const EPSILON = 1;

  const update = () => {
    const maxScroll = Math.max(0, nav.scrollWidth - nav.clientWidth);
    const atStart = nav.scrollLeft <= EPSILON;
    const atEnd = nav.scrollLeft >= maxScroll - EPSILON;

    // Hidden means no click and no tab stop. Shown means both.
    prevButton.hidden = atStart;
    nextButton.hidden = atEnd || maxScroll <= EPSILON;
  };

  const step = () => {
    // One screen of the menu, so the move is easy to understand.
    // A small part of the previous screen stays, so the place does not look strange.
    const amount = Math.max(120, Math.floor(nav.clientWidth * 0.85));
    return amount;
  };

  const move = (direction) => {
    nav.scrollBy({ left: direction * step(), behavior: "smooth" });
  };

  const observer = new ResizeObserver(update);

  prevButton.addEventListener("click", () => move(-1));
  nextButton.addEventListener("click", () => move(1));
  nav.addEventListener("scroll", update, { passive: true });
  // The menu words change with the language, so the hidden part changes too.
  document.addEventListener("metron:lang", update);
  document.addEventListener("metron:nav-scroll-reset", update);
  observer.observe(shell);
  observer.observe(nav);

  update();
}
