
/* ==========================================
   NBSC CAMPUS MAP
   Leaflet + OpenStreetMap
   Data is stored in location.js
========================================== */

const $ = (selector) => document.querySelector(selector);

const CAMPUS_CENTER = [8.359970, 124.868487];

const SAVED_COORDS_KEY = "nbsc_campus_marker_positions";

const state = {
  filter: "all",
  selected: null,
  map: null,
  markers: {},
  routeLine: null,
  savedCoords: loadSavedCoords()
};


/* ==========================================
   SAVE AND LOAD MARKER POSITIONS
========================================== */

function loadSavedCoords() {
  try {
    return JSON.parse(
      localStorage.getItem(SAVED_COORDS_KEY) || "{}"
    );
  } catch (error) {
    console.error("Unable to load saved coordinates:", error);
    return {};
  }
}


function saveMarkerPosition(id, latlng) {
  state.savedCoords[id] = {
    lat: latlng.lat,
    lng: latlng.lng
  };

  localStorage.setItem(
    SAVED_COORDS_KEY,
    JSON.stringify(state.savedCoords)
  );
}


function resetMarkerPositions() {
  const confirmed = confirm(
    "Reset all adjusted markers to their original estimated positions?"
  );

  if (!confirmed) return;

  localStorage.removeItem(SAVED_COORDS_KEY);

  state.savedCoords = {};

  drawMarkers();

  resetView();

  alert("All marker positions have been reset.");
}


/* ==========================================
   COORDINATE CONVERTER
========================================== */

function toLatLng(location) {
  const saved = state.savedCoords[location.id];

  if (saved) {
    return [saved.lat, saved.lng];
  }

  return [location.lat, location.lng];
}


const norm = (value) =>
  String(value || "").toLowerCase();


/* ==========================================
   SEARCH
========================================== */

function searchLocations(query) {
  query = norm(query.trim());

  if (!query) return LOCATIONS;

  return LOCATIONS.filter((location) => {
    return [
      location.name,
      location.building,
      location.desc,
      CATEGORIES[location.category].label,
      String(location.number),
      ...location.facilities
    ].some((text) => norm(text).includes(query));
  });
}


function bindSuggest(input, list, onPick) {
  const render = () => {
    const query = input.value.trim();

    if (!query) {
      list.classList.remove("open");
      return;
    }

    const hits = searchLocations(query).slice(0, 5);

    list.innerHTML = hits.length
      ? hits.map((location) => `
          <li data-id="${location.id}">
            ${CATEGORIES[location.category].icon}
            ${location.name}
            <small>${CATEGORIES[location.category].label}</small>
          </li>
        `).join("")
      : `<li>No matches for "${query.replace(/</g, "&lt;")}"</li>`;

    list.classList.add("open");
  };

  input.addEventListener("input", render);

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      const result = searchLocations(input.value)[0];

      if (result && input.value.trim()) {
        onPick(result.id);
      }
    }
  });

  list.addEventListener("click", (event) => {
    const item = event.target.closest("li[data-id]");

    if (item) {
      onPick(item.dataset.id);
    }
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".search")) {
      list.classList.remove("open");
    }
  });

  return render;
}


/* ==========================================
   MAP ICONS
========================================== */

function makeIcon(location, selected = false) {
  const category = CATEGORIES[location.category];

  return L.divIcon({
    className: "",

    html: `
      <div class="pin${selected ? " sel" : ""}"
           style="background:${category.color}">
        <span>${category.icon}</span>
      </div>
    `,

    iconSize: [36, 36],
    iconAnchor: [18, 36]
  });
}


/* ==========================================
   INITIALIZE MAP
========================================== */

