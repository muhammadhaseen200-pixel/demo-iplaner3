export interface ColorOption {
  id: string;
  name: string;
  hex: string;
  frameHex: string;
  finishType: 'titanium' | 'aluminum';
}

export interface StorageOption {
  capacity: string;
  demoPriceOmittedNote?: string;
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

export interface IPhoneModel {
  id: string;
  slug: string;
  name: string;
  series: '17' | '16' | '15';
  tagline: string;
  description: string;
  image: string;
  imageFallbackBg: string;
  demoStockLabel: string;
  storageOptions: StorageOption[];
  colorOptions: ColorOption[];
  specs: VerifiedSpecs;
  hasTripleCamera: boolean;
  isPro: boolean;
  cameraLayout: 'triple-pro' | 'dual-vertical' | 'dual-diagonal';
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
