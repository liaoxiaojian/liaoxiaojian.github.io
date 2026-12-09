document.querySelectorAll(".publication-authors").forEach((row) => {
  const list = row.querySelector(".publication-author-names");
  const button = row.querySelector(".publication-authors-toggle");
  const authors = Array.from(list.querySelectorAll(".publication-author"));
  const indices = authors.map((_, index) => index);
  const siteAuthor = authors.findIndex((author) => author.hasAttribute("data-site-author"));
  const priority = indices.filter((index) => index === siteAuthor || index >= authors.length - 2);
  let previousWidth;

  function showAuthors(visible) {
    list.replaceChildren();
    let previousIndex = -1;

    for (const index of visible) {
      if (index > previousIndex + 1) {
        list.append(previousIndex < 0 ? "…, " : ", …, ");
      } else if (previousIndex >= 0) {
        list.append(", ");
      }
      list.append(authors[index]);
      previousIndex = index;
    }
  }

  function fits() {
    return list.scrollWidth <= list.clientWidth;
  }

  function compact() {
    row.classList.add("publication-authors--compact");
    row.classList.remove("publication-authors--dense");
    list.removeAttribute("tabindex");
    list.scrollLeft = 0;
    button.hidden = true;
    button.classList.remove("publication-authors-toggle--icon");
    showAuthors(indices);
    if (fits()) return;

    button.hidden = false;
    const visible = priority.slice();
    showAuthors(visible);

    if (!fits()) button.classList.add("publication-authors-toggle--icon");
    if (!fits()) row.classList.add("publication-authors--dense");

    if (!fits()) {
      list.tabIndex = 0;
      if (siteAuthor >= 0) {
        const authorRight = authors[siteAuthor].getBoundingClientRect().right;
        list.scrollLeft = Math.max(0, Math.ceil(authorRight - list.getBoundingClientRect().right));
      }
      return;
    }

    for (const index of indices) {
      if (priority.includes(index)) continue;
      const insertionPoint = visible.findIndex((authorIndex) => authorIndex > index);
      visible.splice(insertionPoint, 0, index);
      showAuthors(visible);
      if (fits()) continue;

      visible.splice(insertionPoint, 1);
      showAuthors(visible);
      break;
    }
  }

  button.addEventListener("click", () => {
    const willExpand = button.getAttribute("aria-expanded") === "false";
    button.setAttribute("aria-expanded", String(willExpand));
    button.firstChild.nodeValue = willExpand ? "Show fewer" : "Show all";

    if (willExpand) {
      button.classList.remove("publication-authors-toggle--icon");
      row.classList.remove("publication-authors--compact", "publication-authors--dense");
      list.removeAttribute("tabindex");
      showAuthors(indices);
    } else {
      compact();
    }
  });

  function update() {
    if (button.getAttribute("aria-expanded") === "false") compact();
  }

  update();
  new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === previousWidth) return;
    previousWidth = entry.contentRect.width;
    update();
  }).observe(row);
  document.fonts.ready.then(update);
});
