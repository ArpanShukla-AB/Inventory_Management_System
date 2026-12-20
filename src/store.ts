import { create } from 'zustand'
import { faker } from '@faker-js/faker'
import type { AppState, Product, Customer, Supplier, Warehouse, SalesOrder, PurchaseOrder, StockMovement } from './types'

const KEY = 'stockflow-demo-data-v1'

faker.seed(2026)

const categories = ['Electronics', 'Clothing', 'Computer Accessories', 'Furniture', 'Groceries', 'Office Supplies', 'Home Appliances', 'Personal Care', 'Sports Equipment', 'Books', 'Hardware', 'Mobile Accessories']
const indianNames = ['Aarav Sharma', 'Vihaan Patel', 'Ananya Iyer', 'Ishaan Nair', 'Diya Mehta', 'Arjun Reddy', 'Saanvi Kapoor', 'Krishna Joshi']
const warehouseNames = [
  ['Bengaluru Central Warehouse', 'BLR-01', 'Bengaluru, Karnataka'],
  ['Mumbai Distribution Center', 'BOM-02', 'Mumbai, Maharashtra'],
  ['Delhi North Warehouse', 'DEL-03', 'New Delhi, Delhi'],
  ['Hyderabad Storage Facility', 'HYD-04', 'Hyderabad, Telangana'],
  ['Chennai Regional Warehouse', 'MAA-05', 'Chennai, Tamil Nadu'],
]

function createSeed(): AppState {
  const warehouses: Warehouse[] = warehouseNames.map((w, i) => ({
    id: `WH-${i + 1}`, name: w[0], code: w[1], location: w[2],
    manager: indianNames[i], capacity: 50000, used: faker.number.int({ min: 22000, max: 43000 }), status: i === 4 ? 'Maintenance' : 'Operational',
  }))
  const suppliers: Supplier[] = Array.from({ length: 25 }, (_, i) => ({
    id: `SUP-${String(i + 1).padStart(4, '0')}`,
    company: faker.company.name(),
    contact: faker.person.fullName(),
    email: faker.internet.email().toLowerCase(), phone: `98765 ${faker.number.int({ min: 10000, max: 99999 })}`,
    address: `${faker.location.city()}, ${faker.location.state({ abbreviated: false })}, India`,
    gstin: `29${faker.string.alphanumeric(10).toUpperCase()}1Z5`,
    orders: faker.number.int({ min: 2, max: 18 }),
    purchaseValue: faker.number.int({ min: 400000, max: 3200000 }),
    balance: faker.number.int({ min: 0, max: 280000 }),
    rating: faker.number.float({ min: 3.2, max: 5, fractionDigits: 1 }),
    status: i === 19 ? 'Archived' : 'Active',
  }))
  const products: Product[] = Array.from({ length: 150 }, (_, i) => {
    const category = categories[i % categories.length]
    const purchasePrice = faker.number.int({ min: 180, max: 18000 })
    const quantity = faker.number.int({ min: 0, max: 600 })
    const reorder = faker.number.int({ min: 12, max: 80 })
    return {
      id: `PROD-${String(i + 1).padStart(5, '0')}`,
      name: `${faker.commerce.productAdjective()} ${category.replace(/ Accessories| Equipment/, '')}`,
      sku: `SF-${category.slice(0, 3).toUpperCase()}-${String(i + 1).padStart(4, '0')}`,
      category, brand: faker.company.name().split(' ')[0],
      purchasePrice, sellingPrice: Math.round(purchasePrice * faker.number.float({ min: 1.18, max: 1.45 })),
      gst: [5, 12, 18, 28][i % 4], quantity, reserved: faker.number.int({ min: 0, max: Math.min(quantity, 25) }),
      warehouse: warehouses[i % warehouses.length].name,
      supplier: suppliers[i % suppliers.length].company,
      reorderLevel: reorder,
      status: quantity === 0 ? 'Out of Stock' : quantity <= reorder ? 'Low Stock' : 'In Stock',
      image: `https://picsum.photos/seed/stockflow-${i}/120/120`,
      createdAt: faker.date.recent({ days: 300 }).toISOString(),
    }
  })
  const customers: Customer[] = Array.from({ length: 100 }, (_, i) => ({
    id: `CUST-${String(i + 1).padStart(4, '0')}`, name: indianNames[i % indianNames.length],
    company: i % 3 ? faker.company.name() : 'Individual', email: faker.internet.email().toLowerCase(),
    phone: `98765 ${faker.number.int({ min: 10000, max: 99999 })}`, orders: faker.number.int({ min: 1, max: 24 }),
    spending: faker.number.int({ min: 30000, max: 1250000 }),
    balance: faker.number.int({ min: 0, max: 180000 }), status: i === 92 ? 'Archived' : 'Active',
  }))
  const sales: SalesOrder[] = Array.from({ length: 250 }, (_, i) => {
    const statuses: SalesOrder['status'][] = ['Delivered', 'Shipped', 'Processing', 'Confirmed', 'Delivered', 'Cancelled']
    return {
      id: `SO-${String(250 - i).padStart(5, '0')}`, customer: customers[i % customers.length].name,
      date: faker.date.recent({ days: 330 }).toISOString(), amount: faker.number.int({ min: 8500, max: 425000 }),
      status: statuses[i % statuses.length], items: faker.number.int({ min: 1, max: 12 }),
    }
  })
  const purchases: PurchaseOrder[] = Array.from({ length: 100 }, (_, i) => {
    const statuses: PurchaseOrder['status'][] = ['Received', 'Ordered', 'Pending', 'Approved', 'Partially Received', 'Cancelled']
    return {
      id: `PO-${String(100 - i).padStart(5, '0')}`, supplier: suppliers[i % suppliers.length].company,
      date: faker.date.recent({ days: 300 }).toISOString(), amount: faker.number.int({ min: 25000, max: 680000 }),
      status: statuses[i % statuses.length], items: faker.number.int({ min: 1, max: 18 }),
    }
  })
  const movements: StockMovement[] = Array.from({ length: 500 }, (_, i) => {
    const p = products[i % products.length]
    const types: StockMovement['type'][] = ['Stock In', 'Stock Out', 'Adjustment', 'Transfer', 'Returned']
    const type = types[i % types.length]
    const previous = faker.number.int({ min: 20, max: 500 })
    const change = type === 'Stock Out' || type === 'Damaged' ? -faker.number.int({ min: 1, max: 30 }) : faker.number.int({ min: 1, max: 40 })
    return {
      id: `TXN-${String(500 - i).padStart(6, '0')}`, product: p.name, sku: p.sku,
      warehouse: warehouses[i % warehouses.length].name, type, change, previous,
      current: Math.max(0, previous + change), reason: type === 'Stock In' ? 'Purchase receipt' : type === 'Stock Out' ? 'Sales fulfilment' : 'Cycle count adjustment',
      date: faker.date.recent({ days: 120 }).toISOString(),
    }
  })
  const notifications = [
    { id: 'N1', title: 'Low stock alert', text: 'Wireless Mouse is below reorder level', time: '8 min ago', read: false, type: 'Low stock' },
    { id: 'N2', title: 'Purchase received', text: 'PO-00085 has been received', time: '24 min ago', read: false, type: 'Purchase' },
    { id: 'N3', title: 'New sales order', text: 'SO-00250 has been confirmed', time: '1 hr ago', read: false, type: 'Sales' },
    { id: 'N4', title: 'Payment reminder', text: 'A customer payment is overdue', time: '3 hrs ago', read: true, type: 'Payment' },
  ]
  return { products, customers, suppliers, warehouses, sales, purchases, movements, notifications }
}

