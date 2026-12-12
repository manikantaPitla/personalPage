export interface MediaAsset {
    id: string;
    filename: string;
    url: string;
    format: string;
    resourceType: "image" | "raw" | "video";
    bytes: number;
    width?: number | null;
    height?: number | null;
    folder: string;
    createdAt: string;
    isPdf: boolean;
}

export interface MediaStats {
    total: number;
    images: number;
    docs: number;
    storage: number;
}

export type MediaAssetType = "all" | "image" | "pdf";
