export const seedCategories = [
  { id: 'CAT-001', name: 'Electronics', description: 'Laptops, 4K displays, tablets, and smart hardware.' },
  { id: 'CAT-002', name: 'Workspace Furniture', description: 'Ergonomic seating, standing desks, and studio tables.' },
  { id: 'CAT-003', name: 'Networking', description: 'Managed PoE switches, Wi-Fi 6E access points, and routers.' },
  { id: 'CAT-004', name: 'Accessories', description: 'Keyboards, mice, docks, webcams, and USB-C hubs.' },
  { id: 'CAT-005', name: 'Printing & Imaging', description: 'Laser printers, toner packs, scanners, and labels.' },
  { id: 'CAT-006', name: 'Storage & Cloud', description: 'NVMe SSDs, NAS arrays, and encrypted backup drives.' },
  { id: 'CAT-007', name: 'Stationery', description: 'Notebooks, pens, printer paper reams, and office supplies.' }
];

export const seedSuppliers = [
  {
    id: 'SUP-001',
    name: 'Apex Tech Distributors',
    contactPerson: 'Rajesh Sharma',
    phone: '+91 98201 44512',
    email: 'rajesh@apextech.example.com',
    address: 'Plot 14, Electronic City Phase 1, Bengaluru'
  },
  {
    id: 'SUP-002',
    name: 'Vertex Workspace Co.',
    contactPerson: 'Priya Menon',
    phone: '+91 98450 77823',
    email: 'priya@vertexworkspace.example.com',
    address: '22 Industrial Estate, Guindy, Chennai'
  },
  {
    id: 'SUP-003',
    name: 'NetCore Systems Pvt Ltd',
    contactPerson: 'Vikram Patel',
    phone: '+91 99090 12345',
    email: 'vikram@netcore.example.com',
    address: 'Tower B, SG Highway, Ahmedabad'
  },
  {
    id: 'SUP-004',
    name: 'Nova Peripherals Hub',
    contactPerson: 'Ananya Verma',
    phone: '+91 98111 66789',
    email: 'ananya@novaperipherals.example.com',
    address: 'Okhla Industrial Area Phase 3, New Delhi'
  },
  {
    id: 'SUP-005',
    name: 'PrintEdge Supplies Co.',
    contactPerson: 'Karthik Nair',
    phone: '+91 97400 33421',
    email: 'karthik@printedge.example.com',
    address: 'Kalamassery Tech Park, Kochi'
  },
  {
    id: 'SUP-006',
    name: 'DataVault Storage Corp',
    contactPerson: 'Meera Joshi',
    phone: '+91 98220 55904',
    email: 'meera@datavault.example.com',
    address: 'Hinjewadi IT Park Phase 2, Pune'
  }
];