type Store = AppState & {
  reset: () => void
  updateProduct: (product: Product) => void
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => void
  deleteProduct: (id: string) => void
  adjustStock: (productId: string, change: number, reason: string) => void
  addCustomer: (customer: Omit<Customer, 'id'>) => void
  addSupplier: (supplier: Omit<Supplier, 'id'>) => void
  addWarehouse: (warehouse: Omit<Warehouse, 'id'>) => void
  addSalesOrder: (order: Omit<SalesOrder, 'id' | 'date'>) => void
  addPurchaseOrder: (order: Omit<PurchaseOrder, 'id' | 'date'>) => void
}

const initial = (() => {
  try {
    const saved = localStorage.getItem(KEY)
    return saved ? JSON.parse(saved) as AppState : createSeed()
  } catch {
    return createSeed()
  }
})()

export const useStore = create<Store>((set) => ({
  ...initial,
  reset: () => set(createSeed()),
  updateProduct: (product) => set((s) => ({ products: s.products.map(p => p.id === product.id ? product : p) })),
  addProduct: (product) => set((s) => ({
    products: [{ ...product, id: `PROD-${String(s.products.length + 1).padStart(5, '0')}`, createdAt: new Date().toISOString() }, ...s.products],
  })),
  deleteProduct: (id) => set((s) => ({ products: s.products.filter(p => p.id !== id) })),
  adjustStock: (productId, change, reason) => set((s) => {
    const products = s.products.map(p => {
      if (p.id !== productId) return p
      const quantity = Math.max(0, p.quantity + change)
      return { ...p, quantity, status: quantity === 0 ? 'Out of Stock' as const : quantity <= p.reorderLevel ? 'Low Stock' as const : 'In Stock' as const }
    })
    const p = s.products.find(x => x.id === productId)
    const movement: StockMovement = {
      id: `TXN-${Date.now()}`, product: p?.name || 'Unknown', sku: p?.sku || '',
      warehouse: p?.warehouse || '', type: change > 0 ? 'Stock In' : 'Stock Out', change,
      previous: p?.quantity || 0, current: Math.max(0, (p?.quantity || 0) + change), reason,
      date: new Date().toISOString(),
    }
    return { products, movements: [movement, ...s.movements] }
  }),
  addCustomer: (customer) => set((s) => ({ customers: [{ ...customer, id: `CUST-${Date.now()}` }, ...s.customers] })),
  addSupplier: (supplier) => set((s) => ({ suppliers: [{ ...supplier, id: `SUP-${Date.now()}` }, ...s.suppliers] })),
  addWarehouse: (warehouse) => set((s) => ({ warehouses: [{ ...warehouse, id: `WH-${Date.now()}` }, ...s.warehouses] })),
  addSalesOrder: (order) => set((s) => ({ sales: [{ ...order, id: `SO-${String(s.sales.length + 1).padStart(5, '0')}`, date: new Date().toISOString() }, ...s.sales] })),
  addPurchaseOrder: (order) => set((s) => ({ purchases: [{ ...order, id: `PO-${String(s.purchases.length + 1).padStart(5, '0')}`, date: new Date().toISOString() }, ...s.purchases] })),
}))

useStore.subscribe((state) => {
  const { reset, updateProduct, addProduct, deleteProduct, adjustStock, addCustomer, addSupplier, addWarehouse, addSalesOrder, addPurchaseOrder, ...data } = state as Store
  localStorage.setItem(KEY, JSON.stringify(data))
})
