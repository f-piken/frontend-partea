"use client";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export default function SortableCard({ id, name, className, children }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });

  return (
    <article
      ref={setNodeRef}
      className={className}
      style={{ position: "relative", transform: CSS.Translate.toString(transform), transition, zIndex: isDragging ? 20 : undefined, opacity: isDragging ? 0.8 : 1 }}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Pindahkan ${name}`}
        style={{ position: "absolute", top: 8, left: "50%", transform: "translateX(-50%)", zIndex: 5, width: 56, height: 32, border: 0, borderRadius: 999, background: "rgba(17,24,39,.75)", color: "#fff", cursor: isDragging ? "grabbing" : "grab", touchAction: "none" }}
      >
        <span className="material-symbols-outlined">drag_indicator</span>
      </button>
      {children}
    </article>
  );
}
