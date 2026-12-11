const productGrid = document.querySelector("#catalog .products-grid");
const reviewsWrapper = document.querySelector(".reviews-swiper .swiper-wrapper");

const escapeHtml = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;");

const createProductCard = (product, index) => {
  const card = document.createElement("article");
  card.className = "product-card group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e8dfd6] bg-white p-5 shadow-[0_4px_16px_rgba(44,34,30,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#8c6239]/30 hover:shadow-[0_12px_32px_rgba(44,34,30,0.08)]";
  card.dataset.productId = product.id;

  card.innerHTML = `
    <button class="product-image-trigger mb-4 block w-full overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2" type="button" aria-label="Переглянути деталі: ${escapeHtml(product.name)}">
      <img class="product-img aspect-[4/3] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 group-focus-within:scale-105" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.imageAlt)}" width="768" height="768" loading="lazy" decoding="async">
    </button>
    <h3 class="product-name mb-2 font-sans text-lg font-semibold text-[#231B17]">${escapeHtml(product.name)}</h3>
    <p class="product-desc mb-4 text-sm leading-6 text-[#6B7280]">${escapeHtml(product.description)}</p>
    <div class="mt-auto border-t border-gray-100 pt-4">
      <div class="mb-4 flex items-center justify-between gap-3">
        <p class="product-price mb-0 text-xl font-bold text-[#231B17]">${new Intl.NumberFormat("uk-UA").format(product.price)} грн</p>
        <p class="text-right text-xs text-[#6B7280]">${escapeHtml(product.burnTime)}</p>
      </div>
      <button class="product-details-trigger group mb-3 inline-flex min-h-[48px] items-center gap-2 rounded-xl px-1 text-sm font-medium text-[#8c6239] underline transition-colors hover:text-[#724f2d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8c6239] focus-visible:ring-offset-2" type="button" aria-label="Деталі товару: ${escapeHtml(product.name)}">Переглянути деталі <span aria-hidden="true" class="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span></button>
      <div class="product-btn">
        <button class="!flex !min-h-[48px] !w-full items-center justify-center gap-2 !rounded-xl !border !border-[#8c6239] !bg-[#8c6239] !px-4 !py-3 !text-base !font-semibold !text-white transition-all hover:!border-[#724f2d] hover:!bg-[#724f2d] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8c6239] focus-visible:ring-offset-2" type="button" aria-label="Додати до кошика: ${escapeHtml(product.name)}">
          <i class="icon fa-solid fa-cart-plus" aria-hidden="true"></i> В кошик
        </button>
      </div>
    </div>
  `;
  card.dataset.index = String(index);
  return card;
};

const createReviewSlide = (review, index, total) => {
  const slide = document.createElement("div");
  slide.className = "swiper-slide h-auto";
  slide.setAttribute("role", "group");
  slide.setAttribute("aria-roledescription", "слайд");
  slide.setAttribute("aria-label", `${index + 1} з ${total}`);

  const stars = Array.from({ length: review.rating }, () =>
    '<svg class="h-5 w-5 fill-current" viewBox="0 0 20 20" aria-hidden="true"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.958a1 1 0 0 0 .95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.446a1 1 0 0 0-.363 1.118l1.286 3.958c.3.922-.755 1.688-1.539 1.118l-3.367-2.446a1 1 0 0 0-1.175 0l-3.366 2.446c-.784.57-1.839-.196-1.54-1.118l1.287-3.958a1 1 0 0 0-.364-1.118L2.063 9.385c-.783-.57-.38-1.81.588-1.81h4.163a1 1 0 0 0 .95-.69l1.285-3.958Z"/></svg>'
  ).join("");

  slide.innerHTML = `
    <figure class="h-full flex flex-col gap-5 rounded-2xl bg-white p-6 sm:p-8 shadow-sm ring-1 ring-stone-200/70 transition-shadow duration-300 hover:shadow-lg hover:shadow-candle-100">
      <div class="flex items-center gap-1 text-candle-500" role="img" aria-label="Рейтинг ${review.rating} з 5 зірок">${stars}</div>
      <blockquote class="flex-1 text-sm sm:text-base leading-relaxed text-stone-600">«${escapeHtml(review.text)}»</blockquote>
      <figcaption class="flex items-center gap-4 pt-1">
        <img src="${escapeHtml(review.avatar)}" alt="Аватар ${escapeHtml(review.name)}" loading="lazy" class="h-12 w-12 rounded-full object-cover ring-2 ring-candle-100" width="48" height="48">
        <div>
          <p class="text-sm font-semibold text-stone-900">${escapeHtml(review.name)}</p>
          <p class="text-xs text-stone-400">${escapeHtml(review.location)} · ${escapeHtml(review.date)}</p>
        </div>
      </figcaption>
    </figure>
  `;
  return slide;
};

async function loadCatalogData() {
  if (!productGrid || !reviewsWrapper) return;

  try {
    const response = await fetch("data.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    productGrid.replaceChildren(...data.products.map(createProductCard));
    reviewsWrapper.replaceChildren(...data.reviews.map((review, index) =>
      createReviewSlide(review, index, data.reviews.length)
    ));

    window.CandleSvitData = data;
    document.dispatchEvent(new CustomEvent("candle:data-ready", { detail: data }));
  } catch (error) {
    console.error("[CandleSvit] Не вдалося завантажити data.json:", error);
    productGrid.setAttribute("aria-busy", "false");
  }
}

loadCatalogData();
