import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Standard utility function to conditionally merge Tailwind CSS classes cleanly.
 */
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}
