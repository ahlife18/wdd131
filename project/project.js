const ingredients = [
  {
    id: "glycerin",
    name: "Glycerin",
    role: "humectant",
    description: "A widely used humectant. You may see it listed as glycerin on moisturizer labels."
  },
  {
    id: "hyaluronic-acid",
    name: "Hyaluronic acid",
    role: "humectant",
    description: "A humectant used in many skin-care formulas; ingredient names and formula context matter."
  },
  {
    id: "shea-butter",
    name: "Shea butter",
    role: "emollient",
    description: "A plant-derived ingredient used in skin-care products and often associated with a richer feel."
  },
  {
    id: "jojoba-oil",
    name: "Jojoba oil",
    role: "emollient",
    description: "An oil used in cosmetics and moisturizers. The finished product's feel depends on its full formula."
  },
  {
    id: "petrolatum",
    name: "Petrolatum",
    role: "occlusive",
    description: "An ingredient found in some moisturizers and ointments; check the package for its intended use."
  },
  {
    id: "dimethicone",
    name: "Dimethicone",
    role: "occlusive",
    description: "A silicone-based ingredient used in many personal-care formulas, including moisturizers."
  }
];

const roleLabels = {
  humectant: "Humectant",
  emollient: "Emollient",
  occlusive: "Occlusive"
};

function readStoredArray(key) {
  const storedValue = localStorage.getItem(key);
  if (!storedValue) {
    return [];
  }

  try {
    const parsedValue = JSON.parse(storedValue);
    return Array.isArray(parsedValue) ? parsedValue : [];
  } catch (error) {
    return [];
  }
}

function updateSavedIngredientSummary() {
  const summary = document.querySelector("#saved-ingredient-summary");
  if (!summary) {
    return;
  }

  const savedIngredients = readStoredArray("favoriteIngredients");
  const count = savedIngredients.length;
  summary.textContent = count === 0
    ? `No saved ingredients yet. Use a button to keep a label term handy.`
    : `${count} ${count === 1 ? "ingredient" : "ingredients"} saved on this device.`;
}

function renderIngredients(filter = "all") {
  const grid = document.querySelector("#ingredient-grid");
  if (!grid) {
    return;
  }

  const favorites = readStoredArray("favoriteIngredients");
  const visibleIngredients = ingredients.filter((ingredient) => {
    return filter === "all" || ingredient.role === filter;
  });

  grid.innerHTML = visibleIngredients.map((ingredient) => {
    const isSaved = favorites.includes(ingredient.id);
    return `<article class="ingredient-card">
      <p class="ingredient-role">${roleLabels[ingredient.role]}</p>
      <h3>${ingredient.name}</h3>
      <p>${ingredient.description}</p>
      <button class="save-button${isSaved ? " saved" : ""}" type="button" data-ingredient-id="${ingredient.id}" aria-pressed="${isSaved}">
        ${isSaved ? "Saved" : "Save ingredient"}
      </button>
    </article>`;
  }).join("");
}

function setupIngredientLibrary() {
  const grid = document.querySelector("#ingredient-grid");
  if (!grid) {
    return;
  }

  const filterButtons = document.querySelectorAll("[data-filter]");
  renderIngredients();
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((filterButton) => {
        filterButton.classList.remove("active");
        filterButton.setAttribute("aria-pressed", "false");
      });

      button.classList.add("active");
      button.setAttribute("aria-pressed", "true");
      renderIngredients(button.dataset.filter);
    });
  });

  grid.addEventListener("click", (event) => {
    const saveButton = event.target.closest("[data-ingredient-id]");
    if (!saveButton) {
      return;
    }

    const ingredientId = saveButton.dataset.ingredientId;
    const favorites = readStoredArray("favoriteIngredients");
    const isSaved = favorites.includes(ingredientId);
    const updatedFavorites = isSaved
      ? favorites.filter((id) => id !== ingredientId)
      : [...favorites, ingredientId];

    localStorage.setItem("favoriteIngredients", JSON.stringify(updatedFavorites));
    saveButton.classList.toggle("saved", !isSaved);
    saveButton.textContent = isSaved ? "Save ingredient" : "Saved";
    saveButton.setAttribute("aria-pressed", (!isSaved).toString());
    updateSavedIngredientSummary();
  });

  updateSavedIngredientSummary();
}

function readPreferences() {
  const storedValue = localStorage.getItem("lotionPreferences");
  if (!storedValue) {
    return null;
  }

  try {
    const preferences = JSON.parse(storedValue);
    if (preferences && typeof preferences === "object") {
      return preferences;
    }
    return null;
  } catch (error) {
    return null;
  }
}

function describeTexture(texture) {
  const descriptions = {
    light: `a lightweight lotion texture`,
    rich: `a richer cream texture`,
    either: `either a lotion or cream texture`
  };
  return descriptions[texture] || `a texture that feels comfortable to you`;
}

function describeScent(scent) {
  const descriptions = {
    "fragrance-free": `check whether the label says fragrance-free`,
    scented: `compare the scent description and full ingredient list`,
    either: `choose based on the scent information on the label`
  };
  return descriptions[scent] || `read the product label`;
}

function updatePreferenceSummary(preferences) {
  const summary = document.querySelector("#preference-summary");
  if (!summary || !preferences) {
    return;
  }

  const selectedRoles = Array.isArray(preferences.roles) && preferences.roles.length > 0
    ? preferences.roles.map((role) => roleLabels[role] || role).join(", ")
    : `no ingredient roles selected`;
  summary.textContent = `Your checklist: compare products with ${describeTexture(preferences.texture)}; ${describeScent(preferences.scent)}. Ingredient roles to explore: ${selectedRoles}. Always check the full label and directions.`;
}

function setupPreferenceForm() {
  const form = document.querySelector("#preference-form");
  if (!form) {
    return;
  }

  const savedPreferences = readPreferences();
  if (savedPreferences) {
    form.elements.texture.value = savedPreferences.texture || "";
    form.elements.scent.value = savedPreferences.scent || "";
    form.elements.notes.value = savedPreferences.notes || "";
    const savedRoles = Array.isArray(savedPreferences.roles) ? savedPreferences.roles : [];
    form.querySelectorAll('input[name="role"]').forEach((checkbox) => {
      checkbox.checked = savedRoles.includes(checkbox.value);
    });
    updatePreferenceSummary(savedPreferences);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const roles = [...form.querySelectorAll('input[name="role"]:checked')]
      .map((checkbox) => checkbox.value);
    const preferences = {
      texture: form.elements.texture.value,
      scent: form.elements.scent.value,
      roles,
      notes: form.elements.notes.value.trim()
    };

    localStorage.setItem("lotionPreferences", JSON.stringify(preferences));
    updatePreferenceSummary(preferences);
  });
}

function setFooterYear() {
  const yearElement = document.querySelector("#currentyear");
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear().toString();
  }
}

setFooterYear();
setupIngredientLibrary();
setupPreferenceForm();
