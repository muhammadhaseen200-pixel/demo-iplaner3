export interface ColorOption {
  id: string;
  name: string;
  hex: string;
  frameHex: string;
  finishType: 'titanium' | 'aluminum';
  sketchfabUid?: string;
}

export interface StorageOption {
  capacity: string;
  demoPriceOMR: number;
}

export interface VerifiedSpecs {
  display: string;
  displayDetails: string;
  camera: string;
  cameraDetails: string;
  chip: string;
  chipDetails: string;
  battery: string;
  batteryDetails: string;
  dimensions: string;
  weight: string;
  materials: string;
  connectivity: string;
}

export type CameraLayoutType =
  | 'full-width-plateau'
  | 'triple-square'
  | 'dual-horizontal-bar'
  | 'dual-vertical-pill'
  | 'dual-vertical-square'
  | 'dual-diagonal';

export type NotchStyleType =
  | 'compact-island'
  | 'dynamic-island'
  | 'punch-hole'
  | 'narrow-notch'
  | 'wide-notch';

export type EdgeProfileType = 'rounded' | 'flat' | 'contoured';

export interface IPhoneModel {
  id: string;
  slug: string;
  name: string;
  series: 'duo' | '18' | '17' | '16' | '15' | '14' | '13' | '12' | '11';
  releaseYear: string;
  tagline: string;
  description: string;
  image: string;
  imageFallbackBg: string;
  demoStockLabel: string;
  sketchfabAuthor?: string;
  storageOptions: StorageOption[];
  colorOptions: ColorOption[];
  specs: VerifiedSpecs;
  hasTripleCamera: boolean;
  isPro: boolean;
  isFoldable?: boolean;
  cameraLayout: CameraLayoutType;
  notchStyle: NotchStyleType;
  edgeProfile: EdgeProfileType;
  dimensions3D: { w: number; h: number; d: number };
}

export interface BagItem {
  key: string;
  productId: string;
  productName: string;
  image: string;
  storage: string;
  color: ColorOption;
  unitPriceOMR: number;
  quantity: number;
}
