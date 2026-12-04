export const SUBJECTS = [
  { id: "mixed", name: "Mixed bag", emoji: "🎲" },
  { id: "general", name: "General knowledge", emoji: "💡" },
  { id: "history", name: "History", emoji: "🏛️" },
  { id: "science", name: "Science & nature", emoji: "🔬" },
  { id: "geography", name: "Geography", emoji: "🌏" },
  { id: "sport", name: "Sport", emoji: "🏉" },
  { id: "music", name: "Music", emoji: "🎵" },
  { id: "screen", name: "Film & TV", emoji: "🎬" },
];
export const subjectName = (id) => (SUBJECTS.find((s) => s.id === id) || SUBJECTS[0]).name;
