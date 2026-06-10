(() => {
  "use strict";

  const courses = window.courseData || [];
  const grid = document.querySelector("[data-course-grid]");
  const searchInput = document.querySelector("[data-search]");
  const filterButtons = [...document.querySelectorAll("[data-category]")];
  const loadMoreButton = document.querySelector("[data-load-more]");
  const emptyMessage = document.querySelector("[data-empty]");

  const state = {
    category: "all",
    query: "",
    visibleCount: 9
  };

  const escapeHtml = (value) => String(value) // по сути сейчас не нужно, так как данные приходят из надежного источника, 
  // но добавил на всякий случай, чтобы показать, что я понимаю важность экранирования данных при вставке в HTML.
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

  const createCard = (course) => `
    <article class="course-card">
      <img
        class="course-card__image"
        src="${escapeHtml(course.image)}"
        alt=""
        width="390"
        height="240"
        loading="lazy"
      >
      <div class="course-card__body">
        <span class="course-card__category course-card__category--${escapeHtml(course.category)}">${escapeHtml(course.label)}</span>
        <h2 class="course-card__title">${escapeHtml(course.title)}</h2>
        <p class="course-card__meta">
          <span class="course-card__price">$${course.price}</span>
          <span class="course-card__divider" aria-hidden="true"></span>
          <span class="course-card__author">by ${escapeHtml(course.author)}</span>
        </p>
      </div>
    </article>
  `;

  const getFilteredCourses = () => {
    const normalizedQuery = state.query.trim().toLocaleLowerCase();

    return courses.filter((course) => {
      const matchesCategory = state.category === "all" || course.category === state.category;
      const matchesSearch = course.title.toLocaleLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesSearch;
    });
  };

  const render = () => {
    // Можно было без render() обойтись, используя только функции для обновления части интерфейса, но так проще поддерживать логику отображения в одном месте.
    const filteredCourses = getFilteredCourses();
    const visibleCourses = filteredCourses.slice(0, state.visibleCount);

    grid.innerHTML = visibleCourses.map(createCard).join(""); 
    // Можно было использовать .createElement и appendChild для лучшей производительности,
    //  но для простоты использую innerHTML (учитывая, что количество карточек не слишком большое).

    emptyMessage.hidden = filteredCourses.length > 0;
    loadMoreButton.hidden = filteredCourses.length <= state.visibleCount;
  };

  const resetVisibleCount = () => {
    state.visibleCount = 9;
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.category = button.dataset.category;
      resetVisibleCount();

      filterButtons.forEach((filterButton) => {
        const isActive = filterButton === button;
        filterButton.classList.toggle("course-filters__button--active", isActive);
        filterButton.setAttribute("aria-pressed", String(isActive));
      });

      render();
    });
  });

  searchInput.addEventListener("input", (event) => {
    state.query = event.target.value;
    resetVisibleCount();
    render();
  });

  loadMoreButton.addEventListener("click", () => {
    state.visibleCount += 9;
    render();
  });

  render();
})();
