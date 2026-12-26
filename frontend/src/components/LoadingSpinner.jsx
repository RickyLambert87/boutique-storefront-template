const LoadingSpinner = ({ fullScreen = true }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center ${
        fullScreen ? "min-h-screen bg-linen" : "py-12"
      }`}
    >
      <div className="relative">
        <div className="w-14 h-14 border-stone border-2 rounded-full" />
        <div className="w-14 h-14 border-sage-deep border-t-2 animate-spin rounded-full absolute left-0 top-0" />
        <span className="sr-only">Loading...</span>
      </div>
    </div>
  );
};

export default LoadingSpinner;