export const seedProducts = [
  {
    id: 'PRD-001',
    name: 'Dell UltraSharp 27" 4K Hub Monitor',
    sku: 'SP-MON-2701',
    category: 'Electronics',
    description: 'IPS Black 4K UHD USB-C display with 90W power delivery.',
    quantity: 44,
    unitPrice: 485,
    minStockLevel: 10
  },
  {
    id: 'PRD-002',
    name: 'HP EliteBook 840 G10 Laptop',
    sku: 'SP-LAP-8402',
    category: 'Electronics',
    description: '14-inch business ultrabook with Core i7, 16GB RAM, 512GB NVMe.',
    quantity: 6,
    unitPrice: 1120,
    minStockLevel: 10
  },
  {
    id: 'PRD-003',
    name: 'ErgoMesh Pro Executive Chair',
    sku: 'SP-CHR-3001',
    category: 'Workspace Furniture',
    description: 'Breathable mesh chair with dynamic lumbar and 4D armrests.',
    quantity: 28,
    unitPrice: 245,
    minStockLevel: 8
  },
  {
    id: 'PRD-004',
    name: 'Dual-Motor Electric Standing Desk',
    sku: 'SP-DSK-3005',
    category: 'Workspace Furniture',
    description: 'Memory preset sit-stand frame with 150cm walnut desktop.',
    quantity: 4,
    unitPrice: 520,
    minStockLevel: 6
  },
  {
    id: 'PRD-005',
    name: 'TP-Link Omada 24-Port PoE+ Switch',
    sku: 'SP-SWT-4024',
    category: 'Networking',
    description: 'Managed L2+ Gigabit switch with 4 SFP fiber uplinks.',
    quantity: 19,
    unitPrice: 290,
    minStockLevel: 6
  },
  {
    id: 'PRD-006',
    name: 'Ubiquiti UniFi Wi-Fi 6 Pro AP',
    sku: 'SP-WAP-4006',
    category: 'Networking',
    description: 'Dual-band ceiling-mount enterprise access point (5.3 Gbps).',
    quantity: 0,
    unitPrice: 159,
    minStockLevel: 8
  },
  {
    id: 'PRD-007',
    name: 'Logitech MX Keys S Wireless Keyboard',
    sku: 'SP-KEY-5011',
    category: 'Accessories',
    description: 'Backlit low-profile keyboard with multi-device Flow switching.',
    quantity: 64,
    unitPrice: 109,
    minStockLevel: 15
  },
  {
    id: 'PRD-008',
    name: 'Anker 11-in-1 USB-C Docking Station',
    sku: 'SP-DOC-5022',
    category: 'Accessories',
    description: 'Triple display hub with Gigabit Ethernet and 100W pass-through.',
    quantity: 9,
    unitPrice: 89,
    minStockLevel: 12
  },
  {
    id: 'PRD-009',
    name: 'Brother HL-L5210DN Laser Printer',
    sku: 'SP-PRT-6001',
    category: 'Printing & Imaging',
    description: 'Fast monochrome duplex office laser printer with LAN.',
    quantity: 14,
    unitPrice: 310,
    minStockLevel: 5
  },
  {
    id: 'PRD-010',
    name: 'HP 58X High-Yield Black Toner',
    sku: 'SP-TON-6058',
    category: 'Printing & Imaging',
    description: 'Genuine high-yield LaserJet cartridge (~10,000 pages).',
    quantity: 5,
    unitPrice: 145,
    minStockLevel: 10
  },
  {
    id: 'PRD-011',
    name: 'Samsung 990 PRO 2TB NVMe SSD',
    sku: 'SP-SSD-7002',
    category: 'Storage & Cloud',
    description: 'PCIe 4.0 M.2 solid-state drive up to 7,450 MB/s read speed.',
    quantity: 37,
    unitPrice: 175,
    minStockLevel: 10
  },
  {
    id: 'PRD-012',
    name: 'WD My Passport 4TB External HDD',
    sku: 'SP-HDD-7004',
    category: 'Storage & Cloud',
    description: 'USB 3.2 portable backup drive with AES hardware encryption.',
    quantity: 22,
    unitPrice: 115,
    minStockLevel: 8
  },
  {
    id: 'PRD-013',
    name: 'A4 Copy Paper Ream (500 Sheets)',
    sku: 'SP-STN-8001',
    category: 'Stationery',
    description: '80 GSM bright white multipurpose office printing paper.',
    quantity: 85,
    unitPrice: 7.5,
    minStockLevel: 20
  },
  {
    id: 'PRD-014',
    name: 'Premium Hardcover Grid Notebook',
    sku: 'SP-STN-8002',
    category: 'Stationery',
    description: 'A5 dot-grid executive notebook with fountain-friendly paper.',
    quantity: 8,
    unitPrice: 14,
    minStockLevel: 15
  }
];