function initMap() {
  const map = L.map("map", {
    center: CAMPUS_CENTER,
    zoom: 18,
minZoom: 2,
maxZoom: 24,
zoomControl: true,
scrollWheelZoom: true,
doubleClickZoom: true,
touchZoom: true,
boxZoom: true,
keyboard: true
  });

  state.map = map;

  L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      maxZoom: 24,
      maxNativeZoom: 19,

      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }
  ).addTo(map);


  /* RESET VIEW BUTTON */

  const ResetControl = L.Control.extend({
    onAdd: function () {
      const button = L.DomUtil.create(
        "div",
        "reset leaflet-bar"
      );

      button.title = "Reset map view";
      button.textContent = "⟲";

      L.DomEvent.disableClickPropagation(button);

      L.DomEvent.on(button, "click", resetView);

      return button;
    }
  });

  new ResetControl({
    position: "topleft"
  }).addTo(map);


  /* RESET MARKERS BUTTON */

  const MarkerResetControl = L.Control.extend({
    onAdd: function () {
      const button = L.DomUtil.create(
        "div",
        "reset-markers leaflet-bar"
      );

      button.title = "Reset adjusted marker positions";
      button.textContent = "📍↺";

      L.DomEvent.disableClickPropagation(button);

      L.DomEvent.on(
        button,
        "click",
        resetMarkerPositions
      );

      return button;
    }
  });

  new MarkerResetControl({
    position: "topleft"
  }).addTo(map);


  map.on("click", closeInfo);

  drawMarkers();

  resetView();

  $("#loading").classList.add("done");

  window.addEventListener("resize", () => {
    map.invalidateSize();
  });
}


/* ==========================================
   RESET MAP VIEW
========================================== */

function resetView() {
  if (!state.map) return;

  state.map.setView(CAMPUS_CENTER, 18);

  closeInfo();
}


/* ==========================================
   DRAW BUILDING MARKERS
========================================== */

function drawMarkers() {
  if (!state.map) return;

  Object.values(state.markers).forEach((marker) => {
    marker.remove();
  });

  state.markers = {};

  const filteredLocations = LOCATIONS.filter((location) => {
    return (
      state.filter === "all" ||
      location.category === state.filter
    );
  });

  filteredLocations.forEach((location) => {
    const marker = L.marker(
      toLatLng(location),
      {
        icon: makeIcon(
          location,
          state.selected === location.id
        ),

        title: location.name,

        draggable: true
      }
    )
      .addTo(state.map)

      /* SHOW NAME ON HOVER, NOT PERMANENTLY */
      .bindTooltip(location.name, {
        permanent: false,
        direction: "top",
        offset: [0, -30],
        sticky: true,
        className: "lbl"
      })

      .on("click", () => {
        selectLocation(location.id, false);
      });


    /* SAVE POSITION AFTER DRAGGING */

    marker.on("dragend", (event) => {
      const newPosition = event.target.getLatLng();

      saveMarkerPosition(
        location.id,
        newPosition
      );

      console.log(
        location.name,
        newPosition.lat,
        newPosition.lng
      );

      marker.setIcon(
        makeIcon(location, state.selected === location.id)
      );
    });


    state.markers[location.id] = marker;
  });
}


/* ==========================================
   WALKING PATH PREVIEW
========================================== */

function showRouteTo(location) {
  clearRoute();

  const gate = LOCATIONS.find(
    (item) => item.id === "gate"
  );

  if (!gate || location.id === "gate") return;

  const points = [
    toLatLng(gate),
    toLatLng(location)
  ];

  state.routeLine = L.polyline(points, {
    color: "#2563eb",
    weight: 5,
    dashArray: "10, 10",
    opacity: 0.85,
    className: "route-anim"
  }).addTo(state.map);

  state.map.fitBounds(
    state.routeLine.getBounds(),
    {
      padding: [60, 60]
    }
  );
}


function clearRoute() {
  if (state.routeLine) {
    state.routeLine.remove();
    state.routeLine = null;
  }
}


/* ==========================================
   SELECT LOCATION
========================================== */

