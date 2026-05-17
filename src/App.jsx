import { useEffect, useMemo, useState } from "react";
import "./App.css";

// Importaciones correctas (asumiendo que App.jsx está dentro de src/)
import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import CourseList from "./components/CourseList";

// Importaciones de servicios y hooks
import { getCourses } from "./services/courseService";
import { useLocalStorage } from "./hooks/useLocalStorage";

function App() {
  const [courses, setCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [favorites, setFavorites] = useLocalStorage("favoriteCourses", []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getCourses();
      setCourses(data);
    } catch (err) {
      setError(err.message || "Ocurrió un error inesperado al cargar los cursos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const filteredCourses = useMemo(() => {
    const normalizedSearch = searchTerm.toLowerCase().trim();
    return courses.filter((course) =>
      course.title?.toLowerCase().includes(normalizedSearch)
    );
  }, [courses, searchTerm]);

  const handleToggleFavorite = (course) => {
    const exists = favorites.some((fav) => fav.id === course.id);
    if (exists) {
      setFavorites(favorites.filter((fav) => fav.id !== course.id));
    } else {
      setFavorites([...favorites, course]);
    }
  };

  return (
    <main className="app">
      <Header />

      <section className="summary">
        <p>Total de cursos disponibles: {courses.length}</p>
        <p>Mis Cursos Favoritos: {favorites.length}</p>
      </section>

      <SearchBar searchTerm={searchTerm} onSearchChange={setSearchTerm} />

      {loading && <p className="message">Cargando catálogo de cursos desde la API...</p>}

      {error && (
        <div className="error">
          <p>{error}</p>
          <button onClick={loadCourses}>Reintentar Conexión</button>
        </div>
      )}

      {!loading && !error && (
        <CourseList
          courses={filteredCourses}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
        />
      )}
    </main>
  );
}

export default App;