export const seedPurchaseOrders = [
  {
    id: 'PO-2026-001',
    supplierId: 'SUP-001',
    supplierName: 'Apex Tech Distributors',
    orderDate: '2026-07-12',
    expectedDeliveryDate: '2026-07-22',
    status: 'Received',
    receivedAt: '2026-07-21',
    items: [
      { productId: 'PRD-001', productName: 'Dell UltraSharp 27" 4K Hub Monitor', quantity: 15, unitPrice: 470 },
      { productId: 'PRD-002', productName: 'HP EliteBook 840 G10 Laptop', quantity: 6, unitPrice: 1100 }
    ],
    totalAmount: 13650
  },
  {
    id: 'PO-2026-002',
    supplierId: 'SUP-002',
    supplierName: 'Vertex Workspace Co.',
    orderDate: '2026-08-05',
    expectedDeliveryDate: '2026-08-18',
    status: 'Received',
    receivedAt: '2026-08-17',
    items: [
      { productId: 'PRD-003', productName: 'ErgoMesh Pro Executive Chair', quantity: 20, unitPrice: 240 }
    ],
    totalAmount: 4800
  },
  {
    id: 'PO-2026-003',
    supplierId: 'SUP-003',
    supplierName: 'NetCore Systems Pvt Ltd',
    orderDate: '2026-09-10',
    expectedDeliveryDate: '2026-09-20',
    status: 'Received',
    receivedAt: '2026-09-19',
    items: [
      { productId: 'PRD-005', productName: 'TP-Link Omada 24-Port PoE+ Switch', quantity: 12, unitPrice: 285 }
    ],
    totalAmount: 3420
  },
  {
    id: 'PO-2026-004',
    supplierId: 'SUP-006',
    supplierName: 'DataVault Storage Corp',
    orderDate: '2026-10-08',
    expectedDeliveryDate: '2026-10-16',
    status: 'Received',
    receivedAt: '2026-10-15',
    items: [
      { productId: 'PRD-011', productName: 'Samsung 990 PRO 2TB NVMe SSD', quantity: 25, unitPrice: 170 },
      { productId: 'PRD-012', productName: 'WD My Passport 4TB External HDD', quantity: 15, unitPrice: 112 }
    ],
    totalAmount: 5930
  },
  {
    id: 'PO-2026-005',
    supplierId: 'SUP-004',
    supplierName: 'Nova Peripherals Hub',
    orderDate: '2026-11-04',
    expectedDeliveryDate: '2026-11-12',
    status: 'Received',
    receivedAt: '2026-11-11',
    items: [
      { productId: 'PRD-007', productName: 'Logitech MX Keys S Wireless Keyboard', quantity: 40, unitPrice: 105 }
    ],
    totalAmount: 4200
  },
  {
    id: 'PO-2026-006',
    supplierId: 'SUP-005',
    supplierName: 'PrintEdge Supplies Co.',
    orderDate: '2026-11-28',
    expectedDeliveryDate: '2026-12-09',
    status: 'Approved',
    items: [
      { productId: 'PRD-010', productName: 'HP 58X High-Yield Black Toner', quantity: 20, unitPrice: 142 },
      { productId: 'PRD-009', productName: 'Brother HL-L5210DN Laser Printer', quantity: 5, unitPrice: 305 }
    ],
    totalAmount: 4365
  },
  {
    id: 'PO-2026-007',
    supplierId: 'SUP-003',
    supplierName: 'NetCore Systems Pvt Ltd',
    orderDate: '2026-12-05',
    expectedDeliveryDate: '2026-12-24',
    status: 'Pending',
    items: [
      { productId: 'PRD-006', productName: 'Ubiquiti UniFi Wi-Fi 6 Pro AP', quantity: 18, unitPrice: 155 }
    ],
    totalAmount: 2790
  },
  {
    id: 'PO-2026-008',
    supplierId: 'SUP-001',
    supplierName: 'Apex Tech Distributors',
    orderDate: '2026-12-12',
    expectedDeliveryDate: '2026-12-28',
    status: 'Pending',
    items: [
      { productId: 'PRD-002', productName: 'HP EliteBook 840 G10 Laptop', quantity: 10, unitPrice: 1110 },
      { productId: 'PRD-008', productName: 'Anker 11-in-1 USB-C Docking Station', quantity: 15, unitPrice: 86 }
    ],
    totalAmount: 12390
  },
  {
    id: 'PO-2026-009',
    supplierId: 'SUP-002',
    supplierName: 'Vertex Workspace Co.',
    orderDate: '2026-12-02',
    expectedDeliveryDate: '2026-12-15',
    status: 'Cancelled',
    items: [
      { productId: 'PRD-004', productName: 'Dual-Motor Electric Standing Desk', quantity: 8, unitPrice: 515 }
    ],
    totalAmount: 4120
  }
];

