import type { ButtonHTMLAttributes, ReactNode } from "react";


interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant: 'primary' | 'outline' | 'tertiary';
    children: ReactNode;
};

const variant_styles = {
    'outline': 'bg-background text-primary border border-border transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
    'primary': 'bg-primary text-primary-foreground  transition-opacity duration-state-change ease-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-foreground',
    'tertiary': 'px-xs -ml-xs text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary '
};

export function Button({ variant = 'primary', children, ...rest }: ButtonProps) {
    return (
        <button className={`${variant_styles[variant]} cursor-pointer inline-flex items-center justify-center gap-sm w-full shrink-0 h-[44px] px-md rounded-sm`} {...rest}>{children}</button>
    );
};

