import { useState, useEffect } from "react";
import "./App.css";


const categories = ["Wszystkie", "Śniadanie", "Obiad", "Kolacja", "Przekąska"];

function App() {
  const [recipes, setRecipes] = useState(() => JSON.parse(localStorage.getItem("recipes") || "[]"));
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Śniadanie");
  const [description, setDescription] = useState("");
  const [ingredients, setIngredients] = useState([{ name: "", grams: "", protein: "", carbs: "", fat: "" }]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("Wszystkie");
  const [editIndex, setEditIndex] = useState(null);

  useEffect(() => {
    localStorage.setItem("recipes", JSON.stringify(recipes));
  }, [recipes]);

  const addIngredient = () => {
    setIngredients([...ingredients, { name: "", grams: "", protein: "", carbs: "", fat: "" }]);
  };

  const removeIngredient = (index) => {
    const copy = [...ingredients];
    copy.splice(index, 1);
    setIngredients(copy);
  };

  const updateIngredient = (index, field, value) => {
    const copy = [...ingredients];
    copy[index][field] = value;
    setIngredients(copy);
  };

  const calculateTotals = (ings = ingredients) => {
    let totalProtein = 0, totalCarbs = 0, totalFat = 0;
    ings.forEach(i => {
      totalProtein += parseFloat(i.protein) || 0;
      totalCarbs += parseFloat(i.carbs) || 0;
      totalFat += parseFloat(i.fat) || 0;
    });
    const totalCalories = totalProtein * 4 + totalCarbs * 4 + totalFat * 9;
    return { totalCalories, totalProtein, totalCarbs, totalFat };
  };

  const saveRecipe = () => {
    if (!title.trim()) return alert("Podaj nazwę przepisu");

    const filteredIngredients = ingredients.filter(i => i.name.trim() !== "");
    if (filteredIngredients.length === 0) return alert("Dodaj przynajmniej jeden składnik");

    const totals = calculateTotals(filteredIngredients);

    if (editIndex !== null) {
      // Edycja przepisu
      const copy = [...recipes];
      copy[editIndex] = { title, category, description, ingredients: filteredIngredients, totals };
      setRecipes(copy);
      setEditIndex(null);
    } else {
      // Nowy przepis
      setRecipes([...recipes, { title, category, description, ingredients: filteredIngredients, totals }]);
    }

    // Reset formularza
    setTitle("");
    setCategory("Śniadanie");
    setDescription("");
    setIngredients([{ name: "", grams: "", protein: "", carbs: "", fat: "" }]);
  };

  const editRecipe = (i) => {
    const r = recipes[i];
    setTitle(r.title);
    setCategory(r.category);
    setDescription(r.description);
    setIngredients(r.ingredients);
    setEditIndex(i);
    window.scrollTo({ top: 0, behavior: "smooth" }); // przewiń na górę formularza
  };

  const deleteRecipe = (i) => {
    if (!window.confirm("Na pewno usunąć przepis?")) return;
    setRecipes(recipes.filter((_, idx) => idx !== i));
  };

  const filteredRecipes = recipes
    .filter(r => r.title.toLowerCase().includes(searchTerm.toLowerCase()))
    .filter(r => filterCategory === "Wszystkie" || r.category === filterCategory);

  return (
    <div className="app-wrapper">
      <header className="header">
        <h1>🏋️‍♂️ Fit Przepisy</h1>
        <div className="search-filters">
          <input className="input" placeholder="Szukaj..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          <select className="input" value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
      </header>

      <main className="main-content">
        <div className="recipes-section-wrapper">
          {/* FORMULARZ */}
          <div className="form-column card">
            <h2>{editIndex !== null ? "Edytuj przepis" : "Dodaj przepis"}</h2>
            <input className="input" placeholder="Nazwa przepisu" value={title} onChange={e => setTitle(e.target.value)} />
            <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
              {categories.slice(1).map(c => <option key={c}>{c}</option>)}
            </select>
            <textarea className="input" placeholder="Opis przygotowania" value={description} onChange={e => setDescription(e.target.value)} />

            {ingredients.map((ing, i) => (
              <div key={i} className="ingredient-row">
                <input className="input" placeholder="Nazwa" value={ing.name} onChange={e => updateIngredient(i, "name", e.target.value)} />
                <input className="input small" placeholder="g" value={ing.grams} onChange={e => updateIngredient(i, "grams", e.target.value)} />
                <input className="input small" placeholder="Białko" value={ing.protein} onChange={e => updateIngredient(i, "protein", e.target.value)} />
                <input className="input small" placeholder="Węglowodany" value={ing.carbs} onChange={e => updateIngredient(i, "carbs", e.target.value)} />
                <input className="input small" placeholder="Tłuszcz" value={ing.fat} onChange={e => updateIngredient(i, "fat", e.target.value)} />
                <button className="btn-secondary small" onClick={() => removeIngredient(i)}>Usuń</button>
              </div>
            ))}

            <button className="btn-secondary" onClick={addIngredient}>+ Dodaj składnik</button>
            <button className="btn" onClick={saveRecipe}>{editIndex !== null ? "Zapisz zmiany" : "Zapisz przepis"}</button>

            <div className="totals">
              <strong>Suma:</strong> {calculateTotals().totalCalories} kcal, B:{calculateTotals().totalProtein}, W:{calculateTotals().totalCarbs}, T:{calculateTotals().totalFat}
            </div>
            
          </div>

          {/* PRZEPISY */}
          <div className="recipes-section">
            <h2>Przepisy</h2>
            <div className="recipes-grid">
              {filteredRecipes.map((r, i) => (
                <div key={i} className="recipe-card card">
                  <h3>{r.title}</h3>
                  <p className="category-label">{r.category}</p>
                  {r.description && <p>{r.description}</p>}
                  <ul>
                    {r.ingredients.map((ing, j) => (
                      <li key={j}>{ing.name} - {ing.grams}g, B:{ing.protein} W:{ing.carbs} T:{ing.fat}</li>
                    ))}
                  </ul>
                  <div className="totals">
                    <strong>Suma:</strong> {r.totals.totalCalories} kcal, B:{r.totals.totalProtein}, W:{r.totals.totalCarbs}, T:{r.totals.totalFat}
                  </div>
                  <div className="card-buttons">
                    <button className="btn-secondary" onClick={() => editRecipe(i)}>Edytuj</button>
                    <button className="btn-secondary" onClick={() => deleteRecipe(i)}>Usuń</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

export default App;