export const seedStockInward = [
  { id: 'INW-001', productId: 'PRD-001', productName: 'Dell UltraSharp 27" 4K Hub Monitor', supplierId: 'SUP-001', supplierName: 'Apex Tech Distributors', quantity: 15, date: '2026-07-21', referenceNo: 'PO-2026-001' },
  { id: 'INW-002', productId: 'PRD-002', productName: 'HP EliteBook 840 G10 Laptop', supplierId: 'SUP-001', supplierName: 'Apex Tech Distributors', quantity: 6, date: '2026-07-21', referenceNo: 'PO-2026-001' },
  { id: 'INW-003', productId: 'PRD-003', productName: 'ErgoMesh Pro Executive Chair', supplierId: 'SUP-002', supplierName: 'Vertex Workspace Co.', quantity: 20, date: '2026-08-17', referenceNo: 'PO-2026-002' },
  { id: 'INW-004', productId: 'PRD-005', productName: 'TP-Link Omada 24-Port PoE+ Switch', supplierId: 'SUP-003', supplierName: 'NetCore Systems Pvt Ltd', quantity: 12, date: '2026-09-19', referenceNo: 'PO-2026-003' },
  { id: 'INW-005', productId: 'PRD-011', productName: 'Samsung 990 PRO 2TB NVMe SSD', supplierId: 'SUP-006', supplierName: 'DataVault Storage Corp', quantity: 25, date: '2026-10-15', referenceNo: 'PO-2026-004' },
  { id: 'INW-006', productId: 'PRD-012', productName: 'WD My Passport 4TB External HDD', supplierId: 'SUP-006', supplierName: 'DataVault Storage Corp', quantity: 15, date: '2026-10-15', referenceNo: 'PO-2026-004' },
  { id: 'INW-007', productId: 'PRD-007', productName: 'Logitech MX Keys S Wireless Keyboard', supplierId: 'SUP-004', supplierName: 'Nova Peripherals Hub', quantity: 40, date: '2026-11-11', referenceNo: 'PO-2026-005' },
  { id: 'INW-008', productId: 'PRD-009', productName: 'Brother HL-L5210DN Laser Printer', supplierId: 'SUP-005', supplierName: 'PrintEdge Supplies Co.', quantity: 8, date: '2026-12-03', referenceNo: 'GRN-2026-118' }
];

export const seedStockOutward = [
  { id: 'OUT-001', productId: 'PRD-002', productName: 'HP EliteBook 840 G10 Laptop', quantity: 5, reason: 'New Hire Onboarding', date: '2026-10-22' },
  { id: 'OUT-002', productId: 'PRD-001', productName: 'Dell UltraSharp 27" 4K Hub Monitor', quantity: 8, reason: 'Design Studio Upgrade', date: '2026-11-02' },
  { id: 'OUT-003', productId: 'PRD-006', productName: 'Ubiquiti UniFi Wi-Fi 6 Pro AP', quantity: 6, reason: 'Branch Office Rollout', date: '2026-11-14' },
  { id: 'OUT-004', productId: 'PRD-010', productName: 'HP 58X High-Yield Black Toner', quantity: 9, reason: 'Admin Printing Refill', date: '2026-11-26' },
  { id: 'OUT-005', productId: 'PRD-007', productName: 'Logitech MX Keys S Wireless Keyboard', quantity: 12, reason: 'Engineering Team Issue', date: '2026-12-04' },
  { id: 'OUT-006', productId: 'PRD-008', productName: 'Anker 11-in-1 USB-C Docking Station', quantity: 6, reason: 'Meeting Room Setup', date: '2026-12-11' },
  { id: 'OUT-007', productId: 'PRD-004', productName: 'Dual-Motor Electric Standing Desk', quantity: 4, reason: 'Executive Suite Upgrade', date: '2026-12-16' }
];
