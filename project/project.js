const destinations = [
  { id: "ogun-river", name: "Ogun River Bank", category: "river", location: "Ogun State", description: "A peaceful riverside setting for fresh air, gentle walks, and quiet views.", image: "../images/ogun-river-small.webp" },
  { id: "forest-trail", name: "Green Forest Trail", category: "nature", location: "Oke-Mosan area", description: "A leafy route suited to relaxed walking and observing the local landscape.", image: "../images/ogun-landscape.jpg" },
  { id: "root-culture", name: "Roots and Culture Garden", category: "culture", location: "Abeokuta", description: "A community-minded stop for learning about Ogun heritage and local traditions.", image: "../images/ogun-landscape.jpg" }
];

function readSavedPlaces() {
  const saved = localStorage.getItem("ogunSavedPlaces");
  if (!saved) return [];
  try { return JSON.parse(saved); } catch (error) { return []; }
}

function writeSavedPlaces(savedPlaces) {
  localStorage.setItem("ogunSavedPlaces", JSON.stringify(savedPlaces));
}

function updateSavedSummary() {
  const savedPlaces = readSavedPlaces();
  const count = savedPlaces.length;
  const homeSummary = document.querySelector("#saved-home-summary");
  const exploreSummary = document.querySelector("#saved-explore-summary");
  if (homeSummary) {
    homeSummary.textContent = count === 0
      ? `Save places on the Explore page and they will stay on this device.`
      : `You have ${count} saved ${count === 1 ? "place" : "places"} on this device.`;
  }
  if (exploreSummary) {
    exploreSummary.textContent = count === 0
      ? `No saved places yet.`
      : `${count} ${count === 1 ? "place" : "places"} saved.`;
  }
}

function toggleSavedPlace(destinationId) {
  const savedPlaces = readSavedPlaces();
  const alreadySaved = savedPlaces.includes(destinationId);
  const nextSavedPlaces = alreadySaved
    ? savedPlaces.filter((id) => id !== destinationId)
    : [...savedPlaces, destinationId];
  writeSavedPlaces(nextSavedPlaces);
  return nextSavedPlaces;
}

function renderDestinations(filter = "all") {
  const grid = document.querySelector("#destination-grid");
  if (!grid) return;
  const savedPlaces = readSavedPlaces();
  const visibleDestinations = destinations.filter((destination) => filter === "all" || destination.category === filter);
  grid.innerHTML = visibleDestinations.map((destination) => {
    const isSaved = savedPlaces.includes(destination.id);
    return `<article class="destination-card">
      <img src="${destination.image}" alt="${destination.name} in Ogun State" width="640" height="400" loading="lazy" />
      <div class="destination-card-body">
        <p class="destination-meta">${destination.location} · ${destination.category}</p>
        <h3>${destination.name}</h3>
        <p>${destination.description}</p>
        <button class="save-button${isSaved ? " saved" : ""}" type="button" data-place-id="${destination.id}" aria-pressed="${isSaved}">
          ${isSaved ? "Saved" : "Save place"}
        </button>
      </div>
    </article>`;
  }).join("");
}

function setupDestinationFilters() {
  const filterButtons = document.querySelectorAll("[data-filter]");
  if (filterButtons.length === 0) return;
  renderDestinations();
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((item) => {
        item.classList.remove("active");
        item.setAttribute("aria-pressed", "false");
      });
      button.classList.add("active");
      button.setAttribute("aria-pressed", "true");
      renderDestinations(button.dataset.filter);
    });
  });
  const grid = document.querySelector("#destination-grid");
  grid.addEventListener("click", (event) => {
    const saveButton = event.target.closest("[data-place-id]");
    if (!saveButton) return;
    const savedPlaces = toggleSavedPlace(saveButton.dataset.placeId);
    const isSaved = savedPlaces.includes(saveButton.dataset.placeId);
    saveButton.classList.toggle("saved", isSaved);
    saveButton.textContent = isSaved ? "Saved" : "Save place";
    saveButton.setAttribute("aria-pressed", isSaved.toString());
    updateSavedSummary();
  });
}

function readVisitPlan() {
  const savedPlan = localStorage.getItem("ogunVisitPlan");
  if (!savedPlan) return null;
  try { return JSON.parse(savedPlan); } catch (error) { return null; }
}

function formatTripType(tripType) {
  const labels = { "day-out": "relaxing day out", family: "family outing", photography: "photography walk", "short-hike": "short hike" };
  return labels[tripType] || "outdoor visit";
}

function updatePlanSummary(plan) {
  const summary = document.querySelector("#plan-summary");
  if (!summary || !plan) return;
  const interestText = plan.interests.length > 0 ? plan.interests.join(", ") : "No specific interests selected";
  summary.textContent = `${plan.visitorName} is planning a ${formatTripType(plan.tripType)} for ${plan.partySize} ${plan.partySize === 1 ? "person" : "people"} on ${plan.tripDate}. Interests: ${interestText}.`;
}

function setupVisitForm() {
  const form = document.querySelector("#visit-form");
  if (!form) return;
  const savedPlan = readVisitPlan();
  if (savedPlan) {
    form.elements.visitorName.value = savedPlan.visitorName || "";
    form.elements.tripDate.value = savedPlan.tripDate || "";
    form.elements.tripType.value = savedPlan.tripType || "";
    form.elements.partySize.value = savedPlan.partySize || 1;
    form.elements.notes.value = savedPlan.notes || "";
    form.querySelectorAll('input[name="interest"]').forEach((checkbox) => {
      checkbox.checked = savedPlan.interests.includes(checkbox.value);
    });
    updatePlanSummary(savedPlan);
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const interests = [...form.querySelectorAll('input[name="interest"]:checked')].map((checkbox) => checkbox.value);
    const plan = {
      visitorName: form.elements.visitorName.value.trim(),
      tripDate: form.elements.tripDate.value,
      tripType: form.elements.tripType.value,
      partySize: Number(form.elements.partySize.value),
      interests,
      notes: form.elements.notes.value.trim()
    };
    localStorage.setItem("ogunVisitPlan", JSON.stringify(plan));
    updatePlanSummary(plan);
  });
}

function setFooterYear() {
  const yearElement = document.querySelector("#currentyear");
  if (yearElement) yearElement.textContent = new Date().getFullYear().toString();
}

setFooterYear();
updateSavedSummary();
setupDestinationFilters();
setupVisitForm();
