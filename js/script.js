const themeToggle = document.getElementById('theme-toggle');

const applyTheme = (theme, persist = true) => {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';

  if (themeToggle) {
    themeToggle.setAttribute('aria-checked', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему');
    themeToggle.setAttribute('title', isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему');
  }

  if (persist) {
    try {
      localStorage.setItem('theme', theme);
    } catch (error) {
      console.error('Unable to save theme preference:', error);
    }
  }
};

if (themeToggle) {
  applyTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light', false);
  themeToggle.addEventListener('click', () => {
    const nextTheme = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    applyTheme(nextTheme);
  });
}

const savedTheme = (() => {
  try {
    return localStorage.getItem('theme');
  } catch (error) {
    return null;
  }
})();

if (!savedTheme && window.matchMedia) {
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  systemTheme.addEventListener?.('change', (event) => {
    applyTheme(event.matches ? 'dark' : 'light');
  });
}

const reviewsCarousel = document.querySelector('.reviews-swiper');

const loadStylesheet = (href) => new Promise((resolve, reject) => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  link.addEventListener('load', resolve, { once: true });
  link.addEventListener('error', () => reject(new Error(`Unable to load stylesheet: ${href}`)), { once: true });
  const firstLocalStylesheet = document.querySelector('link[rel="stylesheet"][href^="css/"]');
  document.head.insertBefore(link, firstLocalStylesheet);
});

const loadScript = (src) => new Promise((resolve, reject) => {
  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  script.addEventListener('load', resolve, { once: true });
  script.addEventListener('error', () => reject(new Error(`Unable to load script: ${src}`)), { once: true });
  document.head.append(script);
});

const initializeReviewsCarousel = async () => {
  await Promise.all([
    loadStylesheet('https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css'),
    loadScript('https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js'),
  ]);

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

let reviewsCarouselInitialized = false;

const startReviewsCarousel = () => {
  if (reviewsCarouselInitialized || !reviewsCarousel) return;
  reviewsCarouselInitialized = true;

  if ('IntersectionObserver' in window) {
    const reviewsObserver = new IntersectionObserver((entries, observer) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        initializeReviewsCarousel().catch((error) => console.error(error));
      }
    }, { rootMargin: '200px 0px' });
    reviewsObserver.observe(reviewsCarousel);
  } else {
    initializeReviewsCarousel().catch((error) => console.error(error));
  }
};

document.addEventListener('candle:data-ready', startReviewsCarousel, { once: true });
if (window.CandleSvitData) startReviewsCarousel();

const gallerySelector = '[data-fancybox="coffee-gallery"]';
let fancyboxLoadPromise;
let fancyboxLoading = false;

const initializeFancybox = () => {
  if (!fancyboxLoadPromise) {
    fancyboxLoadPromise = Promise.all([
      loadStylesheet('https://cdn.jsdelivr.net/npm/@fancyapps/ui@5/dist/fancybox/fancybox.css'),
      loadScript('https://cdn.jsdelivr.net/npm/@fancyapps/ui@5/dist/fancybox/fancybox.umd.js'),
    ]).then(() => {
      Fancybox.bind(gallerySelector, {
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
    });
  }

  return fancyboxLoadPromise;
};

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;

  const trigger = event.target.closest(`a${gallerySelector}`);
  if (!trigger || typeof Fancybox !== 'undefined') return;

  event.preventDefault();
  if (fancyboxLoading) return;

  fancyboxLoading = true;
  initializeFancybox()
    .then(() => trigger.click())
    .catch((error) => {
      console.error(error);
      window.location.assign(trigger.href);
    })
    .finally(() => {
      fancyboxLoading = false;
    });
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