function selectLocation(id, fly = true) {
  const location = LOCATIONS.find(
    (item) => item.id === id
  );

  if (!location) return;

  if (window.location.hash !== "#map") {
    window.location.hash = "#map";
  }

  state.selected = id;

  clearRoute();

  if (
    state.filter !== "all" &&
    state.filter !== location.category
  ) {
    setFilter("all");
  }

  Object.entries(state.markers).forEach(([key, marker]) => {
    const item = LOCATIONS.find(
      (location) => location.id === key
    );

    if (item) {
      marker.setIcon(
        makeIcon(item, key === id)
      );
    }
  });

  if (fly && state.map) {
    setTimeout(() => {
      state.map.flyTo(
        toLatLng(location),
        19,
        {
          duration: 0.8
        }
      );
    }, 100);
  }

  showInfo(location);

  renderResults();

  $("#side").classList.remove("open");
}


/* ==========================================
   BUILDING INFORMATION PANEL
========================================== */

function showInfo(location) {
  const category = CATEGORIES[location.category];

  const panel = $("#info");

  const routeButton = location.id !== "gate"
    ? `
      <button class="btn small"
              id="btnRoute"
              style="margin-top:10px;width:100%">
        🚶 Preview path from Entrance Gate
      </button>
    `
    : "";

  panel.innerHTML = `
    <button class="close" aria-label="Close">×</button>

    <span class="tag" style="background:${category.color}">
      ${category.icon} ${category.label}
    </span>

    <h3>${location.name}</h3>

    <p>${location.desc}</p>

    <dl>
      <dt>Building</dt>

      <dd>
        ${location.building} · Site plan #${location.number}
      </dd>

      <dt>Available facilities</dt>

      <dd>
        <ul>
          ${location.facilities.map((facility) => `
            <li>${facility}</li>
          `).join("")}
        </ul>
      </dd>
    </dl>

    ${routeButton}
  `;

  panel.querySelector(".close").onclick = closeInfo;

  const routeBtn = $("#btnRoute");

  if (routeBtn) {
    routeBtn.onclick = () => {
      showRouteTo(location);
    };
  }

  panel.hidden = false;
}


/* ==========================================
   CLOSE INFORMATION PANEL
========================================== */

function closeInfo() {
  $("#info").hidden = true;

  clearRoute();

  if (state.selected) {
    const previous = state.selected;

    state.selected = null;

    const location = LOCATIONS.find(
      (item) => item.id === previous
    );

    if (state.markers[previous] && location) {
      state.markers[previous].setIcon(
        makeIcon(location, false)
      );
    }

    renderResults();
  }
}


/* ==========================================
   DIRECTORY ITEM
========================================== */

function itemHTML(location) {
  const category = CATEGORIES[location.category];

  return `
    <button class="item${state.selected === location.id ? " sel" : ""}"
            data-id="${location.id}">

      <span class="ic"
            style="background:${category.color}22">
        ${category.icon}
      </span>

      <span>
        <b>${location.name}</b>
        <small>${category.label}</small>
      </span>

    </button>
  `;
}


/* ==========================================
   SIDEBAR RESULTS
========================================== */

function renderResults() {
  const query = $("#search").value;

  const hits = searchLocations(query).filter((location) => {
    return (
      state.filter === "all" ||
      location.category === state.filter
    );
  });

  $("#results").innerHTML = hits.length
    ? hits.map(itemHTML).join("")
    : `
      <div class="empty">
        <span>🧭</span>
        No locations found.
        <br>
        Try another name or category.
      </div>
    `;
}


/* ==========================================
   CATEGORY FILTER
========================================== */

function setFilter(filter) {
  state.filter = filter;

  document.querySelectorAll(".chip").forEach((chip) => {
    chip.classList.toggle(
      "on",
      chip.dataset.f === filter
    );
  });

  if (state.map) {
    drawMarkers();
  }

  renderResults();
}


/* ==========================================
   CATEGORY CHIPS
========================================== */

function renderChips() {
  const used = [
    ...new Set(
      LOCATIONS.map((location) => location.category)
    )
  ];

  $("#chips").innerHTML = `
    <button class="chip on" data-f="all">
      All
    </button>

    ${used.map((key) => `
      <button class="chip" data-f="${key}">
        ${CATEGORIES[key].icon}
        ${CATEGORIES[key].label}
      </button>
    `).join("")}
  `;

  $("#chips").onclick = (event) => {
    const chip = event.target.closest(".chip");

    if (chip) {
      setFilter(chip.dataset.f);
    }
  };
}


