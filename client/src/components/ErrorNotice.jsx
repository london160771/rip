export function ErrorNotice({ error }) {
  if (!error) return null;
  return (
    <p className="notice notice--error" role="alert">
      {error.message} {error.nextAction}
    </p>
  );
}
