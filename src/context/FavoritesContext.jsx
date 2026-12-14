import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AuthContext } from "./AuthContext";

const FavoritesContext = createContext(null);

const getStorageKey = (userId) =>
  userId ? `brokeflix_favorites_${userId}` : "brokeflix_favorites_guest";

const readFavorites = (storageKey) => {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export function FavoritesProvider({ children }) {
  const { user, openModal } = useContext(AuthContext);
  const storageKey = getStorageKey(user?.id);

  const [favorites, setFavorites] = useState(() => readFavorites(storageKey));

  useEffect(() => {
    setFavorites(readFavorites(storageKey));
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(favorites));
    } catch (err) {
      console.error("Failed to save favorites:", err);
    }
  }, [favorites, storageKey]);

  const isFavorite = useCallback(
    (id, mediaType) => {
      if (!user) return false;
      return favorites.some(
        (item) =>
          String(item.id) === String(id) && item.mediaType === mediaType,
      );
    },
    [favorites, user],
  );

  const toggleFavorite = useCallback(
    (item) => {
      if (!user) {
        if (openModal) {
          openModal("error", "Please log in or register to add favorites");
        }
        return false;
      }

      setFavorites((prev) => {
        const exists = prev.some(
          (fav) =>
            String(fav.id) === String(item.id) &&
            fav.mediaType === item.mediaType,
        );

        if (exists) {
          return prev.filter(
            (fav) =>
              !(
                String(fav.id) === String(item.id) &&
                fav.mediaType === item.mediaType
              ),
          );
        }

        return [...prev, item];
      });

      return true;
    },
    [openModal, user],
  );

  const removeFavorite = useCallback(
    (id, mediaType) => {
      if (!user) return;
      setFavorites((prev) =>
        prev.filter(
          (fav) =>
            !(
              String(fav.id) === String(id) && fav.mediaType === mediaType
            ),
        ),
      );
    },
    [user],
  );

  const value = useMemo(
    () => ({
      favorites,
      isFavorite,
      toggleFavorite,
      removeFavorite,
    }),
    [favorites, isFavorite, toggleFavorite, removeFavorite],
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  return useContext(FavoritesContext);
}