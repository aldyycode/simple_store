export default function AdminAvatar({admin, size = "md", className = ""}) {
  const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-9 w-9 text-xs",
    lg: "h-12 w-12 text-sm",
    xl: "h-24 w-24 text-2xl",
  };
  const initials = (admin?.username || "A").slice(0, 2).toUpperCase();
  const photo = admin?.photo;

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full flex items-center justify-center
        bg-accent text-white font-semibold
        dark:bg-slate-700 dark:text-slate-200
        ${sizes[size] || sizes.md} ${className}`}
    >
      {photo ? (
        <img
          src={photo}
          alt={admin?.username || "Admin"}
          className="h-full w-full object-cover"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}
