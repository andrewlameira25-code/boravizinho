interface LogoProps {
  variant?: 'default' | 'icon' | 'mono-green' | 'mono-white';
  size?: 'sm' | 'md' | 'lg';
}

export function Logo({ variant = 'default', size = 'md' }: LogoProps) {
  const iconSize = size === 'sm' ? 32 : size === 'lg' ? 48 : 38;
  const isMonoGreen = variant === 'mono-green';
  const isMonoWhite = variant === 'mono-white';

  const circleStroke = isMonoWhite ? '#FFFFFF' : '#2D8659';
  const leftHouse = isMonoWhite ? '#FFFFFF' : '#2D8659';
  const rightHouse = isMonoWhite ? '#FFFFFF' : isMonoGreen ? '#2D8659' : '#FF6B35';
  const cutoutFill = isMonoWhite ? '#2D8659' : '#FFFFFF';

  const symbol = (
    <svg
      width={iconSize}
      height={iconSize}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="29" stroke={circleStroke} strokeWidth="4" />
      {/* Casa esquerda */}
      <path d="M12 31L25 19L37 31V46H15V31H12Z" fill={leftHouse} />
      {/* Recorte branco separando as duas casas */}
      <path d="M27 32L37 22L47 32V46H27V32Z" fill={cutoutFill} />
      {/* Casa direita */}
      <path d="M29 33L39 23L52 33H49V46H29V33Z" fill={rightHouse} />
      <rect x="20" y="36" width="5" height="6" rx="1" fill={cutoutFill} />
      <rect x="37" y="36" width="5" height="6" rx="1" fill={cutoutFill} />
    </svg>
  );

  if (variant === 'icon') {
    return symbol;
  }

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {symbol}
      <span className="flex flex-col leading-none uppercase tracking-[0.02em] font-display font-bold">
        <span
          className={
            size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm'
          }
          style={{ color: isMonoWhite ? '#FFFFFF' : isMonoGreen ? '#2D8659' : '#FF6B35' }}
        >
          BORA
        </span>
        <span
          className={
            size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-base'
          }
          style={{ color: isMonoWhite ? '#FFFFFF' : '#2D8659' }}
        >
          VIZINHO
        </span>
      </span>
    </span>
  );
}
