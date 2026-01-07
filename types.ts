
export enum UserRole {
  ADMIN = 'ADMIN',
  ORDER_DEPT = 'ORDER_DEPT',
  PRODUCTION_MANAGER = 'PRODUCTION_MANAGER',
  WORKER = 'WORKER',
  CUSTOMER = 'CUSTOMER'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  accessCode: string; // Simple code for login (e.g., "1234")
}

export enum MetalGrade {
  CI = 'C.I',
  SGI = 'S.G.I',
  MS = 'M.S'
}

export enum OrderStatus {
  RECEIVED = 'Received',
  PLANNED = 'Planned',
  IN_PRODUCTION = 'In Production',
  READY_FOR_DISPATCH = 'Ready for Dispatch',
  DISPATCHED = 'Dispatched'
}

// Interface for the App's internal use (Flattens Header + Item)
export interface Order {
  id: string; // unique ID (OrderID-ItemIndex)
  orderId: string; // The specific format from Sheet (e.g. ZI2912-05)
  partyName: string;
  itemDetails: string;
  grade: string; // Changed from enum to string to accept Sheet data directly
  quantity: number;
  expectedDate?: string;
  orderDate: string;
  status: OrderStatus;
  customerGrievance?: string;
  dailySequence: number; 
  attachmentUrl?: string;
}

// Raw interfaces matching the Google Sheet columns
export interface RawOrderHeader {
  OrderID: string;
  Timestamp: string;
  Party: string;
  'Order Date': string;
  'Delivery Date': string;
  Comment: string;
  'Attachment URL': string;
}

export interface RawOrderItem {
  OrderID: string;
  Grade: string;
  Item: string;
  Description: string;
  Rate: number;
  Quantity: number;
}

// Production Stages
export enum Stage {
  CORE_MAKING = 'Core Making',
  MOULDING = 'Moulding',
  KNOCKOUT = 'Knockout',
  SHOT_BLAST = 'Shot Blast',
  GRINDING = 'Grinding',
  INSPECTION = 'Inspection',
  SCRAP = 'Scrap' // Added for QC
}

export enum DefectType {
  BLOW_HOLE = 'Blow Hole',
  SAND_DROP = 'Sand Drop',
  SHRINKAGE = 'Shrinkage',
  CRACK = 'Crack',
  DIMENSION = 'Dimension',
  SURFACE = 'Surface Defect',
  OTHER = 'Other'
}

export interface ProductionLogEntry {
  id: string;
  orderId: string;
  stage: Stage;
  workerName: string;
  quantityProcessed: number;
  date: string;
  timestamp: number | string; // Updated to allow readable strings
}

export interface DispatchEntry {
  id: string;
  orderId: string; // Will store 'Private Mark' (preferred) or 'Description'
  partyName: string;
  
  // Weights
  sgWeight: number;
  ciWeight: number;
  steelWeight: number;
  totalWeightKg: number;
  
  // Financials & Costs
  rate: number;
  cartage: number;
  packing: number;
  transport: number;
  totalAmount: number; // Material Value (Weight * Rate)
  
  // Details
  description: string;
  modeOfDispatch: string;
  vehicleNo: string;
  privateMark: string;
  preparedBy: string;
  
  dispatchDate: string;
  
  // Legacy / Derived
  quantityDispatched: number; // Default to 1 if not tracked
  weightPerPiece: number; 
}

export interface Worker {
  id: string;
  name: string;
  role: string; // e.g., 'Moulder', 'Shot Blast Operator'
}

export interface WeeklyPlan {
  id: string;
  orderId: string; // The visual Order ID (e.g. Z123)
  itemUniqueId: string; // The specific item reference (e.g. Z123-0)
  itemDetails: string;
  stage: Stage;
  assignedTo: string; // Worker Name or "Team"
  targetQuantity: number;
  weekStartDate: string;
}