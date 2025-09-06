
export interface EditedContent {
  imageUrl: string | null;
  text: string | null;
}

export interface ImageFile {
  id: number;
  file: File | null;
  previewUrl: string | null;
}
