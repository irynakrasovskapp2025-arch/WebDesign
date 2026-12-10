const reviewsCarousel = document.querySelector('.reviews-swiper');

const initializeReviewsCarousel = () => {
  new Swiper(reviewsCarousel, {
    slidesPerView: 1,
    spaceBetween: 24,
    loop: true,
    grabCursor: true,
    a11y: {
      enabled: true,
      nextSlideMessage: 'Наступний відгук',
      prevSlideMessage: 'Попередній відгук',
    },
    keyboard: { enabled: true, onlyInViewport: true },
    navigation: {
      nextEl: '.reviews-next',
      prevEl: '.reviews-prev',
    },
    pagination: {
      el: '.reviews-pagination',
      clickable: true,
      bulletClass: 'inline-block h-2.5 w-2.5 rounded-full bg-stone-300 cursor-pointer transition-all duration-300',
      bulletActiveClass: '!w-8 !bg-candle-500',
    },
    autoplay: {
      delay: 3500,
      disableOnInteraction: false,
      pauseOnMouseEnter: true,
    },
    breakpoints: {
      640: { slidesPerView: 2, spaceBetween: 24 },
      1024: { slidesPerView: 3, spaceBetween: 28 },
      1280: { slidesPerView: 3, spaceBetween: 32 },
    },
  });
};

if (reviewsCarousel && 'IntersectionObserver' in window) {
  const reviewsObserver = new IntersectionObserver((entries, observer) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      observer.disconnect();
      initializeReviewsCarousel();
    }
  }, { rootMargin: '200px 0px' });

  reviewsObserver.observe(reviewsCarousel);
} else {
  initializeReviewsCarousel();
}

Fancybox.bind('[data-fancybox="coffee-gallery"]', {
  animated: true,
  showClass: 'f-fadeIn',
  hideClass: 'f-fadeOut',
  Images: {
    zoom: true,
    Panzoom: {
      maxScale: 3,
    },
  },
  Toolbar: {
    display: {
      left: [],
      middle: [],
      right: ['iterateZoom', 'fullscreen', 'close'],
    },
  },
});

if (document.getElementById('typed-text') && typeof Typed !== 'undefined') {
  new Typed('#typed-text', {
    strings: [
      'Найкращі аромати саме для тебе.',
      'Свічки на будь-яку подію.',
      'Затишна атмосфера.',
    ],
    typeSpeed: 50,
    backSpeed: 30,
    loop: true,
  });
}
