export default function SelectorCalificacion({ valor, onCambio }) {
  return (
    <div className="rating-stars" role="radiogroup" aria-label="Calificación">
      {[1, 2, 3, 4, 5].map((estrella) => (
        <button
          key={estrella}
          type="button"
          role="radio"
          aria-checked={valor === estrella}
          aria-label={`${estrella} de 5 estrellas`}
          className={`star-btn ${estrella <= valor ? 'active' : ''}`}
          onClick={() => onCambio(estrella)}
        >
          ★
        </button>
      ))}
    </div>
  )
}
