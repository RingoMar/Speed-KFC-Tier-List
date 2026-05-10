const countries = [
  {
    id: "trinidad-tobago",
    name: "Trinidad and Tobago",
    shortName: "Trinidad",
    initials: "TT",
    flag: "./flags/tt.webp",
    video: "./videos/tt.mp4",
  },
  {
    id: "grenada",
    name: "Grenada",
    shortName: "Grenada",
    initials: "GD",
    flag: "./flags/gd.webp",
    video: "./videos/gd.mp4",
  },
  {
    id: "barbados",
    name: "Barbados",
    shortName: "Barbados",
    initials: "BB",
    flag: "./flags/bb.webp",
    video: "./videos/bb.mp4",
  },
  {
    id: "st-lucia",
    name: "St. Lucia",
    shortName: "St. Lucia",
    initials: "LC",
    flag: "./flags/lc.webp",
    video: "./videos/lc.mp4",
  },
  {
    id: "guadeloupe",
    name: "Guadeloupe",
    shortName: "Guadeloupe",
    initials: "GP",
    flag: "./flags/Guadeloupe.png",
    video: "./videos/Guadeloupe.mp4",
  },
  {
    id: "st-kitts-nevis",
    name: "St. Kitts and Nevis",
    shortName: "St. Kitts",
    initials: "KN",
    flag: "./flags/kn.webp",
    video: "./videos/kn.mp4",
  },
  {
    id: "us-virgin-islands",
    name: "United States Virgin Islands",
    shortName: "USVI",
    initials: "VI",
    flag: "./flags/vi.webp",
    video: "./videos/vi.mp4",
  },
  {
    id: "antigua-barbuda",
    name: "Antigua and Barbuda",
    shortName: "Antigua",
    initials: "AG",
    flag: "./flags/ag.webp",
    video: "./videos/ag.mp4",
  },
  {
    id: "dominican-republic",
    name: "Dominican Republic",
    shortName: "Dominican Rep.",
    initials: "DR",
    flag: "./flags/do.webp",
    video: "./videos/do.mp4",
  },
  {
    id: "Jamaica",
    name: "Jamaica",
    shortName: "Jamaica",
    initials: "JM",
    flag: "./flags/jm.webp",
    video: "./videos/jm.mp4",
  },
];

const countryList = document.querySelector("#country-list");
const flagPool = document.querySelector("#flag-pool");
const modal = document.querySelector("#clip-modal");
const closeModalButton = document.querySelector("#close-modal");
const clipTitle = document.querySelector("#clip-title");
const clipVideo = document.querySelector("#clip-video");
const clipMessage = document.querySelector("#clip-message");

let draggedToken = null;

function createFlagImage(country, extraClasses = "") {
  const wrapper = document.createElement("div");
  wrapper.className = `country-flag grid shrink-0 place-items-center overflow-hidden border border-black/50 bg-zinc-800 text-xs font-black text-white ${extraClasses}`;
  wrapper.textContent = country.initials;

  const img = document.createElement("img");
  img.alt = `${country.name} flag`;
  img.className = "h-full w-full object-cover";
  img.draggable = false;
  img.addEventListener(
    "load",
    () => {
      wrapper.textContent = "";
      wrapper.appendChild(img);
    },
    { once: true },
  );
  img.src = country.flag;

  return wrapper;
}

function renderCountryButtons() {
  const fragment = document.createDocumentFragment();

  countries.forEach((country) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "flex min-w-0 items-center gap-2 border border-zinc-700 bg-zinc-800 p-2 text-left transition hover:border-red-400 hover:bg-zinc-700 active:scale-[0.98] cursor-pointer active:scale-95";
    button.title = `Watch ${country.name} KFC clip`;
    button.addEventListener("click", () => openClip(country));

    const name = document.createElement("span");
    name.className = "country-name min-w-0 text-sm font-black leading-tight text-zinc-100";
    name.textContent = country.name;

    button.append(createFlagImage(country), name);
    fragment.appendChild(button);
  });

  countryList.appendChild(fragment);
}

function renderFlagPool() {
  const fragment = document.createDocumentFragment();

  countries.forEach((country) => {
    fragment.appendChild(createDraggableToken(country));
  });

  flagPool.appendChild(fragment);
}

function createDraggableToken(country) {
  const token = document.createElement("button");
  token.type = "button";
  token.className = "tier-token grid shrink-0 cursor-grab place-items-center overflow-hidden border-2 border-zinc-700 bg-zinc-800 active:cursor-grabbing";
  token.draggable = true;
  token.dataset.countryId = country.id;
  token.title = country.name;
  token.setAttribute("aria-label", country.name);

  const flag = createFlagImage(country, "h-full w-full border-0");
  token.appendChild(flag);

  token.addEventListener("dragstart", (event) => {
    draggedToken = token;
    token.classList.add("is-dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", country.id);
  });

  token.addEventListener("dragend", () => {
    token.classList.remove("is-dragging");
    draggedToken = null;
    document.querySelectorAll(".tier-dropzone.is-over").forEach((zone) => zone.classList.remove("is-over"));
  });

  return token;
}

function setupDropzones() {
  document.querySelectorAll(".tier-dropzone").forEach((zone) => {
    zone.addEventListener("dragover", (event) => {
      event.preventDefault();
      zone.classList.add("is-over");
      event.dataTransfer.dropEffect = "move";
    });

    zone.addEventListener("dragleave", (event) => {
      if (!zone.contains(event.relatedTarget)) {
        zone.classList.remove("is-over");
      }
    });

    zone.addEventListener("drop", (event) => {
      event.preventDefault();
      zone.classList.remove("is-over");

      const countryId = event.dataTransfer.getData("text/plain");
      const token = draggedToken || document.querySelector(`[data-country-id="${countryId}"]`);

      if (token) {
        zone.appendChild(token);
      }
    });
  });
}

function openClip(country) {
  clipTitle.textContent = country.name;
  clipMessage.classList.add("hidden");
  clipVideo.classList.remove("hidden");
  clipVideo.src = country.video;
  clipVideo.load();

  modal.classList.remove("hidden");
  closeModalButton.focus();

  const playAttempt = clipVideo.play();
  if (playAttempt) {
    playAttempt.catch(() => {});
  }
}

function closeClip() {
  modal.classList.add("hidden");
  clipVideo.pause();
  clipVideo.removeAttribute("src");
  clipVideo.load();
}

clipVideo.addEventListener("error", () => {
  clipVideo.classList.add("hidden");
  clipMessage.textContent = "Clip not found yet in the videos folder.";
  clipMessage.classList.remove("hidden");
});

closeModalButton.addEventListener("click", closeClip);

modal.addEventListener("click", (event) => {
  const clickedPlayer = event.target.closest("#clip-video");
  const clickedCloseButton = event.target.closest("#close-modal");

  if (clickedPlayer || clickedCloseButton) {
    return;
  }

  closeClip();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modal.classList.contains("hidden")) {
    closeClip();
  }
});

renderCountryButtons();
renderFlagPool();
setupDropzones();
