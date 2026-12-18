import copy from "../data/copy.json";
import { useSettings, languages } from "../store";
import type { Lang } from "../store";
import { dateText } from "../utils/tennis";
import type { Match } from "../schemas";
const text = {
  forecast: ["Model", "Model", "Modèle", "Modelo", "Modell", "Modello"],
  sets: ["Sets", "Set", "Sets", "Sets", "Sätze", "Set"],
  retired: [
    "Retirement",
    "Maçtan çekilme",
    "Abandon",
    "Retirada",
    "Aufgabe",
    "Ritiro",
  ],
  disqualified: [
    "Disqualification",
    "Diskalifiye",
    "Disqualification",
    "Descalificación",
    "Disqualifikation",
    "Squalifica",
  ],
  scheduled: [
    "Scheduled start",
    "Planlanan saat",
    "Horaire prévu",
    "Hora prevista",
    "Geplant",
    "Orario previsto",
  ],
  played: [
    "Match time",
    "Maç saati",
    "Heure du match",
    "Hora del partido",
    "Spielzeit",
    "Ora del match",
  ],
  recorded: [
    "Prediction saved",
    "Tahmin kaydı",
    "Pronostic enregistré",
    "Pronóstico guardado",
    "Prognose erfasst",
    "Pronostico salvato",
  ],
  initialRound: [
    "Round at prediction",
    "Tahmin anındaki tur",
    "Tour au pronostic",
    "Ronda del pronóstico",
    "Runde bei Prognose",
    "Turno del pronostico",
  ],
  viewResult: [
    "Match details",
    "Maç ayrıntıları",
    "Détails du match",
    "Detalles del partido",
    "Spieldetails",
    "Dettagli della partita",
  ],
  appearance: [
    "Appearance",
    "Görünüm",
    "Apparence",
    "Apariencia",
    "Darstellung",
    "Aspetto",
  ],
  system: ["System", "Sistem", "Système", "Sistema", "System", "Sistema"],
  light: ["Light", "Açık", "Clair", "Claro", "Hell", "Chiaro"],
  dark: ["Dark", "Koyu", "Sombre", "Oscuro", "Dunkel", "Scuro"],
  advantage: [
    "Better value",
    "Daha iyi değer",
    "Meilleure valeur",
    "Mejor valor",
    "Besserer Wert",
    "Valore migliore",
  ],
  lowerBetter: [
    "Lower is better",
    "Düşük değer daha iyi",
    "Plus bas est mieux",
    "Menor es mejor",
    "Niedriger ist besser",
    "Più basso è meglio",
  ],
  points: [
    "Elo ratings",
    "Elo puanları",
    "Points Elo",
    "Puntos Elo",
    "Elo-Punkte",
    "Punti Elo",
  ],
  ranks: [
    "Rank positions",
    "Sıralamalar",
    "Classements",
    "Posiciones",
    "Rangplätze",
    "Posizioni",
  ],

  features: [
    "Pre-match features",
    "Maç öncesi özellikler",
    "Variables avant match",
    "Variables previas",
    "Merkmale vor dem Match",
    "Variabili pre-partita",
  ],
  results: [
    "Results",
    "Sonuçlar",
    "Résultats",
    "Resultados",
    "Ergebnisse",
    "Risultati",
  ],
  settings: [
    "Settings",
    "Ayarlar",
    "Réglages",
    "Ajustes",
    "Optionen",
    "Impostazioni",
  ],
  language: ["Language", "Dil", "Langue", "Idioma", "Sprache", "Lingua"],
  timeZoneLabel: [
    "Time zone",
    "Saat dilimi",
    "Fuseau horaire",
    "Zona horaria",
    "Zeitzone",
    "Fuso orario",
  ],
  local: ["Device", "Cihaz", "Appareil", "Dispositivo", "Gerät", "Dispositivo"],
  next: [
    "Up next",
    "Sıradaki",
    "À venir",
    "Próximamente",
    "Demnächst",
    "In arrivo",
  ],
  calendar: [
    "Tour calendar",
    "Tur takvimi",
    "Calendrier",
    "Calendario",
    "Turnierkalender",
    "Calendario",
  ],
  analysis: [
    "Match analysis",
    "Maç analizi",
    "Analyse du match",
    "Análisis",
    "Matchanalyse",
    "Analisi",
  ],
  filters: ["Filters", "Filtreler", "Filtres", "Filtros", "Filter", "Filtri"],
  all: ["All", "Tümü", "Tous", "Todos", "Alle", "Tutti"],
  apply: ["Apply", "Uygula", "Appliquer", "Aplicar", "Anwenden", "Applica"],
  saved: [
    "Saved",
    "Kaydedilenler",
    "Enregistrés",
    "Guardados",
    "Gespeichert",
    "Salvati",
  ],
  favorites: [
    "Favorites",
    "Favoriler",
    "Favoris",
    "Favoritos",
    "Favoriten",
    "Preferiti",
  ],
  save: [
    "Save match",
    "Maçı kaydet",
    "Enregistrer",
    "Guardar",
    "Speichern",
    "Salva",
  ],
  remove: ["Remove", "Kaldır", "Supprimer", "Quitar", "Entfernen", "Elimina"],
  add: [
    "Favorite player",
    "Favorilere ekle",
    "Ajouter aux favoris",
    "Añadir a favoritos",
    "Favorit hinzufügen",
    "Aggiungi ai preferiti",
  ],
  cache: [
    "Saved data · refresh failed",
    "Kayıtlı veri · yenilenemedi",
    "Données en cache · échec de mise à jour",
    "Datos guardados · error de conexión",
    "Gespeicherte Daten · Aktualisierung fehlgeschlagen",
    "Dati salvati · aggiornamento fallito",
  ],
  credit: [
    "Sources & credits",
    "Kaynaklar ve katkılar",
    "Sources et crédits",
    "Fuentes y créditos",
    "Quellen und Nachweise",
    "Fonti e crediti",
  ],
  about: [
    "Model details",
    "Model detayları",
    "Le modèle",
    "El modelo",
    "Modelldetails",
    "Il modello",
  ],
  track: [
    "Track record",
    "Tahmin geçmişi",
    "Bilan",
    "Historial",
    "Bilanz",
    "Storico",
  ],
  picks: [
    "Predictions",
    "Tahminler",
    "Pronostics",
    "Predicciones",
    "Prognosen",
    "Pronostici",
  ],
  stats: [
    "Rankings",
    "Sıralamalar",
    "Classements",
    "Clasificación",
    "Ranglisten",
    "Classifiche",
  ],
  form: [
    "Recent form",
    "Son form",
    "Forme récente",
    "Forma reciente",
    "Aktuelle Form",
    "Forma recente",
  ],
  collection: [
    "Dream matchups",
    "Hayal maçları",
    "Duels de rêve",
    "Duelos de ensueño",
    "Traumduelle",
    "Sfide da sogno",
  ],
  noTime: [
    "Time TBA",
    "Saat bekleniyor",
    "Heure à confirmer",
    "Hora por confirmar",
    "Uhrzeit offen",
    "Orario da confermare",
  ],
  notBefore: [
    "Not before",
    "En erken",
    "Pas avant",
    "No antes de",
    "Nicht vor",
    "Non prima delle",
  ],
  verified: [
    "Round confirmed after the match",
    "Tur maçtan sonra doğrulandı",
    "Tour confirmé après le match",
    "Ronda confirmada tras el partido",
    "Runde nach dem Match bestätigt",
    "Turno confermato dopo la partita",
  ],
  empty: [
    "Nothing saved yet",
    "Henüz kayıt yok",
    "Aucun élément",
    "Sin elementos",
    "Noch keine Einträge",
    "Nessun elemento",
  ],
  back: ["Back", "Geri", "Retour", "Atrás", "Zurück", "Indietro"],
  close: ["Close", "Kapat", "Fermer", "Cerrar", "Schließen", "Chiudi"],
  win: ["Win", "Galibiyet", "Victoire", "Victoria", "Sieg", "Vittoria"],
  loss: ["Loss", "Mağlubiyet", "Défaite", "Derrota", "Niederlage", "Sconfitta"],
  updated: [
    "Updated",
    "Güncellendi",
    "Mis à jour",
    "Actualizado",
    "Aktualisiert",
    "Aggiornato",
  ],
  min: ["Minimum", "Alt sınır", "Minimum", "Mínimo", "Minimum", "Minimo"],
  max: ["Maximum", "Üst sınır", "Maximum", "Máximo", "Maximum", "Massimo"],
  player: [
    "Player profile",
    "Oyuncu profili",
    "Profil",
    "Perfil",
    "Spielerprofil",
    "Profilo",
  ],
  test: [
    "Final test",
    "Nihai test",
    "Test final",
    "Prueba final",
    "Abschlusstest",
    "Test finale",
  ],
} as const;
export function dictionary(lang: Lang, zone: string) {
  const src = copy[lang],
    idx = Object.keys(languages).indexOf(lang);
  const t = Object.fromEntries(
    Object.entries(text).map(([k, v]) => [k, v[idx]]),
  ) as Record<keyof typeof text, string>;
  const date = (
    v: string | number,
    options: Intl.DateTimeFormatOptions = {},
    utc = false,
  ) =>
    dateText(v, lang, utc ? "UTC" : zone, {
      day: "numeric",
      month: "short",
      ...options,
    });
  const start = (m: Pick<Match, "start_time_utc" | "schedule_precision">) => {
    if (m.schedule_precision === "tba") return t.noTime;
    if (m.schedule_precision === "date_only")
      return date(m.start_time_utc, {}, true) + " · " + t.noTime;
    return (
      (m.schedule_precision === "not_before" ? t.notBefore + " " : "") +
      date(m.start_time_utc, { hour: "2-digit", minute: "2-digit" })
    );
  };
  const label = (s: string) =>
    s === "Overall"
      ? src.elo.overall
      : (src.labels[s as keyof typeof src.labels] ?? s);
  const num = (v: number | null | undefined, d = 0) =>
    v == null
      ? "—"
      : v.toLocaleString(lang, {
          minimumFractionDigits: d,
          maximumFractionDigits: d,
          useGrouping: false,
        });
  const pct = (v: number | null, d = 1) => (v == null ? "—" : num(v, d) + "%");
  return { ...t, ...src, lang, zone, date, start, label, num, pct };
}
export function useT() {
  const lang = useSettings((s) => s.lang),
    zone = useSettings((s) => s.zone);
  return dictionary(lang, zone);
}
