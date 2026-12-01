import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const emptyForm = {
  name: "",
  description: "",
  category: "",
  prepMinutes: "",
  servings: "",
  ingredients: "",
  instructions: "",
  imageUrl: "",
};

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

function toForm(recipe) {
  return {
    name: recipe.name,
    description: recipe.description || "",
    category: recipe.category,
    prepMinutes: String(recipe.prepMinutes),
    servings: String(recipe.servings),
    ingredients: recipe.ingredients.join("\n"),
    instructions: recipe.instructions.join("\n"),
    imageUrl: recipe.imageUrl || "",
  };
}

function toPayload(form) {
  return {
    ...form,
    prepMinutes: Number(form.prepMinutes),
    servings: Number(form.servings),
    ingredients: form.ingredients.split("\n").map((item) => item.trim()).filter(Boolean),
    instructions: form.instructions.split("\n").map((item) => item.trim()).filter(Boolean),
  };
}

function RecipeForm({ recipe, onSave, onCancel, saving }) {
  const [form, setForm] = useState(recipe ? toForm(recipe) : emptyForm);

  useEffect(() => {
    setForm(recipe ? toForm(recipe) : emptyForm);
  }, [recipe]);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submit(event) {
    event.preventDefault();
    onSave(toPayload(form));
  }

  return (
    <form className="recipe-form" onSubmit={submit}>
      <div className="form-heading">
        <div>
          <p className="eyebrow">{recipe ? "UPDATE YOUR COLLECTION" : "ADD TO YOUR COLLECTION"}</p>
          <h2>{recipe ? "Edit recipe" : "A new favorite"}</h2>
        </div>
        <button className="icon-button" type="button" onClick={onCancel} aria-label="Close form">
          ×
        </button>
      </div>
      <label>
        Recipe name *
        <input name="name" value={form.name} onChange={update} required maxLength="100" />
      </label>
      <label>
        Short description
        <input name="description" value={form.description} onChange={update} maxLength="500" />
      </label>
      <div className="form-row">
        <label>
          Category *
          <input name="category" value={form.category} onChange={update} required placeholder="Dinner" />
        </label>
        <label>
          Prep time (minutes) *
          <input name="prepMinutes" type="number" min="1" value={form.prepMinutes} onChange={update} required />
        </label>
        <label>
          Servings *
          <input name="servings" type="number" min="1" value={form.servings} onChange={update} required />
        </label>
      </div>
      <label>
        Ingredients * <span className="field-hint">One ingredient per line</span>
        <textarea name="ingredients" value={form.ingredients} onChange={update} rows="4" required />
      </label>
      <label>
        Instructions * <span className="field-hint">One step per line</span>
        <textarea name="instructions" value={form.instructions} onChange={update} rows="5" required />
      </label>
      <label>
        Image URL <span className="field-hint">Optional</span>
        <input name="imageUrl" type="url" value={form.imageUrl} onChange={update} placeholder="https://…" />
      </label>
      <div className="form-actions">
        <button className="button button-muted" type="button" onClick={onCancel}>Cancel</button>
        <button className="button button-primary" type="submit" disabled={saving}>
          {saving ? "Saving…" : recipe ? "Save changes" : "Save recipe"}
        </button>
      </div>
    </form>
  );
}

function RecipeCard({ recipe, onSelect, onEdit, onDelete }) {
  return (
    <article className="recipe-card">
      <button className="card-image" type="button" onClick={onSelect} aria-label={`View ${recipe.name}`}>
        {recipe.imageUrl ? (
          <img src={recipe.imageUrl} alt="" loading="lazy" />
        ) : (
          <span className="image-placeholder" aria-hidden="true">✳</span>
        )}
        <span className="category-tag">{recipe.category}</span>
      </button>
      <div className="card-content">
        <button className="card-title" type="button" onClick={onSelect}>{recipe.name}</button>
        <p className="card-description">{recipe.description || "A delicious addition to your collection."}</p>
        <div className="card-meta">
          <span>{recipe.prepMinutes} min</span>
          <span>{recipe.servings} servings</span>
          <span>{recipe.ingredients.length} ingredients</span>
        </div>
        <div className="card-actions">
          <button type="button" onClick={onEdit}>Edit</button>
          <button className="delete-action" type="button" onClick={onDelete}>Delete</button>
        </div>
      </div>
    </article>
  );
}

function RecipeDetails({ recipe, onClose, onEdit }) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="details-panel" role="dialog" aria-modal="true" aria-labelledby="details-title">
        <button className="icon-button details-close" onClick={onClose} aria-label="Close details">×</button>
        {recipe.imageUrl && <img className="details-image" src={recipe.imageUrl} alt="" />}
        <p className="eyebrow">{recipe.category} · {recipe.prepMinutes} MIN · SERVES {recipe.servings}</p>
        <h2 id="details-title">{recipe.name}</h2>
        {recipe.description && <p className="details-description">{recipe.description}</p>}
        <div className="details-columns">
          <div>
            <h3>Ingredients</h3>
            <ul>{recipe.ingredients.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>
          </div>
          <div>
            <h3>Method</h3>
            <ol>{recipe.instructions.map((step, index) => <li key={`${step}-${index}`}>{step}</li>)}</ol>
          </div>
        </div>
        <button className="button button-primary" onClick={onEdit}>Edit this recipe</button>
      </section>
    </div>
  );
}

