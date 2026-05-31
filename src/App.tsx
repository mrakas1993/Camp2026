import { useState, useEffect, useRef, useCallback } from "react";

// ---------- Types ----------
interface Counselor {
  id: number;
  name: string;
  role: string;
  about: string;
  photo: string;
}

interface Student {
  id: number;
  name: string;
  age: string;
  hobby: string;
  photo: string;
}

interface SquadData {
  name: string;
  motto: string;
  counselors: Counselor[];
  students: Student[];
}

// ═══════════════════════════════════════════
//  ПАРОЛЬ ВОЖАТОГО — менять только здесь!
// ═══════════════════════════════════════════
const COUNSELOR_PASSWORD = "vozhaty2025";
// ═══════════════════════════════════════════

const STORAGE_KEY = "camp-squad-data";
const DEFAULT_STUDENTS_COUNT = 20;
const COUNSELORS_COUNT = 3;

const initialCounselors: Counselor[] = Array.from({ length: COUNSELORS_COUNT }, (_, i) => ({
  id: i + 1,
  name: "",
  role: i === 0 ? "Старший вожатый" : "Вожатый",
  about: "",
  photo: "",
}));

const initialStudents: Student[] = Array.from({ length: DEFAULT_STUDENTS_COUNT }, (_, i) => ({
  id: i + 1,
  name: "",
  age: "",
  hobby: "",
  photo: "",
}));

function loadFromStorage(): SquadData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw) as SquadData;
      
      // Миграция старых данных (добавляем вожатых, если их не было)
      if (!data.counselors) {
        data.counselors = initialCounselors;
      } else {
        while (data.counselors.length < COUNSELORS_COUNT) {
          data.counselors.push({
            id: data.counselors.length + 1,
            name: "",
            role: "Вожатый",
            about: "",
            photo: "",
          });
        }
      }

      while (data.students.length < DEFAULT_STUDENTS_COUNT) {
        data.students.push({
          id: data.students.length + 1,
          name: "",
          age: "",
          hobby: "",
          photo: "",
        });
      }
      return data;
    }
  } catch {
    // ignore
  }
  return { 
    name: "🚀 Звёздный десант", 
    motto: "Один за всех и все за одного!", 
    counselors: initialCounselors,
    students: initialStudents 
  };
}

// ────────────────── Шапка отряда ──────────────────
function SquadHeader({
  name,
  motto,
  onNameChange,
  onMottoChange,
  editing,
}: {
  name: string;
  motto: string;
  onNameChange: (v: string) => void;
  onMottoChange: (v: string) => void;
  editing: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 p-8 text-white shadow-2xl shadow-orange-200 mb-10">
       <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-white/10 animate-float" />
       <div className="absolute -bottom-6 -left-6 h-32 w-32 rounded-full bg-white/10 animate-float" />
       <div className="absolute top-4 left-1/3 h-4 w-4 rounded-full bg-white/20 animate-float" />
       <div className="absolute bottom-8 right-16 h-6 w-6 rounded-full bg-white/15 animate-float" />

      <div className="relative z-10 flex flex-col items-center text-center gap-2">
         <div className="text-5xl mb-2 animate-soft-pulse">🏕️</div>
        {editing ? (
          <>
            <input
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              className="w-full max-w-xl bg-transparent text-center text-3xl font-bold tracking-tight outline-none placeholder-white/60 border-b-2 border-white/30 focus:border-white/80 transition-colors pb-1"
              placeholder="Название отряда"
            />
            <div className="h-px w-32 bg-white/30 my-1" />
            <input
              value={motto}
              onChange={(e) => onMottoChange(e.target.value)}
              className="w-full max-w-lg bg-transparent text-center text-lg italic outline-none placeholder-white/60 border-b border-white/20 focus:border-white/60 transition-colors"
              placeholder="Девиз отряда"
            />
          </>
        ) : (
          <>
            <h2 className="text-3xl font-bold tracking-tight">{name || "Название отряда"}</h2>
            <div className="h-px w-32 bg-white/30 my-1" />
            <p className="text-lg italic opacity-90">{motto || "…"}</p>
          </>
        )}
      </div>
    </div>
  );
}

