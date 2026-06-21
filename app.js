const routes = ["home", "album", "sticker", "profile", "contact"];
const views = new Map([...document.querySelectorAll("[data-view]")].map(view => [view.dataset.view, view]));
let currentRoute = "home";
let transitioning = false;
let pendingRoute = null;

function validRoute(route) {
  return routes.includes(route) ? route : "home";
}

function setActiveNavigation(route) {
  document.querySelectorAll("nav .route-link").forEach(link => {
    const active = link.dataset.route === route;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function swapView(route, updateHash = true) {
  route = validRoute(route);
  if (route === currentRoute && !transitioning) return;
  if (transitioning) {
    pendingRoute = { route, updateHash };
    return;
  }

  const from = views.get(currentRoute);
  const to = views.get(route);
  transitioning = true;
  from.classList.add("is-leaving");

  window.setTimeout(() => {
    from.hidden = true;
    from.classList.remove("is-active", "is-leaving");
    to.hidden = false;
    to.classList.add("is-active", "is-entering");
    currentRoute = route;
    setActiveNavigation(route);
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = `FWC26 — ${route.charAt(0).toUpperCase() + route.slice(1)}`;
    if (updateHash) history.pushState({ route }, "", `#${route}`);

    window.setTimeout(() => {
      to.classList.remove("is-entering");
      transitioning = false;
      if (pendingRoute) {
        const next = pendingRoute;
        pendingRoute = null;
        swapView(next.route, next.updateHash);
      }
    }, 470);
  }, 210);
}

document.addEventListener("click", event => {
  const link = event.target.closest(".route-link");
  if (link) {
    event.preventDefault();
    swapView(link.dataset.route);
  }
});

window.addEventListener("popstate", () => swapView(location.hash.slice(1), false));

const contactForm = document.querySelector(".contact-form");
const toast = document.querySelector(".toast");
contactForm.addEventListener("submit", event => {
  event.preventDefault();
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2300);
});

const initialRoute = validRoute(location.hash.slice(1));
if (initialRoute !== "home") {
  views.get("home").hidden = true;
  views.get("home").classList.remove("is-active");
  views.get(initialRoute).hidden = false;
  views.get(initialRoute).classList.add("is-active");
  currentRoute = initialRoute;
  setActiveNavigation(initialRoute);
}
