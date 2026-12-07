import { cx } from '../../lib/cx'

const WIDTHS = {
  page: 'max-w-page',
  narrow: 'max-w-narrow',
  wide: 'max-w-wide',
}

export function Container({
  as: Tag = 'div',
  width = 'page',
  className,
  children,
  ...rest
}) {
  return (
    <Tag
      className={cx('mx-auto w-full px-gutter', WIDTHS[width] ?? WIDTHS.page, className)}
      {...rest}
    >
      {children}
    </Tag>
  )
}
