import { revalidatePath } from "next/cache";

export function revalidatePortfolioSite(...paths: string[]) {
    revalidatePath("/", "layout");
    revalidatePath("/", "page");
    revalidatePath("/");
    for (const path of paths) {
        revalidatePath(path);
    }
}
