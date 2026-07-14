/**
 * Komponen tombol dengan loading state.
 * Menampilkan spinner dan teks loading saat proses berjalan.
 */
export default function LoadingButton({
  onClick,
  loading,
  disabled,
  children,
  loadingText = "Memproses...",
  className = "",
  variant = "primary",
  type = "button",
}) {
  const baseStyle =
    "px-6 py-2.5 rounded-lg font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2";

  const variants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white",
    secondary: "border border-blue-600 text-blue-700 hover:bg-blue-50",
    danger: "bg-red-600 hover:bg-red-700 text-white",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseStyle} ${variants[variant]} ${className}`}
    >
      {loading && (
        <svg
          className="animate-spin h-4 w-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}
      {loading ? loadingText : children}
    </button>
  );
}