/* ==========================================
   MAP LEGEND
========================================== */

function renderLegend() {
  $("#legend").innerHTML = `
    <details open>
      <summary>Legend</summary>

      ${Object.values(CATEGORIES).map((category) => `
        <div>
          <i style="background:${category.color}"></i>
          ${category.icon}
          ${category.label}
        </div>
      `).join("")}
    </details>
  `;
}


/* ==========================================
   CAMPUS DIRECTORY
========================================== */

function renderDirectory() {
  $("#directory").innerHTML =
    Object.entries(CATEGORIES).map(([key, category]) => {
      const items = LOCATIONS.filter(
        (location) => location.category === key
      );

      return `
        <div class="cat">
          <h3>
            ${category.icon}
            ${category.label}
          </h3>

          ${
            items.length
              ? `
                <div class="cat-grid">
                  ${items.map(itemHTML).join("")}
                </div>
              `
              : `
                <p class="cat-none">
                  No locations added yet.
                </p>
              `
          }
        </div>
      `;
    }).join("");
}


/* ==========================================
   PAGE NAVIGATION
========================================== */

function route() {
  const viewName = (
    window.location.hash.slice(1) || "home"
  );

  const view = document.getElementById(
    "view-" + viewName
  )
    ? viewName
    : "home";

  document.querySelectorAll(".view").forEach((section) => {
    section.classList.toggle(
      "active",
      section.id === "view-" + view
    );
  });

  document.querySelectorAll("nav a").forEach((link) => {
    link.classList.toggle(
      "active",
      link.dataset.view === view
    );
  });

  $("#menu").classList.remove("open");

  window.scrollTo(0, 0);

  if (view === "map" && state.map) {
    setTimeout(() => {
      state.map.invalidateSize();
    }, 100);
  }
}


/* ==========================================
   APPLICATION INITIALIZATION
========================================== */

document.addEventListener("DOMContentLoaded", () => {

  /* FOOTER YEAR */

  $("#year").textContent = new Date().getFullYear();


  /* RENDER WEBSITE COMPONENTS */

  renderChips();

  renderLegend();

  renderResults();

  renderDirectory();


  /* INITIALIZE LEAFLET */

  if (typeof L === "undefined") {
    $("#loading").textContent =
      "Map library did not load. Please check your internet connection.";
  } else {
    try {
      initMap();
    } catch (error) {
      console.error("Map initialization error:", error);

      $("#loading").textContent =
        "Unable to initialize map. Please check your map configuration.";
    }
  }


  /* MAP SEARCH */

  bindSuggest(
    $("#search"),
    $("#suggest"),
    (id) => {
      $("#suggest").classList.remove("open");
      selectLocation(id);
    }
  );

  $("#search").addEventListener(
    "input",
    renderResults
  );


  /* HOME SEARCH */

  bindSuggest(
    $("#heroSearch"),
    $("#heroSuggest"),
    (id) => {
      $("#heroSuggest").classList.remove("open");
      selectLocation(id);
    }
  );


  /* DIRECTORY AND SIDEBAR CLICKS */

  document.addEventListener("click", (event) => {
    const item = event.target.closest(".item[data-id]");

    if (item) {
      selectLocation(item.dataset.id);
    }
  });


  /* MOBILE NAVIGATION */

  $("#burger").onclick = () => {
    const opened = $("#menu").classList.toggle("open");

    $("#burger").setAttribute(
      "aria-expanded",
      opened
    );
  };


  /* SIDEBAR TOGGLE */

  $("#toggleSide").onclick = () => {
    $("#side").classList.toggle("open");
  };


  /* NAVIGATION HASH CHANGES */

  window.addEventListener("hashchange", route);


  /* INITIAL PAGE */

  route();

});