// ────────────────── Модалка пароля ──────────────────
function PasswordModal({
  error,
  value,
  onChange,
  onSubmit,
  onClose,
}: {
  error: string;
  value: string;
  onChange: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 px-4 backdrop-blur-sm">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-3xl border border-amber-100 bg-white p-6 shadow-2xl shadow-orange-950/20"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-xl">
              🔐
            </div>
            <h2 className="text-xl font-bold text-gray-900">Вход для вожатого</h2>
            <p className="mt-1 text-sm leading-6 text-gray-500">
              Введите пароль, чтобы редактировать данные отряда.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 text-lg"
            aria-label="Закрыть"
          >
            ×
          </button>
        </div>

        <label className="mb-3 block">
          <span className="mb-1 block text-sm font-semibold text-gray-700">Пароль</span>
          <input
            type="password"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-200"
            placeholder="Введите пароль"
            autoFocus
          />
        </label>

        {error && (
          <div className="mb-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="w-full rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-3 font-bold text-white shadow-lg shadow-orange-200 transition hover:scale-[1.02] active:scale-[0.98]"
        >
          Войти
        </button>
      </form>
    </div>
  );
}

// ────────────────── Карточка Вожатого ──────────────────
function CounselorCard({
  counselor,
  onUpdate,
  onRemovePhoto,
  editing,
}: {
  counselor: Counselor;
  onUpdate: (id: number, field: keyof Omit<Counselor, "id" | "photo">, value: string) => void;
  onRemovePhoto: (id: number) => void;
  editing: boolean;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoPreview, setPhotoPreview] = useState(counselor.photo);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    setPhotoPreview(counselor.photo);
  }, [counselor.photo]);

  const handlePhotoUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !editing) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        setPhotoPreview(dataUrl);
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          try {
            const data = JSON.parse(raw) as SquadData;
            const c = data.counselors.find((st) => st.id === counselor.id);
            if (c) {
              c.photo = dataUrl;
              localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
              window.dispatchEvent(new Event("squad-updated"));
            }
          } catch {/* ignore */}
        }
      };
      reader.readAsDataURL(file);
    },
    [counselor.id, editing],
  );

  const handleRemovePhoto = useCallback(() => {
    if (!editing) return;
    setPhotoPreview("");
    onRemovePhoto(counselor.id);
  }, [counselor.id, onRemovePhoto, editing]);

  return (
     <div
       className={`group relative flex flex-col rounded-2xl bg-white border shadow-lg transition-all duration-500 ease-out overflow-hidden ${
         editing
           ? "border-blue-200 hover:shadow-2xl hover:border-blue-300 hover:scale-105"
           : "border-gray-200 hover:shadow-lg hover:scale-105"
       }`}
       onMouseEnter={() => setHovered(true)}
       onMouseLeave={() => setHovered(false)}
     >
       <div className={`absolute top-2 left-2 z-10 flex h-8 w-8 items-center justify-center rounded-full text-sm shadow-md bg-gradient-to-br from-blue-500 to-indigo-600 text-white animate-soft-pulse`}>
         ⭐
       </div>

      {editing && (
        <div className="absolute top-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-blue-400/80 text-white text-xs shadow">
          ✏️
        </div>
      )}

      {/* Фото */}
      <div className="relative h-56 w-full overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        {photoPreview ? (
          <>
            <img
              src={photoPreview}
              alt={counselor.name || "Вожатый"}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {editing && (
              <button
                onClick={handleRemovePhoto}
                className="absolute top-9 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                title="Удалить фото"
              >
                ✕
              </button>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 text-blue-300">
            <svg className="h-14 w-14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span className="text-xs text-blue-400">Фото вожатого</span>
          </div>
        )}

        {editing && (
          <button
            onClick={() => fileInputRef.current?.click()}
            className={`absolute inset-0 z-10 flex items-center justify-center transition-all ${
              hovered ? "bg-black/20" : "bg-black/0"
            }`}
          >
            <span className={`flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-blue-500 transition-all shadow-lg transform ${
              hovered ? "opacity-100 scale-100" : "opacity-0 scale-50"
            }`}>
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </span>
          </button>
        )}

        <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
      </div>

      {/* Информация */}
      <div className="flex flex-1 flex-col gap-3 p-5">
        {editing ? (
          <input
            value={counselor.name}
            onChange={(e) => onUpdate(counselor.id, "name", e.target.value)}
            className="w-full bg-transparent text-lg font-bold text-gray-800 outline-none border-b border-transparent focus:border-blue-300 placeholder:text-gray-400 transition-colors pb-0.5 text-center"
            placeholder="Имя Отчество"
          />
        ) : (
          <p className="text-lg font-bold text-gray-800 leading-snug min-h-[1.5em] text-center">
            {counselor.name || <span className="text-gray-300 italic">Имя вожатого</span>}
          </p>
        )}

        <div className="flex items-center gap-2 justify-center">
          {editing ? (
            <input
              value={counselor.role}
              onChange={(e) => onUpdate(counselor.id, "role", e.target.value)}
              className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm font-medium text-blue-700 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-300 transition-all text-center placeholder:text-gray-400 w-full"
              placeholder="Должность (Вожатый)"
            />
          ) : (
            <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/20">
              {counselor.role || "Вожатый"}
            </span>
          )}
        </div>

        <div className="mt-1">
          {editing ? (
            <textarea
              value={counselor.about}
              onChange={(e) => onUpdate(counselor.id, "about", e.target.value)}
              className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-300 transition-all placeholder:text-gray-400"
              placeholder="Пара слов о себе..."
              rows={2}
            />
          ) : (
            <p className="text-sm text-gray-600 text-center italic">
              {counselor.about ? `«${counselor.about}»` : ""}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}


// ────────────────── Карточка ученика ──────────────────
function StudentCard({
  student,
  index,
  onUpdate,
  onRemovePhoto,
  editing,
}: {
  student: Student;
  index: number;
  onUpdate: (id: number, field: keyof Omit<Student, "id" | "photo">, value: string) => void;
  onRemovePhoto: (id: number) => void;
  editing: boolean;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoPreview, setPhotoPreview] = useState(student.photo);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    setPhotoPreview(student.photo);
  }, [student.photo]);

  const handlePhotoUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !editing) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        setPhotoPreview(dataUrl);
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          try {
            const data = JSON.parse(raw) as SquadData;
            const s = data.students.find((st) => st.id === student.id);
            if (s) {
              s.photo = dataUrl;
              localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
              window.dispatchEvent(new Event("squad-updated"));
            }
          } catch {/* ignore */}
        }
      };
      reader.readAsDataURL(file);
    },
    [student.id, editing],
  );

  const handleRemovePhoto = useCallback(() => {
    if (!editing) return;
    setPhotoPreview("");
    onRemovePhoto(student.id);
  }, [student.id, onRemovePhoto, editing]);

  const ageOptions = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];

  return (
     <div
       className={`group relative flex flex-col rounded-2xl bg-white border shadow-lg transition-all duration-500 ease-out overflow-hidden ${
         editing
           ? "border-amber-100 hover:shadow-2xl hover:border-amber-200 hover:scale-105"
           : "border-gray-100 hover:shadow-lg hover:scale-105"
       }`}
       style={{ animationDelay: `${(index % 20) * 50}ms` }}
       onMouseEnter={() => setHovered(true)}
       onMouseLeave={() => setHovered(false)}
     >
      {/* Номер */}
      <div className={`absolute top-2 left-2 z-10 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white shadow ${
        editing ? "bg-amber-500" : "bg-gray-400"
      }`}>
        {index + 1}
      </div>

      {editing && (
        <div className="absolute top-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-amber-400/80 text-white text-xs shadow">
          ✏️
        </div>
      )}

      {/* Фото */}
      <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-amber-50 to-orange-50 flex items-center justify-center">
        {photoPreview ? (
          <>
            <img
              src={photoPreview}
              alt={student.name || `Ученик ${index + 1}`}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {editing && (
              <button
                onClick={handleRemovePhoto}
                className="absolute top-9 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                title="Удалить фото"
              >
                ✕
              </button>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 text-amber-300">
            <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs text-amber-400">Нет фото</span>
          </div>
        )}

        {editing && (
          <button
            onClick={() => fileInputRef.current?.click()}
            className={`absolute inset-0 z-10 flex items-center justify-center transition-all ${
              hovered ? "bg-black/20" : "bg-black/0"
            }`}
          >
            <span className={`flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-amber-500 transition-all shadow-lg transform ${
              hovered ? "opacity-100 scale-100" : "opacity-0 scale-50"
            }`}>
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </span>
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoUpload}
          className="hidden"
        />
      </div>

      {/* Информация */}
      <div className="flex flex-1 flex-col gap-2 p-3">
        {editing ? (
          <input
            value={student.name}
            onChange={(e) => onUpdate(student.id, "name", e.target.value)}
            className="w-full bg-transparent text-sm font-semibold text-gray-800 outline-none border-b border-transparent focus:border-amber-300 placeholder:text-gray-400 transition-colors pb-0.5"
            placeholder="Имя фамилия"
          />
        ) : (
          <p className="text-sm font-semibold text-gray-800 leading-snug min-h-[1.5em]">
            {student.name || <span className="text-gray-300 italic">не указано</span>}
          </p>
        )}

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider shrink-0 w-12">Возраст</span>
          {editing ? (
            <select
              value={student.age}
              onChange={(e) => onUpdate(student.id, "age", e.target.value)}
              className="flex-1 rounded-lg border border-gray-200 bg-gray-50 px-2 py-1 text-xs text-gray-700 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-300 transition-all cursor-pointer"
            >
              <option value="">— лет</option>
              {ageOptions.map((a) => (
                <option key={a} value={a}>{a} лет</option>
              ))}
            </select>
          ) : (
            <span className="text-xs text-gray-600 min-h-[1.5em]">
              {student.age ? `🎂 ${student.age} лет` : <span className="text-gray-300 italic">—</span>}
            </span>
          )}
        </div>

        <div className="flex items-start gap-2">
          <span className="mt-1 text-[10px] text-gray-400 font-medium uppercase tracking-wider shrink-0 w-12">Хобби</span>
          {editing ? (
            <input
              value={student.hobby}
              onChange={(e) => onUpdate(student.id, "hobby", e.target.value)}
              className="flex-1 rounded-lg border border-gray-200 bg-gray-50 px-2 py-1 text-xs text-gray-700 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-300 transition-all placeholder:text-gray-400"
              placeholder="Увлечение"
            />
          ) : (
            <span className="text-xs text-gray-600 min-h-[1.5em]">
              {student.hobby ? `🎯 ${student.hobby}` : <span className="text-gray-300 italic">—</span>}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ────────────────── Главное приложение ──────────────────
export default function App() {
  const [data, setData] = useState<SquadData>(() => loadFromStorage());
  const [isSaved, setIsSaved] = useState(false);
  const [clearConfirm, setClearConfirm] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Автосохранение
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setIsSaved(true);
    const timer = setTimeout(() => setIsSaved(false), 2000);
    return () => clearTimeout(timer);
  }, [data]);

  // Обновление фото через события
  useEffect(() => {
    const handler = () => setData(loadFromStorage());
    window.addEventListener("squad-updated", handler);
    return () => window.removeEventListener("squad-updated", handler);
  }, []);

  const openPasswordModal = () => {
    setPasswordInput("");
    setPasswordError("");
    setShowPasswordModal(true);
  };

  const closePasswordModal = () => {
    setShowPasswordModal(false);
    setPasswordInput("");
    setPasswordError("");
  };

  const handleToggle = () => {
    if (editing) {
      setEditing(false);
      setClearConfirm(false);
    } else {
      openPasswordModal();
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === COUNSELOR_PASSWORD) {
      setEditing(true);
      closePasswordModal();
    } else {
      setPasswordError("Неверный пароль 😕 Попробуйте ещё раз.");
    }
  };

  // Изменение данных
  const handleSquadNameChange = (name: string) => {
    if (!editing) return;
    setData((prev) => ({ ...prev, name }));
  };

  const handleMottoChange = (motto: string) => {
    if (!editing) return;
    setData((prev) => ({ ...prev, motto }));
  };

  // Обновление вожатых
  const handleCounselorUpdate = (id: number, field: keyof Omit<Counselor, "id" | "photo">, value: string) => {
    if (!editing) return;
    setData((prev) => ({
      ...prev,
      counselors: prev.counselors.map((c) => (c.id === id ? { ...c, [field]: value } : c)),
    }));
  };

  const handleCounselorRemovePhoto = (id: number) => {
    if (!editing) return;
    setData((prev) => ({
      ...prev,
      counselors: prev.counselors.map((c) => (c.id === id ? { ...c, photo: "" } : c)),
    }));
  };

  // Обновление учеников
  const handleStudentUpdate = (id: number, field: keyof Omit<Student, "id" | "photo">, value: string) => {
    if (!editing) return;
    setData((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    }));
  };

  const handleRemovePhoto = (id: number) => {
    if (!editing) return;
    setData((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === id ? { ...s, photo: "" } : s)),
    }));
  };

  const handleClearAll = () => {
    if (!editing) return;
    setData({
      name: "",
      motto: "",
      counselors: Array.from({ length: COUNSELORS_COUNT }, (_, i) => ({
        id: i + 1,
        name: "",
        role: i === 0 ? "Старший вожатый" : "Вожатый",
        about: "",
        photo: "",
      })),
      students: Array.from({ length: DEFAULT_STUDENTS_COUNT }, (_, i) => ({
        id: i + 1,
        name: "",
        age: "",
        hobby: "",
        photo: "",
      })),
    });
    setClearConfirm(false);
  };

  // ──── Печать ────
  const handleExport = () => {
    const filledStudents = data.students.filter((s) => s.name.trim());
    const filledCounselors = data.counselors.filter((c) => c.name.trim());
    
    if (filledStudents.length === 0 && filledCounselors.length === 0) {
      alert("Нет заполненных карточек для экспорта!");
      return;
    }

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Пожалуйста, разрешите всплывающие окна для печати.");
      return;
    }

    // Рендер карточек вожатых
    const counselorsHtml = filledCounselors.length > 0 ? `
      <div style="margin-bottom: 30px;">
        <h2 style="text-align: center; color: #1e40af; margin-bottom: 16px; font-size: 24px;">⭐ Наши вожатые</h2>
        <div class="grid-counselors">
          ${data.counselors.filter(c => c.name.trim()).map((c) => {
            const photoHtml = c.photo
              ? `<img src="${c.photo}" alt="${c.name}" style="width:140px;height:140px;object-fit:cover;border-radius:50%;border:4px solid #3b82f6;margin-bottom:10px;" />`
              : `<div style="width:140px;height:140px;border-radius:50%;background:#eff6ff;display:flex;align-items:center;justify-content:center;color:#3b82f6;font-size:40px;border:4px dashed #93c5fd;margin-bottom:10px;">👤</div>`;
            return `
              <div style="page-break-inside:avoid;break-inside:avoid;background:white;border-radius:16px;border:2px solid #bfdbfe;padding:20px;display:flex;flex-direction:column;align-items:center;text-align:center;box-shadow:0 4px 12px rgba(0,0,0,0.05);">
                ${photoHtml}
                <div style="font-size:18px;font-weight:700;color:#1e3a8a;">${c.name}</div>
                <div style="font-size:14px;color:#2563eb;font-weight:600;margin-top:4px;">${c.role || "Вожатый"}</div>
                ${c.about ? `<div style="font-size:13px;color:#6b7280;margin-top:8px;font-style:italic;">«${c.about}»</div>` : ""}
              </div>
            `;
          }).join("")}
        </div>
      </div>
    ` : "";

    // Рендер карточек учеников
    const studentsHtml = filledStudents.length > 0 ? `
      <div>
        <h2 style="text-align: center; color: #b45309; margin-bottom: 16px; font-size: 24px;">⛺ Ученики</h2>
        <div class="grid-students">
          ${data.students.filter(s => s.name.trim()).map((s, i) => {
            const photoHtml = s.photo
              ? `<img src="${s.photo}" alt="${s.name}" style="width:100px;height:100px;object-fit:cover;border-radius:12px;border:3px solid #f59e0b;" />`
              : `<div style="width:100px;height:100px;border-radius:12px;background:#fef3c7;display:flex;align-items:center;justify-content:center;color:#d97706;font-size:32px;border:3px dashed #fbbf24;">📷</div>`;
            return `
              <div style="page-break-inside:avoid;break-inside:avoid;background:white;border-radius:12px;border:2px solid #fde68a;padding:12px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;">
                ${photoHtml}
                <div style="font-size:15px;font-weight:700;color:#1f2937;line-height:1.2;">${s.name}</div>
                <div style="font-size:12px;color:#6b7280;">🎂 ${s.age ? `${s.age} лет` : "—"}</div>
                <div style="font-size:12px;color:#6b7280;">🎯 ${s.hobby || "—"}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    ` : "";

    printWindow.document.write(`
      <html lang="ru">
      <head>
        <meta charset="UTF-8">
        <title>${data.name || "Наш отряд"} — Список</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', system-ui, sans-serif; background: #fefce8; padding: 24px; }
          .header { text-align: center; margin-bottom: 32px; padding: 24px; background: linear-gradient(135deg, #f59e0b, #ea580c); border-radius: 20px; color: white; }
          .header h1 { font-size: 32px; font-weight: 800; }
          .header p { font-size: 18px; font-style: italic; opacity: 0.9; margin-top: 4px; }
          .grid-counselors { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; }
          .grid-students { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; }
          @media print { body { padding: 12px; background: white; } .header { margin-bottom: 20px; border-radius: 12px; } .grid-counselors { gap: 12px; } .grid-students { gap: 8px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div style="font-size:40px;margin-bottom:8px;">🏕️</div>
          <h1>${data.name || "Наш отряд"}</h1>
          <p>${data.motto || "…"}</p>
        </div>
        ${counselorsHtml}
        ${studentsHtml}
        <div style="text-align:center;margin-top:30px;color:#9ca3af;font-size:12px;border-top:1px solid #e5e7eb;padding-top:10px;">
          Создано с ❤️ в лагере
        </div>
        <script>window.onload = function() { setTimeout(() => { window.print(); window.close(); }, 500); }<\\/script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const filledCount = data.students.filter((s) => s.name.trim()).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50">
       <div className="relative overflow-hidden bg-gradient-to-b from-amber-100/50 to-transparent pb-4 animate-gradient-shift">
        <div className="absolute -top-20 -left-20 h-64 w-64 rounded-full bg-amber-200/20 blur-3xl" />
        <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-orange-200/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 pt-6 pb-2">
          {/* ─── Панель управления ─── */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-3">
              <span className="text-3xl animate-soft-pulse">🏕️</span>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Лагерь вожатого</h1>
                <p className="text-sm text-gray-500">
                  Ученики: <span className="font-semibold text-amber-600">{filledCount}</span> / {DEFAULT_STUDENTS_COUNT}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
                  isSaved ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-400 opacity-70"
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${isSaved ? "bg-green-500" : "bg-gray-300"}`} />
                {isSaved ? "Сохранено" : "Авто"}
              </span>

              <button
                onClick={handleToggle}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold shadow-md transition-all hover:scale-105 active:scale-95 ${
                  editing
                    ? "bg-gradient-to-r from-emerald-500 to-green-500 text-white hover:shadow-lg"
                    : "bg-white border-2 border-gray-200 text-gray-500 hover:border-gray-300"
                }`}
              >
                {editing ? (
                  <>
                    <span className="text-base">🔓</span>
                    <span>Выйти из режима</span>
                  </>
                ) : (
                  <>
                    <span className="text-base">🔒</span>
                    <span>Войти как вожатый</span>
                  </>
                )}
              </button>

              <button
                onClick={handleExport}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all hover:scale-105 active:scale-95"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                Печать
              </button>

              {editing && (
                clearConfirm ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={handleClearAll}
                      className="rounded-xl bg-red-500 px-3 py-2 text-xs font-semibold text-white hover:bg-red-600 transition-all"
                    >
                      Точно очистить?
                    </button>
                    <button
                      onClick={() => setClearConfirm(false)}
                      className="rounded-xl bg-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-300 transition-all"
                    >
                      Отмена
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setClearConfirm(true)}
                    className="rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-50 hover:border-red-300 transition-all"
                  >
                    Очистить всё
                  </button>
                )
              )}
            </div>
          </div>

          {/* ─── Шапка отряда ─── */}
          <SquadHeader
            name={data.name}
            motto={data.motto}
            onNameChange={handleSquadNameChange}
            onMottoChange={handleMottoChange}
            editing={editing}
          />

          {/* ─── Подсказки ─── */}
          {!editing && (
            <div className="mb-8 flex items-center justify-center gap-2 rounded-2xl bg-white/70 border border-gray-200 px-5 py-3 text-sm text-gray-500 shadow-sm backdrop-blur-sm">
              <span className="text-base">🔒</span>
              <span>
                Режим просмотра. Нажмите{" "}
                <button onClick={openPasswordModal} className="mx-1 font-semibold text-amber-600 hover:text-amber-700 underline underline-offset-2">
                  «Войти как вожатый»
                </button>{" "}
                и введите пароль.
              </span>
            </div>
          )}
          {editing && (
            <div className="mb-8 flex items-center justify-center gap-2 rounded-2xl bg-emerald-50/80 border border-emerald-100 px-5 py-3 text-sm text-emerald-700 shadow-sm backdrop-blur-sm">
              <span className="text-base">✏️</span>
              <span>Режим вожатого включен: можно редактировать все карточки и фото.</span>
            </div>
          )}

          {/* ─── Секция Вожатых ─── */}
          <div className="mb-12">
             <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
               <span className="text-blue-500 animate-soft-pulse">⭐</span> Наши вожатые
             </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {data.counselors.map((counselor) => (
                <div key={counselor.id} className="animate-fade-in-up">
                  <CounselorCard
                    counselor={counselor}
                    onUpdate={handleCounselorUpdate}
                    onRemovePhoto={handleCounselorRemovePhoto}
                    editing={editing}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="h-px w-full bg-gray-200/60 mb-10 rounded-full" />

          {/* ─── Секция Учеников ─── */}
          <div className="mb-6">
             <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
               <span className="text-amber-500 animate-soft-pulse">⛺</span> Наш отряд
             </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4 pb-10">
              {data.students.map((student, index) => (
                <div key={student.id} className="animate-fade-in-up">
                  <StudentCard
                    student={student}
                    index={index}
                    onUpdate={handleStudentUpdate}
                    onRemovePhoto={handleRemovePhoto}
                    editing={editing}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Футер */}
          <div className="text-center pb-8 text-gray-400 text-sm">
            <p>Данные сохраняются автоматически в браузере.</p>
          </div>
        </div>
      </div>

      {/* ─── Модалка пароля ─── */}
      {showPasswordModal && (
        <PasswordModal
          error={passwordError}
          value={passwordInput}
          onChange={(v) => {
            setPasswordInput(v);
            setPasswordError("");
          }}
          onSubmit={handlePasswordSubmit}
          onClose={closePasswordModal}
        />
      )}
    </div>
  );
}
