export default function Label({
  children,
  as: Tag = 'span',
  size,
  muted = false,
  anim,
  delay,
  start,
  className,
}) {
  const classes = [
    'orbit-label',
    size ? `t-${size}` : '',
    muted ? 'orbit-label--muted' : '',
    anim === 'blur' ? 'blur-anim' : anim ?? '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag className={classes} data-delay={delay} data-start={start}>
      {children}
    </Tag>
  );
}
