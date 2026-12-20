export type Product = {
  id: string
  name: string
  sku: string
  category: string
  brand: string
  purchasePrice: number
  sellingPrice: number
  gst: number
  quantity: number
  reserved: number
  warehouse: string
  supplier: string
  reorderLevel: number
  status: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Discontinued'
  image: string
  createdAt: string
}

export type Customer = {
  id: string
  name: string
  company: string
  email: string
  phone: string
  orders: number
  spending: number
  balance: number
  status: 'Active' | 'Archived'
}

export type Supplier = {
  id: string
  company: string
  contact: string
  email: string
  phone: string
  address: string
  gstin: string
  orders: number
  purchaseValue: number
  balance: number
  rating: number
  status: 'Active' | 'Archived'
}

export type Warehouse = {
  id: string
  name: string
  code: string
  location: string
  manager: string
  capacity: number
  used: number
  status: 'Operational' | 'Maintenance'
}

export type SalesOrder = {
  id: string
  customer: string
  date: string
  amount: number
  status: 'Draft' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Returned'
  items: number
}

export type PurchaseOrder = {
  id: string
  supplier: string
  date: string
  amount: number
  status: 'Draft' | 'Pending' | 'Approved' | 'Ordered' | 'Partially Received' | 'Received' | 'Cancelled'
  items: number
}

export type StockMovement = {
  id: string
  product: string
  sku: string
  warehouse: string
  type: 'Stock In' | 'Stock Out' | 'Adjustment' | 'Transfer' | 'Damaged' | 'Expired' | 'Returned'
  change: number
  previous: number
  current: number
  reason: string
  date: string
}

export type AppState = {
  products: Product[]
  customers: Customer[]
  suppliers: Supplier[]
  warehouses: Warehouse[]
  sales: SalesOrder[]
  purchases: PurchaseOrder[]
  movements: StockMovement[]
  notifications: { id: string; title: string; text: string; time: string; read: boolean; type: string }[]
}