export default function App() {
  const [recipes, setRecipes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [searchText, setSearchText] = useState("");
  const [editing, setEditing] = useState(null);
  const [selected, setSelected] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadRecipes(search = query, selectedCategory = category) {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (selectedCategory) params.set("category", selectedCategory);
    try {
      const data = await request(`/recipes?${params.toString()}`);
      setRecipes(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadCategories() {
    try {
      setCategories(await request("/recipes/categories"));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadRecipes("", "");
    loadCategories();
  }, []);

  async function saveRecipe(payload) {
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await request(`/recipes/${editing._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await request("/recipes", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setFormOpen(false);
      setEditing(null);
      setSelected(null);
      await Promise.all([loadRecipes(), loadCategories()]);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteRecipe(recipe) {
    if (!window.confirm(`Delete "${recipe.name}"? This cannot be undone.`)) return;
    setError("");
    try {
      await request(`/recipes/${recipe._id}`, { method: "DELETE" });
      if (selected?._id === recipe._id) setSelected(null);
      await Promise.all([loadRecipes(), loadCategories()]);
    } catch (err) {
      setError(err.message);
    }
  }

  function editRecipe(recipe) {
    setSelected(null);
    setEditing(recipe);
    setFormOpen(true);
  }

  function startCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
  }

  function submitSearch(event) {
    event.preventDefault();
    setQuery(searchText.trim());
    loadRecipes(searchText.trim(), category);
  }

  function changeCategory(event) {
    const value = event.target.value;
    setCategory(value);
    loadRecipes(query, value);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Gather and Graze home">
          <span className="brand-mark">g.</span>
          <span>gather<span className="brand-and"> & </span>graze</span>
        </a>
        <span className="topbar-note">YOUR PERSONAL RECIPE COLLECTION</span>
        <button className="button button-dark" onClick={startCreate}>＋ Add a recipe</button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">GOOD FOOD, KEPT CLOSE</p>
            <h1>Recipes worth<br />coming <em>back to.</em></h1>
            <p className="hero-subtitle">A little home for the dishes you love to make, share, and remember.</p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <span className="hero-art-sun" />
            <span className="hero-art-leaf leaf-one" />
            <span className="hero-art-leaf leaf-two" />
            <span className="hero-art-leaf leaf-three" />
            <span className="hero-art-bowl" />
            <span className="hero-art-fruit fruit-one" />
            <span className="hero-art-fruit fruit-two" />
          </div>
        </section>

        <section className="collection">
          <div className="collection-heading">
            <div>
              <p className="eyebrow">THE COLLECTION</p>
              <h2>Your recipes <span>({recipes.length})</span></h2>
            </div>
            <form className="search-bar" onSubmit={submitSearch}>
              <label className="search-input">
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  placeholder="Search recipes or ingredients"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                />
              </label>
              <select aria-label="Filter by category" value={category} onChange={changeCategory}>
                <option value="">All categories</option>
                {categories.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <button className="button button-primary search-button" type="submit">Search</button>
            </form>
          </div>

          {error && <div className="notice error-notice" role="alert">{error}</div>}
          {loading ? (
            <div className="empty-state"><span className="loader" /> Loading your recipes…</div>
          ) : recipes.length ? (
            <div className="recipe-grid">
              {recipes.map((recipe) => (
                <RecipeCard
                  key={recipe._id}
                  recipe={recipe}
                  onSelect={() => setSelected(recipe)}
                  onEdit={() => editRecipe(recipe)}
                  onDelete={() => deleteRecipe(recipe)}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">✳</span>
              <h3>{query || category ? "No recipes found" : "Your collection starts here"}</h3>
              <p>{query || category ? "Try another search or clear the category filter." : "Save the first recipe you love making."}</p>
              {!query && !category && <button className="button button-primary" onClick={startCreate}>Add your first recipe</button>}
            </div>
          )}
        </section>
      </main>

      <footer><span>gather & graze</span><span>Made for the recipes that bring us together.</span></footer>

      {formOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && closeForm()}>
          <div className="form-panel" role="dialog" aria-modal="true" aria-label={editing ? "Edit recipe" : "Add recipe"}>
            <RecipeForm recipe={editing} onSave={saveRecipe} onCancel={closeForm} saving={saving} />
          </div>
        </div>
      )}
      {selected && <RecipeDetails recipe={selected} onClose={() => setSelected(null)} onEdit={() => editRecipe(selected)} />}
    </div>
  );
}
