export function BackgroundDecor() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="login-grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_40%,black,transparent)]" />
      <div className="absolute -left-40 -top-40 size-[34rem] rounded-full bg-blue-600/10 blur-3xl dark:bg-blue-500/20" />
      <div className="absolute -bottom-48 -right-32 size-[36rem] rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/15" />
      <div className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-blue-500/40 to-transparent" />
    </div>
  );
}
