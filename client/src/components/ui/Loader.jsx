export default function Loader({ fullPage = false }) {
  const spinner = (
    <div className="animate-spin h-10 w-10 border-4 border-accent border-t-transparent rounded-full" />
  );

  if (fullPage) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        {spinner}
      </div>
    );
  }

  return spinner;
}
