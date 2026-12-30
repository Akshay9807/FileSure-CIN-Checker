import type { ComponentProps } from 'react'

const LOOKS = {
  primary:
    'border border-action bg-action px-5 font-semibold text-white hover:border-action-hover hover:bg-action-hover narrow:w-full',
  outline:
    'border border-edge bg-panel px-3.5 font-medium hover:bg-bar aria-disabled:cursor-default aria-disabled:border-line aria-disabled:bg-transparent aria-disabled:text-muted',
  quiet: 'px-2.5 font-medium text-accent hover:bg-selected',
}

interface ButtonProps extends ComponentProps<'button'> {
  look: keyof typeof LOOKS
}

export function Button({ look, ...props }: ButtonProps) {
  return <button type="button" className={`min-h-9 rounded-[3px] touch:min-h-11 ${LOOKS[look]}`} {...props} />
}
