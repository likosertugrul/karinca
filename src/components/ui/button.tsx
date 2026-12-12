import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

/**
 * Karınca butonları. Afiş harfi (Archivo sıkıştırılmış, büyük harf), köşe 2px.
 * Link'ler için: <Link className={buttonVariants({ variant: "..." })}>
 */
const buttonVariantsBase = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-sm border border-transparent font-sans font-bold uppercase tracking-[0.04em] whitespace-nowrap transition-[background-color,border-color,color,transform] duration-150 select-none [font-variation-settings:'wdth'_75] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-stencil-ink active:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-pas [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        /** Ana eylem: stencil moru zemin, Kemik metin (4.8:1) */
        default: "bg-stencil text-kemik hover:bg-[#6a4fd4]",
        /** İkincil: kontur */
        outline: "border-kemik/40 text-kemik hover:border-kemik hover:bg-kemik/5",
        /** Kâğıt yüzey üstünde ana eylem */
        ink: "bg-murekkep text-kemik hover:bg-is-2",
        ghost: "text-kemik hover:bg-kemik/5",
        destructive: "bg-pas text-kemik hover:bg-pas/85",
        link: "px-0 text-stencil-ink underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-5 text-sm",
        sm: "h-9 px-3.5 text-xs",
        lg: "h-13 px-7 text-base",
        icon: "size-11",
        "icon-sm": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/** cva + cn: className çakışmaları (ör. kenarlık rengi) doğru birleşsin */
function buttonVariants({ className, ...variants }: VariantProps<typeof buttonVariantsBase> & { className?: string } = {}) {
  return cn(buttonVariantsBase(variants), className)
}

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariantsBase>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={(state) =>
        buttonVariants({ variant, size, className: typeof className === "function" ? className(state) : className })
      }
      {...props}
    />
  )
}

export { Button, buttonVariants }
