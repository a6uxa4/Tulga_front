export type Category = {
  _id: string;
  title: string;
  slug: string;
  description: string;
  image: string;
  order: number;
  isActive: boolean;
};

export type Specification = { name: string; value: string };

export type Product = {
  _id: string;
  title: string;
  slug: string;
  sku: string;
  description: string;
  shortDescription: string;
  price: number;
  oldPrice: number | null;
  images: string[];
  category: { _id: string; title: string; slug: string };
  brand: string;
  specifications: Specification[];
  kit: string[];
  advantages: string[];
  stock: number;
  isAvailable: boolean;
  isFeatured: boolean;
  isNew: boolean;
  isActive: boolean;
  popularity: number;
  manualUrl: string;
  videoUrl: string;
  createdAt: string;
  updatedAt: string;
};

export type ListMeta = { page: number; limit: number; total: number; pages: number };

export type ProductList = { data: Product[]; meta: ListMeta };

export type Facets = {
  brands: { name: string; count: number }[];
  price: { min: number; max: number };
  specifications: { name: string; values: { value: string; count: number }[] }[];
};

export type Settings = {
  companyName: string;
  logo: string;
  whatsappNumber: string;
  phone: string;
  email: string;
  address: string;
  workHours: string;
  currency: string;
  socialLinks: { instagram: string; telegram: string };
  seo: { title: string; description: string; ogImage: string };
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  aboutLead: string;
  aboutBody: string;
  maintenanceMode: boolean;
  advantages: { title: string; text: string }[];
  steps: { title: string; text: string }[];
  whyPoints: { title: string; text: string }[];
  faqs: { question: string; answer: string }[];
  reviews: { author: string; role: string; text: string }[];
};

export type OrderItem = {
  product: string | null;
  title: string;
  sku: string;
  price: number;
  quantity: number;
  image: string;
};

export type Order = {
  _id: string;
  customer: { name: string; phone: string; city: string };
  items: OrderItem[];
  totalPrice: number;
  comment: string;
  status: string;
  source: string;
  statusHistory: { status: string; at: string }[];
  createdAt: string;
  updatedAt: string;
};

export type SessionUser = { id: string; name: string; email: string; role: 'admin' };

export type CartItem = {
  productId: string;
  slug: string;
  title: string;
  sku: string;
  price: number;
  image: string;
  quantity: number;
  stock: number;
  brand: string;
  available: boolean;
};

export type FieldError = { path: string; message: string };